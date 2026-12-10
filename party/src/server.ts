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
import { routePartykitRequest, Server } from 'partyserver';
import type { Connection, WSMessage } from 'partyserver';
import {
  DEFAULT_ONLINE_RACE_CONFIG,
  ONLINE_COUNTDOWN_MS,
  normalizeRoomConfig,
  type ClientMessage,
  type OnlineRoomConfig,
  type PlayerSlot,
  type RaceSnapshot,
  type RoomPhase,
  type RoundResultPayload,
  type ServerMessage,
} from './protocol';

type Env = {
  RaceRoom: DurableObjectNamespace<RaceRoom>;
};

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
}

const STORAGE_KEY = 'room';

function freshState(): RoomState {
  return { phase: 'waiting', players: [], startsAt: null, firstFinishAt: null, lastResult: null, config: { ...DEFAULT_ONLINE_RACE_CONFIG } };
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
  }

  private async save(): Promise<void> {
    if (this.state.players.length === 0) {
      await this.ctx.storage.delete(STORAGE_KEY);
      this.state = freshState();
      return;
    }
    await this.ctx.storage.put(STORAGE_KEY, this.state);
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
      // Quem cria define a config da sala (Melhor de 1/2/3, drone,
      // checkpoints); quem entra recebe ela no 'joined' e aplica.
      if (mode === 'create') {
        this.state.config = normalizeRoomConfig((msg as { config?: unknown }).config);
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
      this.send(sender, {
        type: 'joined',
        slot,
        room: this.name,
        opponent: null,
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const routed = await routePartykitRequest(request, env);
    if (routed) return routed;
    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '/healthz') {
      return new Response('preco-da-ordem-rooms ok', { status: 200 });
    }
    return new Response('Not Found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
