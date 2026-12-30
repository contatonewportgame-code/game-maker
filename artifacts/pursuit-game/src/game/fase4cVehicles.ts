// ── Veículos 2.5D em perspectiva real para a Fase 4 ('Sem Volta') ────────────
// Extruda os sprites traseiros pixel art (carro, taxi, onibus) para frente na
// pista pseudo-3D com projeção perspectiva exata (1/z): lateral em diagonal,
// teto/capô (com back-face culling automático), janelas, portas, rodas girando,
// sombra trapezoidal no asfalto e facho de farol dianteiro.

export type VehicleKind = 'carro' | 'taxi' | 'onibus';

// Comprimento real no mundo (unidades da pista; SEG = 200)
export const VEHICLE_LENGTH: Record<VehicleKind, number> = {
  carro: 400,
  taxi: 380,
  onibus: 1020,
};

export interface Vehicle3DParams {
  kind: VehicleKind;
  rx: number;       // centro X da traseira na tela
  ry: number;       // base Y (asfalto) da traseira na tela
  rw: number;       // largura renderizada da traseira
  rh: number;       // altura renderizada da traseira
  fx: number;       // centro X da frente na tela
  fy: number;       // base Y (asfalto) da frente na tela
  fw: number;       // largura renderizada da frente
  fh: number;       // altura renderizada da frente
  zRatio: number;   // rearScale / frontScale (>= 1) para interpolação 1/z exata
  clipY: number;    // crista de ladeira (0 = sem clip)
  alpha: number;    // fade de horizonte / passagem
  carZ: number;     // posição z do veículo (anima giro das rodas)
  canvasW: number;
}

function fillQuad(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  x3: number, y3: number,
  x4: number, y4: number,
  color: string | CanvasGradient,
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

function strokeSeg(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  color: string,
  width: number,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/**
 * Desenha a sombra 3D, facho do farol dianteiro, teto/capô e lateral em
 * perspectiva do veículo. Deve ser chamado ANTES de desenhar o sprite traseiro
 * (drawSpr), para que a traseira pixel art feche perfeitamente o volume na frente.
 */
export function drawVehicle3DBody(
  ctx: CanvasRenderingContext2D,
  p: Vehicle3DParams,
): void {
  if (p.alpha <= 0.01 || p.rw < 3) return;
  const { kind, rx, ry, rw, rh, fx, fy, fw, fh, clipY, alpha, carZ, canvasW } = p;
  const zRatio = Math.max(1.01, p.zRatio);

  // Projeção perspectiva exata ao longo do comprimento t ∈ [0..1] (0=traseira, 1=frente)
  const pt = (t: number, xHalfFrac: number, yBotFrac: number): [number, number] => {
    const u = (t * zRatio) / (1 + t * (zRatio - 1));
    const cx = rx + (fx - rx) * u;
    const cy = ry + (fy - ry) * u;
    const w = rw + (fw - rw) * u;
    const h = rh + (fh - rh) * u;
    return [cx + xHalfFrac * w, cy - yBotFrac * h];
  };

  // Qual lateral está visível para a câmera?
  const dxCenter = fx - rx;
  const sideVis = Math.abs(dxCenter) > Math.max(0.8, rw * 0.012);
  const sideSign = dxCenter < 0 ? -1 : 1; // -1 = lateral esquerda, +1 = lateral direita
  const detail = rw > 26;

  ctx.save();
  if (clipY > 0) {
    ctx.beginPath();
    ctx.rect(0, 0, canvasW, clipY);
    ctx.clip();
  }
  ctx.globalAlpha = alpha;

  // ── 1. Sombra trapezoidal 3D cobrindo todo o comprimento do veículo no asfalto ──
  const shHalf = kind === 'onibus' ? 0.48 : 0.50;
  const [srL, syR] = pt(0, -shHalf, 0);
  const [srR] = pt(0, shHalf, 0);
  const [sfL, syF] = pt(1.02, -shHalf, 0);
  const [sfR] = pt(1.02, shHalf, 0);
  fillQuad(ctx, srL, syR + 2, srR, syR + 2, sfR, syF + 1, sfL, syF + 1, 'rgba(0,0,0,0.48)');

  // ── 2. Facho suave do farol dianteiro iluminando o asfalto à frente do veículo ──
  if (rw > 14 && fy < ry) {
    const [hl1x, hl1y] = pt(1.0, -0.34, 0.02);
    const [hl2x, hl2y] = pt(1.0, 0.34, 0.02);
    const farScale = Math.max(0.25, fw / Math.max(1, rw));
    const beamDy = Math.min(26, (ry - fy) * 0.55);
    const beamSpread = fw * 0.46;
    const bx = fx + (fx - rx) * 0.38 * farScale;
    const by = fy - beamDy;
    const hg = ctx.createLinearGradient(0, fy, 0, by);
    const warm = kind === 'carro' ? 'rgba(195,225,255,' : 'rgba(255,224,154,';
    hg.addColorStop(0, `${warm}0.24)`);
    hg.addColorStop(1, `${warm}0)`);
    fillQuad(ctx, hl1x, hl1y, hl2x, hl2y, bx + beamSpread, by, bx - beamSpread, by, hg);
  }

  // Helper para desenhar roda elíptica em perspectiva com aro metálico noturno girando
  const drawWheel = (tCenter: number, tRad: number, yCenter: number, yRad: number, rimColor: string) => {
    const xFace = sideSign * (kind === 'onibus' ? 0.436 : 0.460);
    const [wx, wy] = pt(tCenter, xFace, yCenter);
    const [wBackX] = pt(tCenter - tRad, xFace, yCenter);
    const [wFrontX] = pt(tCenter + tRad, xFace, yCenter);
    const [, wyTop] = pt(tCenter, xFace, yCenter + yRad);
    const [, wyBot] = pt(tCenter, xFace, Math.max(0, yCenter - yRad));
    const rxW = Math.max(1.2, Math.abs(wFrontX - wBackX) * 0.5);
    const ryW = Math.max(2.0, Math.abs(wyBot - wyTop) * 0.5);
    // caixa de roda escura
    ctx.fillStyle = '#04060b';
    ctx.beginPath();
    ctx.ellipse(wx, wy, rxW * 1.20, ryW * 1.14, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // pneu de borracha
    ctx.fillStyle = '#0b0d14';
    ctx.beginPath();
    ctx.ellipse(wx, wy, rxW, ryW, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(55,66,88,0.45)';
    ctx.lineWidth = Math.max(0.8, rw * 0.007);
    ctx.stroke();
    // aro metálico escurecido à noite + raios girando conforme carZ
    if (rxW > 2.2) {
      ctx.fillStyle = rimColor;
      ctx.beginPath();
      ctx.ellipse(wx, wy, rxW * 0.52, ryW * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111520';
      ctx.beginPath();
      ctx.ellipse(wx, wy, rxW * 0.22, ryW * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      if (rxW > 4.2) {
        const ang = (carZ * 0.018) % (Math.PI * 2);
        ctx.strokeStyle = 'rgba(185,202,225,0.52)';
        ctx.lineWidth = Math.max(0.8, rxW * 0.12);
        for (let k = 0; k < 3; k++) {
          const a = ang + (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(wx + Math.cos(a) * rxW * 0.48, wy + Math.sin(a) * ryW * 0.48);
          ctx.lineTo(wx - Math.cos(a) * rxW * 0.48, wy - Math.sin(a) * ryW * 0.48);
          ctx.stroke();
        }
      }
    }
  };

  if (kind === 'onibus') {
    // ── ÔNIBUS URBANO DE CINÉRIA (azul-petróleo escuro, 5 janelas iluminadas, ar no teto) ──
    const xBody = 0.432;
    const xRoof = 0.382;
    const yFloor = 0.105;
    const yBelt = 0.52;
    const yTop = 0.915;

    // Teto (back-face culling automático)
    const [rtL, rtLY] = pt(0, -xRoof, yTop);
    const [rtR, rtRY] = pt(0, xRoof, yTop);
    const [ftL, ftLY] = pt(1, -xRoof, yTop);
    const [ftR, ftRY] = pt(1, xRoof, yTop);
    if (ftLY < rtLY) {
      fillQuad(ctx, rtL, rtLY, rtR, rtRY, ftR, ftRY, ftL, ftLY, '#2b405a');
      const [ac1x, ac1y] = pt(0.08, -0.24, 0.985);
      const [ac2x, ac2y] = pt(0.08, 0.24, 0.985);
      const [ac3x, ac3y] = pt(0.74, 0.24, 0.985);
      const [ac4x, ac4y] = pt(0.74, -0.24, 0.985);
      fillQuad(ctx, ac1x, ac1y, ac2x, ac2y, ac3x, ac3y, ac4x, ac4y, '#647aa0');
      if (sideVis) {
        const [as1x, as1y] = pt(0.08, sideSign * 0.24, yTop);
        const [as2x, as2y] = pt(0.74, sideSign * 0.24, yTop);
        const [as3x, as3y] = pt(0.74, sideSign * 0.24, 0.985);
        const [as4x, as4y] = pt(0.08, sideSign * 0.24, 0.985);
        fillQuad(ctx, as1x, as1y, as2x, as2y, as3x, as3y, as4x, as4y, '#3a4e6e');
      }
    }

    // Lateral comprida do ônibus
    if (sideVis) {
      const lit = sideSign < 0;
      const [b1x, b1y] = pt(0, sideSign * xBody, yFloor);
      const [b2x, b2y] = pt(1, sideSign * xBody, yFloor);
      const [b3x, b3y] = pt(1, sideSign * xBody, yBelt);
      const [b4x, b4y] = pt(0, sideSign * xBody, yBelt);
      const bg = ctx.createLinearGradient(0, b4y, 0, b1y);
      bg.addColorStop(0, lit ? '#1a455c' : '#133447');
      bg.addColorStop(0.65, lit ? '#123142' : '#0d2534');
      bg.addColorStop(1, '#081823');
      fillQuad(ctx, b1x, b1y, b2x, b2y, b3x, b3y, b4x, b4y, bg);

      // saia inferior escura
      const [s1x, s1y] = pt(0, sideSign * xBody, yFloor);
      const [s2x, s2y] = pt(1, sideSign * xBody, yFloor);
      const [s3x, s3y] = pt(1, sideSign * xBody, 0.19);
      const [s4x, s4y] = pt(0, sideSign * xBody, 0.19);
      fillQuad(ctx, s1x, s1y, s2x, s2y, s3x, s3y, s4x, s4y, '#091822');

      // faixa metálica/neon na linha de cintura
      const [m1x, m1y] = pt(0, sideSign * xBody, 0.48);
      const [m2x, m2y] = pt(1, sideSign * xBody, 0.48);
      const [m3x, m3y] = pt(1, sideSign * xBody, 0.525);
      const [m4x, m4y] = pt(0, sideSign * xBody, 0.525);
      fillQuad(ctx, m1x, m1y, m2x, m2y, m3x, m3y, m4x, m4y, lit ? '#2b617a' : '#214d63');

      // faixa superior (janelas)
      const [u1x, u1y] = pt(0, sideSign * xBody, yBelt);
      const [u2x, u2y] = pt(1, sideSign * xBody, yBelt);
      const [u3x, u3y] = pt(1, sideSign * xRoof, yTop);
      const [u4x, u4y] = pt(0, sideSign * xRoof, yTop);
      fillQuad(ctx, u1x, u1y, u2x, u2y, u3x, u3y, u4x, u4y, lit ? '#133144' : '#0d2534');

      // 5 janelas panorâmicas com brilho interno suave noturno + reflexo de vidro
      const bays: [number, number][] = [
        [0.06, 0.21], [0.24, 0.39], [0.42, 0.57], [0.60, 0.75], [0.79, 0.94],
      ];
      for (let i = 0; i < bays.length; i++) {
        const [t0, t1] = bays[i];
        const isDoor = i === 4;
        const wyBot = isDoor ? 0.22 : 0.56;
        const wyTop = 0.855;
        const xBot = isDoor ? xBody : xBody * 0.992;
        const xTop = xRoof * 1.035;
        const [w1x, w1y] = pt(t0, sideSign * xBot, wyBot);
        const [w2x, w2y] = pt(t1, sideSign * xBot, wyBot);
        const [w3x, w3y] = pt(t1, sideSign * xTop, wyTop);
        const [w4x, w4y] = pt(t0, sideSign * xTop, wyTop);
        fillQuad(ctx, w1x, w1y, w2x, w2y, w3x, w3y, w4x, w4y, '#071420');
        const [g1x, g1y] = pt(t0 + 0.012, sideSign * xBot, wyBot + 0.03);
        const [g2x, g2y] = pt(t1 - 0.012, sideSign * xBot, wyBot + 0.03);
        const [g3x, g3y] = pt(t1 - 0.012, sideSign * xTop, wyTop - 0.02);
        const [g4x, g4y] = pt(t0 + 0.012, sideSign * xTop, wyTop - 0.02);
        fillQuad(ctx, g1x, g1y, g2x, g2y, g3x, g3y, g4x, g4y,
          isDoor ? 'rgba(95,185,220,0.22)' : 'rgba(225,185,112,0.20)');
        if (detail) {
          const [r1x, r1y] = pt(t0 + 0.025, sideSign * xBot, wyBot + 0.06);
          const [r2x, r2y] = pt(t0 + 0.06, sideSign * xTop, wyTop - 0.03);
          strokeSeg(ctx, r1x, r1y, r2x, r2y, 'rgba(150,220,255,0.20)', Math.max(1, rw * 0.012));
        }
      }

      strokeSeg(ctx, b1x, b1y, b2x, b2y, 'rgba(4,8,16,0.75)', 1.2);
      strokeSeg(ctx, u3x, u3y, u4x, u4y, 'rgba(120,175,210,0.45)', 1.0);
      strokeSeg(ctx, b2x, b2y, u3x, u3y, 'rgba(4,8,16,0.75)', 1.2);

      // quina da lanterna traseira + farol dianteiro + marcadores âmbar
      const [tl1x, tl1y] = pt(0, sideSign * xBody, 0.21);
      const [tl2x, tl2y] = pt(0.022, sideSign * xBody, 0.21);
      const [tl3x, tl3y] = pt(0.022, sideSign * xBody, 0.39);
      const [tl4x, tl4y] = pt(0, sideSign * xBody, 0.39);
      fillQuad(ctx, tl1x, tl1y, tl2x, tl2y, tl3x, tl3y, tl4x, tl4y, '#c8201c');

      const [hl1x, hl1y] = pt(0.96, sideSign * xBody, 0.22);
      const [hl2x, hl2y] = pt(1.0, sideSign * xBody, 0.22);
      const [hl3x, hl3y] = pt(1.0, sideSign * xBody, 0.34);
      const [hl4x, hl4y] = pt(0.96, sideSign * xBody, 0.34);
      fillQuad(ctx, hl1x, hl1y, hl2x, hl2y, hl3x, hl3y, hl4x, hl4y, '#ffe89c');

      if (detail) {
        for (const mt of [0.11, 0.48, 0.87]) {
          const [mx, my] = pt(mt, sideSign * xBody, 0.16);
          ctx.fillStyle = '#ff9824';
          ctx.fillRect(mx - 1.5, my - 1.5, 3, 2.5);
        }
      }

      drawWheel(0.22, 0.082, 0.125, 0.125, '#4c5b70');
      drawWheel(0.79, 0.082, 0.125, 0.125, '#4c5b70');
    }
  } else {
    // ── CARRO (sedan azul-noite) e TÁXI (sedan amarelo com faixa quadriculada) ──
    const isTaxi = kind === 'taxi';
    const xBody = isTaxi ? 0.454 : 0.458;
    const xRoof = isTaxi ? 0.302 : 0.292;
    const yFloor = isTaxi ? 0.145 : 0.135;
    const yBelt = isTaxi ? 0.585 : 0.600;
    const yNose = isTaxi ? 0.500 : 0.510;
    const yRoof = isTaxi ? 0.858 : 0.932;

    const colBodyTop = isTaxi ? '#e09518' : '#1f2c52';
    const colBodyMid = isTaxi ? '#bd760e' : '#131c38';
    const colBodyLow = isTaxi ? '#7a4908' : '#090e1d';
    const colShoulder = isTaxi ? '#f4be3a' : '#2f4378';
    const colRoof = isTaxi ? '#dfa01e' : '#1d2b50';
    const colHood = isTaxi ? '#cf8812' : '#162142';

    // Superfícies superiores contínuas a partir de t=0 (encaixe 100% rente ao sprite traseiro)
    const [rf1x, rf1y] = pt(0.0, -xRoof, yRoof);
    const [rf2x, rf2y] = pt(0.0, xRoof, yRoof);
    const [rf3x, rf3y] = pt(0.56, xRoof, yRoof);
    const [rf4x, rf4y] = pt(0.56, -xRoof, yRoof);
    if (rf4y < rf1y) {
      fillQuad(ctx, rf1x, rf1y, rf2x, rf2y, rf3x, rf3y, rf4x, rf4y, colRoof);
      const [rg1x, rg1y] = pt(0.06, -xRoof * 0.72, yRoof);
      const [rg2x, rg2y] = pt(0.06, xRoof * 0.72, yRoof);
      const [rg3x, rg3y] = pt(0.52, xRoof * 0.72, yRoof);
      const [rg4x, rg4y] = pt(0.52, -xRoof * 0.72, yRoof);
      fillQuad(ctx, rg1x, rg1y, rg2x, rg2y, rg3x, rg3y, rg4x, rg4y,
        isTaxi ? 'rgba(255,235,140,0.20)' : 'rgba(130,170,255,0.14)');
    }

    // Para-brisa dianteiro + capô inclinado até o bico frontal
    const [ws1x, ws1y] = pt(0.56, -xRoof, yRoof);
    const [ws2x, ws2y] = pt(0.56, xRoof, yRoof);
    const [ws3x, ws3y] = pt(0.71, xBody * 0.94, yBelt);
    const [ws4x, ws4y] = pt(0.71, -xBody * 0.94, yBelt);
    if (ws4y < ws1y + 18) {
      fillQuad(ctx, ws1x, ws1y, ws2x, ws2y, ws3x, ws3y, ws4x, ws4y, '#0c1528');
    }
    const [hd1x, hd1y] = pt(0.71, -xBody * 0.94, yBelt);
    const [hd2x, hd2y] = pt(0.71, xBody * 0.94, yBelt);
    const [hd3x, hd3y] = pt(1.0, xBody * 0.90, yNose);
    const [hd4x, hd4y] = pt(1.0, -xBody * 0.90, yNose);
    if (hd4y < hd1y + 8) {
      fillQuad(ctx, hd1x, hd1y, hd2x, hd2y, hd3x, hd3y, hd4x, hd4y, colHood);
    }

    // Lateral em perspectiva do sedan / táxi
    if (sideVis) {
      const lit = sideSign < 0;
      const [f1x, f1y] = pt(0.0, sideSign * xBody, yFloor);
      const [f2x, f2y] = pt(1.0, sideSign * xBody, yFloor);
      const [f3x, f3y] = pt(1.0, sideSign * xBody * 0.96, yNose);
      const [f4x, f4y] = pt(0.71, sideSign * xBody, yBelt);
      const [f5x, f5y] = pt(0.0, sideSign * xBody, yBelt);
      const fg = ctx.createLinearGradient(0, f5y, 0, f1y);
      fg.addColorStop(0, lit ? colBodyTop : colBodyMid);
      fg.addColorStop(0.55, lit ? colBodyMid : colBodyLow);
      fg.addColorStop(1, colBodyLow);
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(f1x, f1y);
      ctx.lineTo(f2x, f2y);
      ctx.lineTo(f3x, f3y);
      ctx.lineTo(f4x, f4y);
      ctx.lineTo(f5x, f5y);
      ctx.closePath();
      ctx.fill();

      // faixa de ombro (brilho metálico na linha de cintura)
      const [sh1x, sh1y] = pt(0.0, sideSign * xBody, yBelt - 0.065);
      const [sh2x, sh2y] = pt(0.98, sideSign * xBody * 0.97, yNose - 0.035);
      const [sh3x, sh3y] = pt(1.0, sideSign * xBody * 0.96, yNose);
      const [sh4x, sh4y] = pt(0.71, sideSign * xBody, yBelt);
      const [sh5x, sh5y] = pt(0.0, sideSign * xBody, yBelt);
      ctx.fillStyle = colShoulder;
      ctx.beginPath();
      ctx.moveTo(sh1x, sh1y);
      ctx.lineTo(sh2x, sh2y);
      ctx.lineTo(sh3x, sh3y);
      ctx.lineTo(sh4x, sh4y);
      ctx.lineTo(sh5x, sh5y);
      ctx.closePath();
      ctx.fill();

      // friso de borracha preto + faixa quadriculada do táxi
      if (isTaxi) {
        const [rb1x, rb1y] = pt(0.0, sideSign * xBody, 0.27);
        const [rb2x, rb2y] = pt(1.0, sideSign * xBody, 0.27);
        const [rb3x, rb3y] = pt(1.0, sideSign * xBody, 0.325);
        const [rb4x, rb4y] = pt(0.0, sideSign * xBody, 0.325);
        fillQuad(ctx, rb1x, rb1y, rb2x, rb2y, rb3x, rb3y, rb4x, rb4y, '#181620');
        if (detail) {
          const steps = 8;
          for (let k = 0; k < steps; k++) {
            const t0 = 0.08 + (k / steps) * 0.72;
            const t1 = 0.08 + ((k + 1) / steps) * 0.72;
            const [c1x, c1y] = pt(t0, sideSign * xBody, 0.435);
            const [c2x, c2y] = pt(t1, sideSign * xBody, 0.435);
            const [c3x, c3y] = pt(t1, sideSign * xBody, 0.48);
            const [c4x, c4y] = pt(t0, sideSign * xBody, 0.48);
            fillQuad(ctx, c1x, c1y, c2x, c2y, c3x, c3y, c4x, c4y, k % 2 === 0 ? '#141418' : '#ffe892');
          }
        }
      }

      // cabine inclinada conectando a traseira (t=0) rente ao teto (sem nenhum vão!)
      const [cb1x, cb1y] = pt(0.0, sideSign * xBody * 0.96, yBelt);
      const [cb2x, cb2y] = pt(0.71, sideSign * xBody * 0.96, yBelt);
      const [cb3x, cb3y] = pt(0.56, sideSign * xRoof, yRoof);
      const [cb4x, cb4y] = pt(0.0, sideSign * xRoof, yRoof);
      fillQuad(ctx, cb1x, cb1y, cb2x, cb2y, cb3x, cb3y, cb4x, cb4y, lit ? colRoof : colBodyMid);

      // janelas laterais traseira e dianteira com coluna B escura
      const winPairs: [number, number, number, number][] = [
        [0.10, 0.38, 0.13, 0.38], // janela traseira
        [0.42, 0.66, 0.42, 0.54], // janela dianteira
      ];
      for (const [tb0, tb1, tt0, tt1] of winPairs) {
        const [w1x, w1y] = pt(tb0, sideSign * (xBody * 0.94), yBelt + 0.025);
        const [w2x, w2y] = pt(tb1, sideSign * (xBody * 0.94), yBelt + 0.025);
        const [w3x, w3y] = pt(tt1, sideSign * (xRoof * 1.06), yRoof - 0.035);
        const [w4x, w4y] = pt(tt0, sideSign * (xRoof * 1.06), yRoof - 0.035);
        fillQuad(ctx, w1x, w1y, w2x, w2y, w3x, w3y, w4x, w4y, '#0a1224');
        const [g1x, g1y] = pt(tb0 + 0.03, sideSign * (xBody * 0.94), yBelt + 0.06);
        const [g2x, g2y] = pt(tt0 + 0.06, sideSign * (xRoof * 1.06), yRoof - 0.05);
        strokeSeg(ctx, g1x, g1y, g2x, g2y, 'rgba(130,195,255,0.28)', Math.max(1, rw * 0.011));
      }

      // vincos das portas + quina discreta da lanterna + farol dianteiro
      if (detail) {
        for (const dtDoor of [0.40, 0.67]) {
          const [d1x, d1y] = pt(dtDoor, sideSign * xBody, yFloor + 0.08);
          const [d2x, d2y] = pt(dtDoor, sideSign * xBody, yBelt - 0.02);
          strokeSeg(ctx, d1x, d1y, d2x, d2y, 'rgba(4,8,18,0.55)', 1.0);
        }
        // quina fina da lanterna traseira contornando a lateral
        const [tl1x, tl1y] = pt(0.0, sideSign * xBody, yBelt - 0.10);
        const [tl2x, tl2y] = pt(0.065, sideSign * xBody, yBelt - 0.095);
        const [tl3x, tl3y] = pt(0.065, sideSign * xBody, yBelt - 0.035);
        const [tl4x, tl4y] = pt(0.0, sideSign * xBody, yBelt - 0.03);
        fillQuad(ctx, tl1x, tl1y, tl2x, tl2y, tl3x, tl3y, tl4x, tl4y, '#b8201e');

        const [hl1x, hl1y] = pt(0.91, sideSign * xBody * 0.97, yNose - 0.10);
        const [hl2x, hl2y] = pt(1.0, sideSign * xBody * 0.96, yNose - 0.10);
        const [hl3x, hl3y] = pt(1.0, sideSign * xBody * 0.96, yNose - 0.02);
        const [hl4x, hl4y] = pt(0.91, sideSign * xBody * 0.97, yNose - 0.02);
        fillQuad(ctx, hl1x, hl1y, hl2x, hl2y, hl3x, hl3y, hl4x, hl4y, isTaxi ? '#ffe89a' : '#d8f0ff');
      }

      strokeSeg(ctx, f1x, f1y, f2x, f2y, 'rgba(4,7,14,0.75)', 1.1);
      strokeSeg(ctx, f2x, f2y, f3x, f3y, 'rgba(4,7,14,0.75)', 1.1);
      strokeSeg(ctx, cb4x, cb4y, cb3x, cb3y, isTaxi ? 'rgba(255,220,115,0.45)' : 'rgba(110,145,215,0.38)', 1.0);

      // duas rodas em perspectiva bem posicionadas na carroceria
      drawWheel(0.26, 0.12, 0.14, 0.14, isTaxi ? '#566072' : '#647692');
      drawWheel(0.79, 0.12, 0.14, 0.14, isTaxi ? '#566072' : '#647692');
    }
  }

  ctx.restore();
}
