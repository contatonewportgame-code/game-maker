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

// Configuração travada da corrida online (fase 1): igual à do ranking do
// modo história — Melhor de 1, drone sim, checkpoints sim.
export const ONLINE_RACE_CONFIG = {
  rounds: 1,
  droneEnabled: true,
  checkpointsEnabled: true,
} as const;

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
  | { type: 'join'; nickname: string; playerId: string; mode: 'create' | 'join' }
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
