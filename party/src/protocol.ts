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
}

export type ClientMessage =
  | { type: 'join'; nickname: string; playerId: string; mode: 'create' | 'join'; config?: OnlineRoomConfig }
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
