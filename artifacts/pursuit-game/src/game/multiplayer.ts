/**
 * Cliente da corrida 1v1 ao vivo (Cloudflare PartyServer).
 *
 * Espelha o protocolo de `party/src/protocol.ts` — se mudar algo lá,
 * mudar aqui também. O servidor (`party/`) é a única fonte de verdade
 * sobre sala/largada/resultado; este módulo só transporta mensagens e
 * interpola a posição do oponente.
 *
 * Host do Worker: variável de build `VITE_MULTIPLAYER_HOST` (só o domínio,
 * ex. `preco-da-ordem-rooms.<sub>.workers.dev`). Em dev, sem variável,
 * aponta para o Worker local (`localhost:8787`). Em produção sem variável,
 * o online fica indisponível (o lobby avisa) em vez de tentar conectar
 * num host inexistente.
 */
import PartySocket from 'partysocket';
import type { Player, PlayerState } from './types';

// Configuração da sala, escolhida pelo CRIADOR no painel de corrida
// (Melhor de 1/2/3, drone sim/não, checkpoints sim/não). Espelha
// `party/src/protocol.ts` — se mudar lá, mudar aqui também.
export interface OnlineRoomConfig {
  rounds: 1 | 2 | 3;
  droneEnabled: boolean;
  checkpointsEnabled: boolean;
}

// Padrão quando a sala não traz config (ex.: Worker antigo).
export const DEFAULT_ONLINE_RACE_CONFIG: OnlineRoomConfig = {
  rounds: 1,
  droneEnabled: true,
  checkpointsEnabled: true,
};

/** Valida uma config vinda do servidor; qualquer valor fora do esperado
 *  volta para o padrão, sem quebrar a sala. */
export function normalizeRoomConfig(value: unknown): OnlineRoomConfig {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ...DEFAULT_ONLINE_RACE_CONFIG };
  }
  const v = value as Record<string, unknown>;
  const rounds = v.rounds === 2 || v.rounds === 3 ? v.rounds : 1;
  return {
    rounds,
    droneEnabled: typeof v.droneEnabled === 'boolean' ? v.droneEnabled : true,
    checkpointsEnabled: typeof v.checkpointsEnabled === 'boolean' ? v.checkpointsEnabled : true,
  };
}

export const ONLINE_COUNTDOWN_MS = 4000;
export const ONLINE_SNAPSHOT_HZ = 15;
// Atraso de renderização do oponente: interpola snapshots de 100 ms atrás
// para esconder o jitter da rede.
export const ONLINE_RENDER_DELAY_MS = 45;
// Sem snapshot por mais que isso, o oponente é considerado travado.
export const ONLINE_OPPONENT_STALE_MS = 700;
// Salto de posição acima disso é respawn/morte: teleporta em vez de deslizar.
export const ONLINE_TELEPORT_PX = 500;
// Se o oponente já terminou e eu não terminar neste prazo, desisto.
export const ONLINE_OPPONENT_FINISH_TIMEOUT_MS = 90_000;

export type PlayerSlot = 1 | 2;
export type RoomPhase = 'waiting' | 'countdown' | 'racing' | 'finished';

/** Visibilidade da sala: pública aparece na lista; privada só com código. */
export type RoomVisibility = 'public' | 'private';

/** Uma sala pública esperando jogador, como o GET /rooms devolve. O
 *  `room` é o código interno (para o join) — a UI nunca mostra ele. */
export interface PublicRoom {
  room: string;
  hostNickname: string;
  config: OnlineRoomConfig;
  createdAt: number;
}

/**
 * Navegador de salas: lista as salas públicas esperando jogador
 * (GET /rooms). Devolve os cards na ordem do servidor (mais antigas
 * primeiro); resposta inválida vira lista vazia, nunca quebra o painel.
 */
export async function listPublicRooms(host: string): Promise<PublicRoom[]> {
  const protocol = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https';
  const res = await fetch(`${protocol}://${host}/rooms`);
  if (!res.ok) throw new Error(`rooms ${res.status}`);
  const data = (await res.json()) as { rooms?: unknown };
  if (!Array.isArray(data.rooms)) return [];
  const rooms: PublicRoom[] = [];
  for (const item of data.rooms) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) continue;
    const r = item as Record<string, unknown>;
    if (typeof r.room !== 'string' || r.room.trim() === '') continue;
    rooms.push({
      room: normalizeRoomCode(r.room),
      hostNickname: typeof r.hostNickname === 'string' ? r.hostNickname.trim().slice(0, 20) : 'Oponente',
      config: normalizeRoomConfig(r.config),
      createdAt: typeof r.createdAt === 'number' && Number.isFinite(r.createdAt) ? r.createdAt : 0,
    });
  }
  return rooms;
}

export interface RaceSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  onGround: boolean;
  state: PlayerState;
  health: number;
  checkpointX: number;
  /** Relógio da corrida do remetente (ms desde a largada). */
  t: number;
  // Pose — sem estes campos o rival rolando aparecia com o sprite errado
  // (agachado pequeno): o drawPlayer decide o rolamento por
  // autoRoll/isRolling/rollTimer, não pelo state. Opcionais para
  // compatibilidade com cliente antigo (advanceRemotePlayer deriva do state).
  isRolling?: boolean;
  autoRoll?: boolean;
  rollTimer?: number;
  landingCrouch?: boolean;
  isCrouching?: boolean;
  isSideFlipping?: boolean;
  sideFlipTimer?: number;
  wallFlipTimer?: number;
  touchingLadder?: boolean;
  isWallRunning?: boolean;
  wallSide?: 'left' | 'right' | null;
  isWallClimbUp?: boolean;
  isWallHanging?: boolean;
  wallClimbTimer?: number;
  wallClimbAdjustedDuration?: number;
  wallX?: number;
  wallTopY?: number;
  kongVaultPhase?: 'start' | 'air' | null;
  kongVaultIsObstacle?: boolean;
  animFrame?: number;
  invincible?: boolean;
}

export interface RoundResultPayload {
  winnerSlot: PlayerSlot;
  times: Record<PlayerSlot, number | null>;
  reason: 'finish' | 'walkover';
  dnfSlots: PlayerSlot[];
}

export interface JoinedPayload {
  slot: PlayerSlot;
  room: string;
  opponent: { nickname: string; slot: PlayerSlot } | null;
  phase: RoomPhase;
  startsAt: number | null;
  youFinished: boolean;
  lastResult: RoundResultPayload | null;
  /** Config da sala, definida pelo criador (quem entra aplica ela). */
  config: OnlineRoomConfig;
}

export interface OnlineRaceHandlers {
  onJoined(payload: JoinedPayload): void;
  onOpponentJoined(nickname: string, slot: PlayerSlot): void;
  onCountdown(startsAt: number, rematch: boolean): void;
  onSnapshot(slot: PlayerSlot, snapshot: RaceSnapshot): void;
  onOpponentFinished(slot: PlayerSlot, timeMs: number | null, dnf: boolean): void;
  onRoundResult(result: RoundResultPayload): void;
  onOpponentLeft(slot: PlayerSlot): void;
  onError(code: string, message: string): void;
  /** Conexão caiu; o PartySocket tenta reconectar sozinho. */
  onConnectionLost(): void;
  onReconnected(): void;
}

export function getMultiplayerHost(): string {
  const env = (import.meta.env.VITE_MULTIPLAYER_HOST as string | undefined)?.trim() ?? '';
  if (env) return env.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  if (import.meta.env.DEV) return 'localhost:8787';
  return '';
}

export function isOnlineConfigured(): boolean {
  return getMultiplayerHost().length > 0;
}

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ'; // sem I e O, para não confundir

export function generateRoomCode(): string {
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 4; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => ROOM_CODE_ALPHABET[b % ROOM_CODE_ALPHABET.length]).join('');
}

/** Código da sala normalizado: minúsculas, sem espaços. Espelha
 *  `party/src/protocol.ts` — a caixa não pode mudar a sala, porque o
 *  `idFromName` do Durable Object é sensível a ela. A exibição continua
 *  em maiúsculas; só a conexão usa o código normalizado. */
export function normalizeRoomCode(code: string): string {
  return code.trim().toLowerCase();
}

/**
 * Partida rápida: pede ao servidor (POST /matchmake) uma sala livre com
 * a minha config. Devolve o código interno da sala (invisível no jogo)
 * e se eu crio ela (sou o 1º) ou entro nela (sou o 2º). `exclude` lista
 * salas que já tentei e falharam (cheia / não encontrada); `heartbeatRoom`
 * só renova (ou recria, se perdido) o registro da sala que eu criei e
 * ainda estou esperando — nesse caso `nickname` vira o anfitrião da
 * lista. O /matchmake 'create' NÃO registra a sala no lobby: ela só
 * entra na lista quando eu realmente conectar nela.
 */
export async function requestQuickPlay(
  host: string,
  config: OnlineRoomConfig,
  opts?: { exclude?: string[]; heartbeatRoom?: string; nickname?: string; phase?: RoomPhase },
): Promise<{ room: string; mode: 'create' | 'join'; config: OnlineRoomConfig }> {
  const protocol = host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https';
  const res = await fetch(`${protocol}://${host}/matchmake`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      config,
      ...(opts?.exclude && opts.exclude.length > 0 ? { exclude: opts.exclude } : {}),
      ...(opts?.heartbeatRoom ? { heartbeatRoom: opts.heartbeatRoom } : {}),
      ...(opts?.nickname ? { nickname: opts.nickname } : {}),
      ...(opts?.phase ? { phase: opts.phase } : {}),
    }),
  });
  if (!res.ok) throw new Error(`matchmake ${res.status}`);
  const data = (await res.json()) as { room?: unknown; mode?: unknown; config?: unknown };
  if (typeof data.room !== 'string' || (data.mode !== 'create' && data.mode !== 'join')) {
    throw new Error('matchmake: resposta inválida');
  }
  return { room: data.room, mode: data.mode, config: normalizeRoomConfig(data.config) };
}

export function createPlayerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * WebSocket da sala. Usa PartySocket (reconecta sozinho e enfileira
 * mensagens enviadas offline). O `playerId` estável faz o servidor
 * reanexar a mesma vaga quando a conexão cai e volta.
 */
export class OnlineRaceClient {
  readonly roomCode: string;
  readonly nickname: string;
  readonly playerId: string;
  slot: PlayerSlot | null = null;

  private socket: PartySocket | null = null;
  private readonly host: string;
  private readonly mode: 'create' | 'join';
  private readonly handlers: OnlineRaceHandlers;
  /** Config da sala — só quem CRIA manda; quem entra recebe do servidor. */
  private readonly config: OnlineRoomConfig | null;
  /** Visibilidade da sala — só quem CRIA manda (pública vai para a
   *  lista, privada só com código); sem ela, privada. */
  private readonly visibility: RoomVisibility;
  private openedCount = 0;
  private closed = false;

  constructor(
    host: string,
    roomCode: string,
    nickname: string,
    playerId: string,
    mode: 'create' | 'join',
    handlers: OnlineRaceHandlers,
    config?: OnlineRoomConfig | null,
    visibility?: RoomVisibility,
  ) {
    this.host = host;
    // Exibição sempre em maiúsculas (é como o código é gerado); a
    // conexão usa normalizeRoomCode (minúsculas), então a caixa não muda a sala.
    this.roomCode = roomCode.toUpperCase();
    this.nickname = nickname;
    this.playerId = playerId;
    this.mode = mode;
    this.handlers = handlers;
    this.config = config ?? null;
    this.visibility = visibility === 'public' ? 'public' : 'private';
  }

  connect(): void {
    const socket = new PartySocket({
      host: this.host,
      party: 'race-room',
      // Código normalizado: "GUTK" e "gutk" conectam na mesma sala.
      room: normalizeRoomCode(this.roomCode),
      protocol: this.host.startsWith('localhost') || this.host.startsWith('127.0.0.1')
        ? 'ws'
        : 'wss',
    });
    this.socket = socket;
    socket.addEventListener('open', () => {
      this.openedCount += 1;
      if (this.openedCount > 1) this.handlers.onReconnected();
      // (Re)envia o join: no 1º open ele vai junto com o ready (o
      // PartySocket enfileira até abrir); num reconnect, reanexa a vaga.
      // Quem cria manda a config e a visibilidade da sala junto; quem
      // entra não manda nada.
      this.send({
        type: 'join',
        nickname: this.nickname,
        playerId: this.playerId,
        mode: this.mode,
        ...(this.mode === 'create' && this.config ? { config: this.config } : {}),
        ...(this.mode === 'create' ? { visibility: this.visibility } : {}),
      });
      this.send({ type: 'ready' });
    });
    socket.addEventListener('message', (event) => {
      const data = (event as MessageEvent).data;
      if (typeof data !== 'string') return;
      let parsed: unknown;
      try {
        parsed = JSON.parse(data);
      } catch {
        return;
      }
      if (!isRecord(parsed) || typeof parsed.type !== 'string') return;
      const msg = parsed as Record<string, unknown>;
      switch (msg.type) {
        case 'joined':
          this.slot = msg.slot as PlayerSlot;
          this.handlers.onJoined(msg as unknown as JoinedPayload);
          break;
        case 'opponent-joined':
          this.handlers.onOpponentJoined(msg.nickname as string, msg.slot as PlayerSlot);
          break;
        case 'countdown':
          this.handlers.onCountdown(msg.startsAt as number, msg.rematch as boolean);
          break;
        case 'snapshot':
          this.handlers.onSnapshot(msg.slot as PlayerSlot, msg.snapshot as RaceSnapshot);
          break;
        case 'opponent-finished':
          this.handlers.onOpponentFinished(msg.slot as PlayerSlot, (msg.timeMs as number | null) ?? null, msg.dnf === true);
          break;
        case 'round-result':
          this.handlers.onRoundResult(msg as unknown as RoundResultPayload);
          break;
        case 'opponent-left':
          this.handlers.onOpponentLeft(msg.slot as PlayerSlot);
          break;
        case 'error':
          this.handlers.onError(String(msg.code ?? 'unknown'), String(msg.message ?? 'Erro na sala.'));
          break;
        default:
          break;
      }
    });
    socket.addEventListener('close', () => {
      if (!this.closed) this.handlers.onConnectionLost();
    });
    socket.addEventListener('error', () => {
      // O 'close' seguinte já avisa a UI; erro sozinho não faz nada.
    });
  }

  private send(payload: Record<string, unknown>): void {
    if (this.closed || !this.socket) return;
    try {
      this.socket.send(JSON.stringify(payload));
    } catch {
      // Socket fechado: o PartySocket enfileira e reenvia ao reconectar.
    }
  }

  sendSnapshot(snapshot: RaceSnapshot): void {
    this.send({ type: 'snapshot', snapshot });
  }

  sendFinish(timeMs: number | null, dnf = false): void {
    this.send({ type: 'finish', timeMs, dnf });
  }

  sendRematch(): void {
    this.send({ type: 'rematch' });
  }

  close(): void {
    this.closed = true;
    try {
      this.socket?.close();
    } catch {
      /* ignore */
    }
    this.socket = null;
  }
}

/**
 * Interpola os snapshots do oponente para desenhar ele andando suave, em
 * vez de teleportar a cada pacote (~15 Hz).
 *
 * A interpolação usa o relógio `t` que vem DENTRO do snapshot (ms da
 * corrida do remetente), não a hora de chegada do pacote: assim um atraso
 * ou uma rajada na rede não vira "fast-forward" — o oponente anda sempre
 * na velocidade real dele, 100 ms atrás do relógio dele. O relógio de
 * renderização avança em tempo real (performance.now) e nunca corre atrás
 * dos pacotes: se ficar mais de 1 s atrás do remetente, ele salta para
 * perto do snapshot mais novo (um teleporte só, em vez de um disparo).
 * Saltos grandes de posição entre dois snapshots seguidos (respawn/morte)
 * também teleportam direto, em vez de deslizar rápido pelo mapa.
 */
export class OpponentInterpolator {
  private buf: { snap: RaceSnapshot; at: number }[] = [];
  /** Relógio de renderização, no relógio `t` do remetente. */
  private renderT: number | null = null;
  private lastNowMs: number | null = null;

  push(snap: RaceSnapshot, nowMs: number): void {
    // Pacote fora de ordem ou duplicado (chegou depois de um mais novo):
    // ignora, senão o relógio de renderização andaria para trás.
    const last = this.buf[this.buf.length - 1];
    if (last && snap.t <= last.snap.t) return;
    this.buf.push({ snap, at: nowMs });
    while (this.buf.length > 24) this.buf.shift();
    while (this.buf.length > 2 && this.buf[0].at < nowMs - 1000) this.buf.shift();
  }

  reset(): void {
    this.buf = [];
    this.renderT = null;
    this.lastNowMs = null;
  }

  get last(): RaceSnapshot | null {
    return this.buf.length > 0 ? this.buf[this.buf.length - 1].snap : null;
  }

  get lastAt(): number | null {
    return this.buf.length > 0 ? this.buf[this.buf.length - 1].at : null;
  }

  get hasData(): boolean {
    return this.buf.length > 0;
  }

  sample(nowMs: number): RaceSnapshot | null {
    if (this.buf.length === 0) return null;
    const newest = this.buf[this.buf.length - 1].snap;

    // Avança o relógio de renderização em tempo real, nunca mais rápido
    // que os pacotes: ele fica sempre ONLINE_RENDER_DELAY_MS atrás do
    // snapshot mais novo.
    const dtMs = this.lastNowMs === null ? 0 : Math.max(0, Math.min(250, nowMs - this.lastNowMs));
    this.lastNowMs = nowMs;
    if (this.renderT === null) {
      this.renderT = newest.t - ONLINE_RENDER_DELAY_MS;
    } else {
      this.renderT += dtMs;
      const newestTarget = newest.t - ONLINE_RENDER_DELAY_MS;
      // Pode passar um pouco do snapshot mais novo: a extrapolação
      // curta abaixo compensa o atraso de rede, para a distância
      // entre os dois ser a mesma nas duas telas.
      if (this.renderT > newest.t + 90) this.renderT = newest.t + 90;
      // Atrasei demais (rede travou e voltou em rajada): salta o relógio
      // para perto do mais novo em vez de disparar o oponente para alcançar.
      if (this.renderT < newest.t - 1200) this.renderT = newestTarget;
    }
    const target = this.renderT;

    // Descarta o que já passou (mantém o par que cerca o alvo).
    while (this.buf.length > 1 && this.buf[1].snap.t <= target) this.buf.shift();

    if (this.buf.length === 1 || target <= this.buf[0].snap.t) return this.buf[0].snap;
    if (target >= newest.t) {
      // Extrapolação curta pela velocidade (vx/vy em px por passo de
      // 60 Hz), teto de 90 ms — sem isso o rival aparece sempre
      // atrás da posição real dele e as telas discordam da distância.
      const steps = Math.min(90, target - newest.t) / (1000 / 60);
      return {
        ...newest,
        x: newest.x + newest.vx * steps,
        y: newest.onGround ? newest.y : newest.y + newest.vy * steps,
      };
    }
    for (let i = 0; i < this.buf.length - 1; i++) {
      const a = this.buf[i];
      const b = this.buf[i + 1];
      if (target >= a.snap.t && target <= b.snap.t) {
        // Salto grande de posição (respawn/morte): teleporta direto.
        if (Math.abs(b.snap.x - a.snap.x) > ONLINE_TELEPORT_PX || Math.abs(b.snap.y - a.snap.y) > ONLINE_TELEPORT_PX) {
          return b.snap;
        }
        const f = b.snap.t === a.snap.t ? 0 : (target - a.snap.t) / (b.snap.t - a.snap.t);
        return {
          ...b.snap,
          x: a.snap.x + (b.snap.x - a.snap.x) * f,
          y: a.snap.y + (b.snap.y - a.snap.y) * f,
          vx: b.snap.vx,
          vy: b.snap.vy,
        };
      }
    }
    return newest;
  }
}

/**
 * Aplica um snapshot interpolado ao jogador-rival (racePlayerRef) e avança
 * a animação dele. O rival online NUNCA passa por stepGhostPlayer / IA:
 * a posição vem da rede, a física roda no computador do oponente.
 */
export function advanceRemotePlayer(player: Player, snap: RaceSnapshot, dt: number): void {
  const prevState = player.state;
  player.x = snap.x;
  player.y = snap.y;
  player.vx = snap.vx;
  player.vy = snap.vy;
  player.facingRight = snap.facingRight;
  player.onGround = snap.onGround;
  player.state = snap.state;
  player.health = snap.health;
  // Pose: o drawPlayer decide vários sprites por flags/timers, não pelo
  // state sozinho. Sem sincronizar, o rival rolando caía no sprite
  // agachado pequeno (região 'jump' do atlas) em vez da folha de rolamento.
  // Cliente antigo não manda os campos: deriva do state e anima o timer
  // localmente (durações iguais às do physics: rolamento 300, side flip
  // 640, wall flip 520).
  player.isRolling = snap.isRolling ?? snap.state === 'roll';
  player.autoRoll = snap.autoRoll ?? snap.state === 'roll';
  if (typeof snap.rollTimer === 'number') {
    player.rollTimer = snap.rollTimer;
  } else if (snap.state === 'roll') {
    player.rollTimer = prevState === 'roll'
      ? (player.rollTimer - dt <= 0 ? 300 : player.rollTimer - dt)
      : 300;
  } else {
    player.rollTimer = 0;
  }
  player.landingCrouch = snap.landingCrouch ?? false;
  player.isCrouching = snap.isCrouching ?? false;
  player.isSideFlipping = snap.isSideFlipping ?? snap.state === 'sideflip';
  if (typeof snap.sideFlipTimer === 'number') {
    player.sideFlipTimer = snap.sideFlipTimer;
  } else if (player.isSideFlipping) {
    player.sideFlipTimer = prevState === 'sideflip'
      ? Math.max(0, player.sideFlipTimer - dt)
      : 640;
  } else {
    player.sideFlipTimer = 0;
  }
  if (typeof snap.wallFlipTimer === 'number') {
    player.wallFlipTimer = snap.wallFlipTimer;
  } else if (snap.state === 'wallflip') {
    player.wallFlipTimer = prevState === 'wallflip'
      ? Math.max(0, player.wallFlipTimer - dt)
      : 520;
  } else {
    player.wallFlipTimer = 0;
  }
  player.touchingLadder = snap.touchingLadder ?? snap.state === 'climb';
  player.isWallRunning = snap.isWallRunning ?? snap.state === 'wallrun';
  if (snap.wallSide !== undefined) player.wallSide = snap.wallSide;
  player.isWallClimbUp = snap.isWallClimbUp ?? snap.state === 'wallclimb';
  player.isWallHanging = snap.isWallHanging ?? false;
  if (typeof snap.wallClimbTimer === 'number') player.wallClimbTimer = snap.wallClimbTimer;
  if (typeof snap.wallClimbAdjustedDuration === 'number') {
    player.wallClimbAdjustedDuration = snap.wallClimbAdjustedDuration;
  }
  if (typeof snap.wallX === 'number') player.wallX = snap.wallX;
  if (typeof snap.wallTopY === 'number') player.wallTopY = snap.wallTopY;
  // Invencibilidade do rival: vem do remetente e, se o cliente for
  // antigo, o timer local garante o fim do piscar (antes o drone local
  // marcava o rival como invencível e ninguém descontava o timer —
  // piscava verde para sempre depois do primeiro dano).
  if (typeof snap.invincible === 'boolean') {
    player.invincible = snap.invincible;
    if (snap.invincible && player.invincibleTimer <= 0) player.invincibleTimer = 1200;
  } else if (player.invincible) {
    player.invincibleTimer -= dt;
    if (player.invincibleTimer <= 0) player.invincible = false;
  }
  player.kongVaultPhase = snap.kongVaultPhase ?? null;
  player.kongVaultIsObstacle = snap.kongVaultIsObstacle ?? false;
  // Animação: frame do remetente quando vem; senão mesmo avanço que
  // updatePlayer faz (80 ms/frame) na corrida e no wall run.
  if (typeof snap.animFrame === 'number') {
    player.animFrame = snap.animFrame;
  } else if ((player.state === 'run' && player.onGround) || player.state === 'wallrun') {
    player.animTimer += dt;
    if (player.animTimer > 80) {
      player.animTimer = 0;
      player.animFrame = (player.animFrame + 1) % 8;
    }
  } else if (player.state === 'idle') {
    player.animFrame = 0;
    player.animTimer = 0;
  }
}
