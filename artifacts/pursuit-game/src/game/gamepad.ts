// ── Controle USB / gamepad ────────────────────────────────────────────────
// Alimenta o MESMO estado de teclas do teclado/celular (Keys + bordas
// "just pressed"), sem duplicar lógica de gameplay. Mapeamento pensado no
// controle estilo PlayStation do Cris (PS2/PS3 e genéricos USB):
//
//   direcional / analógico esquerdo = setas ←→↑↓
//   ✕ (cruz, botão de baixo)        = Espaço (pulo / confirmar;
//                                     Fase 3 com Palito ativo: tiro
//                                     do rifle — ele não pula)
//   □ (quadrado, esquerda)          = C (atirar na Fase 3; também Z, rolamento fases 1/2)
//   △ (triângulo, topo)             = X (trocar Jay ⇄ Palito)
//   ○ (bolinha, direita)            = ESC (voltar / pausar)
//   L1 / R1                         = R (recarregar)
//   R2 (gatilho inferior direito)   = faca da Jay (Fase 3) — livre no
//                                     mapeamento aprovado; L2 fica livre
//   analógico direito               = mira do Palito sniper e da faca da Jay (Fase 3)
//   Start                           = confirmar nos menus, pausa na corrida/Fase 2
//   Select                          = M (mudo no menu)
//
// Índices no mapeamento 'standard' da Gamepad API (DualShock 3/4/5, Xbox e
// a maioria dos genéricos modernos caem nele nos navegadores):
//   0=✕/A  1=○/B  2=□/X  3=△/Y  4=L1/LB  5=R1/RB  6=L2/LT  7=R2/RT
//   8=Select  9=Start
//   12=↑ 13=↓ 14=← 15=→ (direcional)
//
// Controles genéricos estilo PS2 USB frequentemente NÃO usam 'standard':
// a ordem dos 4 botões pode variar (não dá para adivinhar com certeza —
// mantemos os mesmos índices) e o direcional pode vir como eixos digitais
// ou hat switch. Isso é tratado aqui: eixos 0/1 servem tanto de analógico
// quanto de direcional digital, pares de eixos extras (4/5, 6/7) com valor
// cheio (±1) contam como direcional, e o hat no eixo 9 é decodificado.

import type { Keys } from './types';

// Forma mínima de um Gamepad (permite simular com objetos falsos).
export interface PadLike {
  connected: boolean;
  mapping?: string;
  buttons: ReadonlyArray<{ pressed: boolean; value?: number } | undefined>;
  axes: ReadonlyArray<number>;
}

// Teclas "seguradas" que o controle alimenta (subconjunto de Keys).
export interface PadKeys {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  space: boolean; // ✕
  z: boolean;     // □ (rolamento fases 1/2)
  c: boolean;     // □ (tiro da Fase 3)
}

export const emptyPadKeys = (): PadKeys => ({
  left: false, right: false, up: false, down: false, space: false, z: false, c: false,
});

// Bordas (pressionou agora). Direções repetem segurando, como as setas do
// teclado repetem nos menus (keydown com repeat).
export interface PadEdges {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  space: boolean; // ✕
  z: boolean;     // □
  swap: boolean;  // △ = X
  esc: boolean;   // ○ = ESC
  reload: boolean; // L1/R1 = R
  knife: boolean;  // R2 = faca da Jay (Fase 3)
  start: boolean; // Start
  mute: boolean;  // Select = M
}

const emptyEdges = (): PadEdges => ({
  left: false, right: false, up: false, down: false, space: false, z: false,
  swap: false, esc: false, reload: false, knife: false, start: false, mute: false,
});

export interface PadPoll {
  keys: PadKeys;
  edges: PadEdges;
  /** Analógico direito (-1..1): mira manual do Palito na Fase 3. */
  aimStick: { x: number; y: number };
  connectedCount: number;
  /** true no poll em que um controle apareceu (para o aviso na tela). */
  justConnected: boolean;
  /** true no poll em que o último controle sumiu. */
  justDisconnected: boolean;
}

const DEADZONE = 0.35;      // zona morta do analógico esquerdo
const HAT_DEADZONE = 0.9;   // eixos extras só contam com valor cheio (digital)
const REPEAT_DELAY_MS = 380; // segurar direção: 1ª repetição (como o teclado)
const REPEAT_MS = 110;       // repetições seguintes nos menus

type Dir = 'left' | 'right' | 'up' | 'down';
const DIRS: Dir[] = ['left', 'right', 'up', 'down'];

// Hat switch (eixo 9 em muitos genéricos): 8 posições codificadas de -1 a 1
// em passos de 2/7; neutro ≈ 1.286 (fora da faixa). Ordem a partir de ↑,
// sentido horário.
const HAT_DIRS: Array<Partial<Record<Dir, boolean>>> = [
  { up: true }, { up: true, right: true }, { right: true },
  { down: true, right: true }, { down: true }, { down: true, left: true },
  { left: true }, { up: true, left: true },
];

function readOnePad(
  pad: PadLike, out: PadKeys, btn: Record<string, boolean>,
  aim: { x: number; y: number },
): void {
  const b = (i: number) => !!pad.buttons[i]?.pressed;
  if (b(14)) out.left = true;
  if (b(15)) out.right = true;
  if (b(12)) out.up = true;
  if (b(13)) out.down = true;
  if (b(0)) out.space = true; // ✕
  if (b(2)) { out.z = true; out.c = true; } // □ atira (C) e rola nas fases 1/2 (Z)
  if (b(3)) btn.swap = true;  // △
  if (b(1)) btn.esc = true;   // ○
  if (b(4) || b(5)) btn.reload = true; // L1/R1
  if (b(7)) btn.knife = true; // R2: faca da Jay (gatilho inferior direito)
  if (b(9)) btn.start = true;
  if (b(8)) btn.mute = true;

  const ax = pad.axes;
  // Analógico direito (eixos 2/3): mira do Palito sniper (Fase 3)
  const rx = ax[2] ?? 0;
  const ry = ax[3] ?? 0;
  if (Math.hypot(rx, ry) > 0.22) { aim.x = rx; aim.y = ry; }
  // Analógico esquerdo — e, nos genéricos, o próprio direcional digital
  // (valores -1/0/1), que a zona morta já separa do repouso.
  const x = ax[0] ?? 0;
  const y = ax[1] ?? 0;
  if (x < -DEADZONE) out.left = true;
  if (x > DEADZONE) out.right = true;
  if (y < -DEADZONE) out.up = true;
  if (y > DEADZONE) out.down = true;

  if (pad.mapping !== 'standard') {
    // Direcional em pares de eixos extras (alguns adaptadores PS2 USB):
    // só valor cheio conta, para não confundir com gatilho/analógico.
    for (const [xi, yi] of [[4, 5], [6, 7]] as const) {
      const ex = ax[xi] ?? 0;
      const ey = ax[yi] ?? 0;
      if (ex < -HAT_DEADZONE) out.left = true;
      if (ex > HAT_DEADZONE) out.right = true;
      if (ey < -HAT_DEADZONE) out.up = true;
      if (ey > HAT_DEADZONE) out.down = true;
    }
    // Hat switch no eixo 9.
    const hat = ax[9];
    if (typeof hat === 'number' && hat >= -1.01 && hat <= 1.01) {
      const idx = Math.round(((hat + 1) / 2) * 7);
      const dirs = HAT_DIRS[Math.max(0, Math.min(7, idx))];
      for (const d of DIRS) if (dirs[d]) out[d] = true;
    }
  }
}

export class GamepadInput {
  private prevKeys: PadKeys = emptyPadKeys();
  private prevBtn: Record<string, boolean> = {};
  private prevCount = 0;
  private dirHeldSince: Record<Dir, number> = { left: 0, right: 0, up: 0, down: 0 };
  private dirNextRepeat: Record<Dir, number> = { left: 0, right: 0, up: 0, down: 0 };
  // Botões segurados através de uma troca de tela/reset ficam ignorados
  // até serem soltos (nada de ✕ grudado confirmando e pulando na fase).
  private latched: PadKeys = emptyPadKeys();
  private latchedBtn: Record<string, boolean> = {};

  /**
   * Ignora os botões segurados agora até soltar (chamar em resets).
   * Direções não travam: segurar → através de um respawn/contagem deve
   * continuar andando, como a repetição da seta no teclado revive a tecla.
   */
  latch(): void {
    this.latched = { ...emptyPadKeys(), space: this.prevKeys.space, z: this.prevKeys.z, c: this.prevKeys.c };
    this.latchedBtn = { ...this.prevBtn };
  }

  poll(pads: ReadonlyArray<PadLike | null | undefined>, nowMs: number): PadPoll {
    const keys = emptyPadKeys();
    const btn: Record<string, boolean> = {};
    const aimStick = { x: 0, y: 0 };
    let count = 0;
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      count++;
      readOnePad(pad, keys, btn, aimStick);
    }

    // Solta o latch do que já foi liberado fisicamente.
    for (const d of DIRS) if (!keys[d]) this.latched[d] = false;
    if (!keys.space) this.latched.space = false;
    if (!keys.z) this.latched.z = false;
    if (!keys.c) this.latched.c = false;
    for (const name of Object.keys(this.latchedBtn)) {
      if (!btn[name]) delete this.latchedBtn[name];
    }
    const effKeys: PadKeys = {
      left: keys.left && !this.latched.left,
      right: keys.right && !this.latched.right,
      up: keys.up && !this.latched.up,
      down: keys.down && !this.latched.down,
      space: keys.space && !this.latched.space,
      z: keys.z && !this.latched.z,
      c: keys.c && !this.latched.c,
    };
    const effBtn = (name: string) => !!btn[name] && !this.latchedBtn[name];

    const edges = emptyEdges();
    for (const d of DIRS) {
      if (effKeys[d] && !this.prevKeys[d]) {
        edges[d] = true;
        this.dirHeldSince[d] = nowMs;
        this.dirNextRepeat[d] = nowMs + REPEAT_DELAY_MS;
      } else if (effKeys[d] && nowMs >= this.dirNextRepeat[d]) {
        // Repetição de menu, como segurar a seta no teclado.
        edges[d] = true;
        this.dirNextRepeat[d] = nowMs + REPEAT_MS;
      }
    }
    if (effKeys.space && !this.prevKeys.space) edges.space = true;
    if (effKeys.z && !this.prevKeys.z) edges.z = true;
    const btnEdge = (name: 'swap' | 'esc' | 'reload' | 'knife' | 'start' | 'mute') => {
      if (effBtn(name) && !this.prevBtn[name]) edges[name] = true;
    };
    btnEdge('swap'); btnEdge('esc'); btnEdge('reload'); btnEdge('knife');
    btnEdge('start'); btnEdge('mute');

    const justConnected = count > this.prevCount;
    const justDisconnected = count === 0 && this.prevCount > 0;
    this.prevKeys = effKeys;
    this.prevBtn = {
      swap: effBtn('swap'), esc: effBtn('esc'), reload: effBtn('reload'),
      knife: effBtn('knife'), start: effBtn('start'), mute: effBtn('mute'),
    };
    this.prevCount = count;
    return { keys: effKeys, edges, aimStick, connectedCount: count, justConnected, justDisconnected };
  }
}

/**
 * Mescla as teclas do controle no estado compartilhado sem brigar com o
 * teclado: controle segurado força true; ao soltar (ou desconectar), volta
 * ao que o teclado estiver segurando. `prev` é o PadKeys do poll anterior.
 */
export function applyPadKeys(keys: Keys, kb: PadKeys, prev: PadKeys, next: PadKeys): void {
  const fields: Array<keyof PadKeys> = ['left', 'right', 'up', 'down', 'space', 'z', 'c'];
  for (const f of fields) {
    if (next[f]) keys[f] = true;
    else if (prev[f]) keys[f] = kb[f];
  }
}
