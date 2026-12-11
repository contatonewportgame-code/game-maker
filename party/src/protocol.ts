/**
 * Protocolo da corrida 1v1 ao vivo — FONTE CANÔNICA.
 *
 * O cliente (artifacts/pursuit-game/src/game/multiplayer.ts) espelha estes
 * tipos. Se mudar algo aqui, mudar lá também — não há import compartilhado
 * entre o Worker (npm) e o jogo (pnpm workspace).
 *
 * Sala = 1 Durable Object (RaceRoom) por código de 4 letras, no máximo
 * 2 jogadores. O servidor NÃO simula física: ele só retransmite snapshots,
 * sincroniza a largada e arbitra o resultado (quem terminou, W.O.).
 */

// Configuração da sala, escolhida pelo CRIADOR no painel de corrida
// (Melhor de 1/2/3, drone sim/não, checkpoints sim/não) e enviada ao
// segundo jogador quando ele entra. O servidor só guarda e repassa —
// nunca inventa uma config própria.
export interface OnlineRoomConfig {
  rounds: 1 | 2 | 3;
  droneEnabled: boolean;
  checkpointsEnabled: boolean;
}

// Padrão quando o criador não manda config (ex.: cliente antigo em cache).
export const DEFAULT_ONLINE_RACE_CONFIG: OnlineRoomConfig = {
  rounds: 1,
  droneEnabled: true,
  checkpointsEnabled: true,
};

/** Valida uma config vinda do cliente; qualquer valor fora do esperado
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

// ── Navegador de salas (server browser) ─────────────────────────────────
// A partida rápida automática virou lista: o jogador vê as salas
// públicas esperando e escolhe em qual entrar. O código da sala continua
// existindo internamente (o cliente conecta por ele), mas só aparece para
// salas PRIVADAS. O lobby (Durable Object `Lobby`, em server.ts) guarda
// só as salas públicas com 1 jogador esperando, com visibilidade,
// anfitrião e config de cada uma. O /matchmake continua existindo para o
// heartbeat do criador esperando e compatibilidade — a UI nova usa /rooms.

/** Visibilidade da sala: pública aparece na lista; privada só com código. */
export type RoomVisibility = 'public' | 'private';

/** Uma sala pública esperando jogador, como a lista devolve. O `room`
 *  (código interno) vai junto para o join — a UI nunca mostra ele. */
export interface PublicRoom {
  room: string;
  hostNickname: string;
  config: OnlineRoomConfig;
  createdAt: number;
}

/** GET /rooms — lista as salas públicas esperando jogador. */
export interface ListRoomsResponse {
  rooms: PublicRoom[];
}

/** Aviso da sala ao lobby (POST /room-event): quando a sala enche, sai da
 *  fase de espera ou esvazia, o lobby tira ela da lista de salas livres. */
export interface RoomEvent {
  room: string;
  players: number;
  phase: RoomPhase;
  config: OnlineRoomConfig;
  /** Só salas públicas entram na lista; privada nunca aparece. */
  visibility: RoomVisibility;
  /** Apelido do anfitrião (1º jogador da sala). */
  hostNickname: string;
}

// ── Partida rápida (matchmaking) ────────────────────────────────────────
// O código da sala continua existindo internamente (o cliente conecta na
// sala por ele), mas o jogador não vê nem digita: o matchmaking devolve o
// código da sala livre. O lobby (Durable Object `Lobby`, em server.ts)
// guarda só as salas públicas com 1 jogador esperando, com a config
// delas. A UI nova usa /rooms (navegador de salas); o /matchmake fica
// para o heartbeat do criador esperando e compatibilidade.

/** Código da sala normalizado: minúsculas, sem espaços. A caixa não pode
 *  mudar a sala — `idFromName` do Durable Object é sensível a ela, então
 *  "GUTK" e "gutk" seriam DOs diferentes. Cliente e servidor normalizam
 *  antes de conectar/rotear; a exibição continua em maiúsculas. */
export function normalizeRoomCode(code: string): string {
  return code.trim().toLowerCase();
}

/** Duas configs são iguais quando Melhor de N, drone e checkpoints batem:
 *  só entra na sala de outro quem escolheu exatamente a mesma config. */
export function configEquals(a: OnlineRoomConfig, b: OnlineRoomConfig): boolean {
  return a.rounds === b.rounds && a.droneEnabled === b.droneEnabled && a.checkpointsEnabled === b.checkpointsEnabled;
}

/** POST /matchmake — pede uma sala livre com a minha config. */
export interface MatchmakeRequest {
  config: OnlineRoomConfig;
  /** Salas que já tentei e falharam (cheia / não encontrada): pular elas. */
  exclude?: string[];
  /** Sou o criador de uma sala esperando e ainda estou lá: renova o
   *  registro dela (e recria, se ele se perdeu — com a config e o
   *  apelido deste request), sem criar outra nem me colocar em outra
   *  sala. */
  heartbeatRoom?: string;
  /** Apelido de quem pede (vira o anfitrião se criar sala pública). */
  nickname?: string;
  /** Fase da sala no heartbeat: o lobby só (re)cria o registro quando
   *  a fase é 'waiting'; com outra fase, o registro é removido, se
   *  existir. Sem isso, um heartbeat disparado fora da espera (ex.:
   *  espera de revanche entre rounds, ou reconnect depois do fim)
   *  recriava a sala na lista como fantasma — ela já tem 2 jogadores
   *  ou a partida acabou, e ninguém consegue entrar nela. Cliente
   *  antigo não manda o campo: ausência = 'waiting' (compat). */
  phase?: RoomPhase;
}

/** Resposta do /matchmake: a sala (código interno, invisível no jogo) e
 *  se eu crio ela (sou o 1º) ou entro nela (sou o 2º). */
export interface MatchmakeResponse {
  room: string;
  mode: 'create' | 'join';
  config: OnlineRoomConfig;
}

// Tempo entre "os dois prontos" e a largada, em ms.
export const ONLINE_COUNTDOWN_MS = 4000;

// Frequência de envio de snapshots (posições) por cliente.
export const ONLINE_SNAPSHOT_HZ = 15;

// Se o oponente já terminou e eu não terminar neste prazo, meu cliente
// envia finish com dnf — sem isso uma partida travaria para sempre.
export const ONLINE_OPPONENT_FINISH_TIMEOUT_MS = 90_000;

export type PlayerSlot = 1 | 2;

export type RoomPhase = 'waiting' | 'countdown' | 'racing' | 'finished';

export type PlayerStateName =
  | 'idle'
  | 'run'
  | 'jump'
  | 'fall'
  | 'roll'
  | 'divejump'
  | 'climb'
  | 'wallrun'
  | 'wallflip'
  | 'wallclimb'
  | 'sideflip'
  | 'hurt'
  | 'dead';

/** Posição/estado do jogador num instante da corrida. `t` é o relógio da
 *  corrida do remetente (ms desde a largada, igual a gs.time no cliente). */
export interface RaceSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingRight: boolean;
  onGround: boolean;
  state: PlayerStateName;
  health: number;
  checkpointX: number;
  t: number;
  // Pose (opcional, compatível com cliente antigo): o servidor só repassa
  // o snapshot; quem desenha o rival usa estas flags/timers para escolher
  // o sprite (rolamento, side flip, escada, kong vault etc.).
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
}

export type ClientMessage =
  | { type: 'join'; nickname: string; playerId: string; mode: 'create' | 'join'; config?: OnlineRoomConfig; visibility?: RoomVisibility }
  | { type: 'ready' }
  | { type: 'snapshot'; snapshot: RaceSnapshot }
  | { type: 'finish'; timeMs: number | null; dnf?: boolean }
  | { type: 'rematch' };

export interface RoundResultPayload {
  winnerSlot: PlayerSlot;
  times: Record<PlayerSlot, number | null>;
  reason: 'finish' | 'walkover';
  dnfSlots: PlayerSlot[];
}

export type ServerMessage =
  | { type: 'hello'; room: string }
  | {
      type: 'joined';
      slot: PlayerSlot;
      room: string;
      opponent: { nickname: string; slot: PlayerSlot } | null;
      phase: RoomPhase;
      startsAt: number | null;
      youFinished: boolean;
      lastResult: RoundResultPayload | null;
      /** Config da sala, definida pelo criador (o segundo jogador aplica ela). */
      config: OnlineRoomConfig;
    }
  | { type: 'opponent-joined'; nickname: string; slot: PlayerSlot }
  | { type: 'countdown'; startsAt: number; rematch: boolean }
  | { type: 'snapshot'; slot: PlayerSlot; snapshot: RaceSnapshot }
  | { type: 'opponent-finished'; slot: PlayerSlot; timeMs: number | null; dnf: boolean }
  | ({ type: 'round-result' } & RoundResultPayload)
  | { type: 'opponent-left'; slot: PlayerSlot }
  | {
      type: 'error';
      code: 'room-full' | 'room-not-found' | 'room-exists' | 'bad-join' | 'bad-message';
      message: string;
    };
