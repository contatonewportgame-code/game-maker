/**
 * Servidor das salas de corrida 1v1 ao vivo — Cloudflare Worker + Durable
 * Objects via PartyServer.
 *
 * Uma sala = uma instância de RaceRoom (Durable Object), endereçada pelo
 * código de 4 letras (`/parties/race-room/<CÓDIGO>`). O servidor NÃO simula
 * física e NÃO confia em relógio de cliente para decidir nada além do
 * `timeMs` que cada cliente informa ao terminar (igual ao ranking
 * assíncrono — o tempo vem do cliente; trapaça é possível na fase 1).
 *
 * Papéis do servidor:
 *  - controlar quem entra (máx. 2; 3º recebe `room-full`; entrar numa sala
 *    vazia com `mode: 'join'` recebe `room-not-found`);
 *  - largada sincronizada: quando os dois mandam `ready`, envia
 *    `countdown { startsAt }` (relógio do servidor + 4s);
 *  - retransmitir snapshots do oponente sem tocar no conteúdo;
 *  - arbitrar o fim: declara o vencedor quando os dois terminam, ou
 *    vitória por W.O. quando um desconecta no meio da corrida.
 *
 * O estado da sala é persistido no storage do Durable Object a cada
 * mudança, porque com `hibernate: true` a instância pode ser recriada
 * (onStart) e os campos em memória se perderiam.
 *
 * Deploy: `npm run deploy` (precisa de conta Cloudflare com `wrangler login`).
 * Local: `npm run dev` (wrangler --local, sem login).
 */
import { DurableObject } from 'cloudflare:workers';
import { routePartykitRequest, Server } from 'partyserver';
import type { Connection, WSMessage } from 'partyserver';
import {
  DEFAULT_ONLINE_RACE_CONFIG,
  ONLINE_COUNTDOWN_MS,
  configEquals,
  normalizeRoomCode,
  normalizeRoomConfig,
  type ClientMessage,
  type ListRoomsResponse,
  type MatchmakeRequest,
  type MatchmakeResponse,
  type OnlineRoomConfig,
  type PlayerSlot,
  type PublicRoom,
  type RaceSnapshot,
  type RoomEvent,
  type RoomPhase,
  type RoomVisibility,
  type RoundResultPayload,
  type ServerMessage,
} from './protocol';

type Env = {
  RaceRoom: DurableObjectNamespace<RaceRoom>;
  Lobby: DurableObjectNamespace<Lobby>;
};

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ'; // sem I e O, para não confundir

function generateRoomCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length]).join('');
}

interface PlayerInfo {
  slot: PlayerSlot;
  nickname: string;
  /** Identificador estável do jogador (gerado no cliente). Permite
   *  reanexar a mesma vaga quando o WebSocket reconecta. */
  playerId: string;
  connectionId: string;
  ready: boolean;
  rematchReady: boolean;
  finishMs: number | null;
  dnf: boolean;
}

interface RoomState {
  phase: RoomPhase;
  players: PlayerInfo[];
  startsAt: number | null;
  firstFinishAt: number | null;
  lastResult: RoundResultPayload | null;
  /** Config da sala, definida pelo criador ao criar (padrão se ausente). */
  config: OnlineRoomConfig;
  /** Visibilidade da sala: pública aparece na lista (/rooms); privada só
   *  com código. Definida pelo criador; sem ela, privada (seguro). */
  visibility: RoomVisibility;
  /** Jogadores que saíram (socket fechado) e ainda podem voltar: o
   *  registro completo deles (vaga, apelido, finish/dnf) fica guardado
   *  para reanexar se o mesmo playerId voltar. Sem isso, quando a sala
   *  esvaziava o estado era apagado e o reconnect virava uma sala nova
   *  em 'waiting' — o cliente trocava o painel de resultado por uma
   *  espera que nunca vem e o heartbeat re-listava a sala fantasma. */
  departed: PlayerInfo[];
  /** Quando a sala esvaziou (players.length === 0). null = sala com
   *  jogador. Usado para expirar o registro guardado (ver
   *  TOMBSTONE_TTL_MS). */
  emptiedAt: number | null;
}

/** Quanto tempo uma sala vazia fica guardada para reanexo (10 min, igual
 *  ao TTL do lobby): passou disso, o registro expira e a sala some de
 *  vez — um criador novo recomeça do zero e um join dá room-not-found. */
const TOMBSTONE_TTL_MS = 10 * 60 * 1000;

const STORAGE_KEY = 'room';

function freshState(): RoomState {
  return { phase: 'waiting', players: [], startsAt: null, firstFinishAt: null, lastResult: null, config: { ...DEFAULT_ONLINE_RACE_CONFIG }, visibility: 'private', departed: [], emptiedAt: null };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidSnapshot(value: unknown): value is RaceSnapshot {
  if (!isRecord(value)) return false;
  const num = (k: string) => typeof value[k] === 'number' && Number.isFinite(value[k]);
  return (
    num('x') && num('y') && num('vx') && num('vy') &&
    typeof value.facingRight === 'boolean' &&
    typeof value.onGround === 'boolean' &&
    typeof value.state === 'string' &&
    num('health') && num('checkpointX') && num('t')
  );
}

export class RaceRoom extends Server<Env> {
  static options = { hibernate: true };

  private state: RoomState = freshState();

  async onStart(): Promise<void> {
    const saved = await this.ctx.storage.get<RoomState>(STORAGE_KEY);
    this.state = saved ?? freshState();
    // Defesa contra estado salvo pela versão anterior (sem os campos
    // do reanexo): sem eles, o primeiro acesso a `departed` quebraria.
    if (!Array.isArray(this.state.departed)) this.state.departed = [];
    if (typeof this.state.emptiedAt !== 'number' && this.state.emptiedAt !== null) this.state.emptiedAt = null;
    // Registro guardado expirado (sala vazia há mais que o prazo):
    // limpa, para não reanexar ninguém a uma partida antiga.
    if (this.state.players.length === 0 && this.state.emptiedAt !== null && Date.now() - this.state.emptiedAt > TOMBSTONE_TTL_MS) {
      this.state = freshState();
      await this.ctx.storage.delete(STORAGE_KEY);
    }
  }

  private async save(): Promise<void> {
    if (this.state.players.length === 0) {
      // Sala vazia: NÃO apaga o estado de imediato — guarda a fase, o
      // resultado, a config e os jogadores que saíram (tombstone), para
      // o mesmo playerId reanexar se o socket voltar logo depois (queda
      // de conexão depois do W.O., por ex.). Sem isso, o reconnect
      // criava uma sala nova em 'waiting' e o cliente trocava o painel
      // de resultado por uma espera fantasma que re-listava a sala.
      const now = Date.now();
      if (this.state.emptiedAt === null) this.state.emptiedAt = now;
      if (now - this.state.emptiedAt > TOMBSTONE_TTL_MS) {
        await this.ctx.storage.delete(STORAGE_KEY);
        this.state = freshState();
      } else {
        await this.ctx.storage.put(STORAGE_KEY, this.state);
      }
    } else {
      this.state.emptiedAt = null;
      await this.ctx.storage.put(STORAGE_KEY, this.state);
    }
    // Avisa o lobby do novo estado (fire-and-forget, sem travar o jogo:
    // se o aviso se perder, o lobby expira o registro sozinho no próximo
    // /matchmake — ver WAITING_TTL_MS em Lobby).
    this.notifyLobby();
  }

  /** POST /room-event no lobby com o estado atual da sala. Não lança
   *  exceção: um lobby fora do ar nunca pode quebrar a partida. */
  private notifyLobby(): void {
    try {
      const host = this.state.players.find((p) => p.slot === 1) ?? this.state.players[0];
      const event: RoomEvent = {
        room: normalizeRoomCode(this.name),
        players: this.state.players.length,
        phase: this.state.phase,
        config: this.state.config,
        visibility: this.state.visibility,
        hostNickname: host?.nickname ?? '',
      };
      const id = this.env.Lobby.idFromName('lobby');
      const stub = this.env.Lobby.get(id);
      const promise = stub
        .fetch(
          new Request('http://lobby/room-event', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(event),
          }),
        )
        .then(() => undefined)
        .catch(() => undefined);
      this.ctx.waitUntil(promise);
    } catch {
      // sem lobby — a sala funciona normal, só não aparece na partida rápida
    }
  }

  private send(conn: Connection, msg: ServerMessage): void {
    conn.send(JSON.stringify(msg));
  }

  private otherPlayer(player: PlayerInfo): PlayerInfo | undefined {
    return this.state.players.find((p) => p.slot !== player.slot);
  }

  private otherConnection(player: PlayerInfo): Connection | undefined {
    const other = this.otherPlayer(player);
    if (!other) return undefined;
    return this.getConnection(other.connectionId);
  }

  /** 'countdown' -> 'racing' quando chega a hora da largada. Sem timers
   *  no servidor: a transição acontece preguiçosamente, na primeira
   *  mensagem que chega depois do startsAt (tolerância para o relógio
   *  do cliente estar um pouco adiantado). */
  private ensureRacing(toleranceMs: number): void {
    if (this.state.phase !== 'countdown' || this.state.startsAt === null) return;
    if (Date.now() >= this.state.startsAt - toleranceMs) {
      this.state.phase = 'racing';
    }
  }

  private async startCountdown(rematch: boolean): Promise<void> {
    this.state.phase = 'countdown';
    this.state.startsAt = Date.now() + ONLINE_COUNTDOWN_MS;
    this.state.firstFinishAt = null;
    await this.save();
    const msg: ServerMessage = { type: 'countdown', startsAt: this.state.startsAt, rematch };
    for (const conn of this.getConnections()) conn.send(JSON.stringify(msg));
  }

  private async decideResult(reason: RoundResultPayload['reason']): Promise<void> {
    const [p1, p2] = [1, 2].map(
      (slot) => this.state.players.find((p) => p.slot === slot),
    ) as (PlayerInfo | undefined)[];
    const timeOf = (p: PlayerInfo | undefined): number | null => {
      if (!p) return null;
      if (p.dnf) return null;
      return p.finishMs;
    };
    const eff = (p: PlayerInfo | undefined): number => {
      const t = timeOf(p);
      return t === null ? Number.POSITIVE_INFINITY : t;
    };
    let winnerSlot: PlayerSlot;
    if (reason === 'walkover') {
      // Quem ficou na sala vence. (Se quem saiu já tinha terminado, o
      // W.O. vale mesmo assim: sair no meio da corrida é desistência.)
      winnerSlot = (p1 ? 1 : 2) as PlayerSlot;
      if (!p1 && !p2) return; // ninguém na sala — nada a decidir
    } else {
      winnerSlot = eff(p1) <= eff(p2) ? 1 : 2;
    }
    const result: RoundResultPayload = {
      winnerSlot,
      times: { 1: timeOf(p1), 2: timeOf(p2) },
      reason,
      dnfSlots: this.state.players.filter((p) => p.dnf).map((p) => p.slot),
    };
    this.state.phase = 'finished';
    this.state.lastResult = result;
    await this.save();
    const msg: ServerMessage = { type: 'round-result', ...result };
    for (const conn of this.getConnections()) conn.send(JSON.stringify(msg));
  }

  onConnect(conn: Connection): void {
    this.send(conn, { type: 'hello', room: this.name });
  }

  async onMessage(sender: Connection, message: WSMessage): Promise<void> {
    if (typeof message !== 'string') return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(message);
    } catch {
      this.send(sender, { type: 'error', code: 'bad-message', message: 'Mensagem inválida.' });
      return;
    }
    if (!isRecord(parsed) || typeof parsed.type !== 'string') {
      this.send(sender, { type: 'error', code: 'bad-message', message: 'Mensagem inválida.' });
      return;
    }
    const msg = parsed as ClientMessage;

    if (msg.type === 'join') {
      const nickname = typeof msg.nickname === 'string' ? msg.nickname.trim().slice(0, 20) : '';
      const playerId = typeof msg.playerId === 'string' ? msg.playerId : '';
      const mode = msg.mode === 'join' ? 'join' : 'create';
      if (!nickname || !playerId) {
        this.send(sender, { type: 'error', code: 'bad-join', message: 'Apelido inválido.' });
        return;
      }
      // Sala esvaziada há mais que o prazo: o registro guardado expirou
      // — trata como sala nova (um criador recomeça do zero; um join dá
      // room-not-found, como antes).
      if (this.state.players.length === 0 && this.state.emptiedAt !== null && Date.now() - this.state.emptiedAt > TOMBSTONE_TTL_MS) {
        this.state = freshState();
      }
      // Reanexo: mesmo playerId reconectando (PartySocket reconecta
      // sozinho quando a rede cai) volta para a mesma vaga.
      const existing = this.state.players.find((p) => p.playerId === playerId);
      if (existing) {
        existing.connectionId = sender.id;
        await this.save();
        this.send(sender, {
          type: 'joined',
          slot: existing.slot,
          room: this.name,
          opponent: this.otherPlayer(existing)
            ? {
                nickname: this.otherPlayer(existing)!.nickname,
                slot: this.otherPlayer(existing)!.slot,
              }
            : null,
          phase: this.state.phase,
          startsAt: this.state.startsAt,
          youFinished: existing.finishMs !== null || existing.dnf,
          lastResult: this.state.lastResult,
          config: this.state.config,
        });
        const otherConn = this.otherConnection(existing);
        if (otherConn) {
          this.send(otherConn, {
            type: 'opponent-joined',
            nickname: existing.nickname,
            slot: existing.slot,
          });
        }
        return;
      }
      // Reanexo depois de a sala ter esvaziado: o jogador saiu (socket
      // fechado) e voltou com o mesmo playerId — devolve a vaga, a fase
      // e o resultado da sala, em vez de criar uma sala nova em
      // 'waiting'. Sem isso, depois do W.O. o vencedor reconectava numa
      // sala nova vazia e o cliente trocava o painel de resultado por
      // uma espera que nunca vem (e o heartbeat re-listava a sala).
      // Só vale se a vaga original ainda estiver livre; se outro jogador
      // já ocupou ela, cai no fluxo normal abaixo (room-full se cheia).
      const departed = this.state.departed.find((p) => p.playerId === playerId);
      if (departed && !this.state.players.some((p) => p.slot === departed.slot)) {
        const player: PlayerInfo = { ...departed, connectionId: sender.id };
        this.state.departed = this.state.departed.filter((p) => p.playerId !== playerId);
        this.state.players.push(player);
        await this.save();
        this.send(sender, {
          type: 'joined',
          slot: player.slot,
          room: this.name,
          opponent: this.otherPlayer(player)
            ? {
                nickname: this.otherPlayer(player)!.nickname,
                slot: this.otherPlayer(player)!.slot,
              }
            : null,
          phase: this.state.phase,
          startsAt: this.state.startsAt,
          youFinished: player.finishMs !== null || player.dnf,
          lastResult: this.state.lastResult,
          config: this.state.config,
        });
        const otherConn = this.otherConnection(player);
        if (otherConn) {
          this.send(otherConn, {
            type: 'opponent-joined',
            nickname: player.nickname,
            slot: player.slot,
          });
        }
        return;
      }
      if (this.state.players.length >= 2) {
        this.send(sender, { type: 'error', code: 'room-full', message: 'A sala já tem 2 jogadores.' });
        return;
      }
      if (mode === 'join' && this.state.players.length === 0) {
        this.send(sender, { type: 'error', code: 'room-not-found', message: 'Sala não encontrada. Confira o código.' });
        return;
      }
      if (mode === 'create' && this.state.players.length > 0) {
        this.send(sender, { type: 'error', code: 'room-exists', message: 'Já existe uma sala com esse código.' });
        return;
      }
      // Novo criador numa sala vazia (com ou sem registro guardado de
      // outro jogador): a sala anterior acabou — recomeça do zero.
      if (mode === 'create' && this.state.players.length === 0) {
        this.state = freshState();
      }
      // Quem cria define a config da sala (Melhor de 1/2/3, drone,
      // checkpoints) e a visibilidade (pública vai para a lista, privada
      // só com código); quem entra recebe a config no 'joined' e aplica.
      if (mode === 'create') {
        this.state.config = normalizeRoomConfig((msg as { config?: unknown }).config);
        this.state.visibility = (msg as { visibility?: unknown }).visibility === 'public' ? 'public' : 'private';
      }
      const slot: PlayerSlot = this.state.players.some((p) => p.slot === 1) ? 2 : 1;
      const player: PlayerInfo = {
        slot,
        nickname,
        playerId,
        connectionId: sender.id,
        ready: false,
        rematchReady: false,
        finishMs: null,
        dnf: false,
      };
      this.state.players.push(player);
      await this.save();
      // Quem entra numa sala que já tem o criador precisa saber quem
      // ele é: sem isso, a aba de quem entra mostra "vs oponente"
      // genérico na largada (o 'joined' vinha sempre com opponent null).
      const other = this.otherPlayer(player);
      this.send(sender, {
        type: 'joined',
        slot,
        room: this.name,
        opponent: other ? { nickname: other.nickname, slot: other.slot } : null,
        phase: this.state.phase,
        startsAt: this.state.startsAt,
        youFinished: false,
        lastResult: this.state.lastResult,
        config: this.state.config,
      });
      const otherConn = this.otherConnection(player);
      if (otherConn) {
        this.send(otherConn, { type: 'opponent-joined', nickname, slot });
      }
      return;
    }

    const player = this.state.players.find((p) => p.connectionId === sender.id);
    if (!player) return; // sem join não há o que fazer

    if (msg.type === 'ready') {
      player.ready = true;
      await this.save();
      if (
        this.state.phase === 'waiting' &&
        this.state.players.length === 2 &&
        this.state.players.every((p) => p.ready)
      ) {
        await this.startCountdown(false);
      }
      return;
    }

    if (msg.type === 'snapshot') {
      if (!isValidSnapshot(msg.snapshot)) return;
      this.ensureRacing(1000);
      if (this.state.phase !== 'racing') return;
      const otherConn = this.otherConnection(player);
      if (otherConn) {
        this.send(otherConn, { type: 'snapshot', slot: player.slot, snapshot: msg.snapshot });
      }
      return;
    }

    if (msg.type === 'finish') {
      this.ensureRacing(2000);
      if (this.state.phase !== 'racing') return;
      if (player.finishMs !== null || player.dnf) return; // só vale o 1º finish
      const timeMs = typeof msg.timeMs === 'number' && Number.isFinite(msg.timeMs) ? msg.timeMs : null;
      player.dnf = msg.dnf === true || timeMs === null;
      player.finishMs = player.dnf ? null : timeMs;
      if (this.state.firstFinishAt === null) this.state.firstFinishAt = Date.now();
      await this.save();
      const otherConn = this.otherConnection(player);
      if (otherConn) {
        this.send(otherConn, {
          type: 'opponent-finished',
          slot: player.slot,
          timeMs: player.finishMs,
          dnf: player.dnf,
        });
      }
      if (this.state.players.length === 2 && this.state.players.every((p) => p.finishMs !== null || p.dnf)) {
        await this.decideResult('finish');
      }
      return;
    }

    if (msg.type === 'rematch') {
      if (this.state.phase !== 'finished') return;
      player.rematchReady = true;
      await this.save();
      if (this.state.players.length === 2 && this.state.players.every((p) => p.rematchReady)) {
        for (const p of this.state.players) {
          p.ready = true;
          p.rematchReady = false;
          p.finishMs = null;
          p.dnf = false;
        }
        this.state.lastResult = null;
        await this.startCountdown(true);
      }
      return;
    }
  }

  async onClose(conn: Connection): Promise<void> {
    // Se o jogador reanexou por outra conexão, esta conexão antiga já não
    // é a dele — ignorar, senão um reconnect viraria W.O. errado.
    const idx = this.state.players.findIndex((p) => p.connectionId === conn.id);
    if (idx === -1) return;
    const [leaver] = this.state.players.splice(idx, 1);
    // Guarda o registro de quem saiu (vaga, apelido, finish/dnf) para
    // reanexar se o mesmo playerId voltar: sem isso, quando a sala
    // esvaziava o estado era apagado e o reconnect virava uma sala nova
    // em 'waiting' (o bug do avanço sozinho pós-W.O.).
    this.state.departed = [
      ...this.state.departed.filter((p) => p.playerId !== leaver.playerId),
      leaver,
    ];
    const remaining = this.state.players[0];

    if (this.state.phase === 'racing' || this.state.phase === 'countdown') {
      if (remaining) {
        // Vitória por W.O. para quem ficou.
        await this.decideResult('walkover');
      } else {
        await this.save();
      }
      return;
    }
    await this.save();
    if (remaining) {
      const conn2 = this.getConnection(remaining.connectionId);
      if (conn2) this.send(conn2, { type: 'opponent-left', slot: leaver.slot });
    }
  }

  onError(conn: Connection, error: unknown): void {
    console.error('RaceRoom error', this.name, conn.id, error);
  }
}

/**
 * Lobby da partida rápida / navegador de salas — 1 Durable Object
 * singleton ("lobby").
 *
 * Guarda só as salas PÚBLICAS com 1 jogador ESPERANDO, com visibilidade,
 * anfitrião e config de cada uma: `{ room, visibility, hostNickname,
 * config, createdAt }`. Salas privadas nunca entram aqui (só com código).
 * O /matchmake devolve a sala livre mais antiga com a MESMA config dele
 * (modo 'join') ou cria uma sala nova invisível (modo 'create'); o
 * GET /rooms devolve a lista pública para o jogador escolher.
 *
 * A lista é mantida em 3 frentes, para não oferecer sala ocupada nem
 * deixar um criador esperando para sempre:
 *  1. a sala avisa (POST /room-event) quando enche, sai da espera ou
 *     esvazia — o lobby tira ela da lista na hora;
 *  2. entradas com mais de WAITING_TTL_MS são descartadas no próximo
 *     acesso (rede de segurança se um aviso se perder);
 *  3. o criador esperando renova o registro (heartbeatRoom) a cada
 *     ~45 s enquanto a tela de espera estiver aberta.
 *
 * Concorrência: o DO processa um request por vez, então dois
 * /matchmake simultâneos nunca recebem a mesma sala como "livre" duas
 * vezes sem querer — e se dois jogadores caírem na mesma sala ao mesmo
 * tempo, o 3º recebe `room-full` da sala e o cliente tenta de novo
 * (ver `exclude` no request, ou volta para a lista). Máx. 2 por sala,
 * como no fluxo por código.
 */
const LOBBY_NAME = 'lobby';
const LOBBY_STORAGE_KEY = 'waiting';
const WAITING_TTL_MS = 10 * 60 * 1000; // 10 min sem aviso = registro obsoleto

interface WaitingEntry {
  room: string; // sempre normalizado (minúsculas)
  visibility: RoomVisibility;
  hostNickname: string;
  config: OnlineRoomConfig;
  createdAt: number;
}

export class Lobby extends DurableObject<Env> {
  // ctx e env herdados de DurableObject (protected); storage em this.ctx.
  private async load(): Promise<WaitingEntry[]> {
    return (await this.ctx.storage.get<WaitingEntry[]>(LOBBY_STORAGE_KEY)) ?? [];
  }

  private async save(entries: WaitingEntry[]): Promise<void> {
    if (entries.length === 0) {
      await this.ctx.storage.delete(LOBBY_STORAGE_KEY);
    } else {
      await this.ctx.storage.put(LOBBY_STORAGE_KEY, entries);
    }
  }

  private purgeStale(entries: WaitingEntry[], now: number): WaitingEntry[] {
    return entries.filter((e) => now - e.createdAt <= WAITING_TTL_MS);
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    try {
      if (url.pathname === '/matchmake' && request.method === 'POST') {
        return await this.handleMatchmake(request);
      }
      if (url.pathname === '/room-event' && request.method === 'POST') {
        return await this.handleRoomEvent(request);
      }
      if (url.pathname === '/rooms' && request.method === 'GET') {
        return await this.handleListRooms();
      }
    } catch (err) {
      console.error('Lobby error', url.pathname, err);
      return new Response(JSON.stringify({ error: 'lobby-error' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response('Not Found', { status: 404 });
  }

  /** GET /rooms — salas PÚBLICAS esperando jogador, mais antigas
   *  primeiro. O código vai junto (interno, para o join) — a UI nunca
   *  mostra ele. Salas privadas nunca aparecem aqui. */
  private async handleListRooms(): Promise<Response> {
    const now = Date.now();
    const entries = this.purgeStale(await this.load(), now);
    await this.save(entries);
    const rooms: PublicRoom[] = entries
      .filter((e) => e.visibility === 'public')
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((e) => ({ room: e.room, hostNickname: e.hostNickname, config: e.config, createdAt: e.createdAt }));
    return this.json({ rooms } satisfies ListRoomsResponse);
  }

  private async handleMatchmake(request: Request): Promise<Response> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return this.json({ error: 'bad-request' }, 400);
    }
    if (!isRecord(body)) return this.json({ error: 'bad-request' }, 400);
    const req = body as unknown as MatchmakeRequest;
    const config = normalizeRoomConfig(req.config);
    const exclude = new Set(
      (Array.isArray(req.exclude) ? req.exclude : []).map((r) => normalizeRoomCode(String(r))),
    );
    const now = Date.now();
    let entries = this.purgeStale(await this.load(), now);

    // Heartbeat do criador esperando: renova o registro da sala. Se o
    // registro sumiu (ex.: o room-event do join se perdeu), recria ele
    // com a config e o apelido do heartbeat — o criador está vivo e
    // esperando, então a sala existe de verdade. Sem isso, uma sala
    // pública criada nunca apareceria na lista.
    // Guarda de fase: o cliente novo manda phase: 'waiting' junto; se a
    // fase for outra (ex.: 'finished' na espera de revanche entre
    // rounds, ou depois do fim da partida), o heartbeat não renova nem
    // recria — e remove o registro, se existir: a sala não está esperando
    // jogador novo e não pode ficar na lista como fantasma. Ausência do
    // campo = cliente antigo: aceita (compatibilidade).
    if (typeof req.heartbeatRoom === 'string' && req.heartbeatRoom.trim() !== '') {
      const room = normalizeRoomCode(req.heartbeatRoom);
      const phase = typeof (req as { phase?: unknown }).phase === 'string' ? (req as { phase?: string }).phase : undefined;
      if (phase !== undefined && phase !== 'waiting') {
        entries = entries.filter((e) => e.room !== room);
        await this.save(entries);
        return this.json({ room, mode: 'create', config } satisfies MatchmakeResponse);
      }
      const entry = entries.find((e) => e.room === room);
      if (entry) {
        entry.createdAt = now;
        await this.save(entries);
        return this.json({ room, mode: 'create', config: entry.config } satisfies MatchmakeResponse);
      }
      const hostNickname = typeof req.nickname === 'string' ? req.nickname.trim().slice(0, 20) : '';
      entries.push({ room, visibility: 'public', hostNickname, config, createdAt: now });
      await this.save(entries);
      return this.json({ room, mode: 'create', config } satisfies MatchmakeResponse);
    }

    // Sala livre mais antiga com a MESMA config (e que eu ainda não
    // tentei). A entrada fica na lista: se o 2º jogador não chegar, a
    // sala continua oferecível; quando ele entrar, a sala avisa e sai.
    const match = entries.find((e) => configEquals(e.config, config) && !exclude.has(e.room));
    if (match) {
      await this.save(entries);
      return this.json({ room: match.room, mode: 'join', config: match.config } satisfies MatchmakeResponse);
    }

    // Nenhuma sala livre com essa config: devolve um código novo, SEM
    // registrar no lobby. O registro só acontece quando o criador
    // realmente ENTRAR na sala (o room-event do join registra ela):
    // registrar antes criava sala fantasma na lista — um código sem
    // ninguém dentro, que ninguém consegue entrar (join em sala vazia
    // dá room-not-found) e que só sumia depois do TTL de 10 min.
    let room = '';
    for (let attempt = 0; attempt < 20 && room === ''; attempt++) {
      const candidate = normalizeRoomCode(generateRoomCode());
      if (!entries.some((e) => e.room === candidate)) room = candidate;
    }
    if (room === '') return this.json({ error: 'no-room' }, 503);
    return this.json({ room, mode: 'create', config } satisfies MatchmakeResponse);
  }

  private async handleRoomEvent(request: Request): Promise<Response> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return this.json({ error: 'bad-request' }, 400);
    }
    if (!isRecord(body)) return this.json({ error: 'bad-request' }, 400);
    const event = body as unknown as RoomEvent;
    const room = normalizeRoomCode(String(event.room ?? ''));
    if (room === '') return this.json({ error: 'bad-request' }, 400);
    const now = Date.now();
    let entries = this.purgeStale(await this.load(), now);
    const visibility: RoomVisibility = event.visibility === 'public' ? 'public' : 'private';
    const hostNickname = typeof event.hostNickname === 'string' ? event.hostNickname.trim().slice(0, 20) : '';
    if (visibility !== 'public') {
      // Sala privada: nunca entra na lista (nem no matchmaking).
      entries = entries.filter((e) => e.room !== room);
      await this.save(entries);
      return this.json({ ok: true });
    }
    if (event.players >= 2 || event.phase !== 'waiting') {
      // Encheu ou saiu da espera: não é mais sala livre.
      entries = entries.filter((e) => e.room !== room);
    } else if (event.players === 1) {
      // 1 jogador esperando: registra (ou renova) com a config da sala.
      // Renova o createdAt a cada aviso: a sala segue oferecível
      // enquanto o anfitrião estiver lá (o heartbeat cobre a espera
      // sem eventos).
      const existing = entries.find((e) => e.room === room);
      if (existing) {
        existing.config = normalizeRoomConfig(event.config);
        existing.visibility = 'public';
        existing.hostNickname = hostNickname;
        existing.createdAt = now;
      } else {
        entries.push({ room, visibility: 'public', hostNickname, config: normalizeRoomConfig(event.config), createdAt: now });
      }
    } else {
      // 0 jogadores: sala vazia, some da lista.
      entries = entries.filter((e) => e.room !== room);
    }
    await this.save(entries);
    return this.json({ ok: true });
  }

  private json(value: unknown, status = 200): Response {
    return new Response(JSON.stringify(value), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

/** Devolve a resposta com os headers de CORS do /matchmake (o jogo chama
 *  esse endpoint por fetch, de outra origem — sem eles o navegador
 *  bloqueia a resposta). */
function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) headers.set(k, v);
  return new Response(response.body, { status: response.status, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // Partida rápida: POST /matchmake vai para o lobby (Durable Object
    // singleton). Preflight do navegador respondido aqui mesmo.
    if (url.pathname === '/matchmake') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }
      if (request.method === 'POST') {
        const id = env.Lobby.idFromName(LOBBY_NAME);
        const stub = env.Lobby.get(id);
        return withCors(await stub.fetch(request));
      }
      return new Response('Method Not Allowed', { status: 405 });
    }
    // Navegador de salas: GET /rooms lista as salas públicas esperando
    // (vai para o lobby). Preflight do navegador respondido aqui mesmo.
    if (url.pathname === '/rooms') {
      if (request.method === 'OPTIONS') {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
      }
      if (request.method === 'GET') {
        const id = env.Lobby.idFromName(LOBBY_NAME);
        const stub = env.Lobby.get(id);
        return withCors(await stub.fetch(request));
      }
      return new Response('Method Not Allowed', { status: 405 });
    }
    // A caixa do código não pode mudar a sala: "GUTK" e "gutk" têm que
    // cair no mesmo Durable Object. Reescreve o trecho da sala na URL
    // para minúsculas antes de rotear (o cliente também normaliza).
    const parts = url.pathname.split('/').filter(Boolean);
    if (parts.length >= 3 && parts[0] === 'parties' && parts[1] === 'race-room') {
      const normalized = normalizeRoomCode(decodeURIComponent(parts[2]));
      if (normalized !== parts[2]) {
        const rewritten = new URL(request.url);
        rewritten.pathname = `/${parts[0]}/${parts[1]}/${encodeURIComponent(normalized)}${parts.length > 3 ? `/${parts.slice(3).join('/')}` : ''}`;
        return (await routePartykitRequest(new Request(rewritten, request), env)) ?? new Response('Not Found', { status: 404 });
      }
    }
    const routed = await routePartykitRequest(request, env);
    if (routed) return routed;
    if (url.pathname === '/' || url.pathname === '/healthz') {
      return new Response('preco-da-ordem-rooms ok', { status: 200 });
    }
    return new Response('Not Found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
