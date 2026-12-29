import type { GameState, Platform, FlyingTire, Dog, Bystander } from './types';
import type { BuildingDef } from './level';
import { RIVER, RIVER2 } from './level';
import {
  CANVAS_W, CANVAS_H, GROUND_Y, COLORS,
  PARALLAX_FAR, PARALLAX_MID, PARALLAX_NEAR,
  PLAYER_W, PLAYER_H, PLAYER_ROLL_H, DRONE_W, DRONE_H,
  DIVE_FRAME_W, DIVE_FRAME_H, DIVE_DISPLAY_H,
  WALLCLIMB_DURATION, WALLFLIP_DURATION,
  DIVE_ENERGY_MAX, DIVE_ENERGY_COST, PLAYER_LIVES,
} from './constants';
import { getPlatformCollisionRects } from './collision';
import { t as tr, getLang } from './lang';

// ── Offscreen canvas reutilizável para o efeito de hurt (recorte por sprite) ──
let _hurtCanvas: HTMLCanvasElement | null = null;
let _hurtCtx: CanvasRenderingContext2D | null = null;
function _getHurtCtx(w: number, h: number): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!_hurtCanvas) {
    _hurtCanvas = document.createElement('canvas');
    _hurtCtx = _hurtCanvas.getContext('2d');
  }
  const cw = Math.ceil(w), ch = Math.ceil(h);
  if (_hurtCanvas.width !== cw) _hurtCanvas.width = cw;
  if (_hurtCanvas.height !== ch) _hurtCanvas.height = ch;
  return _hurtCtx;
}

// Sprite sheet regions in the 512x512 source image (meio-termo WebP, metade do original 1024x1024)
// Three characters: idle (front) | run (side) | jump (crouched)
const SPRITE_REGIONS = {
  idle: { sx: 14,  sy: 48, sw: 136, sh: 360 },
  run:  { sx: 172, sy: 38, sw: 154, sh: 386 },
  jump: { sx: 342, sy: 26, sw: 164, sh: 380 },
};

// Display heights — each animation has its own height so they all
// appear roughly the same perceived size as the idle sprite
const SPRITE_DISPLAY_H = 131;   // idle reference height
const RUN_DISPLAY_H    = 160;   // run sheet
const JUMP_DISPLAY_H   = 125;   // jump/fall sprite display height

const SPRITE_DISPLAY_W: Record<string, number> = {
  idle: Math.round(SPRITE_DISPLAY_H * (136 / 360)),
  run:  Math.round(RUN_DISPLAY_H    * (154 / 386)),
  jump: Math.round(JUMP_DISPLAY_H   * (164 / 380)),
};

// Standalone idle sprite: 108×135px, facing right in action stance
const IDLE_SPRITE = {
  w: 108, h: 135,
  displayH: SPRITE_DISPLAY_H,
  displayW: Math.round(SPRITE_DISPLAY_H * (108 / 135)),
};

// Run animation sheet: 424×158px, 4 frames side by side (meio-termo WebP, metade do original 851×315)
const RUN_SHEET = {
  frameCount: 4,
  frameW: 106,   // 424 / 4 = 106px per frame
  frameH: 158,
  displayH: RUN_DISPLAY_H,
  displayW: Math.round(RUN_DISPLAY_H * (106 / 158)),
};

// --- Background & Buildings ---

const JUNKYARD_X1 = 12100;
const JUNKYARD_X2 = 21700;

export function drawJunkyardBackdrop(ctx: CanvasRenderingContext2D, camX: number): void {
  const sx = JUNKYARD_X1 - camX;
  const ex = JUNKYARD_X2 - camX;
  if (ex < -20 || sx > CANVAS_W + 20) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, 0, ex - sx, GROUND_Y);
  ctx.clip();

  const w = ex - sx;

  // ── MURO PERIMETRAL DO FERRO VELHO ─────────────────────────────────
  // Concreto industrial alto, mostrando que a área é cercada.
  // Os prédios em paralax continuam visíveis acima e atrás do muro.
  const wallTopY = GROUND_Y - 230;
  const wallH = 230;

  // Sombra projetada no chão (atrás do muro)
  const shadowGrad = ctx.createLinearGradient(0, wallTopY - 40, 0, wallTopY);
  shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
  shadowGrad.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = shadowGrad;
  ctx.fillRect(sx, wallTopY - 40, w, 40);

  // Corpo do muro — concreto sujo
  const wallGrad = ctx.createLinearGradient(0, wallTopY, 0, wallTopY + wallH);
  wallGrad.addColorStop(0,   '#2a241f');
  wallGrad.addColorStop(0.25,'#34281f');
  wallGrad.addColorStop(0.6, '#2a1f17');
  wallGrad.addColorStop(1,   '#1a120c');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(sx, wallTopY, w, wallH);

  // Faixa superior mais clara (topo do muro batendo a luz)
  ctx.fillStyle = 'rgba(120,90,60,0.35)';
  ctx.fillRect(sx, wallTopY, w, 4);
  ctx.fillStyle = 'rgba(60,40,25,0.55)';
  ctx.fillRect(sx, wallTopY + 4, w, 3);

  // Painéis verticais (placas de concreto pré-moldado de 4m) — só visíveis
  const panelW = 180;
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 1;
  const visWX0 = camX;
  const visWX1 = camX + CANVAS_W;
  const firstPanel = JUNKYARD_X1 + Math.max(0, Math.floor((visWX0 - JUNKYARD_X1) / panelW) - 1) * panelW;
  for (let wx = firstPanel; wx < JUNKYARD_X2 && wx < visWX1 + panelW; wx += panelW) {
    const lineX = wx - camX;
    ctx.beginPath();
    ctx.moveTo(lineX, wallTopY + 6);
    ctx.lineTo(lineX, wallTopY + wallH);
    ctx.stroke();
  }

  // Manchas de ferrugem e desgaste pseudo-aleatórias — só visíveis
  {
    const step = 73;
    const base = JUNKYARD_X1 + 30;
    const rStart = base + Math.max(0, Math.floor((visWX0 - base) / step) - 1) * step;
    for (let wx = rStart; wx < JUNKYARD_X2 && wx < visWX1 + step; wx += step) {
      const seed = ((wx * 2654435761) >>> 0);
      const offY = (seed % 90);
      const sw = 30 + (seed % 50);
      const sh = 14 + ((seed >> 8) % 22);
      ctx.fillStyle = 'rgba(85,38,12,0.22)';
      ctx.fillRect(wx - camX, wallTopY + 18 + offY, sw, sh);
    }
  }
  {
    const step = 119;
    const base = JUNKYARD_X1 + 55;
    const sStart = base + Math.max(0, Math.floor((visWX0 - base) / step) - 1) * step;
    for (let wx = sStart; wx < JUNKYARD_X2 && wx < visWX1 + step; wx += step) {
      const seed = ((wx * 40503) >>> 0);
      const offY = (seed % 140);
      ctx.fillStyle = 'rgba(20,12,8,0.35)';
      ctx.fillRect(wx - camX, wallTopY + 30 + offY, 4 + (seed % 8), 2);
    }
  }

  // Pichações vermelhas (pequenas, escassas)
  ctx.fillStyle = 'rgba(180,28,18,0.55)';
  ctx.font = 'bold 18px monospace';
  const tags = ['ORDEM', 'CALA', '157', 'X'];
  for (let i = 0; i < 6; i++) {
    const tagX = JUNKYARD_X1 + 240 + i * 1480;
    if (tagX > JUNKYARD_X2 - 80) break;
    ctx.fillText(tags[i % tags.length], tagX - camX, wallTopY + 80 + (i % 3) * 30);
  }

  // ── ARAME FARPADO NO TOPO ──────────────────────────────────────────
  ctx.strokeStyle = '#0a0806';
  ctx.lineWidth = 1.5;
  // Linha base do arame — só o trecho visível
  const wireX0 = Math.max(sx, 0);
  const wireX1 = Math.min(sx + w, CANVAS_W);
  ctx.beginPath();
  ctx.moveTo(wireX0, wallTopY - 2);
  ctx.lineTo(wireX1, wallTopY - 2);
  ctx.stroke();
  // Espirais — skip ao primeiro coil visível, para no último visível
  ctx.strokeStyle = 'rgba(40,30,22,0.9)';
  ctx.lineWidth = 1;
  const coilStep = 26;
  const coilStart = JUNKYARD_X1 + Math.max(0, Math.floor((visWX0 - JUNKYARD_X1) / coilStep) - 1) * coilStep;
  for (let wx = coilStart; wx < JUNKYARD_X2 && wx < visWX1 + coilStep; wx += coilStep) {
    const cx = wx - camX;
    ctx.beginPath();
    ctx.arc(cx, wallTopY - 8, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 6, wallTopY - 8);
    ctx.lineTo(cx + 6, wallTopY - 8);
    ctx.stroke();
  }

  // ── ATMOSFERA NO CHÃO ──────────────────────────────────────────────
  // Névoa baixa de poeira para integrar o muro ao solo
  const dustGrad = ctx.createLinearGradient(0, GROUND_Y - 70, 0, GROUND_Y);
  dustGrad.addColorStop(0, 'rgba(30,16,8,0)');
  dustGrad.addColorStop(1, 'rgba(35,18,8,0.45)');
  ctx.fillStyle = dustGrad;
  ctx.fillRect(sx, GROUND_Y - 70, w, 70);

  // Haze enferrujado horizontal sutil
  ctx.fillStyle = 'rgba(75,32,8,0.06)';
  ctx.fillRect(sx, GROUND_Y * 0.50, w, GROUND_Y * 0.22);

  ctx.restore();
}

// ── PRÉDIO COM ESCADA DE INCÊNDIO (estilo NY) ─────────────────────
const FE_BUILDING_X = 21720;             // prédio começa DEPOIS do muro x:21700
const FE_BUILDING_W = 820;
const FE_BUILDING_TOP_Y_OFFSET = 1560;  // altura do prédio acima do chão
const FE_PLAT_X_RENDER = 21945;          // landings centradas entre as janelas
const FE_PLAT_W_RENDER = 370;
const FE_LADDER_W = 76;                   // escada larga, no meio da landing
const FE_FLOORS_Y = [120, 270, 420, 570, 720, 870, 1020, 1170, 1320]; // mesma lista do level.ts

// Conjunto de prédios — manter sincronizado com FIRE_ESCAPES em level.ts
// Cada item: { buildingX, platX } — o offset entre eles é 880 (820 + 60 de respiro).
const FE_BUILDINGS_RENDER = [
  { buildingX: FE_BUILDING_X,         platX: FE_PLAT_X_RENDER         },
  { buildingX: FE_BUILDING_X + 880,   platX: FE_PLAT_X_RENDER + 880   },
  { buildingX: FE_BUILDING_X + 1760,  platX: FE_PLAT_X_RENDER + 1760  },
];

type FEPlatLike = { x: number; y: number; w: number; isFireEscapeFloor?: boolean };
// Borda direita do piso: o desenho acompanha a hitbox — se o editor
// esticar a plataforma do andar, o piso e o corrimão esticam junto,
// pra ninguém andar voando além da grade.
function feFloorRight(platX: number, floorH: number, platforms?: ReadonlyArray<FEPlatLike>): number {
  let right = platX + FE_PLAT_W_RENDER;
  if (platforms) {
    const floorY = GROUND_Y - floorH;
    for (const p of platforms) {
      if (p.isFireEscapeFloor && p.y === floorY && p.x >= platX - 10 && p.x < platX + FE_PLAT_W_RENDER) {
        right = Math.max(right, p.x + p.w);
      }
    }
  }
  return right;
}

export function drawFireEscapeBuilding(
  ctx: CanvasRenderingContext2D,
  camX: number,
  withFloors: boolean = true,
  platforms?: ReadonlyArray<FEPlatLike>,
): void {
  for (const fe of FE_BUILDINGS_RENDER) {
    drawSingleFireEscapeBuilding(ctx, camX, fe.buildingX, fe.platX, withFloors, platforms);
  }
}

function drawSingleFireEscapeBuilding(
  ctx: CanvasRenderingContext2D,
  camX: number,
  buildingX: number,
  platX: number,
  withFloors: boolean,
  platforms?: ReadonlyArray<FEPlatLike>,
): void {
  const screenLeft = buildingX - camX;
  if (screenLeft + FE_BUILDING_W < -50 || screenLeft > CANVAS_W + 50) return;

  const buildingTop = GROUND_Y - FE_BUILDING_TOP_Y_OFFSET;
  const buildingH = FE_BUILDING_TOP_Y_OFFSET;

  ctx.save();

  // ── FACHADA DO PRÉDIO (tijolo escuro tipo brownstone) ───────────
  const facadeGrad = ctx.createLinearGradient(0, buildingTop, 0, GROUND_Y);
  facadeGrad.addColorStop(0,   '#2a1612');
  facadeGrad.addColorStop(0.5, '#3a1c14');
  facadeGrad.addColorStop(1,   '#1a0e0a');
  ctx.fillStyle = facadeGrad;
  ctx.fillRect(screenLeft, buildingTop, FE_BUILDING_W, buildingH);

  // Linhas de tijolos (horizontais)
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  for (let by = buildingTop + 8; by < GROUND_Y; by += 10) {
    ctx.fillRect(screenLeft, by, FE_BUILDING_W, 1);
  }
  // Junções verticais alternadas (dá textura de tijolo)
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let by = buildingTop; by < GROUND_Y; by += 10) {
    const offset = ((by / 10) % 2 === 0) ? 0 : 14;
    for (let bx = screenLeft + offset; bx < screenLeft + FE_BUILDING_W; bx += 28) {
      ctx.fillRect(bx, by, 1, 10);
    }
  }

  // Borda lateral esquerda (sombra do canto)
  const edgeShadow = ctx.createLinearGradient(screenLeft, 0, screenLeft + 6, 0);
  edgeShadow.addColorStop(0, 'rgba(0,0,0,0.55)');
  edgeShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = edgeShadow;
  ctx.fillRect(screenLeft, buildingTop, 6, buildingH);

  // Cornija no topo
  ctx.fillStyle = '#0e0806';
  ctx.fillRect(screenLeft - 4, buildingTop - 8, FE_BUILDING_W + 8, 8);
  ctx.fillStyle = 'rgba(80,55,40,0.4)';
  ctx.fillRect(screenLeft - 4, buildingTop - 8, FE_BUILDING_W + 8, 2);

  // ── JANELAS de cada andar ───────────────────────────────────────
  const winW = 110;
  const winH = 130;
  for (const floorH of FE_FLOORS_Y) {
    const winY = GROUND_Y - floorH - winH - 12; // janela acima do landing
    // Janela à esquerda (acessível pela escada)
    const winX1 = screenLeft + 50;
    // Janela à direita
    const winX2 = screenLeft + FE_BUILDING_W - 50 - winW;

    [winX1, winX2].forEach((wx, idx) => {
      // Moldura
      ctx.fillStyle = '#0a0604';
      ctx.fillRect(wx - 3, winY - 3, winW + 6, winH + 6);
      // Vidro escuro
      const glassGrad = ctx.createLinearGradient(0, winY, 0, winY + winH);
      glassGrad.addColorStop(0, '#241a14');
      glassGrad.addColorStop(1, '#100a08');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(wx, winY, winW, winH);
      // Cruzeta (caixilho)
      ctx.fillStyle = 'rgba(40,30,22,0.9)';
      ctx.fillRect(wx, winY + winH / 2 - 1, winW, 2);
      ctx.fillRect(wx + winW / 2 - 1, winY, 2, winH);
      // Algumas janelas com luz quente
      const seed = ((wx * 16777619) ^ Math.floor(floorH)) >>> 0;
      const lit = (seed % 5) === idx % 3;
      if (lit) {
        ctx.fillStyle = 'rgba(255,160,60,0.55)';
        ctx.fillRect(wx + 2, winY + 2, winW - 4, winH - 4);
        const glow = ctx.createRadialGradient(wx + winW/2, winY + winH/2, 0, wx + winW/2, winY + winH/2, 40);
        glow.addColorStop(0, 'rgba(255,160,60,0.35)');
        glow.addColorStop(1, 'rgba(255,160,60,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(wx - 20, winY - 20, winW + 40, winH + 40);
      }
    });
  }

  // ── ESCADA DE INCÊNDIO (estrutura metálica) ────────────────────
  const platScreenX = platX - camX;
  const buildingWallX = screenLeft + FE_BUILDING_W - 4;
  const topFloorH = FE_FLOORS_Y[FE_FLOORS_Y.length - 1];

  // Cores metálicas (cinza-grafite, bem mais visíveis contra o tijolo)
  const METAL_DARK   = '#3a3a3e';
  const METAL_MID    = '#5a5a60';
  const METAL_LIGHT  = '#888890';
  const METAL_HIGHLIGHT = 'rgba(200,200,210,0.55)';

  // Cada landing: grade metálica + corrimão + escada para o próximo andar
  FE_FLOORS_Y.forEach((floorH, idx) => {
    const platY = GROUND_Y - floorH;
    const platLeft = platScreenX;
    const platRight = feFloorRight(platX, floorH, platforms) - camX;
    const platW = platRight - platLeft;

    if (withFloors) {
      // Grade metálica do piso
      ctx.fillStyle = METAL_DARK;
      ctx.fillRect(platLeft - 6, platY, platW + 12, 18);
      // Highlight superior (borda iluminada)
      ctx.fillStyle = METAL_HIGHLIGHT;
      ctx.fillRect(platLeft - 6, platY, platW + 12, 2);
      // Textura riscada da grade
      ctx.fillStyle = METAL_MID;
      for (let gx = platLeft; gx < platRight; gx += 4) {
        ctx.fillRect(gx, platY + 4, 1, 12);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      for (let gx = platLeft + 2; gx < platRight; gx += 4) {
        ctx.fillRect(gx, platY + 4, 1, 12);
      }
      // Borda inferior do landing (chapa estrutural)
      ctx.fillStyle = '#1c1c20';
      ctx.fillRect(platLeft - 8, platY + 18, platW + 16, 6);
    }

    // Corrimão (guarda-corpo) — 36px de altura
    const railTop = platY - 36;
    ctx.strokeStyle = METAL_DARK;
    ctx.lineWidth = 4;
    // Barra superior
    ctx.beginPath();
    ctx.moveTo(platLeft, railTop);
    ctx.lineTo(platRight, railTop);
    ctx.stroke();
    // Highlight no corrimão
    ctx.strokeStyle = METAL_LIGHT;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(platLeft, railTop - 1);
    ctx.lineTo(platRight, railTop - 1);
    ctx.stroke();
    // Barra do meio
    ctx.strokeStyle = METAL_DARK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(platLeft, railTop + 18);
    ctx.lineTo(platRight, railTop + 18);
    ctx.stroke();
    // Postes verticais
    ctx.lineWidth = 2;
    for (let rx = platLeft; rx <= platRight; rx += 16) {
      ctx.beginPath();
      ctx.moveTo(rx, railTop);
      ctx.lineTo(rx, platY);
      ctx.stroke();
    }
    // Suporte diagonal embaixo (cantoneira)
    ctx.strokeStyle = METAL_DARK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(platLeft - 2, platY + 16);
    ctx.lineTo(platLeft - 18, platY + 44);
    ctx.lineTo(platLeft - 18, platY + 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(platRight + 2, platY + 16);
    ctx.lineTo(platRight + 18, platY + 44);
    ctx.lineTo(platRight + 18, platY + 16);
    ctx.stroke();

    // Escada vertical (reta) no MEIO da landing — dá acesso ao andar de cima
    if (idx < FE_FLOORS_Y.length - 1) {
      const nextH = FE_FLOORS_Y[idx + 1];
      const nextY = GROUND_Y - nextH;
      const ladderX = platLeft + FE_PLAT_W_RENDER / 2 - FE_LADDER_W / 2;
      const ladderTop = nextY + 18;     // encosta no piso do landing de cima
      const ladderBottom = platY;        // sai do landing atual
      // Trilhos verticais
      ctx.strokeStyle = METAL_DARK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ladderX, ladderTop);
      ctx.lineTo(ladderX, ladderBottom);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ladderX + FE_LADDER_W, ladderTop);
      ctx.lineTo(ladderX + FE_LADDER_W, ladderBottom);
      ctx.stroke();
      // Highlight nos trilhos
      ctx.strokeStyle = METAL_HIGHLIGHT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ladderX - 1, ladderTop);
      ctx.lineTo(ladderX - 1, ladderBottom);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ladderX + FE_LADDER_W + 1, ladderTop);
      ctx.lineTo(ladderX + FE_LADDER_W + 1, ladderBottom);
      ctx.stroke();
      // Degraus horizontais
      ctx.strokeStyle = METAL_MID;
      ctx.lineWidth = 3;
      for (let sy = ladderTop + 14; sy < ladderBottom - 4; sy += 16) {
        ctx.beginPath();
        ctx.moveTo(ladderX, sy);
        ctx.lineTo(ladderX + FE_LADDER_W, sy);
        ctx.stroke();
      }
    }
  });

  // Escada retrátil do primeiro landing até o chão
  const firstY = GROUND_Y - FE_FLOORS_Y[0];
  ctx.strokeStyle = METAL_DARK;
  ctx.lineWidth = 5;
  const retLadderL = platScreenX + FE_PLAT_W_RENDER / 2 - FE_LADDER_W / 2;
  const retLadderR = retLadderL + FE_LADDER_W;
  ctx.beginPath();
  ctx.moveTo(retLadderL, firstY + 18);
  ctx.lineTo(retLadderL, GROUND_Y - 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(retLadderR, firstY + 18);
  ctx.lineTo(retLadderR, GROUND_Y - 4);
  ctx.stroke();
  ctx.strokeStyle = METAL_HIGHLIGHT;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(retLadderL - 1, firstY + 18);
  ctx.lineTo(retLadderL - 1, GROUND_Y - 4);
  ctx.stroke();
  // Degraus da escada vertical
  ctx.strokeStyle = METAL_MID;
  ctx.lineWidth = 3;
  for (let sy = firstY + 28; sy < GROUND_Y - 4; sy += 16) {
    ctx.beginPath();
    ctx.moveTo(retLadderL, sy);
    ctx.lineTo(retLadderR, sy);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawFireEscapeFloors(
  ctx: CanvasRenderingContext2D,
  camX: number,
  textureImg: HTMLImageElement | null,
  platforms?: ReadonlyArray<FEPlatLike>,
): void {
  for (const fe of FE_BUILDINGS_RENDER) {
    drawSingleFireEscapeFloors(ctx, camX, fe.buildingX, fe.platX, textureImg, platforms);
  }
}

function drawSingleFireEscapeFloors(
  ctx: CanvasRenderingContext2D,
  camX: number,
  buildingX: number,
  platX: number,
  textureImg: HTMLImageElement | null,
  platforms?: ReadonlyArray<FEPlatLike>,
): void {
  const screenLeft = buildingX - camX;
  if (screenLeft + FE_BUILDING_W < -50 || screenLeft > CANVAS_W + 50) return;

  const platScreenX = platX - camX;
  const platLeft = platScreenX;
  const FLOOR_H = 24;

  ctx.save();
  for (const floorH of FE_FLOORS_Y) {
    const platY = GROUND_Y - floorH;
    const platRight = feFloorRight(platX, floorH, platforms) - camX;
    const platW = platRight - platLeft;
    if (textureImg && textureImg.complete && textureImg.naturalWidth > 0) {
      ctx.drawImage(
        textureImg,
        0, 0, textureImg.naturalWidth, textureImg.naturalHeight,
        platLeft - 6, platY - 2, platW + 12, FLOOR_H,
      );
    } else {
      ctx.fillStyle = '#3a3a3e';
      ctx.fillRect(platLeft - 6, platY, platW + 12, 18);
      ctx.fillStyle = 'rgba(200,200,210,0.55)';
      ctx.fillRect(platLeft - 6, platY, platW + 12, 2);
      ctx.fillStyle = '#5a5a60';
      for (let gx = platLeft; gx < platRight; gx += 4) {
        ctx.fillRect(gx, platY + 4, 1, 12);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      for (let gx = platLeft + 2; gx < platRight; gx += 4) {
        ctx.fillRect(gx, platY + 4, 1, 12);
      }
      ctx.fillStyle = '#1c1c20';
      ctx.fillRect(platLeft - 8, platY + 18, platW + 16, 6);
    }
  }
  ctx.restore();
}

export function drawSky(ctx: CanvasRenderingContext2D): void {
  // Bravuna sky: near-black with authoritarian red bleeding up from below
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0,    '#0a0909');  // near-black top
  grad.addColorStop(0.45, '#100c0c');  // very dark warm gray
  grad.addColorStop(0.75, '#1a0e0a');  // reddish dark — regime floodlights
  grad.addColorStop(1,    '#220e08');  // deep red near ground
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Government emergency red glow at horizon (state of siege lighting)
  const hGrad = ctx.createLinearGradient(0, CANVAS_H * 0.48, 0, CANVAS_H);
  hGrad.addColorStop(0, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.7, 'rgba(160,25,8,0.22)');
  hGrad.addColorStop(1,   'rgba(200,30,8,0.32)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, CANVAS_H * 0.48, CANVAS_W, CANVAS_H * 0.52);

  // Distant government searchlights — vertical red-orange cones
  const searchlights = [
    { x: 0.12 }, { x: 0.48 }, { x: 0.82 },
  ];
  for (const sl of searchlights) {
    const cx = CANVAS_W * sl.x;
    const sg = ctx.createLinearGradient(cx, CANVAS_H * 0.9, cx, CANVAS_H * 0.25);
    sg.addColorStop(0, 'rgba(220,50,10,0.10)');
    sg.addColorStop(1, 'rgba(220,50,10,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(cx, CANVAS_H * 0.92);
    ctx.lineTo(cx - 35, CANVAS_H * 0.22);
    ctx.lineTo(cx + 35, CANVAS_H * 0.22);
    ctx.closePath();
    ctx.fill();
  }

  // Heavy smoke clouds (dark, oppressive)
  ctx.fillStyle = 'rgba(18,12,10,0.65)';
  const clouds = [
    { x: 60,  y: 25,  w: 320, h: 45 },
    { x: 380, y: 15,  w: 240, h: 32 },
    { x: 620, y: 50,  w: 300, h: 38 },
    { x: 120, y: 80,  w: 200, h: 28 },
    { x: 760, y: 8,   w: 170, h: 22 },
  ];
  for (const c of clouds) {
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.w / 2, c.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWindowGlow(ctx: CanvasRenderingContext2D, bx: number, by: number, wx: number, wy: number, color: string, size: number): void {
  const grd = ctx.createRadialGradient(bx + wx, by + wy, 0, bx + wx, by + wy, size * 2.5);
  grd.addColorStop(0, color);
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grd;
  ctx.fillRect(bx + wx - size * 2.5, by + wy - size * 2.5, size * 5, size * 5);
}

export function drawBuildings(ctx: CanvasRenderingContext2D, buildings: BuildingDef[], camX: number): void {
  for (const b of buildings) {
    const parallax = b.layer === 'far' ? PARALLAX_FAR : b.layer === 'mid' ? PARALLAX_MID : PARALLAX_NEAR;
    const sx = b.x - camX * parallax;
    if (sx + b.w < -50 || sx > CANVAS_W + 50) continue;

    const sy = b.y;

    // Building body
    const bodyColor = b.layer === 'far' ? COLORS.buildingFar1 : b.layer === 'mid' ? COLORS.buildingMid1 : COLORS.buildingNear;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(sx, sy, b.w, b.h);

    // Edge highlight (left side)
    ctx.fillStyle = b.layer === 'far' ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.03)';
    ctx.fillRect(sx, sy, 2, b.h);

    // Windows
    for (const w of b.windows) {
      const wSize = b.layer === 'far' ? 6 : 8;
      ctx.fillStyle = COLORS.windowDark;
      ctx.fillRect(sx + w.cx - wSize / 2, sy + w.cy - wSize / 2, wSize, wSize);
      if (w.lit) {
        ctx.fillStyle = w.color;
        ctx.fillRect(sx + w.cx - wSize / 2, sy + w.cy - wSize / 2, wSize, wSize);
        if (b.layer === 'mid') {
          drawWindowGlow(ctx, sx, sy, w.cx, w.cy, w.color, wSize);
        }
      }
    }

    // Surveillance camera (mounted on mid buildings) — key Bravuna element
    if (b.layer === 'mid') {
      const numCams = b.w > 100 ? 2 : 1;
      const camPositions = numCams === 2
        ? [sx + b.w * 0.25, sx + b.w * 0.72]
        : [sx + b.w * 0.5];
      for (const camX of camPositions) {
        const camY = sy + b.h * 0.12;
        // Arm bracket
        ctx.strokeStyle = '#1e1e1e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(camX, camY - 10);
        ctx.lineTo(camX, camY);
        ctx.lineTo(camX + 12, camY);
        ctx.stroke();
        // Camera housing
        ctx.fillStyle = '#181818';
        ctx.fillRect(camX + 9, camY - 5, 14, 9);
        // Lens — pulsing red dot
        ctx.fillStyle = 'rgba(255,20,20,0.95)';
        ctx.beginPath();
        ctx.arc(camX + 21, camY - 1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        // Glow
        const camGlow = ctx.createRadialGradient(camX + 21, camY - 1, 0, camX + 21, camY - 1, 8);
        camGlow.addColorStop(0, 'rgba(255,20,20,0.3)');
        camGlow.addColorStop(1, 'rgba(255,20,20,0)');
        ctx.fillStyle = camGlow;
        ctx.beginPath();
        ctx.arc(camX + 21, camY - 1, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Government propaganda screen / billboard (some mid buildings)
    const bSeed = Math.abs(Math.floor(b.x / 80)) % 7;
    if (b.layer === 'mid' && b.w > 70 && bSeed < 3) {
      const screenW = Math.min(52, b.w * 0.58);
      const screenH = 22;
      const screenX = sx + (b.w - screenW) / 2;
      const screenY = sy + b.h * 0.32;
      // Screen border
      ctx.fillStyle = 'rgba(100,15,10,0.5)';
      ctx.fillRect(screenX - 1, screenY - 1, screenW + 2, screenH + 2);
      // Screen fill
      ctx.fillStyle = 'rgba(140,15,8,0.35)';
      ctx.fillRect(screenX, screenY, screenW, screenH);
      // Screen text
      ctx.save();
      ctx.fillStyle = 'rgba(255,60,40,0.92)';
      const slogans = ['ORDEM', 'BRAVUNA', 'IDENTIFIQUE-SE', 'ESTADO'];
      const slogan = slogans[bSeed % slogans.length];
      const fontSize = Math.max(7, Math.round(screenH * 0.48));
      ctx.font = `bold ${fontSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(slogan, screenX + screenW / 2, screenY + screenH * 0.72);
      ctx.textAlign = 'left';
      ctx.restore();
    }

    // Antenna (tower / broadcast mast)
    if (b.hasAntenna && b.layer !== 'far') {
      ctx.strokeStyle = 'rgba(50,45,40,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx + b.w * 0.4, sy);
      ctx.lineTo(sx + b.w * 0.4, sy - 30);
      ctx.stroke();
      // Blinking red light on top
      ctx.fillStyle = 'rgba(255,30,20,0.7)';
      ctx.beginPath();
      ctx.arc(sx + b.w * 0.4, sy - 30, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pipe / industrial drain
    if (b.hasPipe) {
      ctx.strokeStyle = COLORS.pipe;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(sx + b.w * 0.7, sy + b.h);
      ctx.lineTo(sx + b.w * 0.7, sy + b.h * 0.3);
      ctx.lineTo(sx + b.w + 12, sy + b.h * 0.3);
      ctx.stroke();
    }

    // Resistance graffiti — actual words, not color blobs
    if (b.graffitiColor && b.layer === 'mid') {
      const tags = ['LIBERDADE', 'RESISTÊNCIA', 'BRAVUNA MATA', 'NÃO ESQUEÇA', 'ONDE ESTÃO?'];
      const tag = tags[Math.abs(Math.floor(b.x / 120)) % tags.length];
      const fontSize = Math.max(8, Math.round(b.h * 0.058));
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.fillStyle = b.graffitiColor;
      ctx.font = `bold italic ${fontSize}px sans-serif`;
      ctx.fillText(tag, sx + b.w * 0.12, sy + b.h * 0.68);
      ctx.restore();
    }
  }
}

// --- Alley / Near-Layer Details ---

export function drawAlleyDetails(ctx: CanvasRenderingContext2D, camX: number, time: number): void {
  // Seeded deterministic pseudo-random
  const rng = (seed: number) => {
    const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const GY = GROUND_Y;
  const SECTION = 300;
  const parallax = PARALLAX_NEAR;

  // World-to-screen X for near layer
  const toSX = (wx: number) => wx - camX * parallax;

  // Visible world range
  const wLeft  = camX * parallax - 60;
  const wRight = camX * parallax + CANVAS_W + 60;
  const sec0 = Math.floor(wLeft / SECTION) - 1;
  const sec1 = Math.floor(wRight / SECTION) + 2;

  // ── 1. Hanging wires/cables across the alley ──────────────────────────
  const wireConfigs = [
    { worldY: GY - 178, alpha: 0.68, width: 1.2 },
    { worldY: GY - 128, alpha: 0.55, width: 1.0 },
    { worldY: GY - 92,  alpha: 0.45, width: 0.8 },
  ];
  for (const wire of wireConfigs) {
    ctx.save();
    ctx.strokeStyle = `rgba(18,15,18,${wire.alpha})`;
    ctx.lineWidth = wire.width;
    ctx.beginPath();
    const stepPx = 12;
    const worldStart = Math.floor(wLeft / stepPx) * stepPx;
    let first = true;
    for (let wx = worldStart; wx <= wRight + stepPx; wx += stepPx) {
      // Sag: multiple overlapping sines give organic cable droop
      const sagA = Math.sin((wx / 380) * Math.PI * 2) * 9;
      const sagB = Math.sin((wx / 190 + 1.2) * Math.PI * 2) * 3;
      const screenX = toSX(wx);
      const screenY = wire.worldY + sagA + sagB;
      if (first) { ctx.moveTo(screenX, screenY); first = false; }
      else ctx.lineTo(screenX, screenY);
    }
    ctx.stroke();
    ctx.restore();
  }

  // ── Per-section details ────────────────────────────────────────────────
  for (let sec = sec0; sec <= sec1; sec++) {
    const s = sec * 1337;
    const secWX = sec * SECTION; // world-X of section start

    // ── 2. Crumbling wall fragment ────────────────────────────────────────
    if (rng(s + 1) > 0.38) {
      const wallH  = 52 + rng(s + 2) * 88;
      const wallW  = 20 + rng(s + 3) * 32;
      const offX   = rng(s + 4) * (SECTION - wallW);
      const sx     = toSX(secWX + offX);
      const sy     = GY - wallH;

      // Body — dark concrete
      ctx.fillStyle = 'rgba(28,24,26,0.86)';
      ctx.fillRect(sx, sy, wallW, wallH);

      // Left edge highlight
      ctx.fillStyle = 'rgba(255,255,255,0.025)';
      ctx.fillRect(sx, sy, 2, wallH);

      // Top crumble edge (lighter = exposed concrete)
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.fillRect(sx, sy, wallW, 2);

      // Water / rust stain dripping down
      if (rng(s + 5) > 0.45) {
        const stX = sx + wallW * 0.35;
        const sg = ctx.createLinearGradient(stX, sy + 4, stX, sy + wallH);
        sg.addColorStop(0, 'rgba(55,30,18,0.5)');
        sg.addColorStop(0.5, 'rgba(40,22,12,0.25)');
        sg.addColorStop(1, 'rgba(40,22,12,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(stX, sy + 4, wallW * 0.3, wallH);
      }

      // Vertical pipe on wall
      if (rng(s + 6) > 0.55 && wallH > 60) {
        const pipeX = sx + wallW * 0.7;
        ctx.strokeStyle = 'rgba(42,36,32,0.92)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(pipeX, sy + 4);
        ctx.lineTo(pipeX, sy + wallH);
        ctx.stroke();
        // Clamp bracket
        ctx.strokeStyle = 'rgba(55,48,40,0.8)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(pipeX - 5, sy + wallH * 0.42);
        ctx.lineTo(pipeX - 10, sy + wallH * 0.42);
        ctx.stroke();
      }

      // Boarded-up window recess
      if (rng(s + 7) > 0.62 && wallH > 95 && wallW > 26) {
        const bx = sx + 3, by = sy + 12, bw = wallW - 6, bh = 20;
        ctx.fillStyle = 'rgba(7,5,7,0.92)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = 'rgba(52,38,28,0.85)';
        ctx.lineWidth = 1.5;
        for (let i = 1; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(bx + bw * (i / 3), by);
          ctx.lineTo(bx + bw * (i / 3), by + bh);
          ctx.stroke();
        }
        // X boards
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(62,44,30,0.5)';
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by + bh); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx + bw, by); ctx.lineTo(bx, by + bh); ctx.stroke();
      }

      // Graffiti tag
      if (rng(s + 8) > 0.5 && wallW > 24) {
        const tags = ['LIVRE', '!', 'RES', 'NÃO', '#77', 'ONDE?'];
        const tag  = tags[Math.floor(rng(s + 9) * tags.length)];
        const cols = ['rgba(190,55,35,0.6)', 'rgba(90,165,70,0.5)', 'rgba(70,125,195,0.5)'];
        const col  = cols[Math.floor(rng(s + 10) * cols.length)];
        const fs   = 8 + Math.round(rng(s + 11) * 5);
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = col;
        ctx.font = `bold italic ${fs}px sans-serif`;
        ctx.fillText(tag, sx + 3, sy + wallH * 0.58);
        ctx.restore();
      }
    }

    // ── 3. Broken / flickering streetlamp ────────────────────────────────
    if (rng(s + 20) > 0.72) {
      const offX  = 20 + rng(s + 21) * (SECTION - 40);
      const lampX = toSX(secWX + offX);
      const lampY = GY;
      const poleH = 85 + rng(s + 22) * 35;
      const headX = lampX + 15;
      const headY = lampY - poleH;
      const lit   = rng(s + 23) > 0.35;

      // Pole
      ctx.strokeStyle = 'rgba(32,28,28,0.88)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lampX, lampY);
      ctx.lineTo(lampX, headY);
      ctx.lineTo(headX, headY);
      ctx.stroke();

      if (lit) {
        // Flicker using time
        const flicker = 0.55 + 0.45 * Math.sin(time * 0.0065 + sec * 2.3);
        const alpha   = 0.5 + 0.35 * flicker;

        // Ground pool of orange light
        const gpool = ctx.createRadialGradient(headX, lampY, 0, headX, lampY, 38);
        gpool.addColorStop(0, `rgba(170,80,12,${(alpha * 0.18).toFixed(2)})`);
        gpool.addColorStop(1, 'rgba(170,80,12,0)');
        ctx.fillStyle = gpool;
        ctx.beginPath();
        ctx.ellipse(headX, lampY, 38, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // Bulb glow
        const halo = ctx.createRadialGradient(headX, headY + 4, 0, headX, headY + 4, 14);
        halo.addColorStop(0, `rgba(230,115,30,${alpha.toFixed(2)})`);
        halo.addColorStop(1, 'rgba(230,115,30,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(headX, headY + 4, 14, 0, Math.PI * 2);
        ctx.fill();

        // Bright core
        ctx.fillStyle = `rgba(255,200,120,${(alpha * 0.9).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(headX, headY + 4, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Broken lamp head
        ctx.fillStyle = 'rgba(22,20,20,0.9)';
        ctx.fillRect(headX - 2, headY - 2, 14, 10);
      }
    }

    // ── 4. Loose debris pile at base of alley wall ───────────────────────
    if (rng(s + 40) > 0.65) {
      const offX  = rng(s + 41) * (SECTION - 50);
      const debX  = toSX(secWX + offX);
      const debW  = 24 + rng(s + 42) * 28;
      const debH  = 6 + rng(s + 43) * 10;

      // Rubble/garbage shadow
      ctx.fillStyle = 'rgba(18,14,14,0.55)';
      ctx.beginPath();
      ctx.ellipse(debX + debW / 2, GY + 3, debW / 2, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Debris silhouette (irregular)
      ctx.fillStyle = 'rgba(32,27,24,0.78)';
      ctx.beginPath();
      ctx.moveTo(debX, GY);
      ctx.lineTo(debX + debW * 0.15, GY - debH * 0.5);
      ctx.lineTo(debX + debW * 0.35, GY - debH);
      ctx.lineTo(debX + debW * 0.6,  GY - debH * 0.7);
      ctx.lineTo(debX + debW * 0.8,  GY - debH * 0.9);
      ctx.lineTo(debX + debW, GY);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export function drawStartingBackWall(ctx: CanvasRenderingContext2D, camX: number): void {
  const wallX = -160 - camX;
  const wallY = 235;
  const wallW = 2460;
  const wallH = GROUND_Y - wallY;

  if (wallX + wallW < -80 || wallX > CANVAS_W + 80) return;

  const grad = ctx.createLinearGradient(wallX, wallY, wallX + wallW, wallY);
  grad.addColorStop(0, '#2a1711');
  grad.addColorStop(0.25, '#4a2518');
  grad.addColorStop(0.55, '#351b14');
  grad.addColorStop(0.78, '#552d1c');
  grad.addColorStop(1, '#21110d');
  ctx.fillStyle = grad;
  ctx.fillRect(wallX, wallY, wallW, wallH);

  const brickW = 54;
  const brickH = 22;
  const firstRow = Math.floor(wallY / brickH) - 1;
  const lastRow = Math.ceil((wallY + wallH) / brickH) + 1;
  const screenLeft = Math.max(wallX, -60);
  const screenRight = Math.min(wallX + wallW, CANVAS_W + 60);
  for (let row = firstRow; row <= lastRow; row++) {
    const y = row * brickH;
    if (y < wallY || y > wallY + wallH) continue;
    const offset = row % 2 === 0 ? 0 : brickW / 2;
    const firstCol = Math.floor((screenLeft - wallX - offset) / brickW) - 1;
    const lastCol = Math.ceil((screenRight - wallX - offset) / brickW) + 1;
    for (let col = firstCol; col <= lastCol; col++) {
      const x = wallX + offset + col * brickW;
      const tone = (row * 17 + col * 31) % 5;
      const colors = ['#3b1d14', '#4a2417', '#5a2b1b', '#321710', '#442018'];
      ctx.fillStyle = colors[Math.abs(tone)];
      ctx.fillRect(x + 1, y + 1, brickW - 2, brickH - 2);
      ctx.fillStyle = 'rgba(255,130,80,0.035)';
      ctx.fillRect(x + 3, y + 2, brickW - 8, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.fillRect(x + 1, y + brickH - 4, brickW - 2, 3);
    }
  }

  ctx.strokeStyle = 'rgba(12,8,7,0.65)';
  ctx.lineWidth = 2;
  for (let y = wallY; y <= wallY + wallH; y += brickH) {
    ctx.beginPath();
    ctx.moveTo(screenLeft, y);
    ctx.lineTo(screenRight, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(90,16,12,0.72)';
  ctx.fillRect(wallX, wallY, wallW, 5);
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.fillRect(wallX, wallY + 5, wallW, 16);

  ctx.strokeStyle = 'rgba(15,9,7,0.84)';
  ctx.lineWidth = 7;
  for (let x = wallX + 40; x < wallX + wallW - 30; x += 184) {
    if (x < -80 || x > CANVAS_W + 80) continue;
    ctx.beginPath();
    ctx.moveTo(x, wallY + 8);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }

  const gateX = wallX + 62;
  ctx.fillStyle = 'rgba(10,8,8,0.88)';
  ctx.fillRect(gateX, wallY + 32, 120, wallH - 32);
  ctx.strokeStyle = 'rgba(200,44,28,0.65)';
  ctx.lineWidth = 3;
  ctx.strokeRect(gateX, wallY + 32, 120, wallH - 32);
  ctx.strokeStyle = 'rgba(75,58,50,0.88)';
  ctx.lineWidth = 5;
  for (let x = gateX + 18; x < gateX + 120; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, wallY + 35);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }

  ctx.save();
  ctx.fillStyle = 'rgba(255,58,38,0.92)';
  ctx.shadowColor = 'rgba(255,40,20,0.55)';
  ctx.shadowBlur = 10;
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(tr('SEM SAÍDA'), gateX + 60, wallY + 82);
  ctx.fillStyle = 'rgba(255,120,80,0.72)';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(tr('CORREDOR FECHADO'), gateX + 60, wallY + 104);
  ctx.restore();
  ctx.textAlign = 'left';

  const topShadow = ctx.createLinearGradient(0, wallY, 0, wallY + 90);
  topShadow.addColorStop(0, 'rgba(0,0,0,0.58)');
  topShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topShadow;
  ctx.fillRect(0, wallY, CANVAS_W, 90);

  const floorShadow = ctx.createLinearGradient(0, GROUND_Y - 34, 0, GROUND_Y + 10);
  floorShadow.addColorStop(0, 'rgba(0,0,0,0)');
  floorShadow.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = floorShadow;
  ctx.fillRect(0, GROUND_Y - 34, CANVAS_W, 44);
}

// --- Ground & Platforms ---

// ── RIO COM TOCOS DE MADEIRA ──────────────────────────────────────
// Constantes em level.ts (RIVER) — importado no topo do arquivo.

// Ondas circulares na superfície da água quando algo aterrissa em um toco
type RiverRipple = { x: number; bornAt: number };
const _riverRipples: RiverRipple[] = [];
const RIPPLE_DURATION_MS = 900;

export function spawnRiverRipple(worldX: number): void {
  _riverRipples.push({ x: worldX, bornAt: Date.now() });
  // Garante limite — descarta os mais antigos se acumular
  if (_riverRipples.length > 24) _riverRipples.splice(0, _riverRipples.length - 24);
}

function drawSingleRiver(
  ctx: CanvasRenderingContext2D,
  camX: number,
  riverX1: number,
  riverX2: number,
  stumpsX: ReadonlyArray<number>,
  stumpW: number,
  stumpRise: number,
): void {
  const screenX1 = riverX1 - camX;
  const screenX2 = riverX2 - camX;
  if (screenX2 < -50 || screenX1 > CANVAS_W + 50) return;

  const waterTop = GROUND_Y + 6;
  const waterBottom = CANVAS_H + 10;
  const t = Date.now() * 0.002;

  ctx.save();

  // ── ÁGUA ─────────────────────────────────────────────────────────
  const waterGrad = ctx.createLinearGradient(0, waterTop, 0, waterBottom);
  waterGrad.addColorStop(0,    '#0d2026');
  waterGrad.addColorStop(0.25, '#08161c');
  waterGrad.addColorStop(1,    '#020608');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(screenX1, waterTop, screenX2 - screenX1, waterBottom - waterTop);

  const reflGrad = ctx.createLinearGradient(0, waterTop, 0, waterTop + 40);
  reflGrad.addColorStop(0,   'rgba(160,30,15,0.35)');
  reflGrad.addColorStop(0.6, 'rgba(80,15,8,0.15)');
  reflGrad.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = reflGrad;
  ctx.fillRect(screenX1, waterTop, screenX2 - screenX1, 40);

  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(screenX1, waterTop - 2, screenX2 - screenX1, 2);

  // ── ONDULAÇÕES ─────────────────────────────────────────────────
  ctx.strokeStyle = 'rgba(180,200,210,0.18)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const yLine = waterTop + 6 + i * 7;
    const phase = t + i * 0.6;
    ctx.beginPath();
    for (let sx = screenX1; sx <= screenX2; sx += 6) {
      const worldX = sx + camX;
      const wave = Math.sin(worldX * 0.04 + phase) * 1.5;
      if (sx === screenX1) ctx.moveTo(sx, yLine + wave);
      else ctx.lineTo(sx, yLine + wave);
    }
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(220,80,40,0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const yLine = waterTop + 2 + i * 4;
    const phase = t * 1.4 + i;
    ctx.beginPath();
    for (let sx = screenX1; sx <= screenX2; sx += 8) {
      const worldX = sx + camX;
      const wave = Math.sin(worldX * 0.03 + phase) * 1.2;
      if (sx === screenX1) ctx.moveTo(sx, yLine + wave);
      else ctx.lineTo(sx, yLine + wave);
    }
    ctx.stroke();
  }

  // ── ONDAS CIRCULARES (ripples) ──────────────────────────────────
  if (_riverRipples.length > 0) {
    const now = Date.now();
    ctx.save();
    for (let i = _riverRipples.length - 1; i >= 0; i--) {
      const r = _riverRipples[i];
      const age = now - r.bornAt;
      if (age >= RIPPLE_DURATION_MS) { _riverRipples.splice(i, 1); continue; }
      const prog = age / RIPPLE_DURATION_MS;
      const sx = r.x - camX;
      if (sx < screenX1 - 60 || sx > screenX2 + 60) continue;
      for (let k = 0; k < 3; k++) {
        const kProg = prog - k * 0.18;
        if (kProg <= 0 || kProg >= 1) continue;
        const radiusX = 6 + kProg * 56;
        const radiusY = radiusX * 0.32;
        const alpha = (1 - kProg) * 0.55;
        ctx.strokeStyle = `rgba(220,200,180,${alpha})`;
        ctx.lineWidth = 1.4 - kProg * 1.0;
        ctx.beginPath();
        ctx.ellipse(sx, waterTop + 2, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,120,60,${alpha * 0.4})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(sx, waterTop + 2, radiusX * 0.92, radiusY * 0.85, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ── REFLEXOS DOS TOCOS NA ÁGUA ──────────────────────────────────
  ctx.save();
  for (const stumpX of stumpsX) {
    const sx = stumpX - camX;
    const sw = stumpW;
    if (sx + sw < -20 || sx > CANVAS_W + 20) continue;
    const topY = GROUND_Y - stumpRise;
    const aboveH = waterTop - topY;
    const reflH = aboveH + 6;
    const slices = 8;
    const sliceH = reflH / slices;
    for (let i = 0; i < slices; i++) {
      const reflY = waterTop + i * sliceH;
      const wave = Math.sin(t * 2.2 + (stumpX + i * 8) * 0.05) * (1.2 + i * 0.4);
      const alpha = Math.max(0, 0.32 - i * 0.035);
      ctx.fillStyle = `rgba(90,58,30,${alpha})`;
      ctx.fillRect(sx + wave, reflY, sw, sliceH + 0.5);
      ctx.fillStyle = `rgba(122,80,40,${alpha * 0.6})`;
      ctx.fillRect(sx + wave, reflY, 4, sliceH + 0.5);
      ctx.fillStyle = `rgba(58,36,16,${alpha * 0.7})`;
      ctx.fillRect(sx + sw - 6 + wave, reflY, 6, sliceH + 0.5);
    }
  }
  ctx.restore();

  // ── TOCOS DE MADEIRA ─────────────────────────────────────────────
  for (const stumpX of stumpsX) {
    const sx = stumpX - camX;
    const sw = stumpW;
    const topY = GROUND_Y - stumpRise;
    const submergedH = 70 + stumpRise;

    const shadowGrad = ctx.createRadialGradient(sx + sw/2, waterTop + 3, 4, sx + sw/2, waterTop + 3, sw * 0.9);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,0.5)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(sx + sw/2, waterTop + 3, sw * 0.85, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3a2614';
    ctx.fillRect(sx + 4, waterTop, sw - 8, submergedH);
    ctx.fillStyle = 'rgba(0,30,40,0.55)';
    ctx.fillRect(sx + 4, waterTop, sw - 8, submergedH);

    ctx.fillStyle = '#5a3a1e';
    ctx.fillRect(sx, topY - 4, sw, waterTop - topY + 12);
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(sx + sw - 6, topY - 4, 6, waterTop - topY + 12);
    ctx.fillStyle = '#7a5028';
    ctx.fillRect(sx, topY - 4, 4, waterTop - topY + 12);

    ctx.fillStyle = '#7a5028';
    ctx.beginPath();
    ctx.ellipse(sx + sw/2, topY - 2, sw/2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a1e';
    ctx.beginPath();
    ctx.ellipse(sx + sw/2, topY - 2, sw/2 - 4, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 1;
    for (let r = 4; r < sw/2 - 6; r += 5) {
      ctx.beginPath();
      ctx.ellipse(sx + sw/2, topY - 2, r, Math.max(1, r * 0.18), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a1808';
    ctx.beginPath();
    ctx.ellipse(sx + sw/2, topY - 2, 3, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(220,80,40,0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let dx = -8; dx <= sw + 8; dx += 4) {
      const ww = Math.sin(t * 3 + (sx + dx) * 0.15) * 1.5;
      if (dx === -8) ctx.moveTo(sx + dx, waterTop + ww);
      else ctx.lineTo(sx + dx, waterTop + ww);
    }
    ctx.stroke();
  }

  ctx.restore();
}

export function drawRiver(ctx: CanvasRenderingContext2D, camX: number): void {
  drawSingleRiver(ctx, camX, RIVER.X1, RIVER.X2, RIVER.STUMPS_X, RIVER.STUMP_W, RIVER.STUMP_RISE);
  drawSingleRiver(ctx, camX, RIVER2.X1, RIVER2.X2, RIVER2.STUMPS_X, RIVER2.STUMP_W, RIVER2.STUMP_RISE);
}

export function drawGround(
  ctx: CanvasRenderingContext2D,
  camX: number,
  platforms?: ReadonlyArray<{ x: number; w: number; type: string }>,
): void {
  // Abyss / void — fills the entire bottom area; holes reveal this through the ground segments
  const abyssGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
  abyssGrad.addColorStop(0,    '#0a0005');  // very dark plum at ground level (hinting at depth)
  abyssGrad.addColorStop(0.18, '#050003');  // almost black
  abyssGrad.addColorStop(1,    '#000000');  // pure black abyss bottom
  ctx.fillStyle = abyssGrad;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y + 10);

  // Depth striations — horizontal lines fading into the void, suggesting infinite fall
  for (let dy = GROUND_Y + 4; dy < CANVAS_H; dy += 10) {
    const t = (dy - GROUND_Y) / (CANVAS_H - GROUND_Y);
    const alpha = (1 - t) * 0.22;  // fades to zero at the very bottom
    ctx.strokeStyle = `rgba(60,0,20,${alpha.toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, dy);
    ctx.lineTo(CANVAS_W, dy);
    ctx.stroke();
  }

  // Red mist bleeding up from the void at the ground edge
  const mistGrad = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y + 28);
  mistGrad.addColorStop(0,   'rgba(120,10,5,0.28)');
  mistGrad.addColorStop(0.6, 'rgba(60,3,2,0.10)');
  mistGrad.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 28);

  // Bueiros agora são objetos `pothole` editáveis — desenhados em drawPotholes()
}

// ── Desenha objetos pothole (bueiros editáveis) — poço cilíndrico procedural
// Visual gerado 100% via Canvas: concreto úmido, anéis cilíndricos, musgo e sombras.
//
// BACKUP — versão toda preta (restaurar se necessário):
// export function drawPotholes(ctx, platforms, camX) {
//   for (const p of platforms) {
//     if (p.type !== 'pothole') continue;
//     const sx1 = p.x - camX; const sx2 = p.x + p.w - camX;
//     if (sx2 < -20 || sx1 > CANVAS_W + 20) continue;
//     ctx.save(); ctx.fillStyle = '#000000';
//     ctx.fillRect(sx1, p.y, sx2 - sx1, Math.max(20, p.h)); ctx.restore();
//   }
// }
export function drawPotholes(
  ctx: CanvasRenderingContext2D,
  platforms: ReadonlyArray<{ x: number; y: number; w: number; h: number; type: string }>,
  camX: number,
): void {
  for (const p of platforms) {
    if (p.type !== 'pothole') continue;

    const sx1 = p.x - camX;
    const sx2 = p.x + p.w - camX;
    if (sx2 < -20 || sx1 > CANVAS_W + 20) continue;

    const topY = p.y;
    const totalH = Math.max(20, p.h);
    const w = sx2 - sx1;
    const cx = sx1 + w / 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(sx1, topY, w, totalH);
    ctx.clip();

    // ── 1. BASE — concreto úmido escuro (verde-musgo muito escuro)
    ctx.fillStyle = '#181810';
    ctx.fillRect(sx1, topY, w, totalH);

    // ── 2. COLUNA CENTRAL — luz vinda de cima, ligeiramente mais clara
    const centerLight = ctx.createLinearGradient(sx1, 0, sx1 + w, 0);
    centerLight.addColorStop(0,    'rgba(0,0,0,0)');
    centerLight.addColorStop(0.25, 'rgba(0,0,0,0)');
    centerLight.addColorStop(0.4,  'rgba(38,35,14,0.55)');
    centerLight.addColorStop(0.5,  'rgba(50,46,18,0.75)');
    centerLight.addColorStop(0.6,  'rgba(38,35,14,0.55)');
    centerLight.addColorStop(0.75, 'rgba(0,0,0,0)');
    centerLight.addColorStop(1,    'rgba(0,0,0,0)');
    ctx.fillStyle = centerLight;
    ctx.fillRect(sx1, topY, w, totalH);

    // ── 3. ANÉIS CILÍNDRICOS — marcas horizontais de seções de concreto
    const ringSpacing = Math.max(8, totalH / 7);
    for (let ry = topY + ringSpacing * 0.6; ry < topY + totalH; ry += ringSpacing) {
      // fade-in pelo progresso (mais visível no meio, some no fundo)
      const prog = (ry - topY) / totalH;
      const alpha = 0.18 + prog * 0.12;

      // linha escura (junta do anel)
      ctx.strokeStyle = `rgba(0,0,0,${alpha + 0.15})`;
      ctx.lineWidth = Math.max(1, w * 0.025);
      ctx.beginPath();
      ctx.moveTo(sx1 + w * 0.04, ry);
      ctx.lineTo(sx1 + w * 0.96, ry);
      ctx.stroke();

      // reflexo claro logo acima (borda superior do anel)
      ctx.strokeStyle = `rgba(55,52,20,${alpha * 0.6})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx1 + w * 0.08, ry - 1.5);
      ctx.lineTo(sx1 + w * 0.92, ry - 1.5);
      ctx.stroke();
    }

    // ── 4. MANCHAS DE MUSGO — retângulos determinísticos baseados em posição
    const seed = Math.floor(p.x / 10);
    const mossCount = 6 + (seed % 5);
    for (let i = 0; i < mossCount; i++) {
      const s1 = Math.sin((seed + i) * 127.1) * 0.5 + 0.5;
      const s2 = Math.sin((seed + i) * 311.7) * 0.5 + 0.5;
      const s3 = Math.sin((seed + i) * 74.3)  * 0.5 + 0.5;
      const s4 = Math.sin((seed + i) * 193.5) * 0.5 + 0.5;

      const mx = sx1 + w * 0.08 + s1 * w * 0.84;
      const my = topY + totalH * 0.12 + s2 * totalH * 0.72;
      const mw = 2 + s3 * w * 0.18;
      const mh = 3 + s4 * totalH * 0.14;

      // Verde-musgo muito discreto
      const g = Math.floor(38 + s1 * 18);
      const b = Math.floor(5  + s2 * 8);
      ctx.fillStyle = `rgba(14,${g},${b},0.22)`;
      ctx.fillRect(mx - mw / 2, my - mh / 2, mw, mh);
    }

    // ── 5. RISCO VERTICAL ÚMIDO — fio d'água escorrendo pelo centro
    const wetGrad = ctx.createLinearGradient(0, topY, 0, topY + totalH);
    wetGrad.addColorStop(0,   'rgba(28,42,14,0)');
    wetGrad.addColorStop(0.2, 'rgba(28,42,14,0.18)');
    wetGrad.addColorStop(0.7, 'rgba(20,32,10,0.28)');
    wetGrad.addColorStop(1,   'rgba(10,18,6,0.10)');
    ctx.fillStyle = wetGrad;
    ctx.fillRect(cx - w * 0.06, topY, w * 0.12, totalH);

    // ── 6. SOMBRAS LATERAIS — paredes do poço bem escuras
    const shadowL = ctx.createLinearGradient(sx1, 0, sx1 + w * 0.42, 0);
    shadowL.addColorStop(0, 'rgba(0,0,0,0.82)');
    shadowL.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowL;
    ctx.fillRect(sx1, topY, w * 0.42, totalH);

    const shadowR = ctx.createLinearGradient(sx1 + w, 0, sx1 + w * 0.58, 0);
    shadowR.addColorStop(0, 'rgba(0,0,0,0.82)');
    shadowR.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowR;
    ctx.fillRect(sx1 + w * 0.58, topY, w * 0.42, totalH);

    // ── 7. SOMBRA DO FUNDO — quanto mais fundo, mais escuro
    const shadowBot = ctx.createLinearGradient(0, topY + totalH * 0.45, 0, topY + totalH);
    shadowBot.addColorStop(0, 'rgba(0,0,0,0)');
    shadowBot.addColorStop(1, 'rgba(0,0,0,0.92)');
    ctx.fillStyle = shadowBot;
    ctx.fillRect(sx1, topY + totalH * 0.45, w, totalH * 0.55);

    // ── 8. SOMBRA DO TOPO — borda da abertura projeta sombra para dentro
    const shadowTop = ctx.createLinearGradient(0, topY, 0, topY + totalH * 0.22);
    shadowTop.addColorStop(0, 'rgba(0,0,0,0.60)');
    shadowTop.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shadowTop;
    ctx.fillRect(sx1, topY, w, totalH * 0.22);

    ctx.restore();
  }
}

// ── VILA HUMILDE DE MADEIRA ────────────────────────────────────────
// Backdrop após o muro x:25929 até x:29457 — casas de madeira pobres
// em primeiro plano de fundo, formando uma vila/favela onde o drone
// encontra os 2 NPCs. A partir do muro x:29457 volta o cenário de prédios.
// SHANTY_CLIP_X2: clip estende até x:29540 (início do muro) para que a última
// casa da fileira (x:29280, ~324px) não seja cortada ao meio — a parede encobre
// a borda do clip, produzindo uma transição limpa.
const SHANTY_X1 = 25929;
const SHANTY_X2 = 29457;       // limite dos loops de casas/poças (não iniciar nova casa na lacuna)
const SHANTY_CLIP_X2 = 29540;  // limite do clip — coincide com o início do muro x:29540

export function drawShantyVillage(ctx: CanvasRenderingContext2D, camX: number): void {
  const sx = SHANTY_X1 - camX;
  const ex = SHANTY_CLIP_X2 - camX;   // clip vai até o muro, não até SHANTY_X2
  if (ex < -20 || sx > CANVAS_W + 20) return;

  ctx.save();
  ctx.beginPath();
  ctx.rect(sx, 0, ex - sx, GROUND_Y);
  ctx.clip();

  // ── 1. SILHUETA DE MORRO ESCURO no fundo (esconde os prédios atrás)
  ctx.fillStyle = '#1a100a';
  ctx.beginPath();
  ctx.moveTo(sx, GROUND_Y);
  for (let x = SHANTY_X1; x <= SHANTY_X2; x += 35) {
    const seed = ((x * 374761393) >>> 0);
    const hillH = 200 + (seed % 100);
    ctx.lineTo(x - camX, GROUND_Y - hillH);
  }
  ctx.lineTo(ex, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Faixa de transição superior do morro (gradiente para sumir suave)
  const hillFade = ctx.createLinearGradient(0, GROUND_Y - 320, 0, GROUND_Y - 180);
  hillFade.addColorStop(0, 'rgba(15,8,5,0)');
  hillFade.addColorStop(1, 'rgba(15,8,5,0.6)');
  ctx.fillStyle = hillFade;
  ctx.fillRect(sx, GROUND_Y - 320, ex - sx, 140);

  // ── 2. CASINHAS DE MADEIRA ──
  // Função auxiliar para desenhar uma casa individualmente
  function drawShantyHouse(
    hx: number,
    seedBase: number,
    baseYOffset: number,
    scale: number,
  ): void {
    const seed = (seedBase >>> 0);
    const houseW = Math.round((260 + (seed % 160)) * scale);
    // Altura uniforme: variação mínima (±12px) para evitar casas achatadas
    const houseH = Math.round((200 + ((seed >> 4) % 25)) * scale);

    // Todas as casas pousam no chão na mesma linha base
    const baseY = GROUND_Y - 4 - baseYOffset;
    const topY = baseY - houseH;
    const screenX = hx - camX;

    if (screenX + houseW < -20 || screenX > CANVAS_W + 20) return;

    // Sombra projetada no chão
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(screenX + houseW / 2, baseY + 3, houseW * 0.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Corpo da casa — tons de madeira velha, mais escuros e encardidos
    const woodTones = ['#5c3a20', '#6a4228', '#4e2e14', '#624030', '#583625', '#4a301a'];
    const wood = woodTones[seed % woodTones.length];
    ctx.fillStyle = wood;
    ctx.fillRect(screenX, topY, houseW, houseH);

    // Sujeira geral: camada de escurecimento sujo por cima
    const grimeGrad = ctx.createLinearGradient(screenX, topY, screenX, baseY);
    grimeGrad.addColorStop(0, 'rgba(10,6,2,0.35)');
    grimeGrad.addColorStop(0.4, 'rgba(10,6,2,0.10)');
    grimeGrad.addColorStop(1, 'rgba(10,6,2,0.55)');
    ctx.fillStyle = grimeGrad;
    ctx.fillRect(screenX, topY, houseW, houseH);

    // Sombra interna lateral direita
    const sideShade = ctx.createLinearGradient(screenX, 0, screenX + houseW, 0);
    sideShade.addColorStop(0, 'rgba(255,200,140,0.06)');
    sideShade.addColorStop(0.4, 'rgba(0,0,0,0)');
    sideShade.addColorStop(1, 'rgba(0,0,0,0.52)');
    ctx.fillStyle = sideShade;
    ctx.fillRect(screenX, topY, houseW, houseH);

    // Tábuas verticais — algumas mais irregulares (quebradas)
    ctx.lineWidth = 1;
    const plankW = Math.round((10 + (seed % 5)) * scale);
    let plankIdx = 0;
    for (let px = screenX + plankW; px < screenX + houseW; px += plankW, plankIdx++) {
      // Usa índice relativo (estável entre frames) — não a posição de tela
      const plankSeed = ((plankIdx * 1234567) ^ seed) >>> 0;
      const isBroken = (plankSeed % 8) === 0;
      // Junta escura
      ctx.strokeStyle = isBroken ? 'rgba(8,4,2,0.90)' : 'rgba(20,12,5,0.65)';
      ctx.lineWidth = isBroken ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(px, topY + 2);
      ctx.lineTo(px, topY + houseH);
      ctx.stroke();
      // Tábua quebrada: buraco escuro em posição aleatória
      if (isBroken) {
        const bHoleY = topY + houseH * 0.2 + (plankSeed % Math.round(houseH * 0.5));
        const bHoleH = Math.round(10 + (plankSeed % 18) * scale);
        ctx.fillStyle = 'rgba(5,3,1,0.80)';
        ctx.fillRect(px - 2, bHoleY, plankW + 1, bHoleH);
      }
    }
    // Linhas horizontais de deformação (madeira empenada)
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    const warpCount = 2 + (seed % 3);
    for (let i = 0; i < warpCount; i++) {
      const wy = topY + houseH * (0.2 + i * 0.22);
      ctx.beginPath();
      ctx.moveTo(screenX, wy);
      ctx.lineTo(screenX + houseW, wy + ((seed >> (i * 3)) % 5) - 2);
      ctx.stroke();
    }

    // Manchas de umidade/mofo — múltiplas, grandes
    const stainCount = 3 + (seed % 4);
    for (let si = 0; si < stainCount; si++) {
      const stSeed = ((seed ^ (si * 6364136223)) >>> 0);
      const stX = screenX + (stSeed % Math.max(1, houseW - 30));
      const stY = topY + ((stSeed >> 8) % houseH);
      const stW = 20 + ((stSeed >> 16) % 60);
      const stH = 10 + ((stSeed >> 20) % 30);
      ctx.fillStyle = `rgba(${5 + (stSeed % 10)},${3 + (stSeed % 6)},${1},${0.30 + (stSeed % 20) / 100})`;
      ctx.fillRect(stX, stY, stW, stH);
    }

    // Rachaduras na parede — linhas diagonais irregulares
    const crackCount = 1 + (seed % 3);
    for (let ci = 0; ci < crackCount; ci++) {
      const crSeed = ((seed ^ (ci * 2246822519)) >>> 0);
      const crX = screenX + 20 + (crSeed % Math.max(1, houseW - 40));
      const crY = topY + 10 + ((crSeed >> 8) % Math.round(houseH * 0.6));
      const crLen = 15 + ((crSeed >> 12) % 35);
      ctx.strokeStyle = 'rgba(5,3,1,0.70)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(crX, crY);
      ctx.lineTo(crX + ((crSeed >> 6) % 9) - 4, crY + crLen * 0.5);
      ctx.lineTo(crX + ((crSeed >> 4) % 11) - 5, crY + crLen);
      ctx.stroke();
    }

    // ── TINTA DESCASCADA ──────────────────────────────────────────────
    // Manchas de tinta velha (branca/amarelada) se soltando da madeira
    const peelCount = 1 + (seed % 3);
    for (let pi = 0; pi < peelCount; pi++) {
      const pSeed = ((seed ^ (pi * 3141592653)) >>> 0);
      const pX = screenX + 10 + (pSeed % Math.max(1, houseW - 50));
      const pY = topY + Math.round(houseH * 0.10) + ((pSeed >> 8) % Math.round(houseH * 0.50));
      const pW = 18 + ((pSeed >> 12) % 40);
      const pH = 8 + ((pSeed >> 16) % 20);
      // Camada de tinta antiga (bege/amarelado desbotado)
      ctx.fillStyle = `rgba(${160 + (pSeed % 40)},${130 + (pSeed % 30)},${80 + (pSeed % 25)},0.55)`;
      ctx.beginPath();
      ctx.moveTo(pX, pY);
      ctx.lineTo(pX + pW * 0.6, pY - 3);
      ctx.lineTo(pX + pW, pY + pH * 0.3);
      ctx.lineTo(pX + pW - 4, pY + pH);
      ctx.lineTo(pX + 3, pY + pH + 2);
      ctx.closePath();
      ctx.fill();
      // Borda escura simulando a tinta levantando
      ctx.strokeStyle = 'rgba(20,12,4,0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Sombra embaixo da tinta solta (profundidade)
      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      ctx.fillRect(pX + 2, pY + pH, pW - 4, 2);
    }

    // ── PICHAÇÕES ──────────────────────────────────────────────────────
    // Rabiscos de spray em algumas casas (~40%)
    if ((seed % 5) < 2) {
      const tagSeed  = ((seed * 1664525 + 1013904223) >>> 0);
      const tagCount = 1 + (tagSeed % 2);
      // Palavras típicas de pichação de favela oprimida
      const tags = ['ZIKA', '157', 'CV', 'X', 'LUTA', 'NÃO', 'PAZ?', 'FORA', '13', 'DZ7', 'BORA'];
      // Cores de spray: vermelho, branco sujo, amarelo, verde
      const tagColors = [
        'rgba(190,25,15,0.75)',
        'rgba(200,185,140,0.65)',
        'rgba(180,160,30,0.70)',
        'rgba(30,130,60,0.65)',
        'rgba(160,20,10,0.80)',
      ];
      for (let ti = 0; ti < tagCount; ti++) {
        const tSeed = ((tagSeed ^ (ti * 6364136223)) >>> 0);
        const tagWord  = tags[tSeed % tags.length];
        const tagColor = tagColors[(tSeed >> 4) % tagColors.length];
        const tagX = screenX + 14 + (tSeed % Math.max(1, houseW - 60));
        // Pichações ficam no terço superior da parede (acima das portas/janelas)
        const tagY = topY + Math.round(houseH * 0.15) + ((tSeed >> 8) % Math.round(houseH * 0.30));
        const tagSize = Math.round((10 + (tSeed % 8)) * scale);
        // Glow de spray ao redor da letra (halo difuso)
        const tagCx = tagX + (tagWord.length * tagSize * 0.35);
        const glowR = ctx.createRadialGradient(tagCx, tagY - tagSize * 0.5, 1, tagCx, tagY - tagSize * 0.5, tagWord.length * tagSize * 0.65 + 4);
        glowR.addColorStop(0, 'rgba(255,200,80,0.12)');
        glowR.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glowR;
        ctx.fillRect(tagX - 8, tagY - tagSize - 6, tagWord.length * tagSize * 0.75 + 16, tagSize + 14);
        // Texto em si — fonte condensada e grossa, ligeiramente inclinado
        ctx.save();
        ctx.translate(tagX, tagY);
        ctx.rotate(-0.06 + ((tSeed % 7) - 3) * 0.02);
        ctx.font = `bold ${tagSize}px monospace`;
        ctx.fillStyle = tagColor;
        ctx.fillText(tagWord, 0, 0);
        ctx.restore();
      }
    }

    // Desgaste severo na base (mofo avançado, 30% da altura)
    const baseGrime = ctx.createLinearGradient(0, baseY - Math.round(houseH * 0.30), 0, baseY);
    baseGrime.addColorStop(0, 'rgba(8,5,2,0)');
    baseGrime.addColorStop(1, 'rgba(8,5,2,0.65)');
    ctx.fillStyle = baseGrime;
    ctx.fillRect(screenX, baseY - Math.round(houseH * 0.30), houseW, Math.round(houseH * 0.30));

    // Faixa de sujeira na base (terra/umidade)
    ctx.fillStyle = 'rgba(15,9,3,0.55)';
    ctx.fillRect(screenX + 2, baseY - Math.round(18 * scale), houseW - 4, Math.round(18 * scale));

    // ── TELHADO triangular — telhado mais suave (proporção 0.22 da largura) ──
    const roofH = houseW * 0.22;
    const roofPeak = topY - roofH;
    const roofGrad = ctx.createLinearGradient(0, roofPeak, 0, topY);
    roofGrad.addColorStop(0, '#5a3a22');
    roofGrad.addColorStop(0.5, '#3a2414');
    roofGrad.addColorStop(1, '#1f130a');
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(screenX - 6, topY);
    ctx.lineTo(screenX + houseW / 2, roofPeak);
    ctx.lineTo(screenX + houseW + 6, topY);
    ctx.closePath();
    ctx.fill();
    // Borda do telhado escura
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(screenX - 6, topY);
    ctx.lineTo(screenX + houseW / 2, roofPeak);
    ctx.lineTo(screenX + houseW + 6, topY);
    ctx.stroke();
    // Manchas de ferrugem
    ctx.fillStyle = 'rgba(180,75,25,0.40)';
    ctx.fillRect(screenX + houseW * 0.25, topY - 4, houseW * 0.45, 3);
    // Linhas de telha
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    for (let i = 1; i < 4; i++) {
      const ty = topY - roofH * (i / 4);
      const tShrink = (houseW / 2) * (i / 4);
      ctx.beginPath();
      ctx.moveTo(screenX - 6 + tShrink, ty);
      ctx.lineTo(screenX + houseW + 6 - tShrink, ty);
      ctx.stroke();
    }

    // ── LAYOUT ESTRUTURADO: janelas e porta em zonas separadas, sem sobreposição ──
    // Dimensões compartilhadas
    const winW  = Math.max(14, Math.round(houseW * 0.19));
    const winH  = Math.max(12, Math.round(houseH * 0.24));
    const doorW = Math.max(16, Math.round(houseW * 0.15));
    const doorH = Math.max(28, Math.round(houseH * 0.42));
    const winY  = topY + houseH * 0.55;   // janelas no terço inferior (nível da porta)
    const doorY = baseY - doorH;           // porta encosta no chão

    // Layout para casa larga (2 janelas):
    //   [WIN_L | gap | DOOR | gap | WIN_R]
    //   8%–27% | 27%–41% | 41%–56% | 56%–67% | 67%–86%
    // Layout para casa estreita (1 janela), alternado por seed:
    //   A: [WIN | gap | DOOR]  10%–29% | 29%–55% | 55%–70%
    //   B: [DOOR | gap | WIN]  10%–25% | 25%–52% | 52%–71%
    const layout2W = {
      winLX: screenX + houseW * 0.08,
      doorX: screenX + houseW * 0.41,
      winRX: screenX + houseW * 0.67,
    };
    const layout1A = { winX: screenX + houseW * 0.10, doorX: screenX + houseW * 0.55 };
    const layout1B = { doorX: screenX + houseW * 0.10, winX: screenX + houseW * 0.52 };

    const useTwoWindows = houseW > 200;
    const layout1 = ((seed >> 28) % 2 === 0) ? layout1A : layout1B;

    // Helper: desenha uma janela em (wx, winY)
    function drawWindow(wx: number, wi: number): void {
      const litSeed = (seed ^ (wi * 7919)) >>> 0;
      const litUp   = (litSeed >> 20) % 3 !== 0;
      ctx.fillStyle = '#0e0805';
      ctx.fillRect(wx - 2, winY - 2, winW + 4, winH + 4);
      if (litUp) {
        ctx.fillStyle = 'rgba(255,180,80,0.95)';
        ctx.fillRect(wx, winY, winW, winH);
        const glow = ctx.createRadialGradient(wx + winW / 2, winY + winH / 2, 0, wx + winW / 2, winY + winH / 2, winW * 1.6);
        glow.addColorStop(0, 'rgba(255,160,60,0.30)');
        glow.addColorStop(1, 'rgba(255,160,60,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(wx - winW, winY - winH, winW * 3, winH * 3);
      } else {
        ctx.fillStyle = 'rgba(35,25,15,0.95)';
        ctx.fillRect(wx, winY, winW, winH);
      }
      ctx.strokeStyle = 'rgba(15,8,4,0.95)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(wx + winW / 2, winY); ctx.lineTo(wx + winW / 2, winY + winH);
      ctx.moveTo(wx, winY + winH / 2); ctx.lineTo(wx + winW, winY + winH / 2);
      ctx.stroke();
    }

    // Helper: desenha a porta em (dx, doorY)
    function drawDoor(dx: number): void {
      ctx.fillStyle = '#1a0e06';
      ctx.fillRect(dx, doorY, doorW, doorH);
      ctx.strokeStyle = 'rgba(60,35,18,0.7)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dx + doorW / 3, doorY); ctx.lineTo(dx + doorW / 3, doorY + doorH);
      ctx.moveTo(dx + doorW * 2 / 3, doorY); ctx.lineTo(dx + doorW * 2 / 3, doorY + doorH);
      ctx.stroke();
      ctx.fillStyle = 'rgba(180,140,90,0.85)';
      ctx.fillRect(dx + doorW - 4, doorY + doorH * 0.55, 2, 2);
    }

    if (useTwoWindows) {
      drawWindow(layout2W.winLX, 0);
      drawDoor(layout2W.doorX);
      drawWindow(layout2W.winRX, 1);
    } else {
      if ((seed >> 16) % 5 !== 0) drawWindow(layout1.winX, 0);
      drawDoor(layout1.doorX);
    }

    // ── ANTENA de TV improvisada ──
    if ((seed >> 6) % 3 === 0) {
      ctx.strokeStyle = 'rgba(15,12,8,0.90)';
      ctx.lineWidth = 1;
      const antX = screenX + houseW * 0.55;
      ctx.beginPath();
      ctx.moveTo(antX, roofPeak);
      ctx.lineTo(antX, roofPeak - 20);
      ctx.moveTo(antX - 7, roofPeak - 15);
      ctx.lineTo(antX + 7, roofPeak - 15);
      ctx.moveTo(antX - 5, roofPeak - 20);
      ctx.lineTo(antX + 5, roofPeak - 20);
      ctx.stroke();
    }

    // ── CHAMINÉ com fumaça em algumas casas ──
    if ((seed >> 10) % 4 === 0) {
      const chimX = screenX + houseW * 0.72;
      const chimY = roofPeak + Math.round(roofH * 0.5);
      ctx.fillStyle = '#2a1810';
      ctx.fillRect(chimX, chimY, 7, Math.round(16 * scale));
      ctx.fillStyle = 'rgba(120,110,100,0.30)';
      ctx.beginPath();
      ctx.arc(chimX + 3, chimY - 5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(140,130,120,0.20)';
      ctx.beginPath();
      ctx.arc(chimX + 6, chimY - 14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(160,150,140,0.12)';
      ctx.beginPath();
      ctx.arc(chimX + 9, chimY - 25, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ── FILEIRA DE FUNDO: casas menores em paralax 0.88 (mais distantes) ──
  // ctx.translate desloca +camX*0.12 para que screenX = hx - camX vire hx - camX*0.88
  const BG_STEP = 320;
  const bgStartX = Math.ceil(SHANTY_X1 / BG_STEP) * BG_STEP;
  ctx.save();
  ctx.translate(Math.round(camX * 0.12), 0);
  ctx.globalAlpha = 0.50;
  for (let hx = bgStartX; hx < SHANTY_X2; hx += BG_STEP) {
    const bgSeed = ((hx * 374761393 + 9999) >>> 0);
    const skip = (bgSeed % 6) === 0;
    if (skip) continue;
    drawShantyHouse(hx, bgSeed, 18, 0.68);
  }
  ctx.restore();

  // ── FILEIRA PRINCIPAL: casas grandes, sem espaços — step < min_houseW ──
  const HOUSE_STEP = 240;  // menor que a largura mínima (260px) → casas sempre sobrepostas/tocando
  const startX = Math.ceil(SHANTY_X1 / HOUSE_STEP) * HOUSE_STEP;
  for (let hx = startX; hx < SHANTY_X2; hx += HOUSE_STEP) {
    const seed = ((hx * 2654435761) >>> 0);
    drawShantyHouse(hx, seed, 0, 1.0);  // sem skip — terreno totalmente coberto
  }

  // ── 3. POÇAS D'ÁGUA SUJA ──────────────────────────────────────────
  // Geradas deterministicamente entre x:SHANTY_X1 e SHANTY_X2
  const PUDDLE_STEP = 170;
  const puddleStart = Math.ceil(SHANTY_X1 / PUDDLE_STEP) * PUDDLE_STEP;
  for (let px = puddleStart; px < SHANTY_X2; px += PUDDLE_STEP) {
    const pSeed = ((px * 3141592653) >>> 0);
    if ((pSeed % 5) === 0) continue;          // ~20% de posições sem poça

    const pScreenX = px - camX;
    const pW = 30 + (pSeed % 60);             // largura 30–90px
    const pH = 4  + (pSeed % 7);              // altura (profundidade) 4–10px
    const pX = pScreenX - pW / 2 + ((pSeed >> 8) % 40) - 20;
    const pY = GROUND_Y - 2;                  // pousada no chão

    if (pX + pW < sx || pX > ex) continue;

    // Corpo da poça — água escura e suja
    const puddleGrad = ctx.createRadialGradient(
      pX + pW / 2, pY, 0,
      pX + pW / 2, pY, pW * 0.6,
    );
    puddleGrad.addColorStop(0,   'rgba(30,20,12,0.80)');
    puddleGrad.addColorStop(0.6, 'rgba(20,12,6,0.65)');
    puddleGrad.addColorStop(1,   'rgba(10,6,3,0)');
    ctx.fillStyle = puddleGrad;
    ctx.beginPath();
    ctx.ellipse(pX + pW / 2, pY, pW / 2, pH, 0, 0, Math.PI * 2);
    ctx.fill();

    // Reflexo da iluminação ambiente — tom avermelhado do regime
    const hasWarmReflection = (pSeed % 3) !== 0;
    if (hasWarmReflection) {
      const reflColor = (pSeed % 4) === 0
        ? 'rgba(255,120,40,0.18)'    // reflexo de janela acesa (laranja quente)
        : 'rgba(160,20,8,0.14)';     // reflexo dos holofotes vermelhos do regime
      const refGrad = ctx.createLinearGradient(pX, pY - pH, pX + pW * 0.65, pY);
      refGrad.addColorStop(0, reflColor);
      refGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = refGrad;
      ctx.beginPath();
      ctx.ellipse(pX + pW / 2, pY, pW / 2, pH, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Especular — pequeno brilho branco
    ctx.fillStyle = 'rgba(200,190,170,0.22)';
    ctx.beginPath();
    ctx.ellipse(
      pX + pW * 0.35, pY - 1,
      pW * 0.12, pH * 0.35,
      -0.3, 0, Math.PI * 2,
    );
    ctx.fill();
  }

  // ── 4. NÉVOA BAIXA atmosférica integrando ao chão ──
  const fogGrad = ctx.createLinearGradient(0, GROUND_Y - 60, 0, GROUND_Y);
  fogGrad.addColorStop(0, 'rgba(40,25,15,0)');
  fogGrad.addColorStop(1, 'rgba(40,25,15,0.55)');
  ctx.fillStyle = fogGrad;
  ctx.fillRect(sx, GROUND_Y - 60, ex - sx, 60);

  ctx.restore();
}

// ── ESCADA LATERAL — renderiza todas as plataformas _stair:true ─────
// flipX:true na plataforma inverte a escada horizontalmente.
// Degraus de colisão ficam no level-patch.json (hideRender:true).
const STAIR_STEP_W = 50;   // largura de cada degrau (px)
const STAIR_STEP_H = 18;   // altura de cada espelho  (px)

export function drawStaircase(ctx: CanvasRenderingContext2D, camX: number, platforms: Platform[]): void {
  if (!platforms) return;
  const BRIGHT  = '#d0dce8';
  const MID     = '#8a9aaa';
  const DARK    = '#4a5560';
  const OUTLINE = '#1a2028';

  for (const plat of platforms) {
    if (!(plat as any)._stair) continue;
    const N      = Math.max(1, Math.round(plat.h / STAIR_STEP_H));
    const totalW = N * STAIR_STEP_W;
    const totalH = N * STAIR_STEP_H;
    const sx     = plat.x - camX;
    if (sx + totalW < -20 || sx > CANVAS_W + 20) continue;

    const baseY = plat.y + plat.h;
    ctx.save();
    if (plat.flipX) {
      // Espelha horizontalmente: pivot na borda direita da escada
      ctx.translate(sx + totalW, 0);
      ctx.scale(-1, 1);
      _drawStaircaseFrame(ctx, 0, totalW, totalH, N, baseY, BRIGHT, MID, DARK, OUTLINE);
    } else {
      _drawStaircaseFrame(ctx, sx, totalW, totalH, N, baseY, BRIGHT, MID, DARK, OUTLINE);
    }
    ctx.restore();
  }
}

function _drawStaircaseFrame(
  ctx: CanvasRenderingContext2D,
  sx: number, totalW: number, totalH: number, N: number, baseY: number,
  BRIGHT: string, MID: string, DARK: string, OUTLINE: string,
): void {
  const stepW = totalW / N;
  const stepH = totalH / N;

  // ── 1. Stringer diagonal ────────────────────────────────────────────
  ctx.strokeStyle = DARK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(sx,     baseY - 2);
  ctx.lineTo(sx + totalW, baseY - totalH - 2);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = MID;
  ctx.beginPath();
  ctx.moveTo(sx + 3, baseY - 2);
  ctx.lineTo(sx + totalW + 3, baseY - totalH - 2);
  ctx.stroke();

  // ── 2. Degraus: riser + tread + rebite ─────────────────────────────
  for (let i = 0; i < N; i++) {
    const tx = sx + i * stepW;
    const ty = baseY - (i + 1) * stepH;

    // Riser bar (vertical)
    const rGrad = ctx.createLinearGradient(tx, 0, tx + 3, 0);
    rGrad.addColorStop(0, BRIGHT);
    rGrad.addColorStop(1, DARK);
    ctx.fillStyle = rGrad;
    ctx.fillRect(tx, ty, 3, stepH);

    // Tread bar (horizontal)
    const tGrad = ctx.createLinearGradient(tx, ty, tx, ty + 5);
    tGrad.addColorStop(0,   BRIGHT);
    tGrad.addColorStop(0.4, MID);
    tGrad.addColorStop(1,   DARK);
    ctx.fillStyle = tGrad;
    ctx.fillRect(tx - 1, ty, stepW + 2, 5);

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(tx - 1, ty, stepW + 2, 5);

    // Rebite
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(tx + 1.5, ty + 2.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = BRIGHT;
    ctx.beginPath();
    ctx.arc(tx + 1.2, ty + 2.2, 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Sombra abaixo do tread
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(tx, ty + 5, stepW, 4);
  }

  // Riser de fechamento na borda direita
  ctx.fillStyle = MID;
  ctx.fillRect(sx + totalW - 2, baseY - totalH, 2, stepH);

  // ── 3. Perfil de contorno sem base em baixo ─────────────────────────
  ctx.beginPath();
  ctx.moveTo(sx, baseY);
  for (let i = 0; i < N; i++) {
    const tx = sx + i * stepW;
    const ty = baseY - (i + 1) * stepH;
    ctx.lineTo(tx,         ty);
    ctx.lineTo(tx + stepW, ty);
  }
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

// ── Cached platform groups — recomputed once per platform array reference change ───────
let _cachedPlatRef: unknown = null;
type PlatType2 = { x: number; y: number; w: number; h: number; type: string; isRiverStump?: boolean; hideRender?: boolean; noGroup?: boolean };
type Group2 = { x1: number; x2: number; sw: number; plats: PlatType2[] };
let _cachedGroups: Group2[] = [];
// OffscreenCanvas cache — one pre-rendered canvas per building group (keyed by x1)
let _brickCanvasCache = new Map<number, OffscreenCanvas>();

function buildGroups(platforms: PlatType2[]): Group2[] {
  const elev = platforms
    .filter(p => p.type === 'platform' && !p.isRiverStump && !p.hideRender && !p.noGroup)
    .sort((a, b) => a.x - b.x);
  const groups: Group2[] = [];
  let cur: Group2 | null = null;
  for (const p of elev) {
    const fits = cur && (p.x - cur.x2 < 280) && (cur.plats.length < 2);
    if (!fits) {
      if (cur) groups.push(cur);
      const x1 = p.x - 120;
      const x2 = p.x + p.w + 120;
      cur = { x1, x2, sw: x2 - x1, plats: [p] };
    } else {
      cur!.x2 = Math.max(cur!.x2, p.x + p.w + 120);
      cur!.sw  = cur!.x2 - cur!.x1;
      cur!.plats.push(p);
    }
  }
  if (cur) groups.push(cur);
  return groups;
}

// Brick colours (alternating rows, pixel-art style)
const BRICK_ROWS = ['#5c2e18', '#4e2412', '#5c2e18', '#522a14'] as const;
const BRICK_W  = 16; // individual brick width
const BRICK_H  = 8;  // individual brick height
const MORTAR   = 1;  // mortar gap (dark base shows through)
const BRICK_STEP_X = BRICK_W + MORTAR;
const BRICK_STEP_Y = BRICK_H + MORTAR;

// ── Pre-render one building group into an OffscreenCanvas (called once per group) ──
function _buildBrickCanvas(g: Group2, bH: number): OffscreenCanvas {
  const oc = new OffscreenCanvas(Math.max(1, g.sw), Math.max(1, bH));
  const bctx = oc.getContext('2d')!;

  // 1. Mortar base
  bctx.fillStyle = '#1e0c06';
  bctx.fillRect(0, 0, g.sw, bH);

  // 2. Individual bricks (group origin at canvas x=0)
  for (let row = 0, ry = 0; ry < bH; row++, ry += BRICK_STEP_Y) {
    bctx.fillStyle = BRICK_ROWS[row % BRICK_ROWS.length];
    const rowH   = Math.min(BRICK_H, bH - ry);
    const offset = (row % 2) * Math.round(BRICK_STEP_X / 2);
    for (let bx = -offset; bx < g.sw; bx += BRICK_STEP_X) {
      const bx0 = Math.max(bx, 0);
      const bw  = Math.min(bx + BRICK_W, g.sw) - bx0;
      if (bw > 0) bctx.fillRect(bx0, ry, bw, rowH);
    }
  }

  // 3. Corner lines
  bctx.fillStyle = 'rgba(255,255,255,0.06)';
  bctx.fillRect(0, 0, 2, bH);
  bctx.fillStyle = 'rgba(0,0,0,0.35)';
  bctx.fillRect(g.sw - 3, 0, 3, bH);

  // 4. Top shadow fade
  bctx.fillStyle = 'rgba(0,0,0,0.50)';
  bctx.fillRect(0, 0, g.sw, 6);
  bctx.fillStyle = 'rgba(0,0,0,0.25)';
  bctx.fillRect(0, 6, g.sw, 8);

  return oc;
}

// ── Large street buildings — cached to OffscreenCanvas, drawn with drawImage each frame ──
export function drawStreetBuildings(
  ctx: CanvasRenderingContext2D,
  platforms: ReturnType<typeof import('./level')['generateLevel']>,
  camX: number
): void {
  if (platforms !== _cachedPlatRef) {
    _cachedGroups  = buildGroups(platforms as PlatType2[]);
    _cachedPlatRef = platforms;
    _brickCanvasCache.clear();
  }

  const bH = GROUND_Y;
  const supportsOffscreen = typeof OffscreenCanvas !== 'undefined';

  for (const g of _cachedGroups) {
    const sx = g.x1 - camX;
    const sw = g.sw;
    if (sx + sw < -80 || sx > CANVAS_W + 80) continue;

    const visX0 = Math.max(sx, 0);
    const visX1 = Math.min(sx + sw, CANVAS_W);
    if (visX1 <= visX0) continue;
    const visW = visX1 - visX0;

    if (supportsOffscreen) {
      // ── Fast path: drawImage from pre-rendered OffscreenCanvas ──
      let brickCanvas = _brickCanvasCache.get(g.x1);
      if (!brickCanvas) {
        brickCanvas = _buildBrickCanvas(g, bH);
        _brickCanvasCache.set(g.x1, brickCanvas);
      }
      const srcX = visX0 - sx;
      ctx.drawImage(brickCanvas, srcX, 0, visW, bH, visX0, 0, visW, bH);
    } else {
      // ── Fallback: draw directly (older browsers) ──
      ctx.fillStyle = '#1e0c06';
      ctx.fillRect(visX0, 0, visW, bH);
      for (let row = 0, ry = 0; ry < bH; row++, ry += BRICK_STEP_Y) {
        ctx.fillStyle = BRICK_ROWS[row % BRICK_ROWS.length];
        const rowH   = Math.min(BRICK_H, bH - ry);
        const offset = (row % 2) * Math.round(BRICK_STEP_X / 2);
        const groupStart = sx - offset;
        const skipCount  = Math.max(0, Math.floor((visX0 - groupStart) / BRICK_STEP_X) - 1);
        const firstBx    = groupStart + skipCount * BRICK_STEP_X;
        for (let bx = firstBx; bx < sx + sw && bx < CANVAS_W + BRICK_STEP_X; bx += BRICK_STEP_X) {
          const bx0 = Math.max(bx, sx, 0);
          const bw  = Math.min(bx + BRICK_W, sx + sw, CANVAS_W) - bx0;
          if (bw > 0) ctx.fillRect(bx0, ry, bw, rowH);
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(visX0, 0, 2, bH);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(visX1 - 3, 0, 3, bH);
      ctx.fillStyle = 'rgba(0,0,0,0.50)';
      ctx.fillRect(visX0, 0, visW, 6);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(visX0, 6, visW, 8);
    }
  }
}

export function drawFlyingTires(
  ctx: CanvasRenderingContext2D,
  flyingTires: FlyingTire[],
  camX: number,
  rollingTireImg?: HTMLImageElement | null
): void {
  for (const t of flyingTires) {
    const sx = t.x - camX;
    if (sx + t.radius < -20 || sx - t.radius > CANVAS_W + 20) continue;
    const r = t.radius;

    ctx.save();
    ctx.translate(sx, t.y);
    ctx.rotate(t.angle);

    if (rollingTireImg && rollingTireImg.complete && rollingTireImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(rollingTireImg, -r, -r, r * 2, r * 2);
      ctx.imageSmoothingEnabled = true;
      ctx.restore();
      continue;
    }

    ctx.fillStyle = '#181818';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r - 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1.5;
    for (let s = 0; s < 4; s++) {
      const a = (s / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22);
      ctx.lineTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.3, r * 0.22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export function drawPlatforms(
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
  camX: number,
  balconyImg?: HTMLImageElement | null,
  carroImg?: HTMLImageElement | null,
  destroyedBoxIndices?: number[],
  customSpriteImages?: Map<string, HTMLImageElement>,
  destroyedTireIndices?: number[],
  editorMode = false,
): void {
  for (let pi = 0; pi < platforms.length; pi++) {
    const plat = platforms[pi];
    if (plat.type === 'ground') continue;   // drawn separately
    if (plat.type === 'pothole') continue;  // drawn by drawPotholes()
    if (plat.hideRender) continue; // desenhada por outro renderizador (ex.: escada de incêndio)
    if (plat.type === 'box'  && destroyedBoxIndices?.includes(pi)) continue;
    if ((plat.type === 'tire' || plat.type === 'tireHideout') && destroyedTireIndices?.includes(pi)) continue;
    if (plat.type === 'tireHideout') continue;
    const sx = plat.x - camX;
    if (sx + plat.w < -20 || sx > CANVAS_W + 20) continue;
    const rotationDeg = plat.rotation ?? 0;
    const hasRotation = Math.abs(rotationDeg) > 0.01;
    if (hasRotation) {
      ctx.save();
      ctx.translate(sx + plat.w / 2, plat.y + plat.h / 2);
      ctx.rotate(rotationDeg * Math.PI / 180);
      ctx.translate(-(sx + plat.w / 2), -(plat.y + plat.h / 2));
    }
    const restorePlatformRotation = () => {
      if (hasRotation) ctx.restore();
    };

    if (plat.type === 'sprite') {
      const img = plat.customSpriteName ? customSpriteImages?.get(plat.customSpriteName) : undefined;
      if (img && img.complete && img.naturalWidth > 0) {
        const cropLeft = Math.max(0, Math.min(plat.cropLeft ?? 0, plat.w - 6));
        const cropRight = Math.max(0, Math.min(plat.cropRight ?? 0, plat.w - cropLeft - 6));
        const cropTop = Math.max(0, Math.min(plat.cropTop ?? 0, plat.h - 6));
        const cropBottom = Math.max(0, Math.min(plat.cropBottom ?? 0, plat.h - cropTop - 6));
        const srcX = img.naturalWidth * (cropLeft / plat.w);
        const srcY = img.naturalHeight * (cropTop / plat.h);
        const srcW = img.naturalWidth * ((plat.w - cropLeft - cropRight) / plat.w);
        const srcH = img.naturalHeight * ((plat.h - cropTop - cropBottom) / plat.h);
        ctx.globalAlpha = 1;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, srcX, srcY, srcW, srcH, sx + cropLeft, plat.y + cropTop, plat.w - cropLeft - cropRight, plat.h - cropTop - cropBottom);
        ctx.imageSmoothingEnabled = true;
      } else if (editorMode) {
        // Placeholder azul só no editor — na gameplay, sprite sem imagem
        // carregada simplesmente não desenha (nada de quadrado azul).
        ctx.fillStyle = 'rgba(80,180,255,0.18)';
        ctx.fillRect(sx, plat.y, plat.w, plat.h);
        ctx.strokeStyle = 'rgba(120,220,255,0.85)';
        ctx.strokeRect(sx, plat.y, plat.w, plat.h);
      }
      restorePlatformRotation();
      continue;
    }

    if (plat.type === 'obstacle') {
      // Trash can — large dark green municipal bin
      const x = sx;
      const y = plat.y;
      const w = plat.w;
      const h = plat.h;

      // Body
      ctx.fillStyle = '#2a4a2a';
      ctx.fillRect(x + 2, y + 8, w - 4, h - 8);

      // Body highlight (left edge)
      ctx.fillStyle = '#3a6a3a';
      ctx.fillRect(x + 2, y + 8, 4, h - 8);

      // Body shadow (right edge)
      ctx.fillStyle = '#1a311a';
      ctx.fillRect(x + w - 6, y + 8, 4, h - 8);

      // Lid
      ctx.fillStyle = '#1e381e';
      ctx.fillRect(x, y, w, 10);
      ctx.fillStyle = '#2e502e';
      ctx.fillRect(x, y, w, 3);

      // Handle on lid
      ctx.fillStyle = '#152815';
      ctx.fillRect(x + w / 2 - 5, y - 3, 10, 5);
      ctx.fillStyle = '#3a6a3a';
      ctx.fillRect(x + w / 2 - 4, y - 2, 8, 2);

      // Horizontal rib lines on body
      ctx.strokeStyle = 'rgba(20,50,20,0.7)';
      ctx.lineWidth = 1;
      for (let ry = y + 18; ry < y + h - 4; ry += 12) {
        ctx.beginPath();
        ctx.moveTo(x + 2, ry);
        ctx.lineTo(x + w - 2, ry);
        ctx.stroke();
      }

      // Biohazard / recycling symbol hint (simple X mark)
      ctx.fillStyle = 'rgba(50,100,50,0.5)';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(tr('♻'), x + w / 2, y + h - 10);
      ctx.textAlign = 'left';

      restorePlatformRotation();
      continue;
    }

    if (plat.type === 'car') {
      const x = sx;
      const y = plat.y;
      const w = plat.w;
      const h = plat.h;

      // ── Se a imagem do carro já carregou, usa ela diretamente ──
      if (carroImg && carroImg.naturalWidth > 0) {
        // A imagem é 1080×1080; o carro ocupa aprox. 5%-95% em x e 33%-72% em y
        const SRC_W = carroImg.naturalWidth;
        const SRC_H = carroImg.naturalHeight;
        const baseSx = SRC_W * 0.04;
        const baseSy = SRC_H * 0.32;
        const baseSw = SRC_W * 0.92;
        const baseSh = SRC_H * 0.42;
        const cropLeft = Math.max(0, Math.min(plat.cropLeft ?? 0, w - 6));
        const cropRight = Math.max(0, Math.min(plat.cropRight ?? 0, w - cropLeft - 6));
        const cropTop = Math.max(0, Math.min(plat.cropTop ?? 0, h - 6));
        const cropBottom = Math.max(0, Math.min(plat.cropBottom ?? 0, h - cropTop - 6));
        const sx0 = baseSx + baseSw * (cropLeft / w);
        const sy0 = baseSy + baseSh * (cropTop / h);
        const sw0 = baseSw * ((w - cropLeft - cropRight) / w);
        const sh0 = baseSh * ((h - cropTop - cropBottom) / h);
        const dx0 = x + cropLeft;
        const dy0 = y + cropTop;
        const dw0 = w - cropLeft - cropRight;
        const dh0 = h - cropTop - cropBottom;
        // Sombra no chão
        ctx.fillStyle = 'rgba(0,0,0,0.38)';
        ctx.fillRect(x + w * 0.05, y + h * 0.96, w * 0.90, h * 0.04);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(carroImg, sx0, sy0, sw0, sh0, dx0, dy0, dw0, dh0);
        ctx.imageSmoothingEnabled = true;
        restorePlatformRotation();
        continue;
      }

      // ── Fallback proporcional (enquanto imagem carrega) ──
      const px = Math.max(1, Math.round(w / 56));
      const fx = (t: number) => Math.round(x + t * w);
      const fy = (t: number) => Math.round(y + t * h);
      const fw = (t: number) => Math.max(px, Math.round(t * w));
      const fh = (t: number) => Math.max(px, Math.round(t * h));
      const pr = (tx: number, ty: number, tw: number, th: number, col: string) => {
        ctx.fillStyle = col;
        ctx.fillRect(fx(tx), fy(ty), fw(tw), fh(th));
      };

      // ── GROUND SHADOW ──
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(fx(0.04), fy(0.96), fw(0.92), fh(0.05));

      // ── UNDERCARRIAGE ──
      pr(0.03, 0.80, 0.94, 0.20, '#0b0908');
      pr(0.05, 0.82, 0.90, 0.12, '#131008');

      // ── BODY LOWER PANEL (belt-line down, full width) ──
      pr(0.00, 0.36, 1.00, 0.46, '#5e5848');   // base olive-gray
      pr(0.00, 0.36, 1.00, px/h, '#7a7060');   // top highlight strip
      pr(0.00, 0.80, 1.00, px/h, '#18150e');   // bottom shadow strip

      // ── HOOD (front 22%) — slightly lower top than door line ──
      pr(0.00, 0.42, 0.22, 0.40, '#58524a');
      pr(0.00, 0.42, 0.22, px/h, '#706a5e');   // hood top edge
      pr(0.00, 0.72, 0.21, 0.08, '#282420');   // hood front nose slope

      // ── TRUNK (rear 20%) ──
      pr(0.79, 0.42, 0.21, 0.40, '#565048');
      pr(0.79, 0.42, 0.21, px/h, '#6e6860');

      // ── TRUNK SPOILER LIP ──
      pr(0.79, 0.36, 0.14, 0.04, '#403c36');
      pr(0.79, 0.36, 0.14, px/h, '#605a52');

      // ── ROOF CABIN (x: 17%–83%, y: 0%–38%) ──
      pr(0.17, 0.01, 0.66, 0.37, '#2a2620');   // roof fill
      pr(0.17, 0.01, 0.66, px/h, '#3e3a32');   // top edge
      pr(0.17, 0.36, 0.66, px/h, '#18150e');   // bottom edge

      // ── PILLARS ──
      pr(0.17, 0.03, 0.05, 0.34, '#1c1912');   // A-pillar
      pr(0.78, 0.03, 0.04, 0.34, '#1c1912');   // C-pillar
      pr(0.49, 0.03, 0.04, 0.34, '#161410');   // B-pillar (wide)

      // ── WINDSHIELD — near-black, broken ──
      pr(0.22, 0.03, 0.27, 0.33, '#060a0c');
      // crack lines
      ctx.strokeStyle = 'rgba(180,210,220,0.22)';
      ctx.lineWidth = px;
      ctx.beginPath();
      ctx.moveTo(fx(0.29), fy(0.04)); ctx.lineTo(fx(0.34), fy(0.18)); ctx.lineTo(fx(0.31), fy(0.34));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fx(0.34), fy(0.18)); ctx.lineTo(fx(0.40), fy(0.25));
      ctx.stroke();

      // ── FRONT DOOR WINDOW ──
      pr(0.53, 0.03, 0.15, 0.33, '#070b0e');
      pr(0.53, 0.03, px/w, 0.33, '#14181c');
      pr(0.68-px/w, 0.03, px/w, 0.33, '#14181c');

      // ── REAR DOOR WINDOW ──
      pr(0.69, 0.03, 0.12, 0.33, '#060a0d');
      pr(0.81-px/w, 0.03, px/w, 0.33, '#12161a');

      // ── REAR QUARTER WINDOW ── (small, between C-pillar and rear)
      // (folded into C-pillar area, implicit in roof shape)

      // ── BELT LINE SEAM ──
      ctx.fillStyle = '#18140c';
      ctx.fillRect(fx(0.17), fy(0.36), fw(0.61), px*2);
      // Vertical door seams
      ctx.fillRect(fx(0.53), fy(0.36), px, fh(0.44));
      ctx.fillRect(fx(0.69), fy(0.36), px, fh(0.44));
      // Horizontal door crease (character line)
      ctx.fillStyle = '#24201a';
      ctx.fillRect(fx(0.17), fy(0.57), fw(0.61), px);

      // ── HEADLIGHT HOUSING (front) ──
      pr(0.00, 0.36, 0.15, 0.44, '#1c2228');   // overall front fascia
      // Upper lamp (rectangular)
      pr(0.01, 0.38, 0.10, 0.10, '#202830');
      pr(0.02, 0.39, 0.07, 0.08, '#5878a0');   // lens
      pr(0.02, 0.39, 0.03, 0.04, '#80a8c0');   // lens highlight
      pr(0.09, 0.39, 0.02, 0.08, '#405c80');   // inner lamp
      // Lower lamp (rectangular)
      pr(0.01, 0.49, 0.10, 0.09, '#1a2028');
      pr(0.02, 0.50, 0.07, 0.07, '#485870');
      pr(0.02, 0.50, 0.03, 0.03, '#607890');
      // Amber indicator below
      pr(0.01, 0.59, 0.06, 0.03, '#904008');
      pr(0.01, 0.59, 0.03, 0.03, '#b05010');

      // ── FRONT GRILLE ──
      pr(0.00, 0.62, 0.15, 0.16, '#10100e');
      for (let gi = 0; gi < 4; gi++) {
        ctx.fillStyle = '#080806';
        ctx.fillRect(fx(0.01), fy(0.635 + gi * 0.033), fw(0.12), Math.max(px, fh(0.018)));
      }

      // ── FRONT BUMPER ──
      pr(0.00, 0.76, 0.18, 0.05, '#1c1a16');
      pr(0.00, 0.76, 0.18, px/h, '#2e2c26');

      // ── TAIL LIGHTS (rear) ──
      pr(0.87, 0.36, 0.13, 0.16, '#600606');   // upper unit
      pr(0.88, 0.37, 0.11, 0.07, '#880a08');
      pr(0.88, 0.37, px/w, 0.13, '#b01010');   // bright inner strip
      pr(0.87, 0.53, 0.13, 0.08, '#450404');   // lower unit
      pr(0.87, 0.53, px/w, 0.08, '#780808');

      // ── REAR BUMPER ──
      pr(0.82, 0.76, 0.18, 0.05, '#1c1a16');
      pr(0.82, 0.76, 0.18, px/h, '#2e2c26');

      // ── DOOR HANDLE hints ──
      ctx.fillStyle = '#2a2820';
      ctx.fillRect(fx(0.60), fy(0.52), fw(0.05), fh(0.02));
      ctx.fillRect(fx(0.73), fy(0.52), fw(0.04), fh(0.02));

      // ── RUST PATCHES — primary orange, very prominent ──
      // Layer 1: dark rust base
      const rD: [number,number,number,number][] = [
        [0.01,0.42,0.15,0.10], [0.04,0.54,0.09,0.10], [0.08,0.64,0.08,0.08],
        [0.23,0.38,0.12,0.08], [0.30,0.50,0.09,0.12], [0.42,0.42,0.10,0.08],
        [0.55,0.38,0.08,0.08], [0.63,0.48,0.10,0.10], [0.72,0.54,0.09,0.09],
        [0.80,0.44,0.08,0.10], [0.86,0.64,0.07,0.09],
        [0.18,0.10,0.08,0.06], [0.35,0.06,0.06,0.05], [0.60,0.06,0.09,0.06], [0.76,0.08,0.06,0.05],
      ];
      for (const [rtx,rty,rtw,rth] of rD) {
        ctx.fillStyle = '#6a2808';
        ctx.fillRect(fx(rtx), fy(rty), fw(rtw), fh(rth));
      }
      // Layer 2: bright orange rust over dark base
      const rB: [number,number,number,number][] = [
        [0.02,0.43,0.11,0.07], [0.05,0.56,0.07,0.07], [0.09,0.65,0.06,0.06],
        [0.24,0.39,0.09,0.06], [0.31,0.51,0.07,0.09], [0.43,0.43,0.07,0.06],
        [0.56,0.39,0.06,0.06], [0.64,0.49,0.07,0.07], [0.73,0.55,0.07,0.07],
        [0.81,0.45,0.06,0.08], [0.87,0.65,0.05,0.07],
        [0.19,0.11,0.06,0.04], [0.36,0.07,0.04,0.03], [0.61,0.07,0.07,0.04], [0.77,0.09,0.04,0.04],
        [0.47,0.54,0.06,0.07], [0.16,0.46,0.05,0.08],
      ];
      for (const [rtx,rty,rtw,rth] of rB) {
        ctx.fillStyle = '#c85010';
        ctx.fillRect(fx(rtx), fy(rty), fw(rtw), fh(rth));
        // lighter spot inside each patch
        ctx.fillStyle = '#e06820';
        ctx.fillRect(fx(rtx+rtw*0.2), fy(rty+rth*0.2), fw(rtw*0.5), fh(rth*0.45));
      }
      // Layer 3: tiny rust pixel accents
      const rA: [number,number,number,number][] = [
        [0.13,0.48,0.04,0.04],[0.38,0.60,0.04,0.04],[0.52,0.46,0.04,0.03],
        [0.68,0.42,0.03,0.04],[0.78,0.60,0.04,0.04],[0.85,0.40,0.03,0.05],
        [0.25,0.60,0.04,0.05],[0.45,0.64,0.04,0.04],[0.58,0.56,0.03,0.05],
      ];
      for (const [rtx,rty,rtw,rth] of rA) {
        ctx.fillStyle = '#a83c0c';
        ctx.fillRect(fx(rtx), fy(rty), fw(rtw), fh(rth));
      }

      // ── WHEELS ──
      const wr  = Math.round(h * 0.205);
      const wcy = Math.round(y + h * 0.795);
      for (const wcx of [fx(0.17), fx(0.82)]) {
        // ground shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.ellipse(wcx, wcy+wr*0.92, wr*0.88, wr*0.16, 0, 0, Math.PI*2); ctx.fill();
        // tyre
        ctx.fillStyle = '#0e0b08';
        ctx.beginPath(); ctx.arc(wcx, wcy, wr, 0, Math.PI*2); ctx.fill();
        // tyre inner groove
        ctx.strokeStyle = '#080605';
        ctx.lineWidth = px*2;
        ctx.beginPath(); ctx.arc(wcx, wcy, wr-px*2.5, 0, Math.PI*2); ctx.stroke();
        // rusty steel rim (flat circle — no spokes, matches reference)
        ctx.fillStyle = '#7a3e0a';
        ctx.beginPath(); ctx.arc(wcx, wcy, wr*0.64, 0, Math.PI*2); ctx.fill();
        // rim shading rings
        ctx.fillStyle = '#5a2c06';
        ctx.beginPath(); ctx.arc(wcx, wcy, wr*0.50, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#6e3608';
        ctx.beginPath(); ctx.arc(wcx, wcy, wr*0.42, 0, Math.PI*2); ctx.fill();
        // bolt holes (5 bolts like the reference)
        for (let bi = 0; bi < 5; bi++) {
          const ba = (bi / 5) * Math.PI * 2 - Math.PI / 2;
          const bx = wcx + Math.cos(ba) * wr * 0.28;
          const by = wcy + Math.sin(ba) * wr * 0.28;
          ctx.fillStyle = '#1a1008';
          ctx.beginPath(); ctx.arc(bx, by, Math.max(1, wr*0.07), 0, Math.PI*2); ctx.fill();
        }
        // hub centre
        ctx.fillStyle = '#4a2808';
        ctx.beginPath(); ctx.arc(wcx, wcy, wr*0.14, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#6a3c0a';
        ctx.beginPath(); ctx.arc(wcx, wcy, wr*0.07, 0, Math.PI*2); ctx.fill();
        // rim highlight (light catches upper-left)
        ctx.fillStyle = 'rgba(160,100,30,0.28)';
        ctx.beginPath(); ctx.arc(wcx-wr*0.18, wcy-wr*0.18, wr*0.22, 0, Math.PI*2); ctx.fill();
      }

      // ── WHEEL ARCHES (dark arc cut into body) ──
      for (const wcx of [fx(0.17), fx(0.82)]) {
        ctx.fillStyle = '#0c0a07';
        ctx.beginPath();
        ctx.arc(wcx, wcy, wr+px*2, Math.PI, 0);
        ctx.lineTo(wcx+wr+px*2, fy(0.36));
        ctx.lineTo(wcx-wr-px*2, fy(0.36));
        ctx.closePath();
        ctx.fill();
      }

      // ── LOWER BODY SHADE ──
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(fx(0.17), fy(0.60), fw(0.64), fh(0.20));

      restorePlatformRotation();
      continue;
    }

    if (plat.type === 'tire') {
      const x = sx;
      const y = plat.y;
      const w = plat.w;
      const h = plat.h;
      const cx2 = x + w / 2;
      const numTires = Math.max(1, Math.round(h / Math.max(w, 1)));
      const tireH = h / numTires;

      for (let i = 0; i < numTires; i++) {
        const ty = y + i * tireH;
        const th = tireH - 2;
        const rw = (w - 4) / 2;
        const rh = th / 2;
        const tcy = ty + th / 2;

        // Outer rubber
        ctx.fillStyle = '#181818';
        ctx.beginPath();
        ctx.ellipse(cx2, tcy, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();

        // Tread groove ring
        ctx.strokeStyle = '#2a2a2a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx2, tcy, rw - 3, rh - 2, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Inner rim
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.ellipse(cx2, tcy, rw / 2, rh / 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rim hole
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.ellipse(cx2, tcy, rw / 4, rh / 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Highlight sheen
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.beginPath();
        ctx.ellipse(cx2 - rw * 0.3, tcy - rh * 0.3, rw * 0.22, rh * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      restorePlatformRotation();
      continue;
    }

    if ((plat.type as string) === 'tireHideout') {
      restorePlatformRotation();
      continue;
    }

    if (plat.type === 'box') {
      const x = sx;
      const y = plat.y;
      const w = plat.w;
      const h = plat.h;
      const crateH = 55;
      const numCrates = Math.round(h / crateH);

      for (let i = 0; i < numCrates; i++) {
        const inset = i * 3;
        const cw = w - inset * 2;
        const cx2 = x + inset;
        const cy = y + (numCrates - 1 - i) * crateH;

        // Body
        ctx.fillStyle = '#5c3d1a';
        ctx.fillRect(cx2, cy, cw, crateH - 2);

        // Top plank edge
        ctx.fillStyle = '#7a5228';
        ctx.fillRect(cx2, cy, cw, 5);

        // Bottom shadow
        ctx.fillStyle = '#3a2510';
        ctx.fillRect(cx2, cy + crateH - 7, cw, 5);

        // Left highlight
        ctx.fillStyle = '#6e4820';
        ctx.fillRect(cx2, cy, 4, crateH - 2);

        // Right shadow
        ctx.fillStyle = '#2e1a08';
        ctx.fillRect(cx2 + cw - 4, cy, 4, crateH - 2);

        // Plank lines (horizontal wood grain)
        ctx.strokeStyle = 'rgba(40,20,5,0.4)';
        ctx.lineWidth = 1;
        for (let py = cy + 14; py < cy + crateH - 8; py += 14) {
          ctx.beginPath();
          ctx.moveTo(cx2 + 4, py);
          ctx.lineTo(cx2 + cw - 4, py);
          ctx.stroke();
        }

        // Cross brace (X)
        ctx.strokeStyle = '#3d2410';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx2 + 4, cy + 4);
        ctx.lineTo(cx2 + cw - 4, cy + crateH - 9);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx2 + cw - 4, cy + 4);
        ctx.lineTo(cx2 + 4, cy + crateH - 9);
        ctx.stroke();

        // Corner bolts
        ctx.fillStyle = '#9a8070';
        const bolts: [number, number][] = [
          [cx2 + 3, cy + 3], [cx2 + cw - 7, cy + 3],
          [cx2 + 3, cy + crateH - 9], [cx2 + cw - 7, cy + crateH - 9],
        ];
        for (const [bx, by] of bolts) {
          ctx.fillRect(bx, by, 4, 4);
        }
      }

      restorePlatformRotation();
      continue;
    }

    if (plat.type === 'wall') {
      // ── Placa de anúncio do prédio (wall x≈36144) ──────────────────────────
      if (plat.x > 36100 && plat.x < 36200) {
        const px = sx;
        const py = plat.y;
        const pw = plat.w;
        const ph = plat.h;

        // Armação metálica — braços horizontais saindo para a esquerda (prédio)
        const bracketCount = 4;
        const bracketSpacing = ph / (bracketCount + 1);
        for (let i = 1; i <= bracketCount; i++) {
          const by = py + Math.round(bracketSpacing * i) - 3;
          const bLen = 50;
          // Perfil do braço
          ctx.fillStyle = '#3e3e3e';
          ctx.fillRect(px - bLen, by, bLen, 7);
          // Facelete superior brilhante
          ctx.fillStyle = '#686868';
          ctx.fillRect(px - bLen, by, bLen, 2);
          // Sombra inferior
          ctx.fillStyle = 'rgba(0,0,0,0.50)';
          ctx.fillRect(px - bLen, by + 6, bLen, 2);
          // Parafuso na extremidade (parede do prédio — lado esquerdo)
          ctx.fillStyle = '#888';
          ctx.fillRect(px - bLen, by + 1, 5, 5);
          ctx.fillStyle = '#555';
          ctx.fillRect(px - bLen + 1, by + 2, 3, 3);
          // Parafuso na lateral da placa
          ctx.fillStyle = '#888';
          ctx.fillRect(px - 2, by + 1, 5, 5);
          ctx.fillStyle = '#555';
          ctx.fillRect(px - 1, by + 2, 3, 3);
        }

        // Moldura externa da placa (metal escuro fundido)
        ctx.fillStyle = '#1e1e1e';
        ctx.fillRect(px, py, pw, ph);
        // Borda esquerda reflexiva
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(px, py, 2, ph);
        // Borda superior
        ctx.fillStyle = '#444';
        ctx.fillRect(px, py, pw, 2);
        // Sombra direita
        ctx.fillStyle = 'rgba(0,0,0,0.60)';
        ctx.fillRect(px + pw - 2, py, 2, ph);

        // Face interna da placa (área do anúncio)
        const fx = px + 3;
        const fy = py + 3;
        const fw = pw - 6;
        const fh = ph - 6;

        // Fundo azul-petróleo noturno
        ctx.fillStyle = '#0b1a2d';
        ctx.fillRect(fx, fy, fw, fh);

        // Faixa de título no topo (âmbar-laranja urbano)
        ctx.fillStyle = '#d98a10';
        ctx.fillRect(fx, fy + 6, fw, 6);
        ctx.fillStyle = '#f5b030';
        ctx.fillRect(fx, fy + 6, fw, 2); // brilho topo da faixa
        ctx.fillStyle = '#b06808';
        ctx.fillRect(fx, fy + 11, fw, 1);

        // Sub-faixa fina abaixo do título
        ctx.fillStyle = '#e8e8e8';
        ctx.fillRect(fx, fy + 14, fw, 1);
        ctx.fillRect(fx, fy + 16, fw * 0.6, 1);

        // Blocos de "texto" simulados (linhas brancas escalonadas)
        ctx.fillStyle = 'rgba(200,215,235,0.70)';
        const lineStart = fy + 26;
        const lineGap = 12;
        const totalLines = Math.floor((fh - 42) / lineGap);
        for (let li = 0; li < totalLines; li++) {
          const lw = li % 3 === 2 ? fw * 0.50 : fw * 0.80;
          ctx.fillRect(fx + 1, lineStart + li * lineGap, lw, 2);
        }

        // Rodapé — faixa vermelha (call-to-action)
        ctx.fillStyle = '#b02010';
        ctx.fillRect(fx, fy + fh - 18, fw, 15);
        ctx.fillStyle = '#e84030';
        ctx.fillRect(fx, fy + fh - 18, fw, 2); // brilho topo
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.fillRect(fx + 2, fy + fh - 13, fw - 4, 2);
        ctx.fillRect(fx + 2, fy + fh - 9, (fw - 4) * 0.55, 2);

        // Reflexo sutil na face (brilho de superfície envernizada)
        const gloss = ctx.createLinearGradient(fx, 0, fx + fw, 0);
        gloss.addColorStop(0, 'rgba(80,140,220,0.07)');
        gloss.addColorStop(0.45, 'rgba(80,140,220,0.14)');
        gloss.addColorStop(1, 'rgba(80,140,220,0.03)');
        ctx.fillStyle = gloss;
        ctx.fillRect(fx, fy, fw, fh);

        // Parafusos nos cantos da moldura externa
        ctx.fillStyle = '#555';
        for (const [bx, bby] of [[px + 1, py + 3], [px + 1, py + ph - 7]] as [number,number][]) {
          ctx.fillRect(bx, bby, 4, 4);
          ctx.fillStyle = '#888';
          ctx.fillRect(bx + 1, bby + 1, 2, 2);
          ctx.fillStyle = '#555';
        }

        restorePlatformRotation();
        continue;
      }

      // Corpo — concreto médio quente, legível contra tijolo escuro (#181614 dos prédios)
      ctx.fillStyle = '#4a3a2c';
      ctx.fillRect(sx, plat.y, plat.w, plat.h);

      // Fiadas horizontais de tijolos (textura)
      ctx.strokeStyle = 'rgba(0,0,0,0.40)';
      ctx.lineWidth = 1;
      for (let gy = plat.y + 9; gy < plat.y + plat.h; gy += 9) {
        ctx.beginPath();
        ctx.moveTo(sx, gy);
        ctx.lineTo(sx + plat.w, gy);
        ctx.stroke();
      }

      // Borda esquerda âmbar forte — indicador visual de "escalável"
      const lhGrad = ctx.createLinearGradient(sx, 0, sx + 7, 0);
      lhGrad.addColorStop(0, 'rgba(220,175,70,0.90)');
      lhGrad.addColorStop(1, 'rgba(220,175,70,0)');
      ctx.fillStyle = lhGrad;
      ctx.fillRect(sx, plat.y, 7, plat.h);

      // Sombra direita
      const rhGrad = ctx.createLinearGradient(sx + plat.w - 5, 0, sx + plat.w, 0);
      rhGrad.addColorStop(0, 'rgba(0,0,0,0)');
      rhGrad.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = rhGrad;
      ctx.fillRect(sx + plat.w - 5, plat.y, 5, plat.h);

      // Grip marks douradas
      ctx.strokeStyle = 'rgba(220,180,80,0.30)';
      ctx.lineWidth = 1;
      for (let gy = plat.y + 12; gy < plat.y + plat.h - 6; gy += 18) {
        ctx.beginPath();
        ctx.moveTo(sx + 4, gy);
        ctx.lineTo(sx + plat.w - 4, gy);
        ctx.stroke();
      }

      // Musgo sutil
      ctx.fillStyle = COLORS.wallMoss;
      ctx.fillRect(sx, plat.y, plat.w, plat.h);
    } else {
      const slabX = sx - 5;
      const slabW = plat.w + 10;

      // Roll-under platforms (y > GROUND_Y - 70) are low overhead obstacles —
      // use a thin ledge. True balconies get the full 2D pixel-art treatment.
      const isRollUnder = plat.y > GROUND_Y - 70;

      if (!isRollUnder && plat.h <= 20) {
        // ── Ar-condicionado externo 2D pixel-art ─────────────────────
        const acX = sx;
        const acY = plat.y;
        const acW = plat.w;
        const acH = 52;
        const t   = Date.now();

        // Corpo principal (bege/creme)
        ctx.fillStyle = '#bdb89a';
        ctx.fillRect(acX, acY, acW, acH);

        // Superfície superior (levemente mais clara — onde Horácio pousa)
        ctx.fillStyle = '#d4ceb0';
        ctx.fillRect(acX, acY, acW, 3);

        // Sombra inferior
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(acX, acY + acH, acW, 3);

        // Borda/caixa externa
        ctx.strokeStyle = '#4a4438';
        ctx.lineWidth = 1;
        ctx.strokeRect(acX + 0.5, acY + 0.5, acW - 1, acH - 1);

        // Painel esquerdo — grade de ventilação
        const grillW = Math.floor(acW * 0.26);
        ctx.fillStyle = '#2e2a22';
        ctx.fillRect(acX + 2, acY + 4, grillW, acH - 16);
        for (let gy2 = acY + 6; gy2 < acY + acH - 14; gy2 += 4) {
          ctx.fillStyle = '#1a1814';
          ctx.fillRect(acX + 3, gy2, grillW - 2, 2);
          ctx.fillStyle = '#4a4438';
          ctx.fillRect(acX + 3, gy2 - 1, grillW - 2, 1);
        }

        // Área do ventilador
        const fanAreaX = acX + grillW + 4;
        const fanAreaW = acW - grillW - 18;
        const fanAreaH = acH - 18;
        const fanCX = fanAreaX + fanAreaW / 2;
        const fanCY = acY + 5 + fanAreaH / 2;
        const fanR  = Math.min(fanAreaW, fanAreaH) / 2 - 1;

        // Aro/fundo do ventilador
        ctx.fillStyle = '#1e1c18';
        ctx.beginPath();
        ctx.arc(fanCX, fanCY, fanR + 2, 0, Math.PI * 2);
        ctx.fill();

        // Pás do ventilador (girando)
        const fanAngle = (t / 100) % (Math.PI * 2);
        const numBlades = 7;
        ctx.save();
        ctx.translate(fanCX, fanCY);
        ctx.rotate(fanAngle);
        for (let i = 0; i < numBlades; i++) {
          const a = (Math.PI * 2 / numBlades) * i;
          ctx.fillStyle = i % 2 === 0 ? '#38342c' : '#2e2a24';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, fanR - 1, a, a + (Math.PI * 2 / numBlades) * 0.75);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Cruz de proteção do ventilador (X guard)
        const gd = fanR * 0.85;
        ctx.strokeStyle = '#1a1814';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(fanCX - gd, fanCY - gd); ctx.lineTo(fanCX + gd, fanCY + gd); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fanCX + gd, fanCY - gd); ctx.lineTo(fanCX - gd, fanCY + gd); ctx.stroke();
        ctx.beginPath(); ctx.arc(fanCX, fanCY, fanR + 1, 0, Math.PI * 2); ctx.stroke();

        // Hub central
        ctx.fillStyle = '#6a6258';
        ctx.beginPath(); ctx.arc(fanCX, fanCY, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9a9080';
        ctx.beginPath(); ctx.arc(fanCX, fanCY, 1.5, 0, Math.PI * 2); ctx.fill();

        // Saída de ar (grilles horizontais embaixo)
        const outY = acY + acH - 12;
        ctx.fillStyle = '#1e1c18';
        ctx.fillRect(acX + 2, outY, acW - 4, 10);
        for (let gy2 = outY + 2; gy2 < outY + 10; gy2 += 3) {
          ctx.fillStyle = '#4a4438';
          ctx.fillRect(acX + 4, gy2, acW - 8, 1);
        }

        // Painel de controle (canto direito)
        const panX = acX + acW - 14;
        const panY = acY + fanAreaH + 6;
        ctx.fillStyle = '#2a2820';
        ctx.fillRect(panX, panY, 12, 10);
        // LEDs
        const blink = Math.floor(t / 800) % 2 === 0;
        ctx.fillStyle = blink ? '#dd2222' : '#881111';
        ctx.fillRect(panX + 2, panY + 2, 3, 2);
        ctx.fillStyle = '#22aa22';
        ctx.fillRect(panX + 7, panY + 2, 3, 2);
        // Botões
        ctx.fillStyle = '#6a6050';
        ctx.fillRect(panX + 2, panY + 6, 3, 2);
        ctx.fillRect(panX + 7, panY + 6, 3, 2);

        // Etiqueta da marca
        const labelX = fanAreaX;
        const labelW = Math.floor(fanAreaW * 0.55);
        ctx.fillStyle = '#1a1814';
        ctx.fillRect(labelX, panY, labelW, 10);
        ctx.fillStyle = '#c8c090';
        ctx.font = 'bold 5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tr('ARCO'), labelX + labelW / 2, panY + 7);
        ctx.textAlign = 'left';

        // Pés de fixação
        ctx.fillStyle = '#3a3428';
        ctx.fillRect(acX + 4, acY + acH - 1, 7, 4);
        ctx.fillRect(acX + acW - 11, acY + acH - 1, 7, 4);

        restorePlatformRotation();
        continue;

      } else if (!isRollUnder) {
        // ── 2D pixel-art balcony: janela acima + laje abaixo ────────
        const WIN_H  = 72;
        const SLAB_H = plat.h;
        const bx     = slabX - 4;
        const bw     = slabW + 8;

        // ── Laje (abaixo de plat.y) ───────────────────────────────
        ctx.fillStyle = '#a09280';
        ctx.fillRect(bx, plat.y, bw, 3);
        ctx.fillStyle = '#7a7060';
        ctx.fillRect(bx, plat.y + 3, bw, SLAB_H - 8);
        ctx.fillStyle = '#5e5648';
        ctx.fillRect(bx + 4, plat.y + 10, bw - 8, SLAB_H - 20);
        ctx.fillStyle = '#8c8270';
        ctx.fillRect(bx + 4, plat.y + 10, bw - 8, 2);
        ctx.fillStyle = '#5a5040';
        ctx.fillRect(bx, plat.y + SLAB_H - 5, bw, 5);
        ctx.fillStyle = '#3e3830';
        ctx.fillRect(bx, plat.y + SLAB_H, bw, 2);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(bx + 3, plat.y + SLAB_H + 2, bw - 3, 3);
        ctx.fillStyle = '#5a5040';
        ctx.fillRect(bx,          plat.y, 4, SLAB_H);
        ctx.fillRect(bx + bw - 4, plat.y, 4, SLAB_H);

        // ── Janela (acima de plat.y) — omitida se noGroup:true ────
        if (!plat.noGroup) {
        const wy = plat.y - WIN_H;
        const fw = bw;

        ctx.fillStyle = '#6e6050';
        ctx.fillRect(bx, wy - 4, fw, WIN_H + 4);
        ctx.fillStyle = '#7a6e5c';
        ctx.fillRect(bx - 2, wy - 8, fw + 4, 6);
        ctx.fillStyle = '#8a7e6c';
        ctx.fillRect(bx - 2, wy - 8, fw + 4, 2);

        ctx.fillStyle = '#2e1608';
        ctx.fillRect(bx, wy, fw, WIN_H);

        // ── Variação determinística (seed = posição world da plataforma) ──
        const rngB  = (seed: number) => { const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
        const ws    = plat.x * 0.013;
        const lit        = false; // todas escuras
        const hasCurtain = false;
        const openLeft   = false;

        const panelW = Math.floor((fw - 5) / 2);
        const leftX  = bx + 2;
        const rightX = bx + fw - 2 - panelW;
        const paneW  = Math.floor((panelW - 3) / 2);
        const paneH  = Math.floor((WIN_H - 7) / 2);

        for (let panel = 0; panel < 2; panel++) {
          const isLeft = panel === 0;
          // painel aberto desloca levemente para dentro
          const openShift = (isLeft && openLeft) ? 4 : 0;
          const px2 = (isLeft ? leftX : rightX) + openShift;

          // Moldura interna do painel
          ctx.fillStyle = '#3e2010';
          ctx.fillRect(px2, wy + 2, panelW, WIN_H - 4);

          if (lit) {
            // ── Interior quente ───────────────────────────────────────
            ctx.fillStyle = '#1e1608';
            ctx.fillRect(px2 + 1,         wy + 3,         paneW, paneH);
            ctx.fillRect(px2 + paneW + 2,  wy + 3,         paneW, paneH);
            ctx.fillRect(px2 + 1,         wy + paneH + 4,  paneW, paneH);
            ctx.fillRect(px2 + paneW + 2,  wy + paneH + 4, paneW, paneH);
            // Glow âmbar
            ctx.fillStyle = 'rgba(255,148,38,0.26)';
            ctx.fillRect(px2 + 1, wy + 3, panelW - 2, WIN_H - 6);
            // Glint topo
            ctx.fillStyle = 'rgba(255,230,160,0.18)';
            ctx.fillRect(px2 + 2, wy + 4, 4, 2);
            // Cortinas
            if (hasCurtain) {
              const cCol = rngB(ws + 4) > 0.5 ? '#6e2c1a' : '#2a3858'; // vermelha ou azul
              ctx.fillStyle = cCol;
              ctx.fillRect(px2 + 1,              wy + 3, 5, WIN_H - 6); // esquerda
              ctx.fillRect(px2 + panelW - 6, wy + 3, 5, WIN_H - 6); // direita
              // dobra da cortina
              ctx.fillStyle = 'rgba(0,0,0,0.20)';
              ctx.fillRect(px2 + 5,              wy + 3, 1, WIN_H - 6);
              ctx.fillRect(px2 + panelW - 7, wy + 3, 1, WIN_H - 6);
            }
            // Linha de separação do painel aberto
            if (isLeft && openLeft) {
              ctx.fillStyle = 'rgba(0,0,0,0.55)';
              ctx.fillRect(leftX, wy + 2, 2, WIN_H - 4);
            }
          } else {
            // ── Vidro frio / escuro ───────────────────────────────────
            ctx.fillStyle = '#08101a';
            ctx.fillRect(px2 + 1,         wy + 3,         paneW, paneH);
            ctx.fillRect(px2 + paneW + 2,  wy + 3,         paneW, paneH);
            ctx.fillRect(px2 + 1,         wy + paneH + 4,  paneW, paneH);
            ctx.fillRect(px2 + paneW + 2,  wy + paneH + 4, paneW, paneH);
            // Reflexo lunar frio (canto superior direito de cada vidro)
            ctx.fillStyle = 'rgba(140,200,240,0.14)';
            ctx.fillRect(px2 + paneW - 1,  wy + 4,         3, 2);
            ctx.fillRect(px2 + panelW - 3, wy + 4,         3, 2);
            // Brilho difuso azulado
            ctx.fillStyle = 'rgba(100,160,210,0.07)';
            ctx.fillRect(px2 + 1, wy + 3, panelW - 2, WIN_H - 6);
          }
        }

        ctx.fillStyle = '#2e1608';
        ctx.fillRect(bx + fw / 2 - 1, wy, 3, WIN_H);

        // Peitoril
        ctx.fillStyle = '#7a7060';
        ctx.fillRect(bx, plat.y - 4, bw, 4);
        ctx.fillStyle = '#a09280';
        ctx.fillRect(bx, plat.y - 4, bw, 1);

        } // fim if (!plat.noGroup)

      } else {
        // ── Thin procedural ledge (roll-under obstacle) ──────────────
        ctx.fillStyle = '#4e4438';
        ctx.fillRect(slabX, plat.y + 4, slabW, plat.h - 4);
        ctx.fillStyle = '#6a5c50';
        ctx.fillRect(slabX, plat.y, slabW, 5);
        ctx.fillStyle = '#7e6e60';
        ctx.fillRect(slabX, plat.y, slabW, 2);
        ctx.fillStyle = '#4e4438';
        ctx.fillRect(slabX - 2, plat.y + 2, 3, plat.h - 2);
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(slabX, plat.y + plat.h, 8, 3);
        const railTop = plat.y - 10;
        ctx.fillStyle = '#121018';
        ctx.fillRect(slabX, railTop, slabW, 2);
        ctx.fillRect(slabX, plat.y - 2, slabW, 2);
        for (let px2 = slabX + 3; px2 < slabX + slabW - 2; px2 += 7) {
          ctx.fillRect(px2, railTop, 1, 10);
        }
      }
    }
    restorePlatformRotation();
  }
}

export function drawTireHideouts(
  ctx: CanvasRenderingContext2D,
  platforms: Platform[],
  camX: number,
  standingTireImg?: HTMLImageElement | null,
  destroyedTireIndices?: number[],
): void {
  for (let pi = 0; pi < platforms.length; pi++) {
    const plat = platforms[pi];
    if (plat.type !== 'tireHideout') continue;
    if (destroyedTireIndices?.includes(pi)) continue;
    const sx = plat.x - camX;
    if (sx + plat.w < -20 || sx > CANVAS_W + 20) continue;
    const rotationDeg = plat.rotation ?? 0;
    const hasRotation = Math.abs(rotationDeg) > 0.01;
    if (hasRotation) {
      ctx.save();
      ctx.translate(sx + plat.w / 2, plat.y + plat.h / 2);
      ctx.rotate(rotationDeg * Math.PI / 180);
      ctx.translate(-(sx + plat.w / 2), -(plat.y + plat.h / 2));
    }

    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.fillRect(sx + plat.w * 0.08, plat.y + plat.h - 8, plat.w * 0.84, 10);

    if (standingTireImg && standingTireImg.complete && standingTireImg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(standingTireImg, sx, plat.y, plat.w, plat.h);
      ctx.imageSmoothingEnabled = true;
      if (hasRotation) ctx.restore();
      continue;
    }

    ctx.fillStyle = '#101216';
    ctx.fillRect(sx, plat.y, plat.w, plat.h);
    ctx.fillStyle = '#2a2f38';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(sx + 4, plat.y + i * (plat.h / 4) + 3, plat.w - 8, plat.h / 4 - 6);
    }
    if (hasRotation) ctx.restore();
  }
}

// --- Player ---

function getSpriteKey(state: string): keyof typeof SPRITE_REGIONS {
  switch (state) {
    case 'run':     return 'run';
    case 'climb':   return 'run';
    case 'wallrun': return 'run';  // usa run sprite girado lateralmente
    case 'wallflip': return 'jump';
    case 'wallclimb': return 'jump';
    case 'jump':    return 'jump';
    case 'fall':    return 'jump';
    case 'roll':    return 'jump';
    case 'hurt':    return 'jump';
    case 'dead':    return 'jump';
    default:        return 'idle';
  }
}

// The jump sprite in the source faces LEFT, so it needs to be flipped
// when the player faces RIGHT (opposite of the run sprite logic)
const SPRITE_NATURAL_FACING_LEFT: Partial<Record<keyof typeof SPRITE_REGIONS, boolean>> = {
  jump: true, // sprite in image is facing left — flip when facingRight
};

// ── KONG VAULT sprites ────────────────────────────────────────────────
// Pose 1: início do vault (borda do objeto) | Pose 2: no ar durante o vault.
// Ambas as imagens vêm com Horácio olhando para a ESQUERDA por padrão — espelha quando facingRight.
const KONG_VAULT_START_DISPLAY_H = 128;
const KONG_VAULT_AIR_DISPLAY_H = 158;
const KONG_VAULT_NATURAL_FACING_LEFT = true;

// ── Sprites presos ao jogador (escada, kong vault) — tamanho e espelhamento configuráveis no editor ──
type AttachedSpriteDisplay = { dw: number | null; dh: number | null; flip?: boolean; ox?: number; oy?: number };

/** Calcula a geometria de exibição do kong vault sem desenhar nada.
 *  Usado pelo editor para mostrar o ghost overlay quando o sprite está selecionado
 *  mas o jogador não está na animação ativa. */
export function computeKongVaultGeom(
  gs: GameState,
  phase: 'start' | 'air',
  img: HTMLImageElement,
  disp: AttachedSpriteDisplay | undefined,
): PlayerRenderGeom {
  const p = gs.player;
  const px = p.x - gs.camera.x;
  const py = p.y;
  const defaultDh = phase === 'start' ? KONG_VAULT_START_DISPLAY_H : KONG_VAULT_AIR_DISPLAY_H;
  const dh = disp?.dh ?? defaultDh;
  const dw = disp?.dw ?? Math.round(dh * (img.naturalWidth / img.naturalHeight));
  const anchorX = px + p.w / 2;
  const anchorY = py + PLAYER_H;
  const destX = anchorX - dw / 2 + (disp?.ox ?? 0);
  const destY = anchorY - dh + (disp?.oy ?? 0);
  let flip = KONG_VAULT_NATURAL_FACING_LEFT ? p.facingRight : !p.facingRight;
  if (disp?.flip) flip = !flip;
  return { poseKey: phase === 'start' ? 'kongVaultStart' : 'kongVaultAir', destX, destY, dw, dh, anchorX, flip };
}

// ── Todas as poses do Horácio editáveis individualmente (tamanho + espelhamento) ──
export type PlayerPoseKey =
  | 'idle' | 'run' | 'jump' | 'roll' | 'crouch' | 'divejump'
  | 'wallrun' | 'wallflip' | 'wallclimb' | 'sideflip'
  | 'ladder' | 'kongVaultStart' | 'kongVaultAir';

export type PoseDisplayOverrides = Partial<Record<PlayerPoseKey, AttachedSpriteDisplay>>;

export interface PlayerRenderGeom {
  poseKey: PlayerPoseKey;
  destX: number;
  destY: number;
  dw: number;
  dh: number;
  anchorX: number;
  flip: boolean;
}

export const PLAYER_POSE_LABELS: Record<PlayerPoseKey, string> = {
  idle: 'PARADO',
  run: 'CORRENDO',
  jump: 'PULO/QUEDA',
  roll: 'ROLAMENTO',
  crouch: 'AGACHADO',
  divejump: 'MERGULHO',
  wallrun: 'CORRIDA NA PAREDE',
  wallflip: 'MORTAL NA PAREDE',
  wallclimb: 'SUBIDA DE PAREDE',
  sideflip: 'SIDE FLIP',
  ladder: 'ESCADA',
  kongVaultStart: 'KONG VAULT (INÍCIO)',
  kongVaultAir: 'KONG VAULT (AR)',
};

// Jump animation sheet: 424×150px, 2 frames side by side (meio-termo WebP, metade do original 851×300;
// o separador de 1px do original foi removido na conversao — frames colados, 212px cada)
// Frame 0 (left):  character going up   — sx=0,   w=212
// Frame 1 (right): character falling    — sx=212,  w=212
const JUMP_SHEET = {
  frameCount: 2,
  frameW: 212,          // each frame width
  frameH: 150,
  displayH: JUMP_DISPLAY_H,
  get displayW() { return Math.round(this.displayH * (this.frameW / this.frameH)); },
  // source X for each frame
  frameSrcX: [0, 212] as const,
};

// Roll spritesheet: 424×150, 4 frames side by side (meio-termo WebP, metade do original 851×300)
const ROLL_SHEET = {
  frameCount: 4,
  frameW: 106,  // 424 / 4 = 106px per frame
  frameH: 150,
  displayH: 175,                 // display height — compact/crouched
  get displayW() { return Math.round(this.displayH * (this.frameW / this.frameH)); },
};

const DIVE_SHEET = {
  frameCount: 3,
  frameW: DIVE_FRAME_W,
  frameH: DIVE_FRAME_H,
  displayH: DIVE_DISPLAY_H,
  get displayW() { return Math.round(this.displayH * (this.frameW / this.frameH)); },
  frameSrcX: [0, DIVE_FRAME_W, DIVE_FRAME_W * 2] as const,
};

const WALL_RUN_SHEET = {
  frameCount: 4,
  displayH: 175,
  offsetX: -32,
};

const WALL_FLIP_SHEET = {
  frameCount: 5,
  displayH: 180,
  offsetY: 18,
};

const WALL_CLIMB_SHEET = {
  frameCount: 4,
  displayH: 185,
  displayHHang: 210,
  firstFrameOffsetX: -38,
  offsetY: 24,
};

export function drawPlayer(
  ctx: CanvasRenderingContext2D,
  gs: GameState,
  spriteImg: HTMLImageElement | null,
  runSheetImg: HTMLImageElement | null,
  idleImg: HTMLImageElement | null,
  rollSheetImg: HTMLImageElement | null = null,
  jumpSheetImg: HTMLImageElement | null = null,
  diveSheetImg: HTMLImageElement | null = null,
  wallRunSheetImg: HTMLImageElement | null = null,
  mortalSheetImg: HTMLImageElement | null = null,
  subidaSheetImg: HTMLImageElement | null = null,
  sideFlipSheetImg: HTMLImageElement | null = null,
  ladderClimbImg: HTMLImageElement | null = null,
  ladderDescendImg: HTMLImageElement | null = null,
  kongVaultStartImg: HTMLImageElement | null = null,
  kongVaultAirImg: HTMLImageElement | null = null,
  poseOverrides?: PoseDisplayOverrides | null,
): PlayerRenderGeom | null {
  const playerLadderDisplay = poseOverrides?.ladder;
  const kongVaultStartDisplay = poseOverrides?.kongVaultStart;
  const kongVaultAirDisplay = poseOverrides?.kongVaultAir;
  const p = gs.player;
  const px = p.x - gs.camera.x;
  const py = p.y;
  const ph = p.isRolling ? PLAYER_ROLL_H : PLAYER_H;

  // Ladder climb / descend
  if (p.state === 'climb' && p.touchingLadder) {
    const goingDown = p.vy > 0.1;
    const sprite = goingDown ? ladderDescendImg : ladderClimbImg;
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      const iw = sprite.naturalWidth;
      const ih = sprite.naturalHeight;
      const dh = PLAYER_H + 92;
      const defaultDrawDh = Math.round(dh * 0.86);
      const defaultDw = Math.round(defaultDrawDh * (iw / ih));
      const drawDh = playerLadderDisplay?.dh ?? defaultDrawDh;
      const dw = playerLadderDisplay?.dw ?? defaultDw;
      const anchorX = px + p.w / 2;
      const destX = anchorX - dw / 2 + (playerLadderDisplay?.ox ?? 0);
      const destY = py + ph - drawDh + (playerLadderDisplay?.oy ?? 0); // ancora no pé, sobe só drawDh
      // Espelha apenas a subida — descida usa só o sprite frontal
      let mirror = !goingDown && Math.floor(Math.abs(p.y) / 28) % 2 === 1;
      if (playerLadderDisplay?.flip) mirror = !mirror;
      ctx.save();
      if (mirror) {
        ctx.translate(anchorX, 0);
        ctx.scale(-1, 1);
        ctx.translate(-anchorX, 0);
      }
      ctx.drawImage(sprite, 0, 0, iw, ih, destX, destY, dw, drawDh);
      ctx.restore();
      return { poseKey: 'ladder', destX, destY, dw, dh: drawDh, anchorX, flip: mirror };
    }
  }

  // Kong Vault — pose de início (borda do objeto) e pose no ar
  if (p.kongVaultPhase === 'start' || p.kongVaultPhase === 'air') {
    const img = p.kongVaultPhase === 'start' ? kongVaultStartImg : kongVaultAirImg;
    if (img && img.complete && img.naturalWidth > 0) {
      // Obstáculos (ex: x:18972) usam display fixo na fase 'start'; carros/sprites usam poseOverrides normal.
      const OBSTACLE_VAULT_START: AttachedSpriteDisplay = { dw: 127, dh: 101, ox: 38, oy: -94, flip: true };
      const disp = p.kongVaultPhase === 'start'
        ? (p.kongVaultIsObstacle ? OBSTACLE_VAULT_START : kongVaultStartDisplay)
        : kongVaultAirDisplay;
      const defaultDh = p.kongVaultPhase === 'start' ? KONG_VAULT_START_DISPLAY_H : KONG_VAULT_AIR_DISPLAY_H;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const dh = disp?.dh ?? defaultDh;
      const dw = disp?.dw ?? Math.round(dh * (iw / ih));
      const anchorX = px + p.w / 2;
      const anchorY = py + PLAYER_H;
      const destX = anchorX - dw / 2 + (disp?.ox ?? 0);
      const destY = anchorY - dh + (disp?.oy ?? 0);
      let flip = KONG_VAULT_NATURAL_FACING_LEFT ? p.facingRight : !p.facingRight;
      if (disp?.flip) flip = !flip;
      ctx.save();
      if (flip) {
        ctx.translate(anchorX, 0);
        ctx.scale(-1, 1);
        ctx.translate(-anchorX, 0);
      }
      ctx.drawImage(img, 0, 0, iw, ih, destX, destY, dw, dh);
      ctx.restore();
      return { poseKey: p.kongVaultPhase === 'start' ? 'kongVaultStart' : 'kongVaultAir', destX, destY, dw, dh, anchorX, flip };
    }
  }

  // Blink when invincible
  if (p.invincible && Math.floor(gs.time / 80) % 2 === 0) return null;

  // Side flip animation
  if (p.isSideFlipping && sideFlipSheetImg && sideFlipSheetImg.complete && sideFlipSheetImg.naturalWidth > 0) {
    const ov = poseOverrides?.sideflip;
    const FRAME_COUNT = 5;
    const frameW = Math.floor(sideFlipSheetImg.naturalWidth / FRAME_COUNT);
    const frameH = sideFlipSheetImg.naturalHeight;
    const progress = Math.max(0, Math.min(1, 1 - p.sideFlipTimer / 640));
    const frame = Math.min(FRAME_COUNT - 1, Math.floor(progress * FRAME_COUNT));
    // Inset 1px on each side to avoid sub-pixel bleeding between adjacent frames
    const srcX = frame * frameW + 1;
    const srcW = frameW - 2;
    const defaultDisplayH = 178;
    const displayH = ov?.dh ?? defaultDisplayH;
    const displayW = ov?.dw ?? Math.round(displayH * (srcW / frameH));
    const anchorX = px + p.w / 2;
    const anchorY = py + PLAYER_H / 2 - 8;
    const destX = anchorX - displayW / 2 + (ov?.ox ?? 0);
    const destY = anchorY - displayH / 2 + (ov?.oy ?? 0);
    let flip = !p.facingRight;
    if (ov?.flip) flip = !flip;

    ctx.save();
    if (flip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    // Clip to destination rect before drawing to prevent any bleed
    ctx.beginPath();
    ctx.rect(destX, destY, displayW, displayH);
    ctx.clip();
    ctx.drawImage(
      sideFlipSheetImg,
      srcX, 0, srcW, frameH,
      destX, destY, displayW, displayH,
    );
    ctx.restore();
    return { poseKey: 'sideflip', destX, destY, dw: displayW, dh: displayH, anchorX, flip };
  }

  // Usa o sprite de subida enquanto estiver no muro (subindo ou pendurado).
  // Quando ambos são false (saiu do muro), o bloco é ignorado e o sprite de pulo entra normalmente.
  if (p.state === 'wallclimb' && (p.isWallClimbUp || p.isWallHanging) && subidaSheetImg && subidaSheetImg.complete && subidaSheetImg.naturalWidth > 0) {
    const frameW = subidaSheetImg.naturalWidth / WALL_CLIMB_SHEET.frameCount;
    const frameH = subidaSheetImg.naturalHeight;
    const ovWC = poseOverrides?.wallclimb;
    // Mostra o frame de "pronto para saltar" (149×210) nos últimos ~30% da subida,
    // antes mesmo da física entrar em isWallHanging, para garantir que aparece na sequência.
    const climbT = p.wallClimbAdjustedDuration > 0
      ? Math.max(0, Math.min(1, 1 - p.wallClimbTimer / p.wallClimbAdjustedDuration))
      : 0;
    // Muro x:12100 usa comportamento antigo (só frame 0 durante a subida)
    const isLegacyWall = p.wallX === 12100;
    const showHangFrame = p.isWallHanging || (!isLegacyWall && climbT >= 0.10);
    const frame = showHangFrame ? WALL_CLIMB_SHEET.frameCount - 2 : 0;
    const frameScale = frame === 0 ? 1.05 : frame === 1 ? 0.90 : 1;
    const baseDh = showHangFrame ? WALL_CLIMB_SHEET.displayHHang : WALL_CLIMB_SHEET.displayH;
    const defaultDh = baseDh * frameScale;
    const dh = ovWC?.dh ?? defaultDh;
    const dw = ovWC?.dw ?? Math.round(dh * (frameW / frameH));
    const anchorX = px + p.w / 2;
    const anchorY = py + ph + WALL_CLIMB_SHEET.offsetY;
    const firstFrameWallOffset = frame === 0 ? WALL_CLIMB_SHEET.firstFrameOffsetX : 0;
    const wallSideNudge = p.isWallHanging ? 14 : 0;
    const destX = anchorX - dw / 2 + firstFrameWallOffset + wallSideNudge + (ovWC?.ox ?? 0);
    const rawDestY = anchorY - dh + (ovWC?.oy ?? 0);
    // Frame 0: sprite rises with the player but top is clamped at wall top — appears whole, never exceeds ledge
    const destY = (frame === 0 && !p.isWallHanging)
      ? Math.max(p.wallTopY, rawDestY)
      : rawDestY;
    let wcFlip = !p.facingRight;
    if (ovWC?.flip) wcFlip = !wcFlip;

    ctx.save();
    ctx.globalAlpha = 1; // garante opacidade total independente do estado anterior do canvas
    if (wcFlip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    ctx.drawImage(
      subidaSheetImg,
      frame * frameW, 0, frameW, frameH,
      destX, destY, dw, dh,
    );
    ctx.restore();
    return { poseKey: 'wallclimb', destX, destY, dw, dh, anchorX, flip: wcFlip };
  }

  if (p.state === 'wallflip' && mortalSheetImg && mortalSheetImg.complete && mortalSheetImg.naturalWidth > 0) {
    const ovWF = poseOverrides?.wallflip;
    const frameW = mortalSheetImg.naturalWidth / WALL_FLIP_SHEET.frameCount;
    const frameH = mortalSheetImg.naturalHeight;
    const progress = Math.max(0, Math.min(1, 1 - p.wallFlipTimer / WALLFLIP_DURATION));
    const frame = Math.min(WALL_FLIP_SHEET.frameCount - 1, Math.floor(progress * WALL_FLIP_SHEET.frameCount));
    const dh = ovWF?.dh ?? WALL_FLIP_SHEET.displayH;
    const dw = ovWF?.dw ?? Math.round(dh * (frameW / frameH));
    const anchorX = px + p.w / 2;
    const anchorY = py + ph + WALL_FLIP_SHEET.offsetY;
    const destX = anchorX - dw / 2 + (ovWF?.ox ?? 0);
    const destY = anchorY - dh + (ovWF?.oy ?? 0);
    let wfFlip = !p.facingRight;
    if (ovWF?.flip) wfFlip = !wfFlip;

    ctx.save();
    if (wfFlip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    ctx.drawImage(
      mortalSheetImg,
      frame * frameW, 0, frameW, frameH,
      destX, destY, dw, dh,
    );
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(255,210,120,0.16)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const lx = px + (p.vx < 0 ? p.w + 10 + i * 8 : -10 - i * 8);
      const ly = py + PLAYER_H * 0.45 + i * 5;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + (p.vx < 0 ? 8 : -8), ly - 2);
      ctx.stroke();
    }
    ctx.restore();
    return { poseKey: 'wallflip', destX, destY, dw, dh, anchorX, flip: wfFlip };
  }

  const RENDER_MAX_BOX_CLIMB_HEIGHT = 220;
  // Usa jumpOriginGroundY — mesma referência do physics.ts para evitar falsos positivos durante o pulo
  const isSlipperyBoxContact = p.touchingWall && p.wallRunOnBox && (p.jumpOriginGroundY - p.wallTopY) > RENDER_MAX_BOX_CLIMB_HEIGHT && !p.onGround && !p.isWallRunning;
  if (isSlipperyBoxContact && subidaSheetImg && subidaSheetImg.complete && subidaSheetImg.naturalWidth > 0) {
    const frameW = subidaSheetImg.naturalWidth / WALL_CLIMB_SHEET.frameCount;
    const frameH = subidaSheetImg.naturalHeight;
    const dh = WALL_CLIMB_SHEET.displayH * 1.05;
    const dw = Math.round(dh * (frameW / frameH));
    const anchorX = px + p.w / 2;
    const anchorY = py + ph + WALL_CLIMB_SHEET.offsetY;
    const destX = anchorX - dw / 2 + WALL_CLIMB_SHEET.firstFrameOffsetX;
    const rawDestY = anchorY - dh;
    const destY = Math.max(p.wallTopY, rawDestY);
    ctx.save();
    if (!p.facingRight) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    ctx.drawImage(subidaSheetImg, 0, 0, frameW, frameH, destX, destY, dw, dh);
    ctx.restore();
    return null;
  }

  const isWallRunVisual = p.isWallRunning || p.state === 'wallrun';
  if (isWallRunVisual) {
    if (!wallRunSheetImg || !wallRunSheetImg.complete || wallRunSheetImg.naturalWidth <= 0) return null;

    const ovWR = poseOverrides?.wallrun;
    const frameW = wallRunSheetImg.naturalWidth / WALL_RUN_SHEET.frameCount;
    const frameH = wallRunSheetImg.naturalHeight;
    const frame = p.animFrame % WALL_RUN_SHEET.frameCount;
    const dh = ovWR?.dh ?? WALL_RUN_SHEET.displayH;
    const dw = ovWR?.dw ?? Math.round(dh * (frameW / frameH));
    const anchorX = px + p.w / 2;
    const anchorY = py + ph + 22;
    const destX = anchorX - dw / 2 + WALL_RUN_SHEET.offsetX + (ovWR?.ox ?? 0);
    const destY = anchorY - dh + (ovWR?.oy ?? 0);

    ctx.save();
    let shouldFlip = p.wallSide === 'left';
    if (ovWR?.flip) shouldFlip = !shouldFlip;
    if (shouldFlip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    ctx.drawImage(
      wallRunSheetImg,
      frame * frameW, 0, frameW, frameH,
      destX, destY, dw, dh,
    );
    ctx.restore();
    return { poseKey: 'wallrun', destX, destY, dw, dh, anchorX, flip: shouldFlip };
  }

  // Dive jump animation
  if (p.state === 'divejump' && diveSheetImg && diveSheetImg.complete && diveSheetImg.naturalWidth > 0) {
    const ovDJ = poseOverrides?.divejump;
    // Frame selection based on vertical velocity
    let frame = 0;
    if (p.vy < -4) {
      frame = 0; // launching up
    } else if (p.vy <= 2) {
      frame = 1; // near apex, flat horizontal
    } else {
      frame = 2; // diving down
    }
    const dh = ovDJ?.dh ?? DIVE_SHEET.displayH;
    const dw = ovDJ?.dw ?? DIVE_SHEET.displayW;
    const anchorX = px + p.w / 2;
    const anchorY = py + PLAYER_H / 2 - 30;
    const destX = anchorX - dw / 2 + (ovDJ?.ox ?? 0);
    const destY = anchorY - dh / 2 + (ovDJ?.oy ?? 0);
    let djFlip = !p.facingRight;
    if (ovDJ?.flip) djFlip = !djFlip;

    ctx.save();
    // Flip for left-facing (sprite faces right naturally)
    if (djFlip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    ctx.drawImage(
      diveSheetImg,
      DIVE_SHEET.frameSrcX[frame], 0, DIVE_SHEET.frameW, DIVE_SHEET.frameH,
      destX, destY, dw, dh,
    );
    ctx.restore();

    // Speed trail lines
    ctx.strokeStyle = 'rgba(200,200,255,0.18)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const lx = px + (p.facingRight ? -8 - i * 10 : p.w + 8 + i * 10);
      const trailY = py + PLAYER_H / 2 - 30 - 4 + i * 3;
      ctx.beginPath();
      ctx.moveTo(lx, trailY);
      ctx.lineTo(lx + (p.facingRight ? 6 : -6), trailY);
      ctx.stroke();
    }
    return { poseKey: 'divejump', destX, destY, dw, dh, anchorX, flip: djFlip };
  }

  // Same-level landing/manual crouch — frame 0 of roll sheet, no roll
  if (!p.autoRoll && (p.landingCrouch || p.isCrouching || p.forcedCrouch) && rollSheetImg && rollSheetImg.complete && rollSheetImg.naturalWidth > 0) {
    const ovCr = poseOverrides?.crouch;
    const dh = ovCr?.dh ?? ROLL_SHEET.displayH;
    const dw = ovCr?.dw ?? ROLL_SHEET.displayW;
    // Anchor to same ground position as frame 0 of the roll sequence
    const anchorX = px + p.w / 2;
    const anchorY = py + PLAYER_H + 60; // slightly above ground to prevent sinking
    const destX = anchorX - dw / 2 + (ovCr?.ox ?? 0);
    const destY = anchorY - dh + (ovCr?.oy ?? 0);
    let crFlip = !p.facingRight;
    if (ovCr?.flip) crFlip = !crFlip;
    ctx.save();
    ctx.filter = 'saturate(0.35) brightness(1.05)';
    if (crFlip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    ctx.drawImage(
      rollSheetImg,
      0, 0, ROLL_SHEET.frameW, ROLL_SHEET.frameH,  // frame 0
      destX, destY, dw, dh,
    );
    ctx.restore();
    return { poseKey: 'crouch', destX, destY, dw, dh, anchorX, flip: crFlip };
  }

  // Auto landing roll — sprite sheet
  if (p.autoRoll && p.isRolling && rollSheetImg && rollSheetImg.complete && rollSheetImg.naturalWidth > 0) {
    const ovRoll = poseOverrides?.roll;
    const rollProgress = Math.max(0, Math.min(1, 1 - p.rollTimer / 450));
    const frame = Math.min(ROLL_SHEET.frameCount - 1, Math.floor(rollProgress * ROLL_SHEET.frameCount));
    const dh = ovRoll?.dh ?? ROLL_SHEET.displayH;
    const dw = ovRoll?.dw ?? ROLL_SHEET.displayW;
    // Anchor: bottom-center at collision box bottom
    const anchorX = px + p.w / 2;
    const anchorY = py + PLAYER_ROLL_H + 55; // push down so feet stick to the ground
    // Frame 0 has the character sitting higher in the image — push it down to match the other frames
    const frameDropY = frame === 0 ? 20 : 0;
    const destX = anchorX - dw / 2 + (ovRoll?.ox ?? 0);
    const destY = anchorY - dh + frameDropY + (ovRoll?.oy ?? 0);
    let rollFlip = !p.facingRight;
    if (ovRoll?.flip) rollFlip = !rollFlip;

    ctx.save();
    ctx.filter = 'saturate(0.35) brightness(1.05)';
    // Flip for left-facing
    if (rollFlip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }
    ctx.drawImage(
      rollSheetImg,
      frame * ROLL_SHEET.frameW, 0, ROLL_SHEET.frameW, ROLL_SHEET.frameH,
      destX, destY, dw, dh,
    );
    ctx.restore();

    // Impact ring on first frame
    if (rollProgress < 0.25) {
      const ringAlpha = (0.25 - rollProgress) / 0.25;
      ctx.save();
      ctx.globalAlpha = ringAlpha * 0.5;
      ctx.strokeStyle = '#9080c0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(anchorX, anchorY, 22 + rollProgress * 30, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    return { poseKey: 'roll', destX, destY, dw, dh, anchorX, flip: rollFlip };
  }

  // A pose usa a sheet dela quando ela já carregou, mesmo que o sprite
  // estático ainda esteja carregando ou tenha falhado: o jogador nunca
  // fica a partida inteira como retângulo por causa de uma só imagem.
  const spriteOk = !!spriteImg && spriteImg.complete && spriteImg.naturalWidth > 0;
  const isRunAnim = (p.state === 'run' || p.state === 'climb' || p.state === 'wallrun') &&
                    !!runSheetImg && runSheetImg.complete && runSheetImg.naturalWidth > 0;
  const isIdleAnim = p.state === 'idle' &&
                     !!idleImg && idleImg.complete && idleImg.naturalWidth > 0;
  const isJumpAnim = (p.state === 'jump' || p.state === 'fall' || p.state === 'hurt' || p.state === 'dead' ||
                     (p.state === 'wallclimb' && !p.isWallClimbUp && !p.isWallHanging)) &&
                     !!jumpSheetImg && jumpSheetImg.complete && jumpSheetImg.naturalWidth > 0;

  if (spriteOk || isRunAnim || isIdleAnim || isJumpAnim) {
    const key = getSpriteKey(p.state);

    const FOOT_OFFSET = 28;

    // ── Pose ativa neste grupo (para overrides de tamanho/espelhamento) ────
    const mainPoseKey: PlayerPoseKey = isRunAnim ? 'run' : isIdleAnim ? 'idle' : 'jump';
    const ovMain = !p.isRolling ? poseOverrides?.[mainPoseKey] : undefined;

    // ── Choose dimensions based on sprite source ──────────────────────────
    let defaultDh: number;
    if (p.isRolling) {
      defaultDh = SPRITE_DISPLAY_H * 0.55;
    } else if (isRunAnim) {
      defaultDh = RUN_DISPLAY_H;
    } else if (isIdleAnim) {
      defaultDh = SPRITE_DISPLAY_H;
    } else if (isJumpAnim) {
      defaultDh = JUMP_SHEET.displayH;
    } else {
      defaultDh = JUMP_DISPLAY_H;
    }
    const defaultDw = isRunAnim
      ? RUN_SHEET.displayW
      : isIdleAnim
        ? IDLE_SPRITE.displayW
        : isJumpAnim
          ? JUMP_SHEET.displayW
          : (SPRITE_DISPLAY_W[key] ?? 32);
    const dh = ovMain?.dh ?? defaultDh;
    const dw = ovMain?.dw ?? defaultDw;

    // ── Anchor: bottom-center aligned to collision box ────────────────────
    const anchorX = px + p.w / 2;
    const anchorY = py + ph + FOOT_OFFSET - 2;

    // ── Bob/lean for non-run states ───────────────────────────────────────
    let leanRad = 0;
    let scaleX  = 1;
    let scaleY  = 1;

    if (p.state === 'jump') {
      leanRad = (p.facingRight ? -1 : 1) * 0.08;
      scaleY = 1.04; scaleX = 0.97;
    } else if (p.state === 'fall') {
      leanRad = (p.facingRight ? 1 : -1) * 0.06;
      scaleY = 0.97; scaleX = 1.03;
    } else if (p.state === 'climb') {
      // Achata verticalmente o sprite de subida de parede (escada já retornou antes)
      scaleY = 0.78;
      scaleX = 1.06; // leve alargamento compensatório para não ficar estranho
    }

    const destX = anchorX - dw / 2 + (ovMain?.ox ?? 0);
    const destY = anchorY - dh + (ovMain?.oy ?? 0);

    ctx.save();

    if (leanRad !== 0) {
      ctx.translate(anchorX, anchorY);
      ctx.rotate(leanRad);
      ctx.translate(-anchorX, -anchorY);
    }
    if (scaleX !== 1 || scaleY !== 1) {
      ctx.translate(anchorX, anchorY);
      ctx.scale(scaleX, scaleY);
      ctx.translate(-anchorX, -anchorY);
    }

    // ── Horizontal flip ───────────────────────────────────────────────────
    // Run sheet: faces RIGHT naturally; idle sprite: faces RIGHT naturally
    // jump sheet: faces RIGHT naturally; old static jump region: faces LEFT
    const naturallyFacingLeft = isRunAnim || isIdleAnim || isJumpAnim ? false : (SPRITE_NATURAL_FACING_LEFT[key] ?? false);
    const isStaticFacing = key === 'idle' && !isIdleAnim; // old frontal idle — don't flip
    let shouldFlip = !isStaticFacing && (naturallyFacingLeft ? p.facingRight : !p.facingRight);
    if (ovMain?.flip) shouldFlip = !shouldFlip;

    if (shouldFlip) {
      ctx.translate(anchorX, 0);
      ctx.scale(-1, 1);
      ctx.translate(-anchorX, 0);
    }

    // ── Draw: run sheet, idle sprite, jump sheet, or fallback static sprite ──
    if (isRunAnim) {
      const frame = p.animFrame % RUN_SHEET.frameCount;
      const sx = frame * RUN_SHEET.frameW;
      ctx.drawImage(
        runSheetImg!,
        sx, 0, RUN_SHEET.frameW, RUN_SHEET.frameH,
        destX, destY, dw, dh,
      );
    } else if (isJumpAnim) {
      // Frame 0 = going up (vy < 0), Frame 1 = falling (vy >= 0)
      const frame = p.vy < 0 ? 0 : 1;
      ctx.drawImage(
        jumpSheetImg!,
        JUMP_SHEET.frameSrcX[frame], 0, JUMP_SHEET.frameW, JUMP_SHEET.frameH,
        destX, destY, dw, dh,
      );
    } else if (isIdleAnim) {
      // Breathing animation — only upper body (torso + head) moves.
      // Legs stay anchored. We draw in two passes:
      //  1. Full sprite at static position (establishes the legs)
      //  2. Overdraw the top portion scaled upward from the waist
      const breathCycle  = Date.now() * 0.0018;
      const breathScale  = 1 + Math.sin(breathCycle) * 0.022; // ±2.2% upper-body scale
      const waistRatio   = 0.54; // waist sits ~54% down from top of sprite
      const waistY       = destY + dh * waistRatio;

      // Pass 1: full sprite — gives us static legs
      ctx.drawImage(
        idleImg!,
        0, 0, IDLE_SPRITE.w, IDLE_SPRITE.h,
        destX, destY, dw, dh,
      );

      // Pass 2: upper body only, scaled to grow/shrink from waist upward
      const topSrcH  = Math.round(IDLE_SPRITE.h * waistRatio);
      const topDestH = dh * waistRatio * breathScale;
      const topDestY = waistY - topDestH; // anchor bottom at waist

      ctx.save();
      ctx.beginPath();
      ctx.rect(destX - 4, topDestY - 2, dw + 8, topDestH + 4);
      ctx.clip();
      ctx.drawImage(
        idleImg!,
        0, 0, IDLE_SPRITE.w, topSrcH,     // source: top portion only
        destX, topDestY, dw, topDestH,    // dest: scaled from waist up
      );
      ctx.restore();
    } else if (spriteImg) {
      const reg = SPRITE_REGIONS[key];
      ctx.drawImage(
        spriteImg,
        reg.sx, reg.sy, reg.sw, reg.sh,
        destX, destY, dw, dh,
      );
    } else {
      // Nenhuma imagem disponível para esta pose: retângulo (só acontece
      // se todas as imagens falharem — o retry do carregamento cobre isso).
      // Restaura antes de desenhar, como o fallback externo: o retângulo
      // usa as coordenadas sem os transforms de lean/flip.
      ctx.restore();
      ctx.fillStyle = p.invincible ? '#aa4444' : COLORS.playerHoodie;
      ctx.fillRect(px, py, p.w, ph);
      ctx.fillStyle = COLORS.playerSkin;
      ctx.fillRect(px + 6, py + 2, 14, 12);
      return null;
    }

    // Overlay vermelho-vinho recortado pelo contorno do sprite (sem bordas quadradas)
    if (p.state === 'hurt' || p.invincible) {
      const oc = _getHurtCtx(dw, dh);
      if (oc && _hurtCanvas) {
        const cw = Math.ceil(dw), ch = Math.ceil(dh);
        oc.clearRect(0, 0, cw, ch);
        // Re-desenha o sprite no offscreen para obter a máscara de pixels opacos
        if (isRunAnim && runSheetImg) {
          const frame = p.animFrame % RUN_SHEET.frameCount;
          oc.drawImage(runSheetImg, frame * RUN_SHEET.frameW, 0, RUN_SHEET.frameW, RUN_SHEET.frameH, 0, 0, dw, dh);
        } else if (isJumpAnim && jumpSheetImg) {
          const frame = p.vy < 0 ? 0 : 1;
          oc.drawImage(jumpSheetImg, JUMP_SHEET.frameSrcX[frame], 0, JUMP_SHEET.frameW, JUMP_SHEET.frameH, 0, 0, dw, dh);
        } else if (isIdleAnim && idleImg) {
          oc.drawImage(idleImg, 0, 0, IDLE_SPRITE.w, IDLE_SPRITE.h, 0, 0, dw, dh);
        } else if (spriteImg) {
          const reg = SPRITE_REGIONS[key];
          oc.drawImage(spriteImg, reg.sx, reg.sy, reg.sw, reg.sh, 0, 0, dw, dh);
        }
        // Pinta vermelho-vinho apenas onde há pixels do sprite (respeita transparência)
        oc.globalCompositeOperation = 'source-atop';
        oc.fillStyle = 'rgba(255,0,0,0.28)';
        oc.fillRect(0, 0, cw, ch);
        oc.globalCompositeOperation = 'source-over';
        // Blita o resultado de volta ao canvas principal (transforms de flip/lean já aplicados)
        ctx.drawImage(_hurtCanvas, destX, destY, dw, dh);
      }
    }

    ctx.globalAlpha = 1;
    ctx.restore();

    // ── Roll motion lines ─────────────────────────────────────────────────
    if (p.isRolling) {
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 4; i++) {
        const lx = px + (p.facingRight ? -10 - i * 9 : p.w + 10 + i * 9);
        ctx.beginPath();
        ctx.moveTo(lx, py + ph / 2 + i * 3 - 4);
        ctx.lineTo(lx + (p.facingRight ? 5 : -5), py + ph / 2 + i * 3 - 4);
        ctx.stroke();
      }
    }

    // ── Run dust puff at foot ─────────────────────────────────────────────
    if (p.state === 'run' && p.onGround && p.animFrame % 4 === 0) {
      ctx.fillStyle = 'rgba(80,75,100,0.18)';
      ctx.beginPath();
      ctx.ellipse(anchorX, anchorY - 2, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const geomPoseKey: PlayerPoseKey = p.isRolling ? 'roll' : mainPoseKey;
    return { poseKey: geomPoseKey, destX, destY, dw, dh, anchorX, flip: shouldFlip };
  } else {
    // Fallback: simple rectangle while sprite loads
    ctx.fillStyle = p.invincible ? '#aa4444' : COLORS.playerHoodie;
    ctx.fillRect(px, py, p.w, ph);
    ctx.fillStyle = COLORS.playerSkin;
    ctx.fillRect(px + 6, py + 2, 14, 12);
    return null;
  }
}

// --- Horácio sprite info panel (editor overlay) ---

export function drawHoracioSpriteInfo(
  ctx: CanvasRenderingContext2D,
  gs: import('./types').GameState,
  isSelected: boolean,
  camX: number,
  camY: number,
): void {
  const p = gs.player;
  const sx = p.x - camX;
  const sy = p.y - camY;

  // Detecta qual sprite está ativo com base no estado atual do jogador
  type SpriteRow = { label: string; file: string; active: boolean };
  const isClimbing  = p.state === 'climb';
  const climbingUp  = isClimbing && p.vy <= 0;
  const rows: SpriteRow[] = [
    { label: 'estático',      file: 'horacio_transparent_v2.webp',        active: p.state === 'idle' && Math.abs(p.vx) < 0.5 },
    { label: 'idle animado',  file: 'idle_transparent_v2.webp',           active: p.state === 'idle' && Math.abs(p.vx) < 0.5 },
    { label: 'corrida',       file: 'run_sheet_transparent_v2.webp',      active: p.state === 'run' },
    { label: 'rolamento',     file: 'roll_sheet_v2.webp',                 active: p.state === 'roll' },
    { label: 'pulo / queda',  file: 'jump_sheet_v2.webp',                 active: p.state === 'jump' || p.state === 'fall' },
    { label: 'dive jump',     file: 'dive_jump_sheet_v2.webp',            active: p.isDivejumping },
    { label: 'wall run',      file: 'Wall_Run_1776005817769.webp',     active: p.state === 'wallrun' },
    { label: 'wall flip',     file: 'mortal_1776009939272.webp',       active: p.state === 'wallflip' },
    { label: 'subida parede', file: 'subida_1776012458574.webp',       active: p.state === 'wallclimb' },
    { label: 'side flip',     file: 'SIDE_FLIP_1776053462942.webp',    active: p.state === 'sideflip' },
    { label: 'escada sobe',   file: 'image_1776998047300.webp',        active: isClimbing && climbingUp },
    { label: 'escada desce',  file: 'image_1776998292447.webp',        active: isClimbing && !climbingUp },
  ];

  const activeRow = rows.find(r => r.active) ?? rows[0];

  // Contorno sempre visível ao redor do Horácio
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = isSelected ? 'rgba(80,255,160,1)' : 'rgba(80,255,160,0.45)';
  ctx.lineWidth   = isSelected ? 2 : 1;
  ctx.strokeRect(sx - 2, sy - 2, PLAYER_W + 4, PLAYER_H + 4);
  ctx.setLineDash([]);

  // Label sempre visível
  ctx.font      = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = isSelected ? 'rgba(80,255,160,1)' : 'rgba(80,255,160,0.7)';
  ctx.fillText(tr('HORÁCIO'), sx + PLAYER_W / 2, sy - 7);

  // Seta indicadora do sprite ativo (mesmo sem seleção, quando hover)
  if (!isSelected) {
    ctx.restore();
    return;
  }

  // ── Painel expandido ─────────────────────────────────────────────────────
  const LINE_H = 15;
  const PAD    = 8;
  const panelW = 308;
  // Header + active-banner + divider + list
  const HEADER_H  = 18;
  const BANNER_H  = 22;
  const DIVIDER_H = 6;
  const listH = rows.length * LINE_H;
  const panelH = PAD + HEADER_H + BANNER_H + DIVIDER_H + listH + PAD;

  // Posição: à direita ou à esquerda dependendo do espaço
  const rightX = sx + PLAYER_W + 12;
  const panelX = rightX + panelW > CANVAS_W ? sx - panelW - 12 : rightX;
  const panelY = Math.max(4, sy - 20);

  // Fundo
  ctx.fillStyle = 'rgba(6,12,20,0.95)';
  ctx.fillRect(panelX, panelY, panelW, panelH);
  ctx.strokeStyle = 'rgba(80,255,160,0.9)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(panelX, panelY, panelW, panelH);

  // Título
  ctx.fillStyle  = 'rgba(80,255,160,1)';
  ctx.font       = 'bold 10px monospace';
  ctx.textAlign  = 'left';
  ctx.fillText(tr('◙ HORÁCIO — sprites de animação'), panelX + PAD, panelY + PAD + 9);

  // Banner do sprite ativo (em destaque amarelo)
  const bannerY = panelY + PAD + HEADER_H;
  ctx.fillStyle = 'rgba(255,220,60,0.18)';
  ctx.fillRect(panelX + PAD, bannerY, panelW - PAD * 2, BANNER_H);
  ctx.strokeStyle = 'rgba(255,220,60,0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(panelX + PAD, bannerY, panelW - PAD * 2, BANNER_H);
  ctx.fillStyle  = 'rgba(255,230,80,1)';
  ctx.font       = 'bold 10px monospace';
  ctx.textAlign  = 'left';
  ctx.fillText(tr('▶ ATIVO:'), panelX + PAD + 4, bannerY + 8);
  ctx.fillStyle  = 'rgba(255,255,200,1)';
  ctx.font       = '9px monospace';
  ctx.fillText(activeRow.file, panelX + PAD + 56, bannerY + 8);
  ctx.fillStyle  = 'rgba(255,220,100,0.8)';
  ctx.font       = '8px monospace';
  ctx.fillText(`estado: ${p.state}`, panelX + PAD + 4, bannerY + 18);

  // Separador
  const listStartY = bannerY + BANNER_H + DIVIDER_H;
  ctx.strokeStyle = 'rgba(80,255,160,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(panelX + PAD, listStartY - 2);
  ctx.lineTo(panelX + panelW - PAD, listStartY - 2);
  ctx.stroke();

  // Lista completa — linha ativa destacada
  rows.forEach((row, i) => {
    const rowY = listStartY + i * LINE_H;
    if (row.active) {
      ctx.fillStyle = 'rgba(255,220,60,0.12)';
      ctx.fillRect(panelX + PAD, rowY - 1, panelW - PAD * 2, LINE_H);
    }
    // Label do estado
    ctx.fillStyle = row.active ? 'rgba(255,230,80,1)' : 'rgba(120,200,150,0.7)';
    ctx.font      = row.active ? 'bold 9px monospace' : '9px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(row.label.padEnd(14), panelX + PAD + 2, rowY + 10);
    // Nome do arquivo
    ctx.fillStyle = row.active ? 'rgba(255,255,200,1)' : 'rgba(190,230,210,0.55)';
    ctx.font      = '9px monospace';
    ctx.fillText(row.file, panelX + PAD + 92, rowY + 10);
    // Seta para ativo
    if (row.active) {
      ctx.fillStyle = 'rgba(255,220,60,1)';
      ctx.fillText(tr('◀'), panelX + panelW - PAD - 8, rowY + 10);
    }
  });

  // Dica de uso no rodapé
  const footerY = panelY + panelH - 3;
  ctx.fillStyle  = 'rgba(80,255,160,0.4)';
  ctx.font       = '8px monospace';
  ctx.textAlign  = 'center';
  ctx.fillText(tr('cole o nome do arquivo ativo no chat para referenciar este sprite'), panelX + panelW / 2, footerY);

  ctx.restore();
}

// --- Bystander (figurante) info panel (editor overlay) ---

// ── Horácio volume panel (editor overlay) ────────────────────────────────────

export function getHoracioVolumePanelLayout(
  sx: number, sy: number, pw: number,
): { panelX: number; panelY: number; panelW: number; panelH: number; volTrackX: number; volTrackW: number; volTrackY: number } {
  const panelW = 200;
  const panelH = 62;
  const rightX = sx + pw + 12;
  const panelX = rightX + panelW > CANVAS_W ? sx - panelW - 12 : rightX;
  const panelY = Math.max(4, sy - 10);
  const volTrackX = panelX + 8;
  const volTrackW = panelW - 16;
  const volTrackY = panelY + 50;
  return { panelX, panelY, panelW, panelH, volTrackX, volTrackW, volTrackY };
}

export function drawHoracioVolumePanel(
  ctx: CanvasRenderingContext2D,
  vol: number,
  sx: number,
  sy: number,
  pw: number,
): void {
  const layout = getHoracioVolumePanelLayout(sx, sy, pw);
  const { panelX, panelY, panelW, panelH, volTrackX, volTrackW, volTrackY } = layout;
  ctx.save();
  // Fundo
  ctx.fillStyle = 'rgba(6,12,20,0.95)';
  ctx.fillRect(panelX, panelY, panelW, panelH);
  ctx.strokeStyle = 'rgba(80,255,160,0.9)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(panelX, panelY, panelW, panelH);
  // Título
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(80,255,160,1)';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(tr('◙ HORÁCIO — respiração'), panelX + 8, panelY + 14);
  // Label de volume
  const v = Math.min(1, Math.max(0, vol));
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(180,255,220,0.95)';
  ctx.fillText(`🔊 VOL ${Math.round(v * 100)}%`, panelX + 8, panelY + 32);
  // Track background
  ctx.fillStyle = 'rgba(20,20,35,0.85)';
  ctx.strokeStyle = 'rgba(60,180,100,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(volTrackX, volTrackY - 4, volTrackW, 6, 3);
  ctx.fill();
  ctx.stroke();
  // Fill
  const fillW = Math.max(4, volTrackW * v);
  ctx.fillStyle = 'rgba(80,255,160,0.92)';
  ctx.beginPath();
  ctx.roundRect(volTrackX, volTrackY - 4, fillW, 6, 3);
  ctx.fill();
  // Knob
  const knobX = volTrackX + fillW;
  ctx.beginPath();
  ctx.fillStyle = 'rgba(220,255,240,1)';
  ctx.strokeStyle = 'rgba(40,200,120,1)';
  ctx.lineWidth = 1.5;
  ctx.arc(knobX, volTrackY - 1, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function getBystanderPanelLayout(
  b: Bystander,
  displayW: number,
  camX: number,
): { panelX: number; panelY: number; panelW: number; panelH: number; volTrackX: number; volTrackW: number; volTrackY: number } {
  const isNewSprite = b.spriteId === 3 || b.spriteId === 4;
  const isSit = b.state === 'sit';
  const displayH = isNewSprite ? 158 : (isSit ? 175 : 166);
  const NPC_FOOT_OFFSET = isNewSprite ? 26 : (isSit ? (b.spriteId === 1 ? 47 : 36) : 26);
  const sx = b.x - camX;
  const sy = GROUND_Y + NPC_FOOT_OFFSET - displayH;
  const panelW = 220;
  const panelH = 84;
  const rightX = sx + displayW + 10;
  const panelX = rightX + panelW > CANVAS_W ? sx - panelW - 10 : rightX;
  const panelY = Math.max(4, sy - 10);
  const volTrackX = panelX + 8;
  const volTrackW = panelW - 16;
  const volTrackY = panelY + 72;
  return { panelX, panelY, panelW, panelH, volTrackX, volTrackW, volTrackY };
}

export function drawBystanderInfo(
  ctx: CanvasRenderingContext2D,
  bystanders: Bystander[],
  selectedIdx: number,
  camX: number,
  sheet1: HTMLImageElement | null,
  sheet2: HTMLImageElement | null,
  sheet3: HTMLImageElement | null,
  sheet4: HTMLImageElement | null,
): void {
  const NAMES = ['', 'HOMEM DE TOCA', 'BARBUDO', 'IDOSO', 'MULHER'];
  bystanders.forEach((b, idx) => {
    if (b.state === 'dead') return;
    const sheet = b.spriteId === 1 ? sheet1 : b.spriteId === 2 ? sheet2 : b.spriteId === 3 ? sheet3 : sheet4;
    if (!sheet || !sheet.complete || sheet.naturalWidth === 0) return;
    const frameW = Math.floor(sheet.naturalWidth / 3);
    const frameH = sheet.naturalHeight;
    const isNewSprite = b.spriteId === 3 || b.spriteId === 4;
    const isSit = b.state === 'sit';
    const displayH = isNewSprite ? 158 : (isSit ? 175 : 166);
    const displayW = Math.round(displayH * (frameW / frameH));
    const NPC_FOOT_OFFSET = isNewSprite ? 26 : (isSit ? (b.spriteId === 1 ? 47 : 36) : 26);
    const sx = b.x - camX;
    const sy = GROUND_Y + NPC_FOOT_OFFSET - displayH;
    const isSelected = idx === selectedIdx;

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = isSelected ? 'rgba(255,160,80,1)' : 'rgba(255,160,80,0.35)';
    ctx.lineWidth = isSelected ? 2 : 1;
    ctx.strokeRect(sx - 2, sy - 2, displayW + 4, displayH + 4);
    ctx.setLineDash([]);

    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isSelected ? 'rgba(255,160,80,1)' : 'rgba(255,160,80,0.65)';
    ctx.fillText(NAMES[b.spriteId], sx + displayW / 2, sy - 7);

    if (isSelected) {
      const layout = getBystanderPanelLayout(b, displayW, camX);
      const { panelX, panelY, panelW, panelH, volTrackX, volTrackW, volTrackY } = layout;
      ctx.fillStyle = 'rgba(6,12,20,0.95)';
      ctx.fillRect(panelX, panelY, panelW, panelH);
      ctx.strokeStyle = 'rgba(255,160,80,0.9)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(panelX, panelY, panelW, panelH);
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,180,100,1)';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`◙ ${NAMES[b.spriteId]}`, panelX + 8, panelY + 14);
      ctx.font = '9px monospace';
      ctx.fillStyle = 'rgba(255,220,180,0.9)';
      ctx.fillText(`x: ${Math.round(b.x)}   y: ${Math.round(b.y)}`, panelX + 8, panelY + 29);
      ctx.fillText(`estado: ${b.state}   sprite: ${b.spriteId}`, panelX + 8, panelY + 42);
      ctx.fillStyle = 'rgba(255,180,100,0.5)';
      ctx.font = '8px monospace';
      ctx.fillText(tr('clique fora para desselecionar'), panelX + 8, panelY + 52);

      // Slider de volume individual do NPC
      const vol = b.sfxVolume ?? 1;
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = 'rgba(255,210,150,0.95)';
      ctx.fillText(`🔊 VOL ${Math.round(vol * 100)}%`, panelX + 8, panelY + 64);
      ctx.fillStyle = 'rgba(20,20,35,0.85)';
      ctx.strokeStyle = 'rgba(200,140,60,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(volTrackX, volTrackY - 4, volTrackW, 6, 3);
      ctx.fill();
      ctx.stroke();
      const fillW = Math.max(4, volTrackW * Math.min(1, Math.max(0, vol)));
      ctx.fillStyle = 'rgba(255,170,50,0.92)';
      ctx.beginPath();
      ctx.roundRect(volTrackX, volTrackY - 4, fillW, 6, 3);
      ctx.fill();
      const knobX = volTrackX + fillW;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,240,200,1)';
      ctx.strokeStyle = 'rgba(255,140,30,1)';
      ctx.lineWidth = 1.5;
      ctx.arc(knobX, volTrackY - 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  });
}

// --- Player pose editor handles (overlay do editor) — genérico para QUALQUER pose do Horácio ---

export function drawPlayerPoseEditorHandles(
  ctx: CanvasRenderingContext2D,
  geom: PlayerRenderGeom,
  display: AttachedSpriteDisplay | null | undefined,
  isSelected: boolean,
): void {
  if (!isSelected) return;

  const { destX, destY, dw, dh, anchorX } = geom;
  const label = PLAYER_POSE_LABELS[geom.poseKey];
  const HANDLE_S = 9;
  const color = '120,220,255';

  ctx.save();
  ctx.strokeStyle = `rgba(${color},0.95)`;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(destX, destY, dw, dh);
  ctx.setLineDash([]);

  const ox = Math.round(display?.ox ?? 0);
  const oy = Math.round(display?.oy ?? 0);
  ctx.fillStyle = `rgba(${color},0.9)`;
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`▣ ${label}  ${Math.round(dw)}×${Math.round(dh)}${display?.flip ? '  ↔' : ''}`, anchorX, destY - 14);
  ctx.fillText(`ox:${ox}  oy:${oy}  ↑↓←→ mover`, anchorX, destY - 5);
  ctx.textAlign = 'left';

  {
    // Handles de bordas (círculos — redimensionam só 1 eixo)
    const edgeHandles = [
      { hx: destX,          hy: destY + dh / 2 },
      { hx: destX + dw,     hy: destY + dh / 2 },
      { hx: anchorX,        hy: destY },
      { hx: anchorX,        hy: destY + dh },
    ];
    for (const h of edgeHandles) {
      ctx.beginPath();
      ctx.arc(h.hx, h.hy, HANDLE_S / 2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color},1)`;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // Handles de cantos (losangos — escala uniforme, proporção travada)
    const cornerHandles = [
      { hx: destX + dw, hy: destY },
      { hx: destX,      hy: destY },
      { hx: destX + dw, hy: destY + dh },
      { hx: destX,      hy: destY + dh },
    ];
    const cs = HANDLE_S / 2 + 1; // raio do losango
    for (const h of cornerHandles) {
      ctx.beginPath();
      ctx.moveTo(h.hx,      h.hy - cs); // topo
      ctx.lineTo(h.hx + cs, h.hy);      // dir
      ctx.lineTo(h.hx,      h.hy + cs); // baixo
      ctx.lineTo(h.hx - cs, h.hy);      // esq
      ctx.closePath();
      ctx.fillStyle = `rgba(255,220,80,1)`;
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // Handle de mover — centro do sprite (quadrado com ✛)
    const mhx = destX + dw / 2;
    const mhy = destY + dh / 2;
    const mhs = HANDLE_S + 3;
    ctx.fillStyle = 'rgba(255,220,80,0.95)';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mhx - mhs / 2, mhy - mhs / 2, mhs, mhs, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#333';
    ctx.font = `bold ${mhs - 2}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tr('✛'), mhx, mhy);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    const resetBtnX = anchorX - 26;
    const resetBtnY = destY + dh + 10;
    ctx.fillStyle = 'rgba(30,30,50,0.88)';
    ctx.strokeStyle = `rgba(${color},0.7)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(resetBtnX, resetBtnY, 52, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(${color},0.9)`;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(tr('↺ RESET'), anchorX, resetBtnY + 11);
    ctx.textAlign = 'left';

    const flipBtnX = anchorX + 30;
    const flipBtnY = resetBtnY;
    ctx.fillStyle = display?.flip ? `rgba(${color},0.35)` : 'rgba(30,30,50,0.88)';
    ctx.strokeStyle = `rgba(${color},0.7)`;
    ctx.beginPath();
    ctx.roundRect(flipBtnX, flipBtnY, 40, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(${color},0.9)`;
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(tr('↔'), flipBtnX + 20, flipBtnY + 11);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

// --- Drone ---

// ── Convidado online: roupa azul-violeta, pele intacta ─────────────────────
// Recolore pixel a pixel uma cópia de cada sprite (cache): tons de pele
// (quentes, r>g>b) ficam como estão; o resto (roupa, capuz, tênis) vai
// para azul-violeta vivo mantendo o brilho. Sem filtro CSS — o filtro
// tingia a pele de verde e o piscar vermelho do dano também.
const guestTintCache = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
export function getGuestTintedImage(
  img: HTMLImageElement | null,
): HTMLCanvasElement | HTMLImageElement | null {
  if (!img || !img.complete || img.naturalWidth === 0) return img;
  const cached = guestTintCache.get(img);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const cx = c.getContext('2d');
  if (!cx) return img;
  cx.drawImage(img, 0, 0);
  try {
    const data = cx.getImageData(0, 0, c.width, c.height);
    const px = data.data;
    for (let i = 0; i < px.length; i += 4) {
      const a = px[i + 3];
      if (a < 8) continue;
      const r = px[i], g = px[i + 1], b = px[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      // Pele: quente, vermelho dominante, nem branco nem preto
      const isSkin = r > 45 && r > g && g >= b && r - b > 18 && max < 250;
      if (isSkin) continue;
      const l = (max + min) / 510; // 0..1
      if (l > 0.92) continue; // branco do olho/detalhe claro fica
      const sat = Math.max(0.55, max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255)));
      const hue = 258 / 360;
      const chroma = (1 - Math.abs(2 * l - 1)) * sat;
      const x = chroma * (1 - Math.abs(((hue * 6) % 2) - 1));
      const m = l - chroma / 2;
      // hue 258° cai no setor 4: (x, 0, chroma)
      px[i] = Math.round((x + m) * 255);
      px[i + 1] = Math.round(m * 255);
      px[i + 2] = Math.round((chroma + m) * 255);
    }
    cx.putImageData(data, 0, 0);
  } catch {
    return img;
  }
  // O drawPlayer lê naturalWidth/complete como numa imagem
  Object.assign(c, { naturalWidth: c.width, naturalHeight: c.height, complete: true });
  guestTintCache.set(img, c);
  return c;
}

export const DRONE_SKINS = [
  'ORIGINAL',
  '1 · MILITAR ANGULAR',
  '2 · OLHO Voador'.toUpperCase(),
  '3 · POLICIAL',
  '4 · FURTIVO',
];

// Modelos alternativos do drone, desenhados por código no mesmo
// tamanho do original (64x38), centrados em (0,0).
export function drawDroneSkin(
  ctx: CanvasRenderingContext2D,
  skin: number,
  propAngle: number,
): void {
  const eye = (x: number, y: number, r: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2);
    g.addColorStop(0, 'rgba(255,60,50,0.55)');
    g.addColorStop(1, 'rgba(255,60,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill();
    const eg = ctx.createRadialGradient(x, y, 0, x, y, r);
    eg.addColorStop(0, '#ff8a7a');
    eg.addColorStop(0.55, '#e81f14');
    eg.addColorStop(1, '#7a0500');
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a0000';
    ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.35, r * 0.18, 0, Math.PI * 2); ctx.fill();
  };
  const rotor = (x: number, y: number, w: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(propAngle);
    ctx.strokeStyle = 'rgba(200,220,240,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(w, 0); ctx.stroke();
    ctx.restore();
  };

  if (skin === 1) {
    // Militar angular: blindado verde-escuro, cano embaixo
    ctx.fillStyle = '#33402a';
    ctx.beginPath();
    ctx.moveTo(-30, -6); ctx.lineTo(-18, -14); ctx.lineTo(14, -13);
    ctx.lineTo(30, -4); ctx.lineTo(30, 6); ctx.lineTo(12, 13);
    ctx.lineTo(-20, 12); ctx.lineTo(-30, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#46543a';
    ctx.beginPath();
    ctx.moveTo(-18, -14); ctx.lineTo(14, -13); ctx.lineTo(22, -7);
    ctx.lineTo(-12, -7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#232d1d';
    ctx.fillRect(-26, 2, 34, 3);
    ctx.fillStyle = '#1c2417';
    ctx.beginPath();
    ctx.moveTo(-30, -6); ctx.lineTo(-38, -14); ctx.lineTo(-34, 2);
    ctx.lineTo(-30, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#141a10';
    ctx.fillRect(2, 12, 16, 5);
    ctx.fillRect(16, 13, 6, 3);
    eye(21, 0, 6);
  } else if (skin === 2) {
    // Olho voador: esfera prateada, olho vermelho gigante
    const bg = ctx.createRadialGradient(-6, -8, 2, 0, 0, 24);
    bg.addColorStop(0, '#d7e2ec');
    bg.addColorStop(0.55, '#8fa3b5');
    bg.addColorStop(1, '#4c5d6e');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(30,40,52,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-19, 0); ctx.lineTo(-8, 0); ctx.stroke();
    ctx.fillStyle = '#6d8093';
    ctx.fillRect(-4, -23, 8, 5);
    ctx.fillStyle = '#54687c';
    ctx.beginPath();
    ctx.moveTo(-19, -4); ctx.lineTo(-30, -8); ctx.lineTo(-28, 0);
    ctx.lineTo(-19, 3); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-16, 12); ctx.lineTo(-26, 17); ctx.lineTo(-14, 18);
    ctx.closePath(); ctx.fill();
    eye(6, 0, 10.5);
  } else if (skin === 3) {
    // Policial: quadricóptero azul, giroflex, patins
    rotor(-24, -14, 13); rotor(24, -14, 13);
    ctx.strokeStyle = '#2a3c55';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.lineTo(-24, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(24, -13); ctx.stroke();
    ctx.fillStyle = '#1d3a66';
    ctx.beginPath(); ctx.roundRect(-20, -10, 40, 20, 4); ctx.fill();
    ctx.fillStyle = '#2f5aa8';
    ctx.beginPath(); ctx.roundRect(-20, -10, 40, 7, 4); ctx.fill();
    ctx.fillStyle = '#e8eef6';
    ctx.fillRect(8, -10, 12, 20);
    const blink = Math.floor(Date.now() / 220) % 2 === 0;
    ctx.fillStyle = blink ? '#3fa9ff' : '#bfe4ff';
    ctx.beginPath(); ctx.roundRect(-7, -15, 14, 6, 3); ctx.fill();
    ctx.strokeStyle = '#22344d';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(-14, 17); ctx.lineTo(2, 17); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(12, 17); ctx.lineTo(24, 17); ctx.stroke();
    eye(14, 0, 6);
  } else if (skin === 4) {
    // Furtivo: asa negra elegante, olho em fenda
    ctx.fillStyle = '#15151f';
    ctx.beginPath();
    ctx.moveTo(-34, 8); ctx.lineTo(-16, -2); ctx.lineTo(-22, -14);
    ctx.lineTo(-6, -8); ctx.lineTo(10, -10); ctx.lineTo(34, 2);
    ctx.lineTo(18, 8); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#23233a';
    ctx.beginPath();
    ctx.moveTo(-16, -2); ctx.lineTo(10, -10); ctx.lineTo(34, 2);
    ctx.lineTo(6, 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(150,110,255,0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-30, 7); ctx.lineTo(16, 7); ctx.stroke();
    ctx.save();
    ctx.translate(20, -1);
    ctx.rotate(0.25);
    ctx.fillStyle = '#ff2a1e';
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    const g = ctx.createRadialGradient(20, -1, 0, 20, -1, 13);
    g.addColorStop(0, 'rgba(255,50,40,0.45)');
    g.addColorStop(1, 'rgba(255,50,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(20, -1, 13, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawDrone(
  ctx: CanvasRenderingContext2D,
  gs: GameState,
  targetOverride?: import('./types').Player,
  skin = 0,
): void {
  const d = gs.drone;
  const sx = d.x - gs.camera.x;
  const sy = d.y;

  ctx.save();
  ctx.translate(sx + DRONE_W / 2, sy + DRONE_H / 2);
  ctx.rotate(d.wobble);

  // Searchlight beam (subtle)
  const beamTarget = targetOverride ?? gs.player;
  const bdx = (beamTarget.x - gs.camera.x + PLAYER_W / 2) - (sx + DRONE_W / 2);
  const bdy = (beamTarget.y + PLAYER_H / 2) - (sy + DRONE_H / 2);
  const bAngle = Math.atan2(bdy, bdx);
  const beamLen = Math.sqrt(bdx * bdx + bdy * bdy);
  const beamGrad = ctx.createLinearGradient(0, 0, Math.cos(bAngle) * beamLen, Math.sin(bAngle) * beamLen);
  beamGrad.addColorStop(0, COLORS.droneBeam);
  beamGrad.addColorStop(1, 'rgba(255,60,60,0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const beamW = 0.15;
  ctx.lineTo(
    Math.cos(bAngle - beamW) * beamLen,
    Math.sin(bAngle - beamW) * beamLen
  );
  ctx.lineTo(
    Math.cos(bAngle + beamW) * beamLen,
    Math.sin(bAngle + beamW) * beamLen
  );
  ctx.closePath();
  ctx.fill();

  // Olho/canhão virados para o alvo (o desenho nasce virado p/ direita)
  if (bdx < 0) ctx.scale(-1, 1);

  if (skin > 0) {
    drawDroneSkin(ctx, skin, d.propAngle);
    ctx.restore();
    return;
  }

  // Propeller arms
  ctx.strokeStyle = COLORS.droneAccent;
  ctx.lineWidth = 3;
  const armPositions = [
    [-22, -10], [22, -10], [-22, 10], [22, 10],
  ];
  for (const [ax, ay] of armPositions) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ax, ay);
    ctx.stroke();

    // Spinning propeller
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(d.propAngle);
    ctx.strokeStyle = COLORS.droneProp;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 12);
    ctx.stroke();
    ctx.restore();
  }

  // Body
  ctx.fillStyle = COLORS.droneBody;
  ctx.fillRect(-18, -10, 36, 20);
  // Body highlight
  ctx.fillStyle = COLORS.droneBodyLight;
  ctx.fillRect(-16, -9, 32, 4);
  // Body accent stripe
  ctx.fillStyle = COLORS.droneAccent;
  ctx.fillRect(-18, 2, 36, 3);

  // Eye / camera
  const eyeGrd = ctx.createRadialGradient(10, 0, 0, 10, 0, 8);
  eyeGrd.addColorStop(0, '#ff6666');
  eyeGrd.addColorStop(0.5, COLORS.droneEye);
  eyeGrd.addColorStop(1, '#880000');
  ctx.fillStyle = eyeGrd;
  ctx.beginPath();
  ctx.arc(10, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  // Eye glow
  const glowGrd = ctx.createRadialGradient(10, 0, 0, 10, 0, 16);
  glowGrd.addColorStop(0, COLORS.droneEyeGlow);
  glowGrd.addColorStop(1, 'rgba(255,50,50,0)');
  ctx.fillStyle = glowGrd;
  ctx.beginPath();
  ctx.arc(10, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  // Pupil
  ctx.fillStyle = '#220000';
  ctx.beginPath();
  ctx.arc(10, 0, 3, 0, Math.PI * 2);
  ctx.fill();

  // Barrel / gun
  ctx.fillStyle = '#2a2a35';
  ctx.fillRect(16, -3, 14, 6);
  ctx.fillStyle = '#1a1a25';
  ctx.fillRect(28, -2, 5, 4);

  // Blinking status light
  if (Math.floor(Date.now() / 400) % 2 === 0) {
    ctx.fillStyle = 'rgba(0, 255, 100, 0.9)';
    ctx.beginPath();
    ctx.arc(-12, -5, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// --- Bullets ---

export function drawBullets(
  ctx: CanvasRenderingContext2D,
  gs: GameState,
  laser = false
): void {
  for (const b of gs.bullets) {
    const sx = b.x - gs.camera.x;
    const sy = b.y;

    // Trail
    ctx.strokeStyle = laser && b.vy !== 0 ? 'rgba(255,60,40,0.95)' : COLORS.bulletTrail; // laser só drone; guarda normal
    ctx.lineWidth = laser && b.vy !== 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    const trail = laser && b.vy !== 0 ? Math.min(9, b.age / 28) : 4; // rastro nasce com o tiro
    ctx.lineTo(sx - b.vx * trail, sy - b.vy * trail);
    ctx.stroke();

    // Glow
    const grd = ctx.createRadialGradient(sx, sy, 0, sx, sy, 8);
    grd.addColorStop(0, COLORS.bulletGlow);
    grd.addColorStop(1, 'rgba(255,100,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(sx, sy, 8, 0, Math.PI * 2);
    ctx.fill();

    // Core
    ctx.fillStyle = COLORS.bullet;
    ctx.beginPath();
    ctx.arc(sx, sy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcc88';
    ctx.beginPath();
    ctx.arc(sx, sy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- Dogs ---

const DOG_RUN_FRAME_INTERVAL = 170; // ms per run frame

export function drawDogs(
  ctx: CanvasRenderingContext2D,
  dogs: Dog[],
  camX: number,
  dogSheet: HTMLImageElement | null,
  dogIdle: HTMLImageElement | null
): void {
  if (!dogSheet || !dogSheet.complete || dogSheet.naturalWidth === 0) return;

  const imgW = dogSheet.naturalWidth;
  const imgH = dogSheet.naturalHeight;

  // The sprite sheet has 3 frames side by side, with label text at the bottom.
  // Asymmetric inset removes bleed from the previous frame on the left side.
  const rawFrameW = Math.floor(imgW / 3);
  const leftInset = 10;  // meio-termo WebP: 18 / 2 (folha do cao agora 426px de largura)
  const frameW = rawFrameW - leftInset;
  const srcH = Math.floor(imgH * 0.78);

  const displayH = 100;
  const displayW = Math.round(displayH * (frameW / srcH));

  for (const dog of dogs) {
    const screenX = dog.x - camX;
    const screenY = GROUND_Y - displayH;

    ctx.save();

    if (dog.animState === 'idle' && dogIdle && dogIdle.complete && dogIdle.naturalWidth > 0) {
      // Standalone idle image — faces RIGHT by default
      const idleSrcW = dogIdle.naturalWidth;
      const idleSrcH = dogIdle.naturalHeight;
      const idleDisplayW = Math.round(displayH * (idleSrcW / idleSrcH));

      // ── Breathing animation — ofegante/panting ──────────────────────────────
      // ~60 respirações/min (cão agitado/ofegante)
      const breathCycle = Date.now() * 0.0065;
      const breathPhase = Math.sin(breathCycle);

      // Patas ancoradas fixas no chão — só a parte de cima se move
      const baseY = GROUND_Y - displayH + 24;
      const idleScreenY = baseY; // sem bob no sprite inteiro

      // Parte de cima escala para cima a partir da cintura (±11% de expansão)
      const breathScale = 1 + breathPhase * 0.11;
      const waistRatio  = 0.50; // ponto de cintura do cachorro

      // Flip context for left-facing dog (same as original code)
      if (!dog.facingRight) {
        ctx.translate(screenX + idleDisplayW, 0);
        ctx.scale(-1, 1);
      }
      const drawX = dog.facingRight ? screenX : 0;

      // Pass 1: full sprite — paws stay at bobOffset position
      ctx.drawImage(dogIdle, 0, 0, idleSrcW, idleSrcH,
        drawX, idleScreenY, idleDisplayW, displayH);

      // Pass 2: upper body only, scaled upward from waist (chest expansion)
      const waistAbsY = idleScreenY + displayH * waistRatio;
      const topSrcH   = Math.round(idleSrcH * waistRatio);
      const topDestH  = displayH * waistRatio * breathScale;
      const topDestY  = waistAbsY - topDestH; // grow upward from waist

      ctx.save();
      ctx.beginPath();
      ctx.rect(drawX - 2, topDestY - 2, idleDisplayW + 4, topDestH + 4);
      ctx.clip();
      ctx.drawImage(dogIdle, 0, 0, idleSrcW, topSrcH,
        drawX, topDestY, idleDisplayW, topDestH);
      ctx.restore();
    } else {
      // Spritesheet frames (run + bite) — faces RIGHT by default
      const runDisplayH = 116;
      const runDisplayW = Math.round(runDisplayH * (frameW / srcH));
      const runScreenY = GROUND_Y - runDisplayH + 10;

      let frameIdx = 0;
      if (dog.animState === 'bite') {
        frameIdx = 2;
      } else {
        const runFrame = Math.floor(dog.animTimer / DOG_RUN_FRAME_INTERVAL) % 2;
        frameIdx = runFrame;
      }

      const sx = frameIdx * rawFrameW + leftInset;

      if (!dog.facingRight) {
        ctx.translate(screenX + runDisplayW, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(dogSheet, sx, 0, frameW, srcH, 0, runScreenY, runDisplayW, runDisplayH);
      } else {
        ctx.drawImage(dogSheet, sx, 0, frameW, srcH, screenX, runScreenY, runDisplayW, runDisplayH);
      }
    }

    ctx.restore();
  }
}

// --- Bystanders (NPCs sentados que fogem ao ver o Horácio com drone) ---

const BYSTANDER_RUN_FRAME_INTERVAL = 140; // ms por frame

export function drawBystanders(
  ctx: CanvasRenderingContext2D,
  bystanders: Bystander[],
  camX: number,
  sheet1: HTMLImageElement | null,
  sheet2: HTMLImageElement | null,
  sheet3: HTMLImageElement | null,
  sheet4: HTMLImageElement | null,
  npcHitSheet: HTMLImageElement | null
): void {
  for (const b of bystanders) {
    const sheet = b.spriteId === 1 ? sheet1
                : b.spriteId === 2 ? sheet2
                : b.spriteId === 3 ? sheet3
                : sheet4;
    if (!sheet || !sheet.complete || sheet.naturalWidth === 0) continue;

    const screenX = b.x - camX;
    if (screenX < -200 || screenX > CANVAS_W + 200) continue;

    const imgW = sheet.naturalWidth;
    const imgH = sheet.naturalHeight;
    const frameW = Math.floor(imgW / 3);   // 3 frames lado a lado
    const frameH = imgH;

    // Sprites 1+2: 426x158px, 3 frames (frameW=142, frameH=158) — meio-termo WebP, metade do original 851x315.
    // Sprite 1 (marrom): caixa sit ocupa ~88% do frame → offset 47.
    // Sprite 2 (verde): caixa sit ligeiramente acima do fundo → offset 36.
    // Sprites 3+4 (senhor/mulher): sem pose sentado — offset fixo 26 em todos os estados.
    const isNewSprite = b.spriteId === 3 || b.spriteId === 4;
    // NPC de touca (spriteId 1): quando morreu correndo, mantém dimensões de corrida para não saltar de posição
    const diedFleeing = b.spriteId === 1 && b.state === 'dead' && b.frozenFrame !== undefined;
    const isSit = (b.state === 'sit' || b.state === 'dead') && !diedFleeing;

    // Escolhe frame conforme sprite:
    // Sprites 1+2: 0=sentado, 1+2 alternam na corrida
    // Sprites 3+4: 0+1 alternam na corrida, 2=impacto (somente no estado morto)
    let frameIdx = 0;
    if (b.state === 'flee') {
      if (isNewSprite) {
        frameIdx = Math.floor(b.animTimer / BYSTANDER_RUN_FRAME_INTERVAL) % 2; // 0 ou 1
      } else {
        frameIdx = 1 + (Math.floor(b.animTimer / BYSTANDER_RUN_FRAME_INTERVAL) % 2); // 1 ou 2
      }
    }
    const displayH = isNewSprite ? 158 : (isSit ? 175 : 166); // sprites 3+4 são 5% menores
    const NPC_FOOT_OFFSET = isNewSprite ? 26 : (isSit ? (b.spriteId === 1 ? 47 : 36) : 26);
    const displayW = Math.round(displayH * (frameW / frameH));
    const screenY = GROUND_Y + NPC_FOOT_OFFSET - displayH;

    // --- Estado morto ---
    if (b.state === 'dead') {
      const DEAD_DURATION = 1400;
      const t = Math.max(0, b.deadTimer / DEAD_DURATION); // 1→0
      const alpha = t < 0.3 ? t / 0.3 : 1;              // fade out último 30%

      const angle = (1 - t) * (Math.PI / 2); // roda até 90° deitado

      // Sprite de impacto (npc-hit.png): tomba para frente igual aos outros
      if (b.useHitSprite && npcHitSheet && npcHitSheet.complete && npcHitSheet.naturalWidth > 0) {
        const hitH = isNewSprite ? 130 : 136;
        const hitW = Math.round(hitH * (npcHitSheet.naturalWidth / npcHitSheet.naturalHeight));
        const footX = screenX + displayW / 2;
        const footY = screenY + displayH;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(footX, footY);
        ctx.rotate(b.facingRight ? angle : -angle);
        if (!b.facingRight) {
          ctx.scale(-1, 1);
          ctx.drawImage(npcHitSheet, -hitW / 2, -hitH, hitW, hitH);
        } else {
          ctx.drawImage(npcHitSheet, -hitW / 2, -hitH, hitW, hitH);
        }
        ctx.restore();
        continue;
      }

      // Animação padrão: colapsa no chão sem overlay vermelho
      const footX = screenX + displayW / 2;
      const footY = screenY + displayH;
      // NPC de touca (spriteId 1): usa o frame congelado da corrida; demais usam deathFrame
      const dFrame = b.frozenFrame ?? b.deathFrame ?? 0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(footX, footY);
      ctx.rotate(b.facingRight ? angle : -angle);
      ctx.drawImage(sheet, dFrame * frameW, 0, frameW, frameH, -displayW / 2, -displayH, displayW, displayH);
      ctx.restore();
      continue;
    }

    ctx.save();
    if (!b.facingRight) {
      ctx.translate(screenX + displayW, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(sheet, frameIdx * frameW, 0, frameW, frameH, 0, screenY, displayW, displayH);
    } else {
      ctx.drawImage(sheet, frameIdx * frameW, 0, frameW, frameH, screenX, screenY, displayW, displayH);
    }
    ctx.restore();
  }
}

// --- Particles ---

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  gs: GameState
): void {
  for (const p of gs.particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha * 0.7;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    const _r = p.size * alpha;
    if (_r <= 0) continue;
    ctx.arc(p.x - gs.camera.x, p.y, _r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// --- HUD ---

export function drawHUD(
  ctx: CanvasRenderingContext2D,
  gs: GameState,
  onlineInfo?: { creator: string; me: string; opponent: string } | null,
): void {
  const p = gs.player;
  const score = Math.floor(p.distanceTraveled / 10);

  // ── Painel de vidas/HP ──────────────────────────────────────────
  // Cartão escuro arredondado com fio dourado (mesma linguagem do menu e
  // do botão RANKING), segmentos com gradiente + brilho e slots vazios
  // discretos. Vida crítica (1 ponto) pulsa para chamar atenção.
  const PX = 10, PY = 10, PW = 252, PH = 78;
  const panelGrad = ctx.createLinearGradient(0, PY, 0, PY + PH);
  panelGrad.addColorStop(0, 'rgba(24,20,28,0.90)');
  panelGrad.addColorStop(1, 'rgba(10,9,14,0.90)');
  ctx.beginPath();
  ctx.roundRect(PX, PY, PW, PH, 8);
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // fio de luz no topo interno
  ctx.beginPath();
  ctx.moveTo(PX + 8, PY + 1.5);
  ctx.lineTo(PX + PW - 8, PY + 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.stroke();

  const SEG_X = PX + 64, SEG_W = 30, SEG_H = 13, SEG_GAP = 5;
  const drawSegments = (
    y: number, total: number, filled: number,
    top: string, bottom: string, border: string, alpha = 1,
  ) => {
    for (let i = 0; i < total; i++) {
      const x = SEG_X + i * (SEG_W + SEG_GAP);
      ctx.beginPath();
      ctx.roundRect(x, y, SEG_W, SEG_H, 3);
      if (i < filled) {
        const g = ctx.createLinearGradient(0, y, 0, y + SEG_H);
        g.addColorStop(0, top);
        g.addColorStop(1, bottom);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = border;
        ctx.lineWidth = 1;
        ctx.stroke();
        // brilho superior (vidro)
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.5, SEG_W - 3, SEG_H / 2 - 1.5, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.10)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  };

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.75)';
  ctx.fillText(tr('HP'), PX + 14, PY + 18);
  ctx.fillText(tr('VIDAS'), PX + 14, PY + 38);

  const bloodPulse = p.health <= 1
    ? 0.55 + 0.45 * Math.abs(Math.sin(gs.time * 0.008))
    : 1;
  drawSegments(PY + 11, p.maxHealth, p.health,
    '#ff6a55', '#a80f1d', 'rgba(255,130,115,0.55)', bloodPulse);
  drawSegments(PY + 31, PLAYER_LIVES, gs.lives ?? PLAYER_LIVES,
    '#5ee9ff', '#0d74b8', 'rgba(110,225,255,0.55)');

  // divisor
  ctx.beginPath();
  ctx.moveTo(PX + 14, PY + 54);
  ctx.lineTo(PX + PW - 14, PY + 54);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Distância + X do mundo (referência de edição)
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.55)';
  ctx.fillText(tr('DIST'), PX + 14, PY + 66);
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = COLORS.uiTextBright;
  ctx.fillText(`${score}m`, PX + 46, PY + 66);
  ctx.font = '10px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.45)';
  ctx.textAlign = 'right';
  ctx.fillText(`X:${Math.floor(p.x)}`, PX + PW - 14, PY + 66);
  ctx.textAlign = 'left';

  // Medidor da fase — só nas corridas (CPU/online): mostra quanto do
  // mapa já foi percorrido. No modo história fica o mistério de não
  // saber quanto falta.
  const diveBarY = gs.gameMode === 'race' ? 34 : 10;
  if (gs.gameMode === 'race') {
    const PHASE_END_X = 35500;
    const phasePct = Math.max(0, Math.min(1, p.x / PHASE_END_X));
    ctx.fillStyle = 'rgba(40,35,60,0.8)';
    ctx.fillRect(CANVAS_W - 210, 10, 200, 20);
    ctx.fillStyle = 'rgba(0,180,255,0.55)';
    ctx.fillRect(CANVAS_W - 210, 10, 200 * phasePct, 20);
    ctx.strokeStyle = 'rgba(0,200,255,0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(CANVAS_W - 210, 10, 200, 20);
    ctx.fillStyle = COLORS.uiText;
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tr('RUN'), CANVAS_W - 207, 20);
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.floor(phasePct * 100)}%`, CANVAS_W - 14, 20);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  // Dive energy bar
  ctx.fillStyle = 'rgba(40,35,60,0.8)';
  ctx.fillRect(CANVAS_W - 210, diveBarY, 200, 20);
  const diveEnergyPct = p.diveEnergy / DIVE_ENERGY_MAX;
  const diveFull  = diveEnergyPct >= 0.99;
  const diveReady = p.diveEnergy >= DIVE_ENERGY_COST - 0.5;
  const diveFill   = diveFull  ? 'rgba(60,200,80,0.60)'  : diveReady ? 'rgba(255,200,0,0.60)'  : 'rgba(255,60,60,0.45)';
  const diveStroke = diveFull  ? 'rgba(80,220,100,0.55)' : diveReady ? 'rgba(255,220,0,0.55)'  : 'rgba(255,80,80,0.5)';
  ctx.fillStyle = diveFill;
  ctx.fillRect(CANVAS_W - 210, diveBarY, 200 * diveEnergyPct, 20);
  ctx.strokeStyle = diveStroke;
  ctx.lineWidth = 1;
  ctx.strokeRect(CANVAS_W - 210, diveBarY, 200, 20);
  ctx.fillStyle = COLORS.uiText;
  ctx.font = '10px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tr('DIVE ROLL'), CANVAS_W - 207, diveBarY + 10);
  ctx.textBaseline = 'alphabetic';

  // Topo: no online, uma linha só — sala de quem criou, nomes dos
  // jogadores, round, placar e tempo — para liberar a tela.
  const secs = Math.floor(gs.time / 1000);
  const timeLabel = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  if (onlineInfo && gs.gameMode === 'race') {
    const maxRounds = gs.raceRoundTarget * 2 - 1;
    const label =
      `Sala de ${onlineInfo.creator}  •  ${onlineInfo.me} ${gs.racePlayerWins} × ${gs.raceRivalWins} ${onlineInfo.opponent}` +
      `  •  ROUND ${Math.min(gs.raceRoundNumber, maxRounds)}/${maxRounds}  •  ${timeLabel}`;
    ctx.font = 'bold 11px monospace';
    const w = Math.min(CANVAS_W - 20, ctx.measureText(label).width + 28);
    ctx.fillStyle = 'rgba(12,18,38,0.88)';
    ctx.beginPath();
    ctx.roundRect(CANVAS_W / 2 - w / 2, 8, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,210,255,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#cfeeff';
    ctx.textAlign = 'center';
    ctx.fillText(tr(label), CANVAS_W / 2, 25);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = COLORS.uiPanel;
    ctx.fillRect(CANVAS_W / 2 - 50, 10, 100, 28);
    ctx.strokeStyle = 'rgba(80,75,110,0.8)';
    ctx.strokeRect(CANVAS_W / 2 - 50, 10, 100, 28);
    ctx.fillStyle = COLORS.uiTextBright;
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(timeLabel, CANVAS_W / 2, 29);
    ctx.textAlign = 'left';

    if (gs.gameMode === 'race') {
      const maxRounds = gs.raceRoundTarget * 2 - 1;
      const roundLabel = `ROUND ${Math.min(gs.raceRoundNumber, maxRounds)}/${maxRounds}`;
      const scoreLabel = `HORÁCIO ${gs.racePlayerWins}  ×  ${gs.raceRivalWins} RIVAL`;
      ctx.fillStyle = 'rgba(18,15,30,0.94)';
      ctx.fillRect(CANVAS_W / 2 - 116, 42, 232, 28);
      ctx.strokeStyle = 'rgba(255,170,55,0.75)';
      ctx.strokeRect(CANVAS_W / 2 - 116, 42, 232, 28);
      ctx.fillStyle = 'rgba(255,205,100,1)';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${roundLabel}  |  ${scoreLabel}`, CANVAS_W / 2, 59);
      ctx.textAlign = 'left';
    }
  }

  if (gs.gameMode === 'wall-test') {
    ctx.fillStyle = 'rgba(0,200,255,0.82)';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(tr('ÁREA DE TESTE: PULE NA SUBIDA PARA CORRER NA PAREDE'), CANVAS_W / 2, CANVAS_H - 20);
    ctx.textAlign = 'left';
  }

  // Drone warning (when close)
  if (gs.gameMode !== 'wall-test' && gs.raceDroneEnabled && gs.drone && gs.player.x - gs.drone.x < 350) {
    const alpha = 0.4 + Math.sin(Date.now() * 0.008) * 0.3;
    ctx.fillStyle = `rgba(255,40,40,${alpha})`;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(tr('! DRONE PRÓXIMO !'), CANVAS_W / 2, CANVAS_H - 20);
    ctx.textAlign = 'left';
  }
}

export function drawControls(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(14,12,24,0.7)';
  ctx.fillRect(10, CANVAS_H - 70, 340, 60);
  ctx.strokeStyle = 'rgba(80,75,100,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(10, CANVAS_H - 70, 340, 60);
  ctx.fillStyle = COLORS.uiText;
  ctx.font = '10px monospace';
  ctx.fillText(tr('←→ CORRER  |  ESPAÇO/↑ PULAR  |  PULO SUBINDO + PAREDE = CORRIDA NA PAREDE'), 18, CANVAS_H - 52);
  ctx.fillText(tr('SHIFT/Z ROLAR  |  ↓+ESPAÇO (correndo) MERGULHO'), 18, CANVAS_H - 37);
  ctx.fillStyle = 'rgba(150,140,180,0.6)';
  ctx.fillText(tr('[controles]'), 18, CANVAS_H - 22);
}

// --- Screens ---

// Altura do painel do menu — 338 para os 6 itens.
// Usada por getMenuHitAreas (posição do botão mute) e por drawMenuScreen.
const MENU_PANEL_H = 338;

export function getMenuHitAreas() {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  const storyBtnW = 240;
  const storyBtnH = 40;
  const storyBtnX = cx - storyBtnW / 2;
  const storyBtnY = cy - 84;
  const chapterBtnW = 240;
  const chapterBtnH = 34;
  const chapterBtnX = cx - chapterBtnW / 2;
  const chapterBtnY = cy - 40;
  const raceBtnW = 240;
  const raceBtnH = 34;
  const raceBtnX = cx - raceBtnW / 2;
  const raceBtnY = cy + 36;
  const onlineBtnW = 240;
  const onlineBtnH = 34;
  const onlineBtnX = cx - onlineBtnW / 2;
  const onlineBtnY = cy - 2;
  // Botões com a mesma largura (200) — antes treino tinha 170 e opções 140.
  const trainBtnW = 240;
  const trainBtnH = 34;
  const trainBtnX = cx - trainBtnW / 2;
  const trainBtnY = cy + 74;
  const optBtnW = 240;
  const optBtnH = 28;
  const optBtnX = cx - optBtnW / 2;
  const optBtnY = cy + 112;
  return { storyBtnX, storyBtnY, storyBtnW, storyBtnH, chapterBtnX, chapterBtnY, chapterBtnW, chapterBtnH, raceBtnX, raceBtnY, raceBtnW, raceBtnH, onlineBtnX, onlineBtnY, onlineBtnW, onlineBtnH, trainBtnX, trainBtnY, trainBtnW, trainBtnH, optBtnX, optBtnY, optBtnW, optBtnH };
}

export function drawMenuScreen(
  ctx: CanvasRenderingContext2D,
  menuFocus = 0,
  raceMenuOpen = false,
  raceFocus = 0,
  raceDroneEnabled = true,
  raceCheckpointsEnabled = true,
  raceRoundTarget: 1 | 2 | 3 = 1,
  storyMenuOpen = false,
  storyFocus = 0,
  storyFocusCol = 0,
  bastidores: { playing: number; times: number[]; durations: number[] } = {
    playing: -1, times: [0, 0, 0], durations: [481, 466, 408],
  },
): void {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  const panelX = cx - 210;
  const panelY = cy - MENU_PANEL_H / 2;
  const panelW = 420;
  const panelH = MENU_PANEL_H;

  // ── Fundo: a cidade da fase em parallax, meio em fade ─────────────
  // Céu noturno, duas camadas de prédios deslizando em velocidades
  // diferentes, holofotes vasculhando o céu e drones cruzando de vez
  // em quando — tudo apagado o bastante pra não competir com o painel.
  const now = performance.now();
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#070b1a');
  sky.addColorStop(0.55, '#0d1328');
  sky.addColorStop(1, '#161126');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const rand = (i: number, seed: number) => {
    const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const drawSkyline = (
    speed: number, baseY: number, minH: number, maxH: number,
    color: string, winAlpha: number, seed: number,
  ) => {
    const widths: number[] = [];
    let total = 0;
    for (let i = 0; i < 24; i++) {
      const w = 46 + rand(i, seed) * 54;
      widths.push(w);
      total += w;
    }
    let x = -((now * speed) % total);
    for (let repI = 0; repI < 2; repI++) {
      for (let i = 0; i < 24; i++) {
        const w = widths[i];
        const h = minH + rand(i, seed + 1) * (maxH - minH);
        if (x + w > -4 && x < CANVAS_W + 4) {
          ctx.fillStyle = color;
          ctx.fillRect(x, baseY - h, w - 3, h);
          // janelas acesas
          const cols = Math.floor((w - 12) / 13);
          const rows = Math.floor((h - 16) / 17);
          for (let cxi = 0; cxi < cols; cxi++) {
            for (let ryi = 0; ryi < rows; ryi++) {
              if (rand(i * 91 + cxi * 17 + ryi * 7, seed + 2) > 0.62) {
                ctx.fillStyle = rand(i + cxi, seed + 3) > 0.25
                  ? `rgba(255,190,90,${winAlpha})`
                  : `rgba(140,210,255,${winAlpha})`;
                ctx.fillRect(x + 7 + cxi * 13, baseY - h + 9 + ryi * 17, 5, 7);
              }
            }
          }
        }
        x += w;
      }
    }
  };
  // Posição atual de um prédio de uma camada (mesma conta do
  // drawSkyline) — para prender os holofotes nos telhados e eles
  // passarem junto com os prédios, em vez de parecerem luzes voando.
  const buildingTop = (
    speed: number, baseY: number, minH: number, maxH: number,
    seed: number, idx: number,
  ) => {
    let total = 0;
    let cum = 0;
    let w = 0;
    for (let i = 0; i < 24; i++) {
      const bw = 46 + rand(i, seed) * 54;
      if (i === idx) { cum = total; w = bw; }
      total += bw;
    }
    let x = -((now * speed) % total) + cum;
    if (x + w < 0) x += total;
    const h = minH + rand(idx, seed + 1) * (maxH - minH);
    return { x: x + w / 2, y: baseY - h + 4 };
  };

  drawSkyline(0.004, CANVAS_H - 26, 120, 300, 'rgba(24,30,58,0.85)', 0.35, 1);

  // Holofotes nos telhados da camada distante, vasculhando o céu.
  // Desenhados antes da camada da frente: a fonte fica atrás dos
  // prédios próximos e o feixe nasce de trás deles.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beams = [
    { ...buildingTop(0.004, CANVAS_H - 26, 120, 300, 1, 3), phase: 0, speed: 0.00016, amp: 0.55 },
    { ...buildingTop(0.004, CANVAS_H - 26, 120, 300, 1, 11), phase: 2.4, speed: 0.00013, amp: 0.5 },
    { ...buildingTop(0.004, CANVAS_H - 26, 120, 300, 1, 18), phase: 4.2, speed: 0.00019, amp: 0.42 },
  ];
  for (const b of beams) {
    const ang = -Math.PI / 2 + Math.sin(now * b.speed + b.phase) * b.amp;
    const len = CANVAS_H * 1.05;
    const ex = b.x + Math.cos(ang) * len;
    const ey = b.y + Math.sin(ang) * len;
    const spread = 0.085;
    const g = ctx.createLinearGradient(b.x, b.y, ex, ey);
    g.addColorStop(0, 'rgba(200,225,255,0.16)');
    g.addColorStop(1, 'rgba(200,225,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x + Math.cos(ang - spread) * len, b.y + Math.sin(ang - spread) * len);
    ctx.lineTo(b.x + Math.cos(ang + spread) * len, b.y + Math.sin(ang + spread) * len);
    ctx.closePath();
    ctx.fill();
    // fonte do feixe, no telhado
    const rg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 22);
    rg.addColorStop(0, 'rgba(220,238,255,0.45)');
    rg.addColorStop(1, 'rgba(220,238,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawSkyline(0.011, CANVAS_H - 8, 70, 210, 'rgba(12,15,32,0.95)', 0.5, 7);

  // Drones cruzando de vez em quando (olho vermelho piscando)
  const drawMenuDrone = (cycleMs: number, offset: number, yBase: number, dir: 1 | -1, scale: number) => {
    const t = ((now + offset) % cycleMs) / cycleMs;
    if (t > 0.32) return; // fora de cena no resto do ciclo
    const p = t / 0.32;
    const x = dir === 1 ? -60 + p * (CANVAS_W + 120) : CANVAS_W + 60 - p * (CANVAS_W + 120);
    const y = yBase + Math.sin(now * 0.004 + offset) * 5;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * scale, scale);
    ctx.globalAlpha = 0.85;
    // rotores
    ctx.strokeStyle = 'rgba(170,190,220,0.35)';
    ctx.lineWidth = 2;
    for (const rx of [-17, 17]) {
      ctx.beginPath();
      ctx.moveTo(rx - 13, -8);
      ctx.lineTo(rx + 13, -8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(rx, -8);
      ctx.lineTo(rx * 0.55, -2);
      ctx.stroke();
    }
    // corpo
    ctx.fillStyle = 'rgba(16,20,36,0.95)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(130,160,210,0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    // olho vermelho
    const blink = 0.55 + 0.45 * Math.sin(now * 0.01 + offset);
    const eg = ctx.createRadialGradient(9, 1, 0, 9, 1, 13);
    eg.addColorStop(0, `rgba(255,60,50,${0.75 * blink})`);
    eg.addColorStop(1, 'rgba(255,60,50,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(9, 1, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4a3d';
    ctx.beginPath();
    ctx.arc(9, 1, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawMenuDrone(15000, 0, 74, 1, 1);
  drawMenuDrone(21000, 9000, 118, -1, 0.75);

  // Fade geral + vinheta: o cenário fica atrás, sem competir
  ctx.fillStyle = 'rgba(4,6,14,0.42)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const vig = ctx.createRadialGradient(cx, cy, CANVAS_H * 0.34, cx, cy, CANVAS_W * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // City watermark bottom-left
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(120,130,180,0.28)';
  ctx.font = 'bold 52px monospace';
  ctx.fillText(tr('BRAVUNA'), 14, CANVAS_H - 16);

  // Painel principal — cartão arredondado com gradiente e sombra
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 10;
  const panelGrad = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
  panelGrad.addColorStop(0, 'rgba(17,22,42,0.96)');
  panelGrad.addColorStop(1, 'rgba(9,11,24,0.97)');
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.strokeStyle = 'rgba(200,160,75,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // fio de luz no topo interno
  ctx.beginPath();
  ctx.moveTo(panelX + 16, panelY + 1.5);
  ctx.lineTo(panelX + panelW - 16, panelY + 1.5);
  ctx.strokeStyle = 'rgba(180,210,255,0.28)';
  ctx.stroke();
  // Moldura fina interna
  ctx.beginPath();
  ctx.roundRect(panelX + 5, panelY + 5, panelW - 10, panelH - 10, 10);
  ctx.strokeStyle = 'rgba(200,160,75,0.22)';
  ctx.stroke();

  const { storyBtnX, storyBtnY, storyBtnW, storyBtnH, chapterBtnX, chapterBtnY, chapterBtnW, chapterBtnH, raceBtnX, raceBtnY, raceBtnW, raceBtnH, onlineBtnX, onlineBtnY, onlineBtnW, onlineBtnH, trainBtnX, trainBtnY, trainBtnW, trainBtnH, optBtnX, optBtnY, optBtnW, optBtnH } = getMenuHitAreas();
  // Título — gradiente gelo→azul com brilho, olho de vigilância acima
  ctx.textAlign = 'center';
  const eyePulse = 0.6 + 0.4 * Math.sin(now * 0.005);
  const eyeG = ctx.createRadialGradient(cx, panelY + 17, 0, cx, panelY + 17, 15);
  eyeG.addColorStop(0, `rgba(255,60,50,${0.55 * eyePulse})`);
  eyeG.addColorStop(1, 'rgba(255,60,50,0)');
  ctx.fillStyle = eyeG;
  ctx.beginPath();
  ctx.arc(cx, panelY + 17, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff4a3d';
  ctx.beginPath();
  ctx.arc(cx, panelY + 17, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(90,160,255,0.65)';
  ctx.shadowBlur = 16;
  const titleGrad = ctx.createLinearGradient(0, panelY + 24, 0, panelY + 52);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.55, '#cfe4ff');
  titleGrad.addColorStop(1, '#7fb2ff');
  ctx.fillStyle = titleGrad;
  ctx.font = 'bold 29px monospace';
  ctx.fillText(tr('O PREÇO DA ORDEM'), cx, panelY + 50);
  ctx.restore();

  // Linha sob o título: vermelha no centro, desvanecendo nas pontas
  const lineGrad = ctx.createLinearGradient(cx - 165, 0, cx + 165, 0);
  lineGrad.addColorStop(0, 'rgba(255,70,60,0)');
  lineGrad.addColorStop(0.5, 'rgba(255,70,60,0.75)');
  lineGrad.addColorStop(1, 'rgba(255,70,60,0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 165, panelY + 62);
  ctx.lineTo(cx + 165, panelY + 62);
  ctx.stroke();

  // ── Botões azuis com gradiente e brilho de vidro; o focado é mais
  // vivo, com moldura ciano brilhante + seta ▶ — sem exagero, e os
  // demais continuam bem visíveis (nunca parecendo desabilitados). ──
  const FOCUSED_BORDER  = 'rgba(125,211,252,1.0)';
  const FOCUSED_TEXT    = '#ffffff';
  const FOCUSED_SUB     = 'rgba(219,240,255,0.85)';
  const UNFOCUSED_BORDER= 'rgba(125,180,255,0.45)';
  const UNFOCUSED_TEXT  = '#eaf3ff';
  const UNFOCUSED_SUB   = 'rgba(200,224,255,0.75)';

  const fillMenuButton = (x: number, y: number, w: number, h: number, focused: boolean) => {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    if (focused) {
      g.addColorStop(0, '#5db2ff');
      g.addColorStop(0.5, '#2f7de1');
      g.addColorStop(1, '#1d5fc0');
    } else {
      g.addColorStop(0, '#2c5ea8');
      g.addColorStop(0.5, '#21497f');
      g.addColorStop(1, '#18365f');
    }
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.fillStyle = g;
    ctx.fill();
    // brilho de vidro na metade superior
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, w - 4, h / 2 - 2, 5);
    ctx.fillStyle = focused ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.10)';
    ctx.fill();
  };

  // Borda do botão: 2px + brilho ciano quando focado, com seta ▶ na
  // borda esquerda; 1px azul-clara quando não.
  const strokeButtonRect = (x: number, y: number, w: number, h: number, focused: boolean, accent: string) => {
    if (focused) {
      ctx.save();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 7);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(tr('▶'), x + 12, y + h / 2 + 4);
      ctx.restore();
      ctx.textAlign = 'center';
    } else {
      ctx.strokeStyle = UNFOCUSED_BORDER;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 7);
      ctx.stroke();
    }
  };

  // MODO HISTÓRIA button  (focus 0)
  const storyFocused = menuFocus === 0;
  fillMenuButton(storyBtnX, storyBtnY, storyBtnW, storyBtnH, storyFocused);
  strokeButtonRect(storyBtnX, storyBtnY, storyBtnW, storyBtnH, storyFocused, FOCUSED_BORDER);
  ctx.fillStyle = storyFocused ? FOCUSED_TEXT : UNFOCUSED_TEXT;
  ctx.font = storyFocused ? 'bold 16px monospace' : '16px monospace';
  ctx.fillText(tr('MODO HISTÓRIA'), cx, storyBtnY + 22);
  ctx.fillStyle = storyFocused ? FOCUSED_SUB : UNFOCUSED_SUB;
  ctx.font = '9px monospace';
  ctx.fillText(tr('ESPAÇO'), cx, storyBtnY + 34);

  // LER CAPÍTULO 1 button (focus 1) — segundo botão do menu
  const chapterFocused = menuFocus === 1;
  fillMenuButton(chapterBtnX, chapterBtnY, chapterBtnW, chapterBtnH, chapterFocused);
  strokeButtonRect(chapterBtnX, chapterBtnY, chapterBtnW, chapterBtnH, chapterFocused, FOCUSED_BORDER);
  ctx.fillStyle = chapterFocused ? FOCUSED_TEXT : UNFOCUSED_TEXT;
  ctx.font = chapterFocused ? 'bold 14px monospace' : '14px monospace';
  ctx.fillText(tr('LER CAPÍTULO 1'), cx, chapterBtnY + 18);
  ctx.fillStyle = chapterFocused ? FOCUSED_SUB : UNFOCUSED_SUB;
  ctx.font = '9px monospace';
  ctx.fillText(tr('ESPAÇO'), cx, chapterBtnY + 29);

  // CORRIDA CONTRA CPU button (focus 3)
  const raceFocused = menuFocus === 3;
  fillMenuButton(raceBtnX, raceBtnY, raceBtnW, raceBtnH, raceFocused);
  strokeButtonRect(raceBtnX, raceBtnY, raceBtnW, raceBtnH, raceFocused, FOCUSED_BORDER);
  ctx.fillStyle = raceFocused ? FOCUSED_TEXT : UNFOCUSED_TEXT;
  ctx.font = raceFocused ? 'bold 14px monospace' : '14px monospace';
  ctx.fillText(tr('CORRIDA CONTRA CPU'), cx, raceBtnY + 18);
  ctx.fillStyle = raceFocused ? FOCUSED_SUB : UNFOCUSED_SUB;
  ctx.font = '9px monospace';
  ctx.fillText(tr('ESPAÇO'), cx, raceBtnY + 29);

  // CORRIDA ONLINE 1X1 button (focus 2) — na tela principal, acima da
  // corrida contra CPU, sem ficar escondido em submenu
  const onlineFocused = menuFocus === 2;
  fillMenuButton(onlineBtnX, onlineBtnY, onlineBtnW, onlineBtnH, onlineFocused);
  strokeButtonRect(onlineBtnX, onlineBtnY, onlineBtnW, onlineBtnH, onlineFocused, FOCUSED_BORDER);
  ctx.fillStyle = onlineFocused ? FOCUSED_TEXT : UNFOCUSED_TEXT;
  ctx.font = onlineFocused ? 'bold 14px monospace' : '14px monospace';
  ctx.fillText(tr('CORRIDA ONLINE 1X1'), cx, onlineBtnY + 18);
  ctx.fillStyle = onlineFocused ? FOCUSED_SUB : UNFOCUSED_SUB;
  ctx.font = '9px monospace';
  ctx.fillText(tr('ESPAÇO'), cx, onlineBtnY + 29);

  // SALA DE TREINO button (focus 4)
  const trainFocused = menuFocus === 4;
  fillMenuButton(trainBtnX, trainBtnY, trainBtnW, trainBtnH, trainFocused);
  strokeButtonRect(trainBtnX, trainBtnY, trainBtnW, trainBtnH, trainFocused, FOCUSED_BORDER);
  ctx.fillStyle = trainFocused ? FOCUSED_TEXT : UNFOCUSED_TEXT;
  ctx.font = trainFocused ? 'bold 14px monospace' : '14px monospace';
  ctx.fillText(tr('SALA DE TREINO'), cx, trainBtnY + 19);
  ctx.fillStyle = trainFocused ? FOCUSED_SUB : UNFOCUSED_SUB;
  ctx.font = '9px monospace';
  ctx.fillText(tr('ESPAÇO'), cx, trainBtnY + 30);

  // OPÇÕES button (focus 5)
  const optFocused = menuFocus === 5;
  fillMenuButton(optBtnX, optBtnY, optBtnW, optBtnH, optFocused);
  strokeButtonRect(optBtnX, optBtnY, optBtnW, optBtnH, optFocused, FOCUSED_BORDER);
  ctx.fillStyle = optFocused ? FOCUSED_TEXT : UNFOCUSED_TEXT;
  ctx.font = optFocused ? 'bold 14px monospace' : '14px monospace';
  ctx.fillText(tr('OPÇÕES'), cx, optBtnY + 16);
  ctx.fillStyle = optFocused ? FOCUSED_SUB : UNFOCUSED_SUB;
  ctx.font = '9px monospace';
  ctx.fillText(tr('ESPAÇO'), cx, optBtnY + 26);

  // Footer — author credit inside panel
  ctx.fillStyle = 'rgba(232,200,122,0.85)';
  ctx.font = 'italic bold 11px monospace';
  ctx.fillText(tr('de Cristiano Mariano — Newportgame'), cx, panelY + panelH - 13);

  // Aviso de direitos — canto inferior esquerdo
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(200,190,170,0.55)';
  ctx.font = '8px monospace';
  ctx.fillText(`© ${new Date().getFullYear()} Cristiano Mariano — Newportgame. Todos os direitos reservados.`, 10, CANVAS_H - 8);

  // Créditos musicais — obrigatório CC BY 4.0
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(100,95,130,0.5)';
  ctx.font = '8px monospace';
  ctx.fillText(tr('Sons da 12/fuzil: Vincent Sevedge (Tabasco) — CC BY 3.0 · OpenGameArt'), CANVAS_W - 10, CANVAS_H - 28);
  ctx.fillText(tr('Música: "Aggressor" Kevin MacLeod (incompetech.com)'), CANVAS_W - 10, CANVAS_H - 18);
  ctx.fillText(tr('Licensed under Creative Commons: By Attribution 4.0 — creativecommons.org/licenses/by/4.0/'), CANVAS_W - 10, CANVAS_H - 8);

  if (raceMenuOpen) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = 'rgba(18,15,30,0.99)';
    ctx.fillRect(cx - 230, cy - 165, 460, 376);
    ctx.strokeStyle = 'rgba(255,160,50,0.85)';
    ctx.strokeRect(cx - 230, cy - 165, 460, 376);
    ctx.fillStyle = 'rgba(255,190,70,0.95)';
    ctx.font = 'bold 18px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(tr('CORRIDA CONTRA CPU'), cx, cy - 76);
    const items = [
      { label: 'DRONE:', value: raceDroneEnabled ? 'SIM' : 'NÃO', configurable: true },
      { label: 'CHECKPOINTS:', value: raceCheckpointsEnabled ? 'SIM' : 'NÃO', configurable: true },
      { label: 'VITÓRIAS P/ VENCER:', value: String(raceRoundTarget), configurable: true },
      { label: 'INICIAR', value: '', configurable: false },
    ];
    items.forEach((label, index) => {
      const y = cy - 38 + index * 46;
      const focused = raceFocus === index;
      // Linhas do submenu: todas em amarelo forte (fundo dourado sólido
      // com texto escuro, igual aos botões do menu); a focada se destaca
      // por brilho + moldura dourada + seta ▶, nunca por as outras
      // ficarem apagadas. O fundo translúcido de antes virava marrom
      // escuro sobre o painel e parecia desabilitado.
      ctx.fillStyle = focused ? '#ffcd5a' : '#c89b4b';
      ctx.fillRect(cx - 170, y - 20, 340, 32);
      if (focused) {
        ctx.save();
        ctx.shadowColor = 'rgba(255,205,90,1)';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = 'rgba(255,205,90,1)';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 170, y - 20, 340, 32);
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,205,90,1)';
        ctx.font = '11px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(tr('▶'), cx - 158, y + 4);
        ctx.restore();
      } else {
        ctx.strokeStyle = 'rgba(23,16,8,0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - 170, y - 20, 340, 32);
      }
      ctx.fillStyle = '#171008';
      ctx.font = focused ? 'bold 13px monospace' : '13px monospace';
      if (label.configurable) {
        ctx.fillText(`${tr(label.label)}   ◀  ${tr(label.value)}  ▶`, cx, y + 1);
      } else {
        ctx.fillText(tr(label.label), cx, y + 1);
      }
    });
    ctx.fillStyle = 'rgba(150,140,175,0.65)';
    ctx.font = '9px monospace';
    ctx.fillText(tr('↑ ↓  ESCOLHER   |   ← →  ALTERAR   |   ESPAÇO / ENTER  INICIAR'), cx, cy + 172);
    ctx.restore();
  }

  if (storyMenuOpen) {
    // Submenu do Modo História: Fases 1-4 (abertas p/ teste).
    // Mesmo cartão do menu; geometria compartilhada com o clique no
    // Game.tsx (4 linhas de 52px, a primeira em CANVAS_H/2 - 82,
    // retângulos de 360x44 centrados). Bastidores só nas fases 1-3,
    // que são as que têm episódio; a Fase 4 ainda não tem.
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = 'rgba(18,15,30,0.99)';
    ctx.fillRect(cx - 330, cy - 165, 660, 376);
    ctx.strokeStyle = 'rgba(200,160,75,0.85)';
    ctx.strokeRect(cx - 330, cy - 165, 660, 376);
    ctx.fillStyle = 'rgba(232,200,122,0.95)';
    ctx.font = 'bold 17px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(tr('MODO HISTÓRIA — ESCOLHA A FASE'), cx, cy - 128);
    const storyItems = [
      { label: 'FASE 1', sub: 'O PREÇO DA ORDEM — Cap. 1' },
      { label: 'FASE 2 — SANGUE FRIO', sub: 'Cinéria, setor 8 · protótipo' },
      { label: 'FASE 3 — O PESO DO GATILHO', sub: 'Tamaré · Cap. 5' },
      { label: 'FASE 4 — SEM VOLTA', sub: 'Cinéria · Cap. 8' },
    ];
    storyItems.forEach((item, index) => {
      const y = cy - 82 + index * 52;
      const focused = storyFocus === index;
      const bx = cx - 180, by = y - 22, bw = 360, bh = 44;
      const g = ctx.createLinearGradient(0, by, 0, by + bh);
      if (focused) {
        g.addColorStop(0, '#5db2ff'); g.addColorStop(0.5, '#2f7de1'); g.addColorStop(1, '#1d5fc0');
      } else {
        g.addColorStop(0, '#2c5ea8'); g.addColorStop(0.5, '#21497f'); g.addColorStop(1, '#18365f');
      }
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7);
      ctx.fillStyle = g; ctx.fill();
      ctx.beginPath(); ctx.roundRect(bx + 2, by + 2, bw - 4, bh / 2 - 2, 5);
      ctx.fillStyle = focused ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.10)';
      ctx.fill();
      if (focused) {
        ctx.save();
        ctx.shadowColor = 'rgba(125,211,252,1)';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = 'rgba(125,211,252,1)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.stroke();
        ctx.restore();
        if (storyFocusCol === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = '12px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(tr('▶'), bx + 14, y + 4);
          ctx.textAlign = 'center';
        }
      }
      ctx.fillStyle = focused ? '#ffffff' : '#eaf3ff';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(tr(item.label), cx, y + 1);
      ctx.fillStyle = focused ? 'rgba(219,240,255,0.9)' : 'rgba(200,224,255,0.75)';
      ctx.font = '10px monospace';
      ctx.fillText(tr(item.sub), cx, y + 17);
      // Pílula verde de bastidores (podcast da fase), mesmo padrão do
      // ▶ OUVIR do Capítulo 1: círculo de play de 42px + rótulo/tempo.
      // Só nas fases 1-3 (a Fase 4 ainda não tem episódio).
      if (index > 2) return;
      const px = cx + 188, pw = 128;
      const epPlaying = bastidores.playing === index;
      const epFocused = focused && storyFocusCol === 1;
      ctx.beginPath(); ctx.roundRect(px, by, pw, bh, 22);
      ctx.fillStyle = epPlaying ? 'rgba(34,197,94,0.30)' : 'rgba(34,197,94,0.16)';
      ctx.fill();
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2;
      ctx.stroke();
      if (epFocused) {
        ctx.save();
        ctx.shadowColor = 'rgba(125,211,252,1)';
        ctx.shadowBlur = 14;
        ctx.strokeStyle = 'rgba(125,211,252,1)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(px, by, pw, bh, 22); ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(px + 25, y, 21, 0, Math.PI * 2);
      ctx.fillStyle = '#22c55e'; ctx.fill();
      ctx.fillStyle = '#052e12';
      ctx.font = epPlaying ? 'bold 11px monospace' : 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(epPlaying ? '❚❚' : '▶', px + 25, y + (epPlaying ? 4 : 5));
      ctx.fillStyle = '#bbf7d0';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(tr('BASTIDORES'), px + 52, y - 1);
      ctx.font = '9px monospace';
      ctx.fillStyle = 'rgba(187,247,208,0.75)';
      const epTime = bastidores.times[index] ?? 0;
      const fmtEp = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      ctx.fillText(
        epPlaying || epTime > 0
          ? `${fmtEp(epTime)} / ${fmtEp(bastidores.durations[index] ?? 0)}`
          : (getLang() === 'en' ? '(PT)' : ''),
        px + 52, y + 13,
      );
      ctx.textAlign = 'center';
    });
    ctx.fillStyle = 'rgba(150,140,175,0.8)';
    ctx.font = '9px monospace';
    ctx.fillText(tr('↑ ↓  ESCOLHER   |   ← →  FASE / BASTIDORES   |   ESPAÇO / ENTER  CONFIRMAR   |   ESC  VOLTAR'), cx, cy + 130);
    ctx.restore();
  }

  ctx.textAlign = 'left';
}

// Geometria do botão VOLTAR das opções (desenho e clique compartilham)
export function getOptionsHitAreas() {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  return {
    backBtn: { x: cx - 120, y: cy + 120, w: 240, h: 34 },
    dronesBtn: { x: cx - 120, y: cy - 6, w: 240, h: 34 },
    musicBtn: { x: cx - 120, y: cy + 36, w: 240, h: 34 },
    voicesBtn: { x: cx - 170, y: cy + 78, w: 340, h: 34 },
    dronePrev: { x: cx - 170, y: cy - 30, w: 44, h: 44 },
    droneNext: { x: cx + 126, y: cy - 30, w: 44, h: 44 },
    droneBackBtn: { x: cx - 122, y: cy + 118, w: 118, h: 34 },
    droneOkBtn: { x: cx + 4, y: cy + 118, w: 118, h: 34 },
    musicOkBtn: { x: cx - 120, y: cy + 92, w: 240, h: 34 },
    musicBackBtn: { x: cx - 120, y: cy + 134, w: 240, h: 34 },
    musicPhasePlay: { x: cx + 125, y: cy - 62, w: 40, h: 40 },
    musicMenuPlay: { x: cx + 125, y: cy + 28, w: 40, h: 40 },
    musicPhasePrev: { x: cx - 165, y: cy - 62, w: 40, h: 40 },
    musicPhaseNext: { x: cx + 75, y: cy - 62, w: 40, h: 40 },
    musicMenuPrev: { x: cx - 165, y: cy + 28, w: 40, h: 40 },
    musicMenuNext: { x: cx + 75, y: cy + 28, w: 40, h: 40 },
  };
}

export function drawOptionsScreen(
  ctx: CanvasRenderingContext2D,
  droneSkin = 0,
  view: 'main' | 'drones' | 'music' = 'main',
  musicPhase = 'ORIGINAL',
  musicMenu = 'INTROPORTGAME',
  optionsFocus = 0,
  previewPlaying: 'phase' | 'menu' | null = null,
  musicFocusRow: 'phase' | 'menu' | 'ok' | 'back' = 'phase',
  voicesLabel = 'VOZES DOS PERSONAGENS: LIGADO',
): void {
  ctx.fillStyle = 'rgba(4,6,16,0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  const panelX = cx - 230;
  const panelY = cy - 188;
  const panelW = 460;
  const panelH = 376;

  // Painel — mesmo cartão da tela inicial e da pausa
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 10;
  const panelGrad = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
  panelGrad.addColorStop(0, 'rgba(17,22,42,0.96)');
  panelGrad.addColorStop(1, 'rgba(9,11,24,0.97)');
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.strokeStyle = 'rgba(200,160,75,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(panelX + 16, panelY + 1.5);
  ctx.lineTo(panelX + panelW - 16, panelY + 1.5);
  ctx.strokeStyle = 'rgba(180,210,255,0.28)';
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(panelX + 5, panelY + 5, panelW - 10, panelH - 10, 10);
  ctx.strokeStyle = 'rgba(200,160,75,0.22)';
  ctx.stroke();

  ctx.textAlign = 'center';

  // Olho pulsante + título em gradiente
  const now = performance.now();
  const eyePulse = 0.6 + 0.4 * Math.sin(now * 0.005);
  const eyeG = ctx.createRadialGradient(cx, panelY + 22, 0, cx, panelY + 22, 15);
  eyeG.addColorStop(0, `rgba(255,60,50,${0.55 * eyePulse})`);
  eyeG.addColorStop(1, 'rgba(255,60,50,0)');
  ctx.fillStyle = eyeG;
  ctx.beginPath();
  ctx.arc(cx, panelY + 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff4a3d';
  ctx.beginPath();
  ctx.arc(cx, panelY + 22, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = 'rgba(90,160,255,0.65)';
  ctx.shadowBlur = 16;
  const titleGrad = ctx.createLinearGradient(0, panelY + 34, 0, panelY + 64);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.55, '#cfe4ff');
  titleGrad.addColorStop(1, '#7fb2ff');
  ctx.fillStyle = titleGrad;
  ctx.font = 'bold 27px monospace';
  ctx.fillText(tr(view === 'drones' ? 'DRONES' : view === 'music' ? 'MÚSICA' : 'OPÇÕES'), cx, panelY + 62);
  ctx.restore();

  const lineGrad = ctx.createLinearGradient(cx - 165, 0, cx + 165, 0);
  lineGrad.addColorStop(0, 'rgba(255,70,60,0)');
  lineGrad.addColorStop(0.5, 'rgba(255,70,60,0.75)');
  lineGrad.addColorStop(1, 'rgba(255,70,60,0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 165, panelY + 76);
  ctx.lineTo(cx + 165, panelY + 76);
  ctx.stroke();

  const blueBtn = (b: { x: number; y: number; w: number; h: number }, label: string, focused: boolean) => {
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    if (focused) {
      g.addColorStop(0, '#5db2ff');
      g.addColorStop(0.5, '#2f7de1');
      g.addColorStop(1, '#1d5fc0');
    } else {
      g.addColorStop(0, '#2c5ea8');
      g.addColorStop(0.5, '#21497f');
      g.addColorStop(1, '#18365f');
    }
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 7);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(b.x + 2, b.y + 2, b.w - 4, b.h / 2 - 2, 5);
    ctx.fillStyle = focused ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.10)';
    ctx.fill();
    if (focused) {
      ctx.save();
      ctx.shadowColor = 'rgba(125,211,252,1.0)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(125,211,252,1.0)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 7);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = focused ? '#ffffff' : '#eaf3ff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(tr(label), b.x + b.w / 2, b.y + b.h / 2 + 5);
    if (focused) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(tr('▶'), b.x + 12, b.y + b.h / 2 + 4);
      ctx.textAlign = 'center';
    }
  };

  if (view === 'main') {
    ctx.fillStyle = 'rgba(232,200,122,0.85)';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(tr('C O N T R O L E S'), cx, panelY + 86);
    ctx.fillStyle = 'rgba(219,240,255,0.9)';
    ctx.font = '12px monospace';
    // Mesmos nomes e comandos dos balões da sala de treino
    ctx.fillText(tr('←→ = CORRER  |  ESPAÇO = PULO  |  ESPAÇO + ESPAÇO = SIDE FLIP'), cx, panelY + 100);
    ctx.fillText(tr('→ + ↓ = ROLAMENTO  |  ↓ + ESPAÇO = DIVE ROLL / KONG VAULT'), cx, panelY + 114);
    ctx.fillText(tr('→ + ESPAÇO = WALL RUN  |  ↑ ↓ = USAR ESCADA'), cx, panelY + 128);
    ctx.fillText(tr('encoste no obstáculo + pulo = MONKEY'), cx, panelY + 142);
    // Fase 3: Palito liberado no início (pente cheio); só depois
    // que ele zera a Jay gasta 12 p/ liberar — Cris 2026-12-21.
    // Capanga vivo bloqueia o corpo (facada −50% HP) e o HP de
    // Jay/Palito é individual — Cris 2026-12-21.
    ctx.font = '11px monospace';
    ctx.fillText(tr('FASE 3: JAY C ATIRA, ESPAÇO PULA  |  PALITO NÃO PULA: ESPAÇO/C/CLIQUE ATIRA'), cx, panelY + 156);
    ctx.fillText(tr('FASE 3: CAPANGA VIVO BLOQUEIA — ATRAVESSAR = FACADA −2 BLOCOS · HP SEPARADO'), cx, panelY + 170);
    // Controle USB (estilo PlayStation): mesmos comandos, nos símbolos dele
    ctx.fillStyle = 'rgba(232,200,122,0.95)';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(tr('🎮 ✕ PULO (PALITO: TIRO) · □ ATIRAR · △ TROCAR · ○ VOLTAR · L1/R1 RECARREGAR'), cx, panelY + 184);
    blueBtn(getOptionsHitAreas().dronesBtn, tr('DRONES'), optionsFocus === 0);
    blueBtn(getOptionsHitAreas().musicBtn, tr('MÚSICA'), optionsFocus === 1);
    blueBtn(getOptionsHitAreas().voicesBtn, tr(voicesLabel), optionsFocus === 2);
  } else if (view === 'music') {
    const areas = getOptionsHitAreas();
    const arrow = (btn: { x: number; y: number; w: number; h: number }, glyph: string) => {
      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 7);
      ctx.fillStyle = 'rgba(47,125,225,0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(125,211,252,0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(glyph, btn.x + btn.w / 2, btn.y + btn.h / 2 + 5);
    };
    if (musicFocusRow === 'phase') {
      ctx.beginPath();
      ctx.roundRect(cx - 180, panelY + 92, 360, 76, 10);
      ctx.strokeStyle = 'rgba(125,211,252,0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(47,125,225,0.10)';
      ctx.fill();
    }
    ctx.fillStyle = musicFocusRow === 'phase' ? '#ffcd5a' : 'rgba(232,200,122,0.55)';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(tr('M Ú S I C A   D A   F A S E'), cx, panelY + 108);
    arrow(areas.musicPhasePrev, '◀');
    arrow(areas.musicPhaseNext, '▶');
    ctx.fillStyle = 'rgba(219,240,255,0.95)';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(musicPhase, cx - 25, panelY + 152);
    if (musicFocusRow === 'menu') {
      ctx.beginPath();
      ctx.roundRect(cx - 180, panelY + 182, 360, 76, 10);
      ctx.strokeStyle = 'rgba(125,211,252,0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(47,125,225,0.10)';
      ctx.fill();
    }
    ctx.fillStyle = musicFocusRow === 'menu' ? '#ffcd5a' : 'rgba(232,200,122,0.55)';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(tr('M Ú S I C A   D A   T E L A   I N I C I A L'), cx, panelY + 198);
    arrow(areas.musicMenuPrev, '◀');
    arrow(areas.musicMenuNext, '▶');
    ctx.fillStyle = 'rgba(219,240,255,0.95)';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(musicMenu, cx - 25, panelY + 242);
    const playBtn = (btn: { x: number; y: number; w: number; h: number }, playing: boolean) => {
      const bx = btn.x + btn.w / 2;
      const by = btn.y + btn.h / 2;
      ctx.beginPath();
      ctx.arc(bx, by, 19, 0, Math.PI * 2);
      const g = ctx.createLinearGradient(0, by - 19, 0, by + 19);
      g.addColorStop(0, playing ? '#5db2ff' : '#2c5ea8');
      g.addColorStop(1, playing ? '#1d5fc0' : '#18365f');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(125,211,252,0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      if (playing) {
        ctx.fillRect(bx - 7, by - 8, 5, 16);
        ctx.fillRect(bx + 2, by - 8, 5, 16);
      } else {
        ctx.beginPath();
        ctx.moveTo(bx - 5, by - 9);
        ctx.lineTo(bx + 9, by);
        ctx.lineTo(bx - 5, by + 9);
        ctx.closePath();
        ctx.fill();
      }
    };
    playBtn(areas.musicPhasePlay, previewPlaying === 'phase');
    playBtn(areas.musicMenuPlay, previewPlaying === 'menu');
    ctx.fillStyle = 'rgba(200,224,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText(tr('ESPAÇO = ▶/❚❚ prévia · ←→ muda · ↑↓ navega'), cx, panelY + 272);
    blueBtn(areas.musicOkBtn, tr('OK'), musicFocusRow === 'ok');
    blueBtn(areas.musicBackBtn, tr('←  VOLTAR'), musicFocusRow === 'back');
  } else {
    const { dronePrev, droneNext, droneBackBtn, droneOkBtn } = getOptionsHitAreas();
    for (const [btn, glyph] of [[dronePrev, '◀'], [droneNext, '▶']] as const) {
      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 7);
      ctx.fillStyle = 'rgba(47,125,225,0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(125,211,252,0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(glyph, btn.x + btn.w / 2, btn.y + btn.h / 2 + 6);
    }
    ctx.fillStyle = 'rgba(219,240,255,0.95)';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(tr(DRONE_SKINS[droneSkin] ?? DRONE_SKINS[0]), cx, panelY + 112);
    ctx.save();
    ctx.translate(cx, panelY + 168);
    ctx.scale(1.5, 1.5);
    if (droneSkin === 0) {
      ctx.fillStyle = COLORS.droneBody;
      ctx.fillRect(-18, -10, 36, 20);
      ctx.fillStyle = COLORS.droneBodyLight;
      ctx.fillRect(-16, -9, 32, 4);
      ctx.fillStyle = COLORS.droneAccent;
      ctx.fillRect(-18, 2, 36, 3);
      ctx.fillStyle = '#e81f14';
      ctx.beginPath(); ctx.arc(10, 0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#220000';
      ctx.beginPath(); ctx.arc(10, 0, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a2a35';
      ctx.fillRect(16, -3, 14, 6);
    } else {
      drawDroneSkin(ctx, droneSkin, performance.now() * 0.02);
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(200,224,255,0.6)';
    ctx.font = '10px monospace';
    ctx.fillText(tr('← →  TROCAR   |   OK CONFIRMA   |   VOLTAR DESCARTA'), cx, panelY + 226);
    blueBtn(droneBackBtn, tr('←  VOLTAR'), false);
    blueBtn(droneOkBtn, tr('OK'), true);
  }

  // Botão VOLTAR azul, como os do menu — só na tela principal das opções
  if (view !== 'main') {
    ctx.fillStyle = 'rgba(200,224,255,0.55)';
    ctx.font = '9px monospace';
    ctx.fillText(tr('ESC — VOLTAR SEM ESCOLHER'), cx, panelY + panelH - 14);
    ctx.textAlign = 'left';
    return;
  }
  blueBtn(getOptionsHitAreas().backBtn, tr('←  VOLTAR'), optionsFocus === 3);

  ctx.fillStyle = 'rgba(200,224,255,0.55)';
  ctx.font = '9px monospace';
  ctx.fillText(tr('ESPAÇO / ESC — FECHAR'), cx, panelY + panelH - 14);

  ctx.textAlign = 'left';
}

// ── Sala de Treino — fundo e plataformas ────────────────────────────────────
export function drawTrainingRoom(
  ctx: CanvasRenderingContext2D,
  platforms: import('./types').Platform[],
  camX: number,
  playerX: number,
  camY: number = 0,
  completedFlags: { dive?: boolean; sideFlip?: boolean } = {},
): void {
  // Background: sala escura estilo concreto
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#12101c');
  grad.addColorStop(1, '#1e1a2e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Grid de fundo (referência visual)
  ctx.strokeStyle = 'rgba(60,55,85,0.25)';
  ctx.lineWidth = 1;
  const gridSize = 60;
  for (let gx = (-camX % gridSize + gridSize) % gridSize; gx < CANVAS_W; gx += gridSize) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, CANVAS_H); ctx.stroke();
  }
  for (let gy = 0; gy < CANVAS_H; gy += gridSize) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(CANVAS_W, gy); ctx.stroke();
  }

  // O chão, os objetos e as dicas ligadas ao mundo acompanham a câmera.
  // O balão do tic-tac é desenhado depois, preso ao espaço vazio da tela.
  ctx.save();
  ctx.translate(0, -camY);

  // Chão
  ctx.fillStyle = '#2e2b3e';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = 'rgba(110,100,150,0.45)';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 2);

  // ── Helper: desenha balão de dica centralizado em screenX, topo em tipY ──────
  // Balão de dica — 3 camadas: nome do movimento / o que fazer / tecla
  const KEY_GREEN = 'rgba(100,220,160,0.95)';

  const drawHintBalloon = (
    screenX: number,
    tipY: number,
    moveName: string,   // ex: "PULO", "DIVE ROLL"
    action: string,     // ex: "pule por cima"
    keyHint: string,    // ex: "↓ + ESPAÇO"
    nameColor: string,
    actionColor: string,
    keyColor: string,
    subAction?: string,       // linha extra entre action e keyHint
    highlightLine?: string,   // linha destacada entre action e subAction
    highlightColor?: string,  // cor da linha destacada
  ) => {
    const has5 = !!(subAction && highlightLine);
    const boxW = subAction ? 340 : 270;
    const boxH = has5 ? 140 : subAction ? 122 : 84;
    const bx = screenX - boxW / 2;
    const by = tipY - boxH - 14;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,16,38,0.88)';
    ctx.strokeStyle = 'rgba(130,108,210,0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    if (has5) {
      // 5 linhas: title / action / highlight / subAction / keyHint
      ctx.font = 'bold 16px monospace';
      ctx.fillStyle = nameColor;
      ctx.fillText(moveName,      screenX, by + 14 + 16);          // y=30
      ctx.font = '13px monospace';
      ctx.fillStyle = actionColor;
      ctx.fillText(action,        screenX, by + 30 + 7 + 13);      // y=50
      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = highlightColor ?? nameColor;
      ctx.fillText(highlightLine!, screenX, by + 50 + 5 + 14);     // y=69
      ctx.font = '13px monospace';
      ctx.fillStyle = actionColor;
      ctx.fillText(subAction!,    screenX, by + 69 + 5 + 13);      // y=87
      ctx.font = 'bold 17px monospace';
      ctx.fillStyle = keyColor;
      ctx.fillText(keyHint,       screenX, by + 87 + 8 + 17);      // y=112
    } else if (subAction) {
      // 4 linhas
      ctx.font = 'bold 16px monospace';
      ctx.fillStyle = nameColor;
      ctx.fillText(moveName, screenX, by + 14 + 16);
      ctx.font = '13px monospace';
      ctx.fillStyle = actionColor;
      ctx.fillText(action,    screenX, by + 14 + 16 + 7 + 13);
      ctx.font = '13px monospace';
      ctx.fillStyle = actionColor;
      ctx.fillText(subAction, screenX, by + 14 + 16 + 7 + 13 + 6 + 13);
      ctx.font = 'bold 17px monospace';
      ctx.fillStyle = keyColor;
      ctx.fillText(keyHint,   screenX, by + 14 + 16 + 7 + 13 + 6 + 13 + 8 + 17);
    } else {
      // 3 linhas
      ctx.font = 'bold 14px monospace';
      ctx.fillStyle = nameColor;
      ctx.fillText(moveName, screenX, by + 10 + 14);
      ctx.font = '12px monospace';
      ctx.fillStyle = actionColor;
      ctx.fillText(action,   screenX, by + 10 + 14 + 5 + 12);
      ctx.font = 'bold 16px monospace';
      ctx.fillStyle = keyColor;
      ctx.fillText(keyHint,  screenX, by + 10 + 14 + 5 + 12 + 6 + 16);
    }
    // Seta ▼ abaixo da caixa
    ctx.font = '13px monospace';
    ctx.fillStyle = 'rgba(140,120,190,0.6)';
    ctx.fillText(tr('▼'), screenX, by + boxH + 11);
    ctx.restore();
  };

  // Helper: check verde permanente de stage concluído
  const drawCheckmark = (cx: number, cy: number) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#1db954';
    ctx.fill();
    ctx.strokeStyle = '#0f7a35';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(tr('✓'), cx, cy + 1);
    ctx.restore();
  };

  // Dica de dive roll — segue Horácio enquanto ele estiver entre a 1ª caixa e o muro baixo
  {
    const ZONE_START = 262;  // logo após a primeira caixa (x:200 + w:62)
    const ZONE_END   = 1880; // para antes de sobrepor o balão do wall run (x:2176 - margens)
    if (playerX > ZONE_START && playerX < ZONE_END) {
      const screenX = playerX - camX + PLAYER_W / 2;
      drawHintBalloon(
        screenX,
        GROUND_Y - 135,
        'DIVE ROLL',
        'mergulhe com',
        '↓ + ESPAÇO',
        'rgba(210,180,255,0.95)',
        'rgba(170,148,215,0.85)',
        KEY_GREEN,
      );
    }
  }

  // Plataformas da sala
  let hasTicTacWall = false;
  let hasTrainingLadder = false;
  for (const p of platforms) {
    if (p.type === 'ground') continue;
    const sx = p.x - camX;
    if (sx + p.w < -20 || sx > CANVAS_W + 20) continue;

    if (p.type === 'wall') {
      if (p.isLadder) {
        hasTrainingLadder = true;
        // Escada final: dois trilhos, degraus regulares e uma faixa quente
        // no centro, seguindo o aspecto metálico da referência enviada.
        const ladderTop = p.y;
        const ladderBottom = p.y + p.h;
        ctx.fillStyle = 'rgba(130,88,40,0.32)';
        ctx.fillRect(sx + 5, ladderTop, p.w - 10, p.h);
        ctx.strokeStyle = '#34343a';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(sx + 5, ladderTop);
        ctx.lineTo(sx + 5, ladderBottom);
        ctx.moveTo(sx + p.w - 5, ladderTop);
        ctx.lineTo(sx + p.w - 5, ladderBottom);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(210,190,150,0.72)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx + 4, ladderTop);
        ctx.lineTo(sx + 4, ladderBottom);
        ctx.moveTo(sx + p.w - 4, ladderTop);
        ctx.lineTo(sx + p.w - 4, ladderBottom);
        ctx.stroke();
        ctx.strokeStyle = '#686870';
        ctx.lineWidth = 3;
        for (let ry = ladderTop + 10; ry < ladderBottom - 3; ry += 20) {
          ctx.beginPath();
          ctx.moveTo(sx + 5, ry);
          ctx.lineTo(sx + p.w - 5, ry);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(225,205,165,0.48)';
        ctx.lineWidth = 1;
        for (let ry = ladderTop + 10; ry < ladderBottom - 3; ry += 20) {
          ctx.beginPath();
          ctx.moveTo(sx + 6, ry - 1);
          ctx.lineTo(sx + p.w - 6, ry - 1);
          ctx.stroke();
        }
        // Flash verde de acerto
        if ((p.flashTimer ?? 0) > 0) {
          ctx.save();
          ctx.fillStyle = `rgba(60,255,100,${Math.min(0.55, (p.flashTimer! / 400) * 0.65).toFixed(2)})`;
          ctx.fillRect(sx + 5, ladderTop, p.w - 10, p.h);
          ctx.restore();
        }
        if (p.completed) drawCheckmark(sx + p.w / 2, ladderTop - 22);
      } else if (p.endWall) {
        // Grande barreira final: ocupa toda a altura útil e todo o lado direito.
        ctx.fillStyle = '#171521';
        ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.fillStyle = 'rgba(190,55,75,0.75)';
        ctx.fillRect(sx, p.y, 4, p.h);
        ctx.fillStyle = 'rgba(110,45,75,0.42)';
        ctx.fillRect(sx + 4, p.y, 2, p.h);
        ctx.strokeStyle = 'rgba(80,65,105,0.32)';
        ctx.lineWidth = 1;
        for (let wy = p.y + 18; wy < p.y + p.h; wy += 22) {
          ctx.beginPath();
          ctx.moveTo(sx + 8, wy);
          ctx.lineTo(Math.min(sx + p.w, CANVAS_W + 30), wy);
          ctx.stroke();
        }
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = 'bold 13px monospace';
        ctx.fillStyle = 'rgba(235,105,120,0.8)';
        ctx.fillText(tr('FIM DA ÁREA DE TREINO'), Math.min(sx + 170, CANVAS_W - 170), Math.max(p.y + 48, camY + 48));
        ctx.font = '9px monospace';
        ctx.fillStyle = 'rgba(190,145,165,0.62)';
        ctx.fillText(tr('RETORNE AO MENU COM ESC'), Math.min(sx + 170, CANVAS_W - 170), Math.max(p.y + 64, camY + 64));
        ctx.restore();
      } else {
        // Muro: concreto escuro com bordas iluminadas
        ctx.fillStyle = '#252233';
        ctx.fillRect(sx, p.y, p.w, p.h);
        // Bordas laterais
        ctx.fillStyle = 'rgba(130,115,170,0.5)';
        ctx.fillRect(sx, p.y, 2, p.h);
        ctx.fillRect(sx + p.w - 2, p.y, 2, p.h);
        // Topo
        ctx.fillStyle = 'rgba(155,140,200,0.55)';
        ctx.fillRect(sx, p.y, p.w, 3);
        // Ranhuras horizontais (textura)
        ctx.strokeStyle = 'rgba(80,72,110,0.35)';
        ctx.lineWidth = 1;
        for (let wy = p.y + 20; wy < p.y + p.h; wy += 20) {
          ctx.beginPath(); ctx.moveTo(sx, wy); ctx.lineTo(sx + p.w, wy); ctx.stroke();
        }
        // Flash verde de acerto
        if ((p.flashTimer ?? 0) > 0) {
          ctx.save();
          ctx.fillStyle = `rgba(60,255,100,${Math.min(0.55, (p.flashTimer! / 400) * 0.65).toFixed(2)})`;
          ctx.fillRect(sx, p.y, p.w, p.h);
          ctx.restore();
        }
        if (p.completed) drawCheckmark(sx + p.w / 2, p.y - 22);
      }
      // Rótulo + dicas — o tic-tac substitui a dica genérica de wall run.
      if (p.isLadder) {
        // A dica da escada é desenhada fixa na viewport depois do mundo.
      } else if (p.tictacWall) {
        hasTicTacWall = true;
      } else if (p.noHint) {
        // Parede de fim de fase: sem instrução, apenas bloqueio visual/físico.
      } else if (p.climbable && !p.noHang) {
        drawHintBalloon(sx + p.w / 2, p.y - 10,
          'WALL RUN', 'pule subindo o muro com', '→ + ESPAÇO',
          'rgba(185,165,230,0.95)', 'rgba(145,130,180,0.85)', KEY_GREEN);
      } else if (p.noHang) {
        // A parede de saída pertence ao mesmo exercício; não cria uma
        // segunda dica genérica sobre o objeto paralelo.
      } else if (p.w > p.h) {
        drawHintBalloon(sx + p.w / 2, p.y - 10,
          'PULO', 'pule por cima', 'ESPAÇO',
          'rgba(210,235,255,0.95)', 'rgba(170,210,250,0.85)', KEY_GREEN);
      } else {
        drawHintBalloon(sx + p.w / 2, p.y - 10,
          'PULO', 'pule por cima', 'ESPAÇO',
          'rgba(210,188,255,0.95)', 'rgba(170,148,220,0.85)', KEY_GREEN);
      }

    } else if (p.type === 'platform') {
      if (p.isRollUnder) {
        // Bloco simples para treino de rolamento — mesmo estilo dos muros
        ctx.fillStyle = '#252233';
        ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.fillStyle = 'rgba(130,115,170,0.5)';
        ctx.fillRect(sx, p.y, 2, p.h);
        ctx.fillRect(sx + p.w - 2, p.y, 2, p.h);
        ctx.fillStyle = 'rgba(155,140,200,0.55)';
        ctx.fillRect(sx, p.y, p.w, 3);
        ctx.strokeStyle = 'rgba(80,72,110,0.35)';
        ctx.lineWidth = 1;
        for (let wy = p.y + 20; wy < p.y + p.h; wy += 20) {
          ctx.beginPath(); ctx.moveTo(sx, wy); ctx.lineTo(sx + p.w, wy); ctx.stroke();
        }
        if ((p.flashTimer ?? 0) > 0) {
          ctx.save();
          ctx.fillStyle = `rgba(60,255,100,${Math.min(0.55, (p.flashTimer! / 400) * 0.65).toFixed(2)})`;
          ctx.fillRect(sx, p.y, p.w, p.h);
          ctx.restore();
        }
        if (p.completed) drawCheckmark(sx + p.w / 2, p.y - 22);
        drawHintBalloon(sx + p.w / 2, p.y - 10,
          'ROLAMENTO', 'role por baixo de objetos', '→ + ↓',
          'rgba(180,230,200,0.95)', 'rgba(140,195,165,0.88)', KEY_GREEN);
      } else {
        ctx.fillStyle = '#3a3555';
        ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.fillStyle = 'rgba(150,140,190,0.45)';
        ctx.fillRect(sx, p.y, p.w, 2);
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = '8px monospace';
        ctx.fillStyle = 'rgba(130,122,165,0.6)';
        ctx.fillText(tr('PLATAFORMA'), sx + p.w / 2, p.y - 7);
        ctx.restore();
      }

    } else if (p.type === 'obstacle') {
      // Obstáculo (monkey vault ou kong vault) — mesma cor roxa
      ctx.fillStyle = '#2a2240';
      ctx.fillRect(sx, p.y, p.w, p.h);
      ctx.fillStyle = 'rgba(160,120,240,0.45)';
      ctx.fillRect(sx, p.y, p.w, 3);
      ctx.fillStyle = 'rgba(120,95,180,0.3)';
      ctx.fillRect(sx, p.y, 3, p.h);
      ctx.fillRect(sx + p.w - 3, p.y, 3, p.h);
      if ((p.flashTimer ?? 0) > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(60,255,100,${Math.min(0.55, (p.flashTimer! / 400) * 0.65).toFixed(2)})`;
        ctx.fillRect(sx, p.y, p.w, p.h);
        ctx.restore();
      }
      if (p.completed) drawCheckmark(sx + p.w / 2, p.y - 22);
      if (p.isKongVault) {
        drawHintBalloon(sx + p.w / 2, p.y - 10,
          'KONG VAULT', 'Mergulhe sobre o obstáculo', '↓ + ESPAÇO',
          'rgba(200,200,200,0.95)', 'rgba(160,165,170,0.88)', KEY_GREEN,
          'para alcançar maior distância',
          'com um DIVE ROLL',
          'rgba(255,220,60,0.95)');
      } else {
        drawHintBalloon(sx + p.w / 2, p.y - 10,
          'MONKEY', 'use as mãos no obstáculo', 'encoste no obstáculo + pulo',
          'rgba(195,158,255,0.95)', 'rgba(150,122,205,0.85)', KEY_GREEN,
          'para se impulsionar mais longe');
      }
    }
  }

  // Checkmarks de dive roll e side flip — posições fixas no mundo
  if (completedFlags.dive) {
    const dcx = 800 - camX;
    if (dcx > -20 && dcx < CANVAS_W + 20) drawCheckmark(dcx, GROUND_Y - 75);
  }
  if (completedFlags.sideFlip) {
    const sfcx = 5400 - camX;
    if (sfcx > -20 && sfcx < CANVAS_W + 20) drawCheckmark(sfcx, GROUND_Y - 155);
  }

  // ── Zona do Drone (x:5550) ─────────────────────────────────────────────
  if (playerX > 4900 && playerX < 6500) {
    const droneHintX = 5550 - camX;
    if (droneHintX > 60 && droneHintX < CANVAS_W - 60) {
      // Linha no chão marcando a zona
      ctx.strokeStyle = 'rgba(255,80,60,0.25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(droneHintX - 100, GROUND_Y - 1);
      ctx.lineTo(droneHintX + 300, GROUND_Y - 1);
      ctx.stroke();
      ctx.setLineDash([]);
      // Rótulo da zona no chão
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '9px monospace';
      ctx.fillStyle = 'rgba(255,100,80,0.4)';
      ctx.fillText(tr('▲ ZONA DO DRONE ▲'), droneHintX + 100, GROUND_Y - 5);
      ctx.restore();
      // Balão de dica
      drawHintBalloon(droneHintX, GROUND_Y - 22,
        'SIDE FLIP', 'desvie dos tiros do drone com:', 'ESPAÇO + ESPAÇO',
        'rgba(210,180,255,0.95)', 'rgba(145,130,180,0.85)', KEY_GREEN);
    }
  }

  ctx.restore();

  // Balão fixo no espaço vazio à direita da tela. Usa o mesmo tamanho,
  // peso e cor da linha de comando das outras dicas.
  // Balão tic-tac: só enquanto player ainda não passou para o lado da escada
  if (hasTicTacWall && playerX < 6680) {
    const hintW = 270;
    const hintScreenX = CANVAS_W - hintW / 2 - 16;
    drawHintBalloon(hintScreenX, 130,
      'tic tac', 'pegue impulso em objetos paralelos',
      '→ + ESPAÇO + ← + ESPAÇO',
      'rgba(210,235,255,0.95)', 'rgba(170,210,250,0.9)', KEY_GREEN);
  }
  // Balão da escada: só quando Horácio já caiu do outro lado e está próximo
  if (hasTrainingLadder && playerX > 6680) {
    const hintW = 270;
    const hintScreenX = CANVAS_W - hintW / 2 - 16;
    drawHintBalloon(hintScreenX, 130,
      'Usar escada', 'suba e desça a escada com:', '↑  ↓',
      'rgba(210,235,255,0.95)', 'rgba(170,210,250,0.9)', KEY_GREEN);
  }
}

export function getMusicVolumeSliderRect(): { x: number; y: number; w: number; h: number; trackX: number; trackW: number } {
  const trackW = 90;
  const w = trackW + 100;
  const h = 18;
  const y = 5;
  const x = CANVAS_W - 10 - w;
  const trackX = x + 62;
  return { x, y, w, h, trackX, trackW };
}

export function getSfxCategoryVolumeSliderRect(): { x: number; y: number; w: number; h: number; trackX: number; trackW: number } {
  const trackW = 90;
  const w = trackW + 100;
  const h = 18;
  const y = 27;
  const x = CANVAS_W - 10 - w;
  const trackX = x + 62;
  return { x, y, w, h, trackX, trackW };
}

export function drawEditorUI(
  ctx: CanvasRenderingContext2D,
  platforms: import('./types').Platform[],
  camX: number,
  camY: number,
  hoveredIdx: number,
  selectedIdx: number,
  mouseWorld: { x: number; y: number },
  copiedMsg: { text: string; until: number } | null,
  checkpointIdx: number,
  checkpoints: { label: string; x: number }[],
  collisionMode = false,
  selectedCollisionBoxIdx = 0,
  selectedIndices: Set<number> = new Set(),
  marquee: { startWX: number; startWY: number; endWX: number; endWY: number } | null = null,
  canUndo = false,
  canRedo = false,
  baselineKeys: Set<string> = new Set(),
  galleryServerNames: Set<string> = new Set(),
  galleryObjectTypes: Set<string> = new Set(),
  saveStatus: 'saved' | 'pending' | 'saving' | 'error' = 'saved',
  saveStatusMessage = '',
  saveStatusUntil = 0,
  isDirty = false,
  musicVolume = 1,
  sfxCategory: { vol: number; label: string } | null = null,
): void {
  const platBaseKey = (p: { type: string; x: number; y: number; w: number; h: number; rotation?: number }) =>
    `${p.type}:${p.x}:${p.y}:${p.w}:${p.h}:${Math.round(p.rotation ?? 0)}`;
  const typeColor: Record<string, string> = {
    ground: 'rgba(80,200,80,0.25)',
    platform: 'rgba(80,140,255,0.30)',
    wall: 'rgba(255,180,60,0.30)',
    obstacle: 'rgba(255,80,80,0.30)',
    car: 'rgba(0,220,255,0.18)',
    tire: 'rgba(255,160,60,0.25)',
    box: 'rgba(180,120,60,0.25)',
    sprite: 'rgba(80,180,255,0.20)',
  };
  const typeStroke: Record<string, string> = {
    ground: 'rgba(80,255,80,0.75)',
    platform: 'rgba(100,160,255,0.9)',
    wall: 'rgba(255,200,60,0.9)',
    obstacle: 'rgba(255,100,80,0.9)',
    car: 'rgba(0,220,255,0.85)',
    tire: 'rgba(255,180,80,0.85)',
    box: 'rgba(200,140,80,0.85)',
    sprite: 'rgba(120,220,255,0.95)',
  };

  ctx.save();
  ctx.translate(-camX, -camY);

  for (let i = 0; i < platforms.length; i++) {
    const p = platforms[i];
    const screenLeft = p.x - camX;
    if (screenLeft > CANVAS_W + 20 || screenLeft + p.w < -20) continue;

    const isPrimary = i === selectedIdx;
    const isSelected = isPrimary || selectedIndices.has(i);
    const isHovered = i === hoveredIdx && !isSelected;

    if (isPrimary) {
      ctx.fillStyle = collisionMode ? 'rgba(255,180,0,0.16)' : 'rgba(0,200,255,0.18)';
      ctx.strokeStyle = collisionMode ? 'rgba(255,210,60,1)' : 'rgba(0,220,255,1)';
      ctx.lineWidth = 2;
    } else if (isSelected) {
      ctx.fillStyle = 'rgba(0,200,255,0.10)';
      ctx.strokeStyle = 'rgba(0,200,255,0.7)';
      ctx.lineWidth = 1.5;
    } else if (isHovered) {
      ctx.fillStyle = 'rgba(255,40,40,0.35)';
      ctx.strokeStyle = 'rgba(255,80,60,0.9)';
      ctx.lineWidth = 1.5;
    } else {
      ctx.fillStyle = typeColor[p.type] ?? 'rgba(255,255,255,0.15)';
      ctx.strokeStyle = typeStroke[p.type] ?? 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 1;
    }

    const cropLeft = Math.max(0, Math.min(p.cropLeft ?? 0, p.w - 6));
    const cropRight = Math.max(0, Math.min(p.cropRight ?? 0, p.w - cropLeft - 6));
    const cropTop = Math.max(0, Math.min(p.cropTop ?? 0, p.h - 6));
    const cropBottom = Math.max(0, Math.min(p.cropBottom ?? 0, p.h - cropTop - 6));
    const hasCrop = cropLeft > 0 || cropRight > 0 || cropTop > 0 || cropBottom > 0;
    const cropRect = {
      x: p.x + cropLeft,
      y: p.y + cropTop,
      w: Math.max(6, p.w - cropLeft - cropRight),
      h: Math.max(6, p.h - cropTop - cropBottom),
    };
    const hits = getPlatformCollisionRects(p);
    const selectedHitIdx = Math.max(0, Math.min(selectedCollisionBoxIdx, hits.length - 1));
    const hit = hits[selectedHitIdx] ?? { x: p.x, y: p.y, w: p.w, h: p.h };
    const visualH = p.type === 'ground' ? 90 : p.h;
    const drawX = isSelected && collisionMode ? hit.x : hasCrop ? cropRect.x : p.x;
    const drawY = isSelected && collisionMode ? hit.y : hasCrop ? cropRect.y : p.y;
    const drawW = isSelected && collisionMode ? hit.w : hasCrop ? cropRect.w : p.w;
    const drawH = isSelected && collisionMode ? hit.h : hasCrop ? cropRect.h : visualH;
    ctx.fillRect(drawX, drawY, drawW, drawH);
    ctx.strokeRect(drawX, drawY, drawW, drawH);

    if (p.type !== 'ground') {
      const hitDiffers = hits.some((box) => Math.round(box.x) !== Math.round(p.x) || Math.round(box.y) !== Math.round(p.y) || Math.round(box.w) !== Math.round(p.w) || Math.round(box.h) !== Math.round(p.h));
      if (hitDiffers || isSelected) {
        ctx.save();
        for (let bi = 0; bi < hits.length; bi++) {
          const box = hits[bi];
          const isBoxSelected = isSelected && collisionMode && bi === selectedHitIdx;
          ctx.setLineDash(isBoxSelected ? [] : [5, 3]);
          ctx.strokeStyle = isBoxSelected ? 'rgba(255,230,80,1)' : 'rgba(255,210,60,0.75)';
          ctx.lineWidth = isBoxSelected ? 2 : 1.25;
          if (box.slopeTop) {
            ctx.beginPath();
            ctx.moveTo(box.x, box.y + box.slopeTop.left);
            ctx.lineTo(box.x + box.w, box.y + box.slopeTop.right);
            ctx.lineTo(box.x + box.w, box.y + box.h);
            ctx.lineTo(box.x, box.y + box.h);
            ctx.closePath();
            ctx.fillStyle = isBoxSelected ? 'rgba(255,190,40,0.18)' : 'rgba(255,210,60,0.07)';
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.strokeRect(box.x, box.y, box.w, box.h);
            ctx.fillStyle = isBoxSelected ? 'rgba(255,190,40,0.16)' : 'rgba(255,210,60,0.05)';
            ctx.fillRect(box.x, box.y, box.w, box.h);
          }
          if (isSelected && collisionMode && hits.length > 1) {
            ctx.setLineDash([]);
            ctx.fillStyle = isBoxSelected ? 'rgba(255,245,150,1)' : 'rgba(255,220,100,0.8)';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(String(bi + 1), box.x + 8, box.y + 12);
            ctx.textAlign = 'left';
          }
        }
        ctx.restore();
      }
      if (isSelected && collisionMode) {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(0,220,255,0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.restore();
      }
    }

    if (isPrimary) {
      // Coord label above
      const gy = Math.round(p.y - 410);
      ctx.fillStyle = 'rgba(0,220,255,0.95)';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      const modeLabel = collisionMode ? '  HITBOX' : '';
      const boxLabel = collisionMode && hits.length > 1 ? ` ${selectedHitIdx + 1}/${hits.length}` : '';
      const nameLabel = p.type === 'sprite' && p.customSpriteName ? ` ${p.customSpriteName}` : '';
      const rotationLabel = Math.round(p.rotation ?? 0) !== 0 ? `  rot:${Math.round(p.rotation ?? 0)}°` : '';
      ctx.fillText(`x:${p.x}  y:GY${gy >= 0 ? '+' : ''}${gy}  w:${p.w}  h:${p.h}${rotationLabel}  [${p.type}]${nameLabel}${modeLabel}${boxLabel}`, drawX + drawW / 2, drawY - 8);
      ctx.textAlign = 'left';

      if (hasCrop && !collisionMode) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = 'rgba(255,80,220,0.95)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(drawX, drawY, drawW, drawH);
        ctx.fillStyle = 'rgba(255,80,220,0.95)';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tr('CROP'), drawX + drawW / 2, drawY + drawH + 11);
        ctx.restore();
      }

      const HANDLE_SIZE = 8;
      const sideHandleColor = collisionMode ? 'rgba(255,210,60,1)' : 'rgba(0,220,255,1)';
      const verticalHandleColor = collisionMode ? 'rgba(255,170,60,1)' : 'rgba(255,200,0,1)';
      const drawSquareHandle = (hx: number, hy: number, color: string) => {
        ctx.fillStyle = color;
        ctx.fillRect(hx - HANDLE_SIZE / 2, hy - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(hx - HANDLE_SIZE / 2, hy - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
      };

      drawSquareHandle(drawX + drawW, drawY + drawH / 2, sideHandleColor);
      drawSquareHandle(drawX, drawY + drawH / 2, sideHandleColor);
      drawSquareHandle(drawX + drawW / 2, drawY, verticalHandleColor);
      drawSquareHandle(drawX + drawW / 2, drawY + drawH, verticalHandleColor);

      if (!collisionMode) {
        const rhx = drawX + drawW / 2;
        const rhy = drawY - 28;
        ctx.strokeStyle = 'rgba(0,220,255,0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(drawX + drawW / 2, drawY);
        ctx.lineTo(rhx, rhy + 7);
        ctx.stroke();
        ctx.fillStyle = 'rgba(0,220,255,1)';
        ctx.beginPath();
        ctx.arc(rhx, rhy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#052436';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tr('↻'), rhx, rhy + 3);
        ctx.textAlign = 'left';
      }

      const chx = drawX + drawW;
      const chy = drawY;
      ctx.fillStyle = 'rgba(80,255,120,1)';
      ctx.beginPath();
      ctx.arc(chx, chy, HANDLE_SIZE / 2 + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // diagonal arrow hint
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(chx - 4, chy + 4);
      ctx.lineTo(chx + 4, chy - 4);
      ctx.stroke();

      // Slope handles (diamond-shaped, orange) for the selected collision box
      if (collisionMode && hit.slopeTop) {
        const drawDiamondHandle = (hx: number, hy: number) => {
          const s = 7;
          ctx.beginPath();
          ctx.moveTo(hx, hy - s);
          ctx.lineTo(hx + s, hy);
          ctx.lineTo(hx, hy + s);
          ctx.lineTo(hx - s, hy);
          ctx.closePath();
          ctx.fillStyle = 'rgba(255,140,30,1)';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        };
        drawDiamondHandle(hit.x, hit.y + hit.slopeTop.left);
        drawDiamondHandle(hit.x + hit.w, hit.y + hit.slopeTop.right);
        // Label da superfície inclinada
        ctx.fillStyle = 'rgba(255,180,60,0.9)';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`◥ slope  L:${hit.slopeTop.left}  R:${hit.slopeTop.right}`, hit.x + hit.w / 2, hit.y + Math.min(hit.slopeTop.left, hit.slopeTop.right) - 6);
        ctx.textAlign = 'left';
      }

      // Duplicate button (right side, vertically centred)
      const dupBtnX = drawX + drawW + 14;
      const dupBtnY = drawY + drawH / 2 - 24;
      const selectedCount = selectedIndices.has(selectedIdx) ? Math.max(1, selectedIndices.size) : 1;
      const dupLabel = selectedCount > 1 ? `⧉ DUP ${selectedCount}` : '⧉ DUP';
      const dupBtnW = selectedCount > 1 ? 78 : 62;
      const dupBtnH = 22;
      ctx.fillStyle = 'rgba(30,30,60,0.88)';
      ctx.strokeStyle = 'rgba(120,180,255,0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(dupBtnX, dupBtnY, dupBtnW, dupBtnH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(160,210,255,1)';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(dupLabel, dupBtnX + dupBtnW / 2, dupBtnY + 15);
      ctx.textAlign = 'left';

      const hitBtnX = dupBtnX;
      const hitBtnY = dupBtnY + 26;
      const hitBtnW = 82;
      const hitBtnH = 22;
      ctx.fillStyle = collisionMode ? 'rgba(80,60,20,0.94)' : 'rgba(40,30,20,0.88)';
      ctx.strokeStyle = collisionMode ? 'rgba(255,220,80,0.95)' : 'rgba(255,190,80,0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(hitBtnX, hitBtnY, hitBtnW, hitBtnH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = collisionMode ? 'rgba(255,235,120,1)' : 'rgba(255,200,120,0.95)';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(collisionMode ? '✓ HITBOX' : '▣ HITBOX', hitBtnX + hitBtnW / 2, hitBtnY + 15);
      ctx.textAlign = 'left';

      // ── Botão DELETAR (só fora do collision mode) ──────────────
      if (!collisionMode) {
        const delBtnX = hitBtnX;
        const delBtnY = hitBtnY + 26;
        const delBtnW = 82;
        const delBtnH = 22;
        const delLabel = selectedCount > 1 ? `x DEL ${selectedCount}` : 'x DELETAR';
        ctx.fillStyle = 'rgba(65,15,15,0.94)';
        ctx.strokeStyle = 'rgba(255,70,70,0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(delBtnX, delBtnY, delBtnW, delBtnH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,150,150,1)';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(delLabel, delBtnX + delBtnW / 2, delBtnY + 15);
        ctx.textAlign = 'left';

        // ── Botão SALVAR NA GALERIA (tipos não-ground, exceto escadas) ──
        const isSprite = p.type === 'sprite' && !!p.customSpriteName;
        const spriteAlreadyInGallery = isSprite && galleryServerNames.has(p.customSpriteName!);
        const typeAlreadyInGallery = !isSprite && galleryObjectTypes.has(p.type);
        const alreadyInGallery = isSprite ? spriteAlreadyInGallery : typeAlreadyInGallery;
        const isStairPlat = !!(p as any)._stair;
        if (p.type !== 'ground' && !alreadyInGallery) {
          const galBtnX = delBtnX;
          const galBtnY = delBtnY + 26;
          const galBtnW = 82;
          const galBtnH = 22;
          ctx.fillStyle = 'rgba(15,40,60,0.94)';
          ctx.strokeStyle = 'rgba(80,200,255,0.85)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(galBtnX, galBtnY, galBtnW, galBtnH, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(120,220,255,1)';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(tr('📁 GALERIA'), galBtnX + galBtnW / 2, galBtnY + 15);
          ctx.textAlign = 'left';
        }

        // ── Botão ↔ INVERTER (só para plataformas _stair) — abaixo da galeria ──
        if (isStairPlat) {
          const flipBtnX = delBtnX;
          const flipBtnY = delBtnY + 52;
          const flipBtnW = 82;
          const flipBtnH = 22;
          const flipped = !!(p as any).flipX;
          ctx.fillStyle = flipped ? 'rgba(40,60,20,0.94)' : 'rgba(30,30,55,0.94)';
          ctx.strokeStyle = flipped ? 'rgba(140,255,100,0.9)' : 'rgba(180,180,255,0.85)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(flipBtnX, flipBtnY, flipBtnW, flipBtnH, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = flipped ? 'rgba(180,255,140,1)' : 'rgba(200,200,255,1)';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(flipped ? '↔ NORMAL' : '↔ INVERTER', flipBtnX + flipBtnW / 2, flipBtnY + 15);
          ctx.textAlign = 'left';
        }

      }

      if (collisionMode) {
        const addBtnX = hitBtnX;
        const addBtnY = hitBtnY + 26;
        const addBtnW = 82;
        const addBtnH = 22;
        ctx.fillStyle = 'rgba(30,55,35,0.92)';
        ctx.strokeStyle = 'rgba(100,255,150,0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(addBtnX, addBtnY, addBtnW, addBtnH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(150,255,180,1)';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tr('+ BOX'), addBtnX + addBtnW / 2, addBtnY + 15);
        ctx.textAlign = 'left';

        const remBtnX = addBtnX;
        const remBtnY = addBtnY + 26;
        const remBtnW = 82;
        const remBtnH = 22;
        ctx.fillStyle = 'rgba(55,20,20,0.92)';
        ctx.strokeStyle = 'rgba(255,100,100,0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(remBtnX, remBtnY, remBtnW, remBtnH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,160,160,1)';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(tr('− HITBOX'), remBtnX + remBtnW / 2, remBtnY + 15);
        ctx.textAlign = 'left';

        const hasSlope = !!(hit.slopeTop);
        const slopeBtnX = remBtnX;
        const slopeBtnY = remBtnY + 26;
        const slopeBtnW = 82;
        const slopeBtnH = 22;
        ctx.fillStyle = hasSlope ? 'rgba(60,35,10,0.94)' : 'rgba(30,25,20,0.88)';
        ctx.strokeStyle = hasSlope ? 'rgba(255,160,40,0.95)' : 'rgba(180,120,60,0.70)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(slopeBtnX, slopeBtnY, slopeBtnW, slopeBtnH, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = hasSlope ? 'rgba(255,200,100,1)' : 'rgba(210,170,120,0.9)';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(hasSlope ? '◥ SEM SLOPE' : '◥ + SLOPE', slopeBtnX + slopeBtnW / 2, slopeBtnY + 15);
        ctx.textAlign = 'left';
      }
    } else if (isSelected) {
      // Selecionado secundário (multi-seleção) — só rótulo, sem alças
      const gy = Math.round(p.y - 410);
      ctx.fillStyle = 'rgba(0,200,255,0.75)';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      const nameLabel = p.type === 'sprite' && p.customSpriteName ? ` ${p.customSpriteName}` : '';
      ctx.fillText(`x:${p.x}  y:GY${gy >= 0 ? '+' : ''}${gy}  w:${p.w}  [${p.type}]${nameLabel}`, drawX + drawW / 2, drawY - 6);
      ctx.textAlign = 'left';
    } else if (isHovered) {
      ctx.fillStyle = 'rgba(255,80,60,0.9)';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      const gy = Math.round(p.y - 410);
      const nameLabel = p.type === 'sprite' && p.customSpriteName ? ` ${p.customSpriteName}` : '';
      ctx.fillText(`x:${p.x}  y:GY${gy >= 0 ? '+' : ''}${gy}  w:${p.w}  [${p.type}]${nameLabel}  — clique para selecionar`, drawX + drawW / 2, drawY - 6);
      ctx.textAlign = 'left';
    }
  }

  // Desenhar marquee de seleção (contexto já está transladado por -camX)
  if (marquee) {
    const mx1 = Math.min(marquee.startWX, marquee.endWX);
    const my1 = Math.min(marquee.startWY, marquee.endWY);
    const mw = Math.abs(marquee.endWX - marquee.startWX);
    const mh = Math.abs(marquee.endWY - marquee.startWY);
    ctx.save();
    ctx.fillStyle = 'rgba(0,200,255,0.06)';
    ctx.fillRect(mx1, my1, mw, mh);
    ctx.strokeStyle = 'rgba(0,220,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(mx1, my1, mw, mh);
    ctx.setLineDash([]);
    ctx.restore();
  }

  ctx.restore();

  ctx.fillStyle = 'rgba(6,5,15,0.97)';
  ctx.fillRect(0, 0, CANVAS_W, 56);

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,200,60,0.95)';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(tr('EDITOR DE FASE'), 12, 16);

  // Botões Desfazer / Refazer
  const undoBtnX = 166, redoBtnX = 224, uploadBtnX = 286, histBtnY = 5, histBtnW = 54, histBtnH = 18;
  const uploadBtnW = 90;
  const galeriaBtnX = uploadBtnX + uploadBtnW + 4;
  const galeriaBtnW = 72;
  ctx.save();
  ctx.fillStyle = canUndo ? 'rgba(40,50,80,0.92)' : 'rgba(25,25,35,0.6)';
  ctx.strokeStyle = canUndo ? 'rgba(120,170,255,0.9)' : 'rgba(80,80,110,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(undoBtnX, histBtnY, histBtnW, histBtnH, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = canUndo ? 'rgba(160,200,255,1)' : 'rgba(100,100,140,0.55)';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(tr('↩ DESFAZ'), undoBtnX + histBtnW / 2, histBtnY + 12);

  ctx.fillStyle = canRedo ? 'rgba(40,50,80,0.92)' : 'rgba(25,25,35,0.6)';
  ctx.strokeStyle = canRedo ? 'rgba(120,170,255,0.9)' : 'rgba(80,80,110,0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(redoBtnX, histBtnY, histBtnW, histBtnH, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = canRedo ? 'rgba(160,200,255,1)' : 'rgba(100,100,140,0.55)';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(tr('REFAZ ↪'), redoBtnX + histBtnW / 2, histBtnY + 12);
  ctx.textAlign = 'left';
  ctx.restore();

  ctx.save();
  ctx.fillStyle = 'rgba(30,55,70,0.92)';
  ctx.strokeStyle = 'rgba(120,220,255,0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(uploadBtnX, histBtnY, uploadBtnW, histBtnH, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(170,235,255,1)';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(tr('UPLOAD'), uploadBtnX + uploadBtnW / 2, histBtnY + 12);
  ctx.restore();

  // Botão GALERIA
  ctx.save();
  ctx.fillStyle = 'rgba(40,30,70,0.92)';
  ctx.strokeStyle = 'rgba(200,150,255,0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(galeriaBtnX, histBtnY, galeriaBtnW, histBtnH, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(220,190,255,1)';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(tr('🖼 GALERIA'), galeriaBtnX + galeriaBtnW / 2, histBtnY + 12);
  ctx.restore();

  // ── Linha 2: barra de checkpoints ──────────────────────────
  const cpRow2Y = histBtnY + histBtnH + 4;
  const cpRow2H = histBtnH;
  ctx.save();
  ctx.fillStyle = 'rgba(10,12,25,0.78)';
  ctx.beginPath();
  ctx.roundRect(4, cpRow2Y - 1, CANVAS_W - 8, cpRow2H + 2, 3);
  ctx.fill();
  ctx.restore();

  const checkpointBtnX = 8;
  const checkpointBtnY = cpRow2Y;
  const checkpointBtnW = 30;
  const checkpointBtnH = cpRow2H;
  const checkpointBtnGap = 4;
  checkpoints.forEach((cp, ci) => {
    const btnX = checkpointBtnX + ci * (checkpointBtnW + checkpointBtnGap);
    const active = ci === checkpointIdx;
    ctx.save();
    ctx.fillStyle = active ? 'rgba(0,60,80,0.96)' : 'rgba(25,35,55,0.88)';
    ctx.strokeStyle = active ? 'rgba(0,240,255,1)' : 'rgba(100,160,220,0.7)';
    ctx.lineWidth = active ? 2 : 1.25;
    ctx.beginPath();
    ctx.roundRect(btnX, checkpointBtnY, checkpointBtnW, checkpointBtnH, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? 'rgba(0,245,255,1)' : 'rgba(160,200,255,0.9)';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cp.label, btnX + checkpointBtnW / 2, checkpointBtnY + 12);
    ctx.restore();
  });
  const addCheckpointBtnX = checkpointBtnX + checkpoints.length * (checkpointBtnW + checkpointBtnGap) + 4;
  ctx.save();
  ctx.fillStyle = 'rgba(30,55,35,0.92)';
  ctx.strokeStyle = 'rgba(100,255,150,0.85)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(addCheckpointBtnX, checkpointBtnY, 36, checkpointBtnH, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(150,255,180,1)';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(tr('+ CP'), addCheckpointBtnX + 18, checkpointBtnY + 12);
  ctx.restore();

  const delCheckpointBtnX = addCheckpointBtnX + 40;
  const delEnabled = checkpointIdx >= 0 && checkpointIdx < checkpoints.length;
  ctx.save();
  ctx.fillStyle = delEnabled ? 'rgba(70,25,30,0.92)' : 'rgba(40,40,45,0.6)';
  ctx.strokeStyle = delEnabled ? 'rgba(255,120,140,0.85)' : 'rgba(120,120,130,0.5)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.roundRect(delCheckpointBtnX, checkpointBtnY, 36, checkpointBtnH, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = delEnabled ? 'rgba(255,170,180,1)' : 'rgba(160,160,170,0.7)';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(tr('− CP'), delCheckpointBtnX + 18, checkpointBtnY + 12);
  ctx.restore();

  // ── Botão SALVAR (compacto, mesmo tamanho do UPLOAD) ────────
  {
    const expX = galeriaBtnX + galeriaBtnW + 4;
    const expY = histBtnY;
    const expW = 90;
    const expH = histBtnH;

    let bgColor: string;
    let strokeColor: string;
    let fgColor: string;
    let icon: string;
    const pulse = 0.7 + 0.3 * Math.sin(Date.now() / 600);
    switch (saveStatus) {
      case 'saving':
        bgColor = 'rgba(25,40,75,0.93)';
        strokeColor = `rgba(100,160,${Math.round(255 * pulse)},0.9)`;
        fgColor = 'rgba(150,200,255,0.95)';
        icon = '⏳';
        break;
      case 'pending':
        bgColor = 'rgba(60,50,10,0.93)';
        strokeColor = `rgba(255,${Math.round(200 * pulse)},60,0.9)`;
        fgColor = 'rgba(255,220,130,0.95)';
        icon = '●';
        break;
      case 'error':
        bgColor = 'rgba(75,18,18,0.93)';
        strokeColor = `rgba(255,80,${Math.round(80 * pulse)},0.9)`;
        fgColor = 'rgba(255,160,160,0.98)';
        icon = '⚠';
        break;
      case 'saved':
      default:
        bgColor = 'rgba(15,50,28,0.93)';
        strokeColor = `rgba(50,${Math.round(180 * pulse)},90,0.88)`;
        fgColor = 'rgba(100,240,150,0.95)';
        icon = '✓';
        break;
    }

    ctx.save();
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(expX, expY, expW, expH, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fgColor;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${icon} SALVAR`, expX + expW / 2, expY + 12);
    ctx.restore();
  }

  // Checkpoint markers in world space
  ctx.save();
  for (let ci = 0; ci < checkpoints.length; ci++) {
    const cp = checkpoints[ci];
    const sx = cp.x - camX;
    if (sx < -40 || sx > CANVAS_W + 40) continue;
    const isActive = ci === checkpointIdx;
    ctx.strokeStyle = isActive ? 'rgba(80,245,255,1)' : 'rgba(80,180,255,0.45)';
    ctx.lineWidth = isActive ? 3 : 1;
    ctx.setLineDash(isActive ? [] : [6, 4]);
    ctx.beginPath();
    ctx.moveTo(sx, 44);
    ctx.lineTo(sx, CANVAS_H);
    ctx.stroke();
    ctx.setLineDash([]);
    if (isActive) {
      const pulse = 0.75 + 0.25 * Math.sin(Date.now() / 160);
      ctx.fillStyle = `rgba(0,210,255,${0.18 + pulse * 0.22})`;
      ctx.fillRect(sx - 9, 44, 18, CANVAS_H - 44);
      ctx.fillStyle = 'rgba(0,245,255,0.98)';
      ctx.beginPath();
      ctx.moveTo(sx, 62);
      ctx.lineTo(sx - 8, 48);
      ctx.lineTo(sx + 8, 48);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = isActive ? 'rgba(0,245,255,0.98)' : 'rgba(80,160,255,0.75)';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(cp.label, sx, 58);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // Botão CTRL: TESTAR AQUI — linha 2, lado direito
  {
    const cpRow2Y = 27;
    const cpRow2H = 18;
    const spawnLabel = ' CTRL: TESTAR AQUI ';
    ctx.font = 'bold 10px monospace';
    const labelW = ctx.measureText(spawnLabel).width + 4;
    const btnX = CANVAS_W - 10 - labelW - 2;
    ctx.save();
    ctx.fillStyle = 'rgba(20,55,35,0.92)';
    ctx.strokeStyle = 'rgba(60,210,120,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(btnX, cpRow2Y, labelW + 4, cpRow2H, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(80,230,140,0.95)';
    ctx.textAlign = 'right';
    ctx.fillText(spawnLabel, CANVAS_W - 10, cpRow2Y + 12);
    ctx.restore();
  }

  // Barra de volume da música — linha 1, canto direito
  {
    const r = getMusicVolumeSliderRect();
    ctx.save();
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(220,220,255,0.9)';
    ctx.fillText(tr('🎵 MÚSICA'), r.x - 4, r.y + r.h - 5);

    ctx.fillStyle = 'rgba(20,20,35,0.85)';
    ctx.strokeStyle = 'rgba(120,120,170,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(r.trackX, r.y + r.h / 2 - 3, r.trackW, 6, 3);
    ctx.fill();
    ctx.stroke();

    const fillW = Math.max(6, r.trackW * Math.min(1, Math.max(0, musicVolume)));
    ctx.fillStyle = 'rgba(120,200,255,0.9)';
    ctx.beginPath();
    ctx.roundRect(r.trackX, r.y + r.h / 2 - 3, fillW, 6, 3);
    ctx.fill();

    const handleX = r.trackX + fillW;
    ctx.beginPath();
    ctx.fillStyle = 'rgba(220,240,255,1)';
    ctx.strokeStyle = 'rgba(80,160,255,1)';
    ctx.lineWidth = 1.5;
    ctx.arc(handleX, r.y + r.h / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(180,200,255,0.85)';
    ctx.fillText(`${Math.round(Math.min(1, Math.max(0, musicVolume)) * 100)}%`, r.trackX + r.trackW + 8, r.y + r.h - 5);
    ctx.restore();
  }

  // Barra de volume de categoria de objeto — linha 2, canto direito
  {
    const r = getSfxCategoryVolumeSliderRect();
    ctx.save();
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    if (sfxCategory !== null) {
      ctx.fillStyle = 'rgba(255,210,150,0.95)';
      ctx.fillText(`🔊 ${sfxCategory.label}`, r.x - 4, r.y + r.h - 5);

      ctx.fillStyle = 'rgba(20,20,35,0.85)';
      ctx.strokeStyle = 'rgba(120,120,170,0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(r.trackX, r.y + r.h / 2 - 3, r.trackW, 6, 3);
      ctx.fill();
      ctx.stroke();

      const fillW = Math.max(6, r.trackW * Math.min(1, Math.max(0, sfxCategory.vol)));
      ctx.fillStyle = 'rgba(255,180,60,0.92)';
      ctx.beginPath();
      ctx.roundRect(r.trackX, r.y + r.h / 2 - 3, fillW, 6, 3);
      ctx.fill();

      const handleX = r.trackX + fillW;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,240,220,1)';
      ctx.strokeStyle = 'rgba(255,140,40,1)';
      ctx.lineWidth = 1.5;
      ctx.arc(handleX, r.y + r.h / 2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,200,140,0.85)';
      ctx.fillText(`${Math.round(Math.min(1, Math.max(0, sfxCategory.vol)) * 100)}%`, r.trackX + r.trackW + 8, r.y + r.h - 5);
    } else {
      ctx.fillStyle = 'rgba(140,140,160,0.45)';
      ctx.fillText(tr('🔊 SFX'), r.x - 4, r.y + r.h - 5);
      ctx.fillStyle = 'rgba(20,20,35,0.50)';
      ctx.strokeStyle = 'rgba(120,120,170,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(r.trackX, r.y + r.h / 2 - 3, r.trackW, 6, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(120,120,140,0.35)';
      ctx.fillText(tr('selecione objeto'), r.trackX + 2, r.y + r.h - 5);
    }
    ctx.restore();
  }

  const wx = Math.round(mouseWorld.x);
  const wy = Math.round(mouseWorld.y);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(120,200,120,0.7)';
  ctx.font = '10px monospace';
  ctx.fillText(`pos: ${wx}, ${wy}  |  cam: ${Math.round(camX)}`, CANVAS_W - 10, 16);

  ctx.textAlign = 'left';

  // Feedback de cópia
  if (copiedMsg && Date.now() < copiedMsg.until) {
    const alpha = Math.min(1, (copiedMsg.until - Date.now()) / 400);
    ctx.save();
    ctx.globalAlpha = alpha;
    const toastX = 12;
    const toastY = CANVAS_H - 58;
    const toastW = Math.min(520, CANVAS_W - 24);
    const toastH = 34;
    ctx.fillStyle = 'rgba(12,45,28,0.90)';
    ctx.strokeStyle = 'rgba(70,220,120,0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(toastX, toastY, toastW, toastH, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(185,255,205,0.95)';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    let toastText = copiedMsg.text;
    const maxTextW = toastW - 22;
    while (toastText.length > 4 && ctx.measureText(toastText).width > maxTextW) {
      toastText = toastText.slice(0, -4) + '…';
    }
    ctx.fillText(toastText, toastX + 11, toastY + 21);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

export function getVictoryHitAreas() {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  return {
    againBtn: { x: cx - 120, y: cy + 92, w: 240, h: 34 },
    menuBtn: { x: cx - 120, y: cy + 134, w: 240, h: 34 },
  };
}

export function drawVictoryScreen(
  ctx: CanvasRenderingContext2D,
  score: number,
  time: number,
  isRaceVictory = false,
  focus = 0,
): void {
  ctx.fillStyle = 'rgba(4,6,16,0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  const panelW = 460;
  const panelH = 384;
  const panelX = cx - panelW / 2;
  const panelY = cy - panelH / 2;

  // Cartão no padrão novo: azul-marinho, moldura dourada, olho pulsante
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 10;
  const panelGrad = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
  panelGrad.addColorStop(0, 'rgba(17,22,42,0.96)');
  panelGrad.addColorStop(1, 'rgba(9,11,24,0.97)');
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.strokeStyle = 'rgba(200,160,75,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(panelX + 5, panelY + 5, panelW - 10, panelH - 10, 10);
  ctx.strokeStyle = 'rgba(200,160,75,0.22)';
  ctx.stroke();

  ctx.textAlign = 'center';
  const now = performance.now();
  const eyePulse = 0.6 + 0.4 * Math.sin(now * 0.005);
  const eyeG = ctx.createRadialGradient(cx, panelY + 24, 0, cx, panelY + 24, 15);
  eyeG.addColorStop(0, `rgba(255,60,50,${0.55 * eyePulse})`);
  eyeG.addColorStop(1, 'rgba(255,60,50,0)');
  ctx.fillStyle = eyeG;
  ctx.beginPath();
  ctx.arc(cx, panelY + 24, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff4a3d';
  ctx.beginPath();
  ctx.arc(cx, panelY + 24, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = 'rgba(90,160,255,0.65)';
  ctx.shadowBlur = 16;
  const titleGrad = ctx.createLinearGradient(0, panelY + 36, 0, panelY + 68);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.55, '#cfe4ff');
  titleGrad.addColorStop(1, '#7fb2ff');
  ctx.fillStyle = titleGrad;
  ctx.font = 'bold 34px monospace';
  ctx.fillText(tr(isRaceVictory ? 'VOCÊ VENCEU' : 'ESCAPOU'), cx, panelY + 66);
  ctx.restore();

  const lineGrad = ctx.createLinearGradient(cx - 165, 0, cx + 165, 0);
  lineGrad.addColorStop(0, 'rgba(255,70,60,0)');
  lineGrad.addColorStop(0.5, 'rgba(255,70,60,0.75)');
  lineGrad.addColorStop(1, 'rgba(255,70,60,0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 165, panelY + 80);
  ctx.lineTo(cx + 165, panelY + 80);
  ctx.stroke();

  const secs = Math.floor(time / 1000);
  ctx.fillStyle = 'rgba(219,240,255,0.9)';
  ctx.font = '12px monospace';
  ctx.fillText(
    `DISTÂNCIA: ${Math.floor(score / 10)}m   ·   TEMPO: ${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`,
    cx, panelY + 104,
  );

  if (isRaceVictory) {
    ctx.fillStyle = 'rgba(232,200,122,0.9)';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(tr('RIVAL VENCIDO'), cx, panelY + 150);
  } else {
    // Fecho do capítulo 1: o resgate entre os muros
    ctx.fillStyle = 'rgba(219,240,255,0.88)';
    ctx.font = 'italic 13px monospace';
    const lines = [
      'Mas alguém o puxou. Rápido. Firme.',
      'Um braço saiu da parede.',
      '— Shhh... fica quieto, porra.',
      'O drone passou. Escaneou a área.',
      'Nada.',
      'E foi embora.',
    ];
    lines.forEach((line, i) => {
      ctx.fillStyle = line.startsWith('—')
        ? 'rgba(232,200,122,0.95)'
        : 'rgba(219,240,255,0.88)';
      ctx.fillText(line, cx, panelY + 140 + i * 21);
    });
  }

  // Botões no padrão do menu: selecionado claro, outro escuro
  const { againBtn, menuBtn } = getVictoryHitAreas();
  const victoryBtn = (b: { x: number; y: number; w: number; h: number }, label: string, focused: boolean) => {
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    if (focused) {
      g.addColorStop(0, '#5db2ff');
      g.addColorStop(0.5, '#2f7de1');
      g.addColorStop(1, '#1d5fc0');
    } else {
      g.addColorStop(0, '#2c5ea8');
      g.addColorStop(0.5, '#21497f');
      g.addColorStop(1, '#18365f');
    }
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 7);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(b.x + 2, b.y + 2, b.w - 4, b.h / 2 - 2, 5);
    ctx.fillStyle = focused ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.10)';
    ctx.fill();
    if (focused) {
      ctx.save();
      ctx.shadowColor = 'rgba(125,211,252,1.0)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(125,211,252,1.0)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 7);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(tr('▶'), b.x + 12, b.y + b.h / 2 + 4);
      ctx.textAlign = 'center';
    }
    ctx.fillStyle = focused ? '#ffffff' : '#eaf3ff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(tr(label), b.x + b.w / 2, b.y + b.h / 2 + 5);
  };
  victoryBtn(againBtn, tr('CORRER DE NOVO'), focus === 0);
  victoryBtn(menuBtn, tr('MENU INICIAL'), focus === 1);

  ctx.textAlign = 'left';
}

export function drawRaceDefeatScreen(ctx: CanvasRenderingContext2D, score: number, time: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.97)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;

  ctx.fillStyle = 'rgba(26,16,20,0.99)';
  ctx.fillRect(cx - 220, cy - 145, 440, 295);
  ctx.strokeStyle = 'rgba(210,65,75,0.72)';
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - 220, cy - 145, 440, 295);
  ctx.fillStyle = 'rgba(220,65,75,0.68)';
  ctx.fillRect(cx - 220, cy - 145, 440, 3);

  ctx.textAlign = 'center';

  ctx.fillStyle = 'rgba(255,95,105,0.62)';
  ctx.font = '9px monospace';
  ctx.fillText(tr('RESULTADO DA CORRIDA — RIVAL CHEGOU PRIMEIRO'), cx, cy - 122);

  ctx.fillStyle = '#e0525d';
  ctx.font = 'bold 36px monospace';
  ctx.fillText(tr('VOCÊ PERDEU'), cx, cy - 80);

  ctx.fillStyle = 'rgba(230,205,215,0.72)';
  ctx.font = '12px monospace';
  ctx.fillText(tr('O RIVAL ESCAPOU ANTES DE VOCÊ'), cx, cy - 48);
  ctx.fillText(`DISTÂNCIA: ${Math.floor(score / 10)}m`, cx, cy - 24);
  const secs = Math.floor(time / 1000);
  ctx.fillText(
    `TEMPO: ${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`,
    cx, cy - 6
  );

  ctx.strokeStyle = 'rgba(100,70,85,0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 180, cy + 10);
  ctx.lineTo(cx + 180, cy + 10);
  ctx.stroke();

  ctx.fillStyle = 'rgba(170,145,165,0.56)';
  ctx.font = 'italic 10px monospace';
  ctx.fillText(tr('"Desta vez, ele foi mais rápido."'), cx, cy + 36);
  ctx.fillText(tr('"A corrida ainda não acabou."'), cx, cy + 54);

  const blink = Math.floor(Date.now() / 600) % 2 === 0;
  ctx.fillStyle = blink ? 'rgba(240,85,95,0.95)' : 'rgba(240,85,95,0.38)';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(tr('[ ESPAÇO — CORRER DE NOVO ]'), cx, cy + 100);

  ctx.textAlign = 'left';
}

// Geometria do botão da tela de capturado (desenho e clique compartilham)
export function getGameOverHitAreas() {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  return { menuBtn: { x: cx - 150, y: cy + 74, w: 300, h: 44 } };
}

export function drawGameOverScreen(ctx: CanvasRenderingContext2D, score: number, time: number): void {
  ctx.fillStyle = 'rgba(4,6,16,0.78)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  const panelX = cx - 210;
  const panelY = cy - 148;
  const panelW = 420;
  const panelH = 296;

  // Painel — mesmo cartão da tela inicial/pausa/opções
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 10;
  const panelGrad = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
  panelGrad.addColorStop(0, 'rgba(17,22,42,0.96)');
  panelGrad.addColorStop(1, 'rgba(9,11,24,0.97)');
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.strokeStyle = 'rgba(200,160,75,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(panelX + 16, panelY + 1.5);
  ctx.lineTo(panelX + panelW - 16, panelY + 1.5);
  ctx.strokeStyle = 'rgba(180,210,255,0.28)';
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(panelX + 5, panelY + 5, panelW - 10, panelH - 10, 10);
  ctx.strokeStyle = 'rgba(200,160,75,0.22)';
  ctx.stroke();

  ctx.textAlign = 'center';

  // Olho de vigilância pulsante — o drone venceu
  const now = performance.now();
  const eyePulse = 0.6 + 0.4 * Math.sin(now * 0.005);
  const eyeG = ctx.createRadialGradient(cx, panelY + 22, 0, cx, panelY + 22, 15);
  eyeG.addColorStop(0, `rgba(255,60,50,${0.7 * eyePulse})`);
  eyeG.addColorStop(1, 'rgba(255,60,50,0)');
  ctx.fillStyle = eyeG;
  ctx.beginPath();
  ctx.arc(cx, panelY + 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff4a3d';
  ctx.beginPath();
  ctx.arc(cx, panelY + 22, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,120,110,0.75)';
  ctx.font = '9px monospace';
  ctx.fillText(tr('PROTOCOLO DE RESISTÊNCIA — ALVO NEUTRALIZADO'), cx, panelY + 48);

  ctx.save();
  ctx.shadowColor = 'rgba(255,60,50,0.65)';
  ctx.shadowBlur = 18;
  const titleGrad = ctx.createLinearGradient(0, panelY + 56, 0, panelY + 92);
  titleGrad.addColorStop(0, '#ffb3ab');
  titleGrad.addColorStop(0.55, '#ff6b5e');
  titleGrad.addColorStop(1, '#d92c1e');
  ctx.fillStyle = titleGrad;
  ctx.font = 'bold 36px monospace';
  ctx.fillText(tr('CAPTURADO'), cx, panelY + 90);
  ctx.restore();

  const lineGrad = ctx.createLinearGradient(cx - 165, 0, cx + 165, 0);
  lineGrad.addColorStop(0, 'rgba(255,70,60,0)');
  lineGrad.addColorStop(0.5, 'rgba(255,70,60,0.75)');
  lineGrad.addColorStop(1, 'rgba(255,70,60,0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 165, panelY + 104);
  ctx.lineTo(cx + 165, panelY + 104);
  ctx.stroke();

  const secs = Math.floor(time / 1000);
  ctx.fillStyle = 'rgba(219,240,255,0.9)';
  ctx.font = '13px monospace';
  ctx.fillText(`DISTÂNCIA: ${Math.floor(score / 10)}m`, cx, panelY + 130);
  ctx.fillText(
    `TEMPO: ${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`,
    cx, panelY + 150,
  );

  ctx.fillStyle = 'rgba(200,224,255,0.6)';
  ctx.font = 'italic 11px monospace';
  ctx.fillText(tr('"Se eu sumir agora → quem nota?"'), cx, panelY + 180);
  ctx.fillText(tr('"Se eu gritar → quem escuta?"'), cx, panelY + 198);
  ctx.fillStyle = 'rgba(232,200,122,0.8)';
  ctx.font = '11px monospace';
  ctx.fillText(tr('— O PREÇO DA ORDEM, Cap. 1'), cx, panelY + 220);

  // Botão MENU INICIAL azul, como os do menu
  const { menuBtn } = getGameOverHitAreas();
  const g = ctx.createLinearGradient(0, menuBtn.y, 0, menuBtn.y + menuBtn.h);
  g.addColorStop(0, '#5db2ff');
  g.addColorStop(0.5, '#2f7de1');
  g.addColorStop(1, '#1d5fc0');
  ctx.beginPath();
  ctx.roundRect(menuBtn.x, menuBtn.y, menuBtn.w, menuBtn.h, 7);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(menuBtn.x + 2, menuBtn.y + 2, menuBtn.w - 4, menuBtn.h / 2 - 2, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.fill();
  ctx.save();
  ctx.shadowColor = 'rgba(125,211,252,1.0)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(125,211,252,1.0)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(menuBtn.x, menuBtn.y, menuBtn.w, menuBtn.h, 7);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(tr('MENU INICIAL'), cx, menuBtn.y + menuBtn.h / 2 + 6);

  ctx.textAlign = 'left';
}

// Geometria dos botões da pausa (desenho e clique/toque compartilham)
export function getPauseHitAreas() {
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  return {
    continueBtn: { x: cx - 150, y: cy - 6, w: 300, h: 44 },
    menuBtn: { x: cx - 150, y: cy + 50, w: 300, h: 44 },
  };
}

export function drawPauseScreen(ctx: CanvasRenderingContext2D, selection: number): void {
  ctx.fillStyle = 'rgba(4,6,16,0.66)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2;
  const panelX = cx - 210;
  const panelY = cy - 128;
  const panelW = 420;
  const panelH = 256;

  // Painel — mesmo cartão da tela inicial: gradiente azul-marinho,
  // sombra, moldura dourada e fio de luz no topo.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 10;
  const panelGrad = ctx.createLinearGradient(0, panelY, 0, panelY + panelH);
  panelGrad.addColorStop(0, 'rgba(17,22,42,0.96)');
  panelGrad.addColorStop(1, 'rgba(9,11,24,0.97)');
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.fillStyle = panelGrad;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 14);
  ctx.strokeStyle = 'rgba(200,160,75,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(panelX + 16, panelY + 1.5);
  ctx.lineTo(panelX + panelW - 16, panelY + 1.5);
  ctx.strokeStyle = 'rgba(180,210,255,0.28)';
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(panelX + 5, panelY + 5, panelW - 10, panelH - 10, 10);
  ctx.strokeStyle = 'rgba(200,160,75,0.22)';
  ctx.stroke();

  ctx.textAlign = 'center';

  // Olho de vigilância pulsante + título em gradiente, como no menu
  const now = performance.now();
  const eyePulse = 0.6 + 0.4 * Math.sin(now * 0.005);
  const eyeG = ctx.createRadialGradient(cx, panelY + 22, 0, cx, panelY + 22, 15);
  eyeG.addColorStop(0, `rgba(255,60,50,${0.55 * eyePulse})`);
  eyeG.addColorStop(1, 'rgba(255,60,50,0)');
  ctx.fillStyle = eyeG;
  ctx.beginPath();
  ctx.arc(cx, panelY + 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff4a3d';
  ctx.beginPath();
  ctx.arc(cx, panelY + 22, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.shadowColor = 'rgba(90,160,255,0.65)';
  ctx.shadowBlur = 16;
  const titleGrad = ctx.createLinearGradient(0, panelY + 34, 0, panelY + 64);
  titleGrad.addColorStop(0, '#ffffff');
  titleGrad.addColorStop(0.55, '#cfe4ff');
  titleGrad.addColorStop(1, '#7fb2ff');
  ctx.fillStyle = titleGrad;
  ctx.font = 'bold 27px monospace';
  ctx.fillText(tr('⏸ PAUSADO'), cx, panelY + 62);
  ctx.restore();

  // Linha vermelha desvanecendo sob o título
  const lineGrad = ctx.createLinearGradient(cx - 165, 0, cx + 165, 0);
  lineGrad.addColorStop(0, 'rgba(255,70,60,0)');
  lineGrad.addColorStop(0.5, 'rgba(255,70,60,0.75)');
  lineGrad.addColorStop(1, 'rgba(255,70,60,0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 165, panelY + 76);
  ctx.lineTo(cx + 165, panelY + 76);
  ctx.stroke();

  ctx.fillStyle = 'rgba(200,224,255,0.65)';
  ctx.font = '10px monospace';
  ctx.fillText(tr('↑ ↓ NAVEGAR  |  ENTER / ESPAÇO CONFIRMAR  |  ESC CONTINUAR'), cx, panelY + 96);

  // Botões azuis com gradiente e brilho de vidro, iguais aos do menu
  const { continueBtn, menuBtn } = getPauseHitAreas();
  const drawBtn = (b: { x: number; y: number; w: number; h: number }, label: string, focused: boolean) => {
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    if (focused) {
      g.addColorStop(0, '#5db2ff');
      g.addColorStop(0.5, '#2f7de1');
      g.addColorStop(1, '#1d5fc0');
    } else {
      g.addColorStop(0, '#2c5ea8');
      g.addColorStop(0.5, '#21497f');
      g.addColorStop(1, '#18365f');
    }
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, b.w, b.h, 7);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(b.x + 2, b.y + 2, b.w - 4, b.h / 2 - 2, 5);
    ctx.fillStyle = focused ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.10)';
    ctx.fill();
    if (focused) {
      ctx.save();
      ctx.shadowColor = 'rgba(125,211,252,1.0)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(125,211,252,1.0)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 7);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(tr('▶'), b.x + 14, b.y + b.h / 2 + 4);
      ctx.restore();
      ctx.textAlign = 'center';
    } else {
      ctx.strokeStyle = 'rgba(125,180,255,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 7);
      ctx.stroke();
    }
    ctx.fillStyle = focused ? '#ffffff' : '#eaf3ff';
    ctx.font = focused ? 'bold 16px monospace' : '16px monospace';
    ctx.fillText(tr(label), cx, b.y + b.h / 2 + 6);
  };
  drawBtn(continueBtn, tr('CONTINUAR'), selection === 0);
  drawBtn(menuBtn, tr('MENU INICIAL'), selection === 1);

  ctx.textAlign = 'left';
}

// ── Parede de tijolos de prédio atrás das escadas de emergência ────────────────
export function drawStaircaseBuildingWall(ctx: CanvasRenderingContext2D, camX: number): void {
  const WORLD_X = 31074;
  const WORLD_W = 622; // até ~31696
  const wallX   = WORLD_X - camX;
  const wallY   = -600; // bem acima da escada mais alta
  const wallH   = GROUND_Y - wallY;

  if (wallX + WORLD_W < -60 || wallX > CANVAS_W + 60) return;

  const screenLeft  = Math.max(wallX, -60);
  const screenRight = Math.min(wallX + WORLD_W, CANVAS_W + 60);

  // ── Base: gradiente escuro de tijolo ──────────────────────────────────────
  const baseGrad = ctx.createLinearGradient(wallX, wallY, wallX + WORLD_W, wallY);
  baseGrad.addColorStop(0,    '#110a05');
  baseGrad.addColorStop(0.35, '#221108');
  baseGrad.addColorStop(0.65, '#1b0d07');
  baseGrad.addColorStop(1,    '#0f0804');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(wallX, wallY, WORLD_W, wallH);

  // ── Tijolos ───────────────────────────────────────────────────────────────
  const brickW  = 54;
  const brickH  = 22;
  const firstRow = Math.floor(wallY / brickH) - 1;
  const lastRow  = Math.ceil((wallY + wallH) / brickH) + 1;
  const BRICK_COLORS = ['#2c1509', '#38190b', '#45200e', '#281208', '#321609'];

  for (let row = firstRow; row <= lastRow; row++) {
    const y = row * brickH;
    if (y + brickH < wallY || y > wallY + wallH) continue;
    const offset   = row % 2 === 0 ? 0 : brickW / 2;
    const firstCol = Math.floor((screenLeft  - wallX - offset) / brickW) - 1;
    const lastCol  = Math.ceil ((screenRight - wallX - offset) / brickW) + 1;
    for (let col = firstCol; col <= lastCol; col++) {
      const x = wallX + offset + col * brickW;
      if (x + brickW < screenLeft || x > screenRight) continue;
      const tone = Math.abs((row * 17 + col * 31) % 5);
      ctx.fillStyle = BRICK_COLORS[tone];
      ctx.fillRect(x + 1, y + 1, brickW - 2, brickH - 2);
      ctx.fillStyle = 'rgba(255,110,50,0.03)';
      ctx.fillRect(x + 2, y + 2, brickW - 6, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(x + 1, y + brickH - 4, brickW - 2, 3);
    }
  }

  // ── Linhas de argamassa horizontais ──────────────────────────────────────
  ctx.strokeStyle = 'rgba(8,4,2,0.55)';
  ctx.lineWidth   = 1.5;
  for (let y = wallY; y <= wallY + wallH; y += brickH) {
    ctx.beginPath();
    ctx.moveTo(screenLeft,  y);
    ctx.lineTo(screenRight, y);
    ctx.stroke();
  }

  // ── Pilares verticais de concreto ─────────────────────────────────────────
  ctx.strokeStyle = 'rgba(6,3,1,0.60)';
  ctx.lineWidth   = 6;
  for (let x = wallX + 54; x < wallX + WORLD_W; x += 108) {
    if (x < screenLeft - 6 || x > screenRight + 6) continue;
    ctx.beginPath();
    ctx.moveTo(x, wallY);
    ctx.lineTo(x, wallY + wallH);
    ctx.stroke();
  }

  // ── Janelas pequenas (fachada de prédio) ──────────────────────────────────
  const winW   = 18;
  const winH   = 26;
  const winSpX = 80;
  const winSpY = 66;
  for (let wy = wallY + 28; wy < wallY + wallH - 44; wy += winSpY) {
    for (let wx = wallX + 22; wx < wallX + WORLD_W - 20; wx += winSpX) {
      if (wx + winW < screenLeft || wx > screenRight) continue;
      const seed = (Math.floor((wy - wallY) / winSpY) * 7 + Math.floor((wx - wallX) / winSpX) * 13) % 17;
      ctx.fillStyle = seed < 4 ? 'rgba(160,75,15,0.30)' : 'rgba(3,1,0,0.92)';
      ctx.fillRect(wx, wy, winW, winH);
      ctx.strokeStyle = 'rgba(55,28,12,0.80)';
      ctx.lineWidth   = 1;
      ctx.strokeRect(wx, wy, winW, winH);
    }
  }

  // ── Bordas laterais de concreto (fecham a parede) ───────────────────────
  const pillarW = 14;

  // Borda esquerda
  ctx.fillStyle = '#1a0e07';
  ctx.fillRect(wallX, wallY, pillarW, wallH);
  ctx.fillStyle = 'rgba(255,120,60,0.07)';
  ctx.fillRect(wallX + pillarW, wallY, 3, wallH);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(wallX - 2, wallY, 4, wallH);

  // Borda direita
  ctx.fillStyle = '#1a0e07';
  ctx.fillRect(wallX + WORLD_W - pillarW, wallY, pillarW, wallH);
  ctx.fillStyle = 'rgba(255,120,60,0.07)';
  ctx.fillRect(wallX + WORLD_W - pillarW - 3, wallY, 3, wallH);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(wallX + WORLD_W - 2, wallY, 4, wallH);

  // ── Gradiente de sombra no topo ───────────────────────────────────────────
  const topFade = ctx.createLinearGradient(0, wallY, 0, wallY + 120);
  topFade.addColorStop(0, 'rgba(0,0,0,0.75)');
  topFade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topFade;
  ctx.fillRect(wallX, wallY, WORLD_W, 120);
}

// ── CASA POPULAR APÓS A ESCADARIA (x:31700 – x:32300) ──────────────────────
// Laje de concreto (y=100) com parapeitos, caixa d'água, chaminé e antena.
// Horácio cai da escadaria e pousa na laje.
const HOUSE_X1    = 31700;
const HOUSE_W     = 600;
const HOUSE_ROOF_Y = -434;
const HOUSE2_X1   = 32500;

export function drawHouseAfterStaircase(ctx: CanvasRenderingContext2D, camX: number, houseX: number = HOUSE_X1, customRoofY?: number): void {
  const sx = houseX - camX;
  if (sx + HOUSE_W < -60 || sx > CANVAS_W + 60) return;

  const roofY  = customRoofY ?? HOUSE_ROOF_Y;
  const houseH = GROUND_Y - roofY;

  ctx.save();

  // ── Corpo do prédio ──────────────────────────────────────────────────────
  const bodyGrad = ctx.createLinearGradient(sx, roofY, sx + HOUSE_W, roofY);
  bodyGrad.addColorStop(0,    '#1e1810');
  bodyGrad.addColorStop(0.35, '#2c2016');
  bodyGrad.addColorStop(0.65, '#241c12');
  bodyGrad.addColorStop(1,    '#18120c');
  ctx.fillStyle = bodyGrad;
  ctx.fillRect(sx, roofY, HOUSE_W, houseH);

  const lGrad = ctx.createLinearGradient(sx, 0, sx + 22, 0);
  lGrad.addColorStop(0, 'rgba(0,0,0,0.65)');
  lGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lGrad;
  ctx.fillRect(sx, roofY, 22, houseH);

  const rGrad = ctx.createLinearGradient(sx + HOUSE_W - 22, 0, sx + HOUSE_W, 0);
  rGrad.addColorStop(0, 'rgba(0,0,0,0)');
  rGrad.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = rGrad;
  ctx.fillRect(sx + HOUSE_W - 22, roofY, 22, houseH);

  ctx.strokeStyle = 'rgba(0,0,0,0.20)';
  ctx.lineWidth = 1;
  for (let hy = roofY + 16; hy < GROUND_Y; hy += 18) {
    ctx.beginPath();
    ctx.moveTo(sx, hy);
    ctx.lineTo(sx + HOUSE_W, hy);
    ctx.stroke();
  }

  // ── Janelas ──────────────────────────────────────────────────────────────
  const winW = 156, winH = 186, winSpX = 180, winSpY = 282;
  const colCount = Math.floor((HOUSE_W - 24) / winSpX);
  const rowCount = Math.floor((houseH - 100) / winSpY);
  for (let col = 0; col < colCount; col++) {
    const wx = sx + 24 + col * winSpX;
    for (let row = 0; row < rowCount; row++) {
      const wy = roofY + 30 + row * winSpY;
      if (wy + winH > GROUND_Y - 90) continue;
      const seed = (col * 11 + row * 7) % 19;
      ctx.fillStyle = seed < 4 ? 'rgba(150,65,15,0.28)' : 'rgba(4,2,1,0.94)';
      ctx.fillRect(wx, wy, winW, winH);
      ctx.strokeStyle = 'rgba(45,28,12,0.85)';
      ctx.lineWidth = 1;
      ctx.strokeRect(wx, wy, winW, winH);
      ctx.strokeStyle = 'rgba(25,15,6,0.6)';
      ctx.beginPath();
      ctx.moveTo(wx + winW / 2, wy + 2);
      ctx.lineTo(wx + winW / 2, wy + winH - 2);
      ctx.stroke();
    }
  }

  // ── Janelas do térreo (3 janelas na faixa inferior) ─────────────────────
  const lwinW = 76, lwinH = 74;
  const lwinY = GROUND_Y - 164;
  const lwinPositions = [sx + 44, sx + 156, sx + 418];
  for (const lx of lwinPositions) {
    // moldura externa
    ctx.fillStyle = 'rgba(18,12,6,0.92)';
    ctx.fillRect(lx - 4, lwinY - 4, lwinW + 8, lwinH + 8);
    // vidro
    const lseed = Math.round((lx - sx) / 10) % 5;
    ctx.fillStyle = lseed < 1 ? 'rgba(140,55,10,0.26)' : 'rgba(4,2,1,0.93)';
    ctx.fillRect(lx, lwinY, lwinW, lwinH);
    // caixilho vertical
    ctx.strokeStyle = 'rgba(35,20,8,0.80)';
    ctx.lineWidth = 2;
    ctx.strokeRect(lx, lwinY, lwinW, lwinH);
    ctx.beginPath();
    ctx.moveTo(lx + lwinW / 2, lwinY + 3);
    ctx.lineTo(lx + lwinW / 2, lwinY + lwinH - 3);
    ctx.stroke();
    // caixilho horizontal
    ctx.beginPath();
    ctx.moveTo(lx + 3, lwinY + lwinH / 2);
    ctx.lineTo(lx + lwinW - 3, lwinY + lwinH / 2);
    ctx.stroke();
    // pingadeira
    ctx.fillStyle = 'rgba(8,5,2,0.80)';
    ctx.fillRect(lx - 5, lwinY - 6, lwinW + 10, 5);
  }

  // ── Porta ────────────────────────────────────────────────────────────────
  const doorW = 52, doorH = 108;
  const doorX = sx + HOUSE_W / 2 - doorW / 2;
  const doorY = GROUND_Y - doorH;
  // batente / moldura
  ctx.fillStyle = '#1a1108';
  ctx.fillRect(doorX - 6, doorY - 4, doorW + 12, doorH + 4);
  // folha da porta
  ctx.fillStyle = '#100a06';
  ctx.fillRect(doorX, doorY, doorW, doorH);
  // painel superior da porta
  ctx.fillStyle = 'rgba(28,18,8,0.80)';
  ctx.fillRect(doorX + 6, doorY + 8, doorW - 12, 28);
  // painel inferior da porta
  ctx.fillStyle = 'rgba(28,18,8,0.80)';
  ctx.fillRect(doorX + 6, doorY + 46, doorW - 12, doorH - 54);
  // maçaneta
  ctx.fillStyle = '#3a2c18';
  ctx.beginPath();
  ctx.arc(doorX + doorW - 10, doorY + doorH * 0.52, 4, 0, Math.PI * 2);
  ctx.fill();
  // verga
  ctx.fillStyle = '#221810';
  ctx.fillRect(doorX - 4, doorY - 6, doorW + 8, 8);

  // ── Laje (telhado plano / terraço) ───────────────────────────────────────
  ctx.fillStyle = '#28261e';
  ctx.fillRect(sx, roofY, HOUSE_W, 18);
  ctx.fillStyle = '#363228';
  ctx.fillRect(sx, roofY, HOUSE_W, 3);
  const lajeShadow = ctx.createLinearGradient(0, roofY + 18, 0, roofY + 35);
  lajeShadow.addColorStop(0, 'rgba(0,0,0,0.50)');
  lajeShadow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lajeShadow;
  ctx.fillRect(sx, roofY + 18, HOUSE_W, 17);
  // rachaduras
  ctx.strokeStyle = 'rgba(0,0,0,0.38)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(sx + 80, roofY + 4); ctx.lineTo(sx + 112, roofY + 15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx + 380, roofY + 3); ctx.lineTo(sx + 408, roofY + 16); ctx.stroke();

  // ── Parapeitos ───────────────────────────────────────────────────────────
  ctx.fillStyle = '#222018';
  ctx.fillRect(sx, roofY - 28, 14, 28);
  ctx.fillStyle = '#2e2c24';
  ctx.fillRect(sx, roofY - 28, 14, 3);

  ctx.fillStyle = '#222018';
  ctx.fillRect(sx + HOUSE_W - 14, roofY - 28, 14, 28);
  ctx.fillStyle = '#2e2c24';
  ctx.fillRect(sx + HOUSE_W - 14, roofY - 28, 14, 3);


  // ── Chaminé ──────────────────────────────────────────────────────────────
  const chX = sx + 440, chY = roofY - 82, chW = 35, chH = 82;
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(chX, chY, chW, chH);
  ctx.strokeStyle = 'rgba(0,0,0,0.30)';
  ctx.lineWidth = 1;
  for (let by = chY + 8; by < roofY; by += 10) {
    ctx.beginPath(); ctx.moveTo(chX, by); ctx.lineTo(chX + chW, by); ctx.stroke();
  }
  ctx.fillStyle = '#1e1008';
  ctx.fillRect(chX - 4, chY, chW + 8, 7);
  ctx.fillStyle = '#2c1a10';
  ctx.fillRect(chX - 4, chY, chW + 8, 3);

  // ── Antena ───────────────────────────────────────────────────────────────
  const anX = sx + 510;
  ctx.strokeStyle = '#1a1816';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(anX, roofY); ctx.lineTo(anX, roofY - 88); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#252320';
  for (let ai = 0; ai < 5; ai++) {
    const ay = roofY - 18 - ai * 13;
    const aw = 22 - ai * 3;
    ctx.beginPath(); ctx.moveTo(anX - aw, ay); ctx.lineTo(anX + aw, ay); ctx.stroke();
  }

  // ── Grafite ──────────────────────────────────────────────────────────────
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = 'rgba(190,30,18,0.38)';
  ctx.fillText(tr('BRAVUNA'), sx + 55, roofY + 145);
  ctx.font = '13px monospace';
  ctx.fillStyle = 'rgba(210,160,55,0.28)';
  ctx.fillText(tr('ORDEM'), sx + 370, roofY + 210);

  ctx.restore();
}

// ── Muro com envergadura anti-escalada (x:36336) ──────────────────────────
const BWALL_X     = 36336;
const BWALL_Y     = 289;
const BWALL_W     = 28;
const BWALL_H     = GROUND_Y - BWALL_Y; // 121
const BOVERHANG_W = 210;
const BOVERHANG_H = 30;

// ── Prédio final — Horácio some pela porta ──────────────────────────────
const ENDING_BLDG_X      = 36620;
const ENDING_DOOR_OFFSET = 20;   // faixa de parede à esquerda antes da porta
const ENDING_DOOR_W      = 58;   // largura da abertura (≥ PLAYER_W=26 + margem)
const ENDING_DOOR_H      = 120;  // altura da abertura a partir do chão

export function drawEndingBuilding(ctx: CanvasRenderingContext2D, camX: number): void {
  const sx        = ENDING_BLDG_X - camX;
  const doorX     = sx + ENDING_DOOR_OFFSET;
  const doorRightX = doorX + ENDING_DOOR_W;
  const farRightW = 1200;

  if (doorRightX + farRightW < -60 || sx > CANVAS_W + 60) return;

  const floorY   = GROUND_Y;
  const doorTopY = floorY - ENDING_DOOR_H;

  const BRICK_H = 9;
  const MORTAR  = 1;
  const ROW_H   = BRICK_H + MORTAR;
  const BRICK_W = 32;

  function fillBricks(bx: number, bw: number) {
    if (bw <= 0) return;
    ctx.fillStyle = '#1c1712';
    ctx.fillRect(bx, 0, bw, floorY);
    for (let row = 0; row * ROW_H < floorY; row++) {
      const ry  = row * ROW_H;
      const off = (row % 2) * Math.floor(BRICK_W / 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(bx, ry + BRICK_H, bw, MORTAR);
      for (let brickX = bx - off; brickX < bx + bw; brickX += BRICK_W) {
        const bl = Math.max(brickX, bx);
        const br = Math.min(brickX + BRICK_W - 1, bx + bw);
        if (br <= bl) continue;
        ctx.fillStyle = 'rgba(55,44,30,0.28)';
        ctx.fillRect(bl, ry, br - bl, 2);
        if (brickX > bx) {
          ctx.fillStyle = 'rgba(0,0,0,0.38)';
          ctx.fillRect(bl, ry, 1, BRICK_H);
        }
      }
    }
    // sombra lateral esquerda
    const lg = ctx.createLinearGradient(bx, 0, bx + Math.min(18, bw), 0);
    lg.addColorStop(0, 'rgba(0,0,0,0.65)');
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(bx, 0, Math.min(18, bw), floorY);
  }

  ctx.save();

  // Seção esquerda da parede
  fillBricks(sx, ENDING_DOOR_OFFSET);

  // Seção direita (vai até o fim do mundo visível)
  fillBricks(doorRightX, farRightW);

  // Interior escuro da porta
  ctx.fillStyle = '#000';
  ctx.fillRect(doorX, doorTopY, ENDING_DOOR_W, ENDING_DOOR_H);

  // Brilho quente vindo de dentro (luz ambiente do interior)
  const gg = ctx.createLinearGradient(doorX, floorY, doorX, doorTopY);
  gg.addColorStop(0, 'rgba(255,155,55,0.12)');
  gg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(doorX, doorTopY, ENDING_DOOR_W, ENDING_DOOR_H);

  // Verga de concreto (topo da porta)
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(doorX - 4, doorTopY - 8, ENDING_DOOR_W + 8, 10);
  ctx.fillStyle = '#0a0806';
  ctx.fillRect(doorX - 4, doorTopY - 8, ENDING_DOOR_W + 8, 2);

  // Ombreiras verticais
  ctx.fillStyle = '#161210';
  ctx.fillRect(doorX - 3, doorTopY, 4, ENDING_DOOR_H);
  ctx.fillRect(doorRightX - 1, doorTopY, 4, ENDING_DOOR_H);

  // Friso superior do prédio
  ctx.fillStyle = '#0a0806';
  ctx.fillRect(sx, 0, ENDING_DOOR_OFFSET, 4);
  ctx.fillRect(doorRightX, 0, farRightW, 4);

  ctx.restore();
}

export function drawBlockingWall(
  ctx: CanvasRenderingContext2D,
  camX: number,
  wx = BWALL_X,
  wy = BWALL_Y,
  ww = BWALL_W,
  wh = BWALL_H,
): void {
  const sx = wx - camX;
  if (sx + ww + BOVERHANG_W < -60 || sx > CANVAS_W + 60) return;

  ctx.save();

  // ── Helpers de tijolo ─────────────────────────────────────────────────
  const BRICK_H  = 9;
  const MORTAR   = 1;
  const ROW_H    = BRICK_H + MORTAR;

  function drawBrickWall(
    x: number, y: number, w: number, h: number,
    brickW: number, baseColor: string, lightColor: string
  ) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(x, y, w, h);
    for (let row = 0; y + row * ROW_H < y + h; row++) {
      const ry = y + row * ROW_H;
      const offset = (row % 2) * (brickW / 2);
      // linhas de argamassa horizontal
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(x, ry + BRICK_H, w, MORTAR);
      // tijolos individuais: lado esquerdo claro + direito escuro + divisores verticais
      for (let bx = x - offset; bx < x + w; bx += brickW) {
        const bLeft  = Math.max(bx, x);
        const bRight = Math.min(bx + brickW - 1, x + w);
        if (bRight <= bLeft) continue;
        // topo do tijolo (highlight)
        ctx.fillStyle = lightColor;
        ctx.fillRect(bLeft, ry, bRight - bLeft, 2);
        // divisor vertical (argamassa)
        if (bx > x) {
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.fillRect(bLeft, ry, 1, BRICK_H);
        }
      }
    }
  }

  // ── Corpo do muro (vertical) — usa dimensões reais da plataforma ─────
  drawBrickWall(sx, wy, ww, wh, ww + 1, '#23201a', 'rgba(80,68,50,0.35)');

  // sombra lateral esquerda
  const lsh = ctx.createLinearGradient(sx, 0, sx + 9, 0);
  lsh.addColorStop(0, 'rgba(0,0,0,0.60)');
  lsh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = lsh;
  ctx.fillRect(sx, wy, 9, wh);

  // ── Topo do muro: bordão de concreto ────────────────────────────────
  ctx.fillStyle = '#0f0c08';
  ctx.fillRect(sx - 2, wy - 4, ww + 4, 6);

  ctx.restore();
}
