// ── Cenário Cyberpunk Industrial de Cinéria (Fase 4 — Road Rash) ──────────
// Texturas em pixel art pré-renderizadas em canvas offscreen uma única vez
// (leve a 60 fps, recorte exato no horizonte/cristas e sem cintilação ao longe):
// - Céu poluído em 3 camadas de parallax com megaestruturas, chaminés, guindastes,
//   letreiros neon distantes, fumaça orgânica e holofotes varrendo a noite.
// - 12 props de beira detalhados (fábricas, galpões, megatorre neon, outdoors
//   com letreiros pixel art, totem holográfico, chaminé, silo/caixa d'água,
//   torre de vigilância com holofote, contêineres empilhados, mureta/cerca,
//   postes industriais com cone de luz sobre a pista).
// - Pórticos de leitor de placa com feixes de scanner e viadutos/cabos aéreos.
// Sem chuva: foco no asfalto molhado refletindo neon e lanternas.

export const NEON_ROSA = '#ff2a8a';
export const NEON_CIANO = '#18e6ff';
export const NEON_AMBAR = '#ffaa33';
export const NEON_ROXO = '#a84dff';

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// ── Fonte pixel art 3×5 p/ letreiros neon legíveis nos outdoors ──────────
const PIXEL_FONT: Record<string, string[]> = {
  A: ['010', '101', '111', '101', '101'],
  B: ['110', '101', '110', '101', '110'],
  C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'],
  E: ['111', '100', '110', '100', '111'],
  F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'],
  H: ['101', '101', '111', '101', '101'],
  I: ['111', '010', '010', '010', '111'],
  K: ['101', '110', '100', '110', '101'],
  L: ['100', '100', '100', '100', '111'],
  M: ['101', '111', '111', '101', '101'],
  N: ['110', '101', '101', '101', '101'],
  O: ['010', '101', '101', '101', '010'],
  P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'],
  S: ['011', '100', '010', '001', '110'],
  T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'],
  V: ['101', '101', '101', '101', '010'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  Z: ['111', '001', '010', '100', '111'],
  '0': ['111', '101', '101', '101', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '7': ['111', '001', '010', '010', '010'],
  '9': ['111', '101', '111', '001', '111'],
  '-': ['000', '000', '111', '000', '000'],
  '/': ['001', '001', '010', '100', '100'],
  ' ': ['000', '000', '000', '000', '000'],
};

function drawPixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number,
  px: number, color: string, glowColor?: string): void {
  const step = px * 4;
  if (glowColor) {
    ctx.save();
    ctx.fillStyle = glowColor;
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < text.length; i++) {
      const g = PIXEL_FONT[text[i].toUpperCase()];
      if (!g) continue;
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (g[r][c] === '1') {
            ctx.fillRect(x + i * step + c * px - 1, y + r * px - 1, px + 2, px + 2);
          }
        }
      }
    }
    ctx.restore();
  }
  ctx.fillStyle = color;
  for (let i = 0; i < text.length; i++) {
    const g = PIXEL_FONT[text[i].toUpperCase()];
    if (!g) continue;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        if (g[r][c] === '1') {
          ctx.fillRect(x + i * step + c * px, y + r * px, px, px);
        }
      }
    }
  }
}

// ── Utilitários de pixel art p/ texturas offscreen ───────────────────────
function mkCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string): void {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function ditherRust(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number,
  seed: number, col = 'rgba(138,66,34,0.55)'): void {
  ctx.fillStyle = col;
  for (let i = 0; i < Math.floor(w * 0.25); i++) {
    const rx = Math.round(x + hash(seed + i * 19) * (w - 3));
    const ry = Math.round(y + hash(seed + i * 31) * (h * 0.35));
    const rh = Math.round(4 + hash(seed + i * 47) * (h * 0.55));
    const rw = 2 + Math.floor(hash(seed + i * 11) * 3);
    ctx.fillRect(rx, ry, rw, Math.min(rh, y + h - ry));
    // pontilhado de ferrugem na ponta
    if (ry + rh < y + h - 2) {
      ctx.fillRect(rx, ry + rh, 1, 2);
      ctx.fillRect(rx + rw - 1, ry + rh + 1, 1, 2);
    }
  }
}

function hazardStripes(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  r(ctx, x, y, w, h, '#19181f');
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#d49a26';
  for (let sx = -h; sx < w + h; sx += 8) {
    ctx.beginPath();
    ctx.moveTo(x + sx, y + h);
    ctx.lineTo(x + sx + 4, y + h);
    ctx.lineTo(x + sx + 4 + h, y);
    ctx.lineTo(x + sx + h, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function neonRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number,
  color: string, thickness = 2): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = thickness + 5;
  ctx.strokeRect(x, y, w, h);
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = thickness + 2;
  ctx.strokeRect(x, y, w, h);
  ctx.globalAlpha = 1;
  ctx.lineWidth = thickness;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = '#ffffff';
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = Math.max(1, thickness - 1);
  ctx.strokeRect(x, y, w, h);
  ctx.restore();
}

function neonBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number,
  color: string): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.22;
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.globalAlpha = 0.65;
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.globalAlpha = 1;
  ctx.fillRect(x, y, w, h);
  if (w >= 3 && h >= 2) {
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x + 1, y, Math.max(1, w - 2), Math.max(1, h - 1));
  }
  ctx.restore();
}

function drawIndustrialWindows(ctx: CanvasRenderingContext2D, x: number, y: number,
  cols: number, rows: number, cw: number, ch: number, gx: number, gy: number, seed: number): void {
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const h = hash(seed + row * 29 + col * 13);
      const wx = x + col * gx;
      const wy = y + row * gy;
      // moldura escura
      r(ctx, wx - 1, wy - 1, cw + 2, ch + 2, '#0c0d14');
      if (h > 0.78) {
        // luz quente de sódio/oficina
        r(ctx, wx, wy, cw, ch, '#f5b858');
        r(ctx, wx, wy, cw, Math.max(1, ch * 0.35), '#ffe4a8');
      } else if (h > 0.64) {
        // luz fria fluorescente/ciano
        r(ctx, wx, wy, cw, ch, '#4cb8d4');
        r(ctx, wx, wy, cw, Math.max(1, ch * 0.3), '#b4f4ff');
      } else if (h > 0.48) {
        // vidro escuro refletindo o céu
        r(ctx, wx, wy, cw, ch, '#181c2c');
        r(ctx, wx, wy, cw, Math.max(1, ch * 0.25), '#2a324a');
      } else {
        r(ctx, wx, wy, cw, ch, '#0f111a');
      }
    }
  }
}

// ── Construção dos 12 sprites de beira em pixel art ──────────────────────
function buildFabrica(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(168, 136);
  // 2 chaminés metálicas ao fundo
  for (const cx of [28, 126]) {
    ctx.fillStyle = '#26212a';
    ctx.beginPath();
    ctx.moveTo(cx - 6, 12); ctx.lineTo(cx + 6, 12);
    ctx.lineTo(cx + 9, 64); ctx.lineTo(cx - 9, 64);
    ctx.closePath(); ctx.fill();
    r(ctx, cx - 2, 12, 4, 52, '#352f3d');
    r(ctx, cx - 8, 8, 16, 5, '#3b2c2a');
    r(ctx, cx - 7, 22, 14, 4, '#a64d2b');
    r(ctx, cx - 8, 36, 16, 3, '#17141d');
  }
  // telhado dente-de-serra com claraboias iluminadas
  for (let i = 0; i < 4; i++) {
    const x0 = 6 + i * 39;
    ctx.fillStyle = '#1b1824';
    ctx.beginPath();
    ctx.moveTo(x0, 56); ctx.lineTo(x0 + 28, 36); ctx.lineTo(x0 + 39, 56);
    ctx.closePath(); ctx.fill();
    // claraboia fria no recorte
    ctx.fillStyle = i % 2 === 0 ? 'rgba(60,210,245,0.45)' : 'rgba(255,180,85,0.35)';
    ctx.beginPath();
    ctx.moveTo(x0 + 28, 38); ctx.lineTo(x0 + 36, 54); ctx.lineTo(x0 + 28, 54);
    ctx.closePath(); ctx.fill();
  }
  // corpo principal da fábrica
  r(ctx, 4, 56, 160, 80, '#27232f');
  r(ctx, 4, 56, 160, 4, '#3d3748');
  r(ctx, 134, 56, 30, 80, 'rgba(0,0,0,0.28)'); // lado sombreado
  r(ctx, 4, 120, 160, 16, '#1d1a24'); // rodapé de concreto
  // pilares verticais metálicos + chapa corrugada
  for (let x = 8; x < 160; x += 12) r(ctx, x, 60, 1, 58, 'rgba(0,0,0,0.25)');
  for (const px of [4, 56, 110, 160]) r(ctx, px, 56, 4, 80, '#363240');
  ditherRust(ctx, 8, 60, 152, 60, 101);
  // passarela metálica (catwalk) no meio da fachada
  r(ctx, 6, 91, 156, 3, '#171822');
  r(ctx, 6, 86, 156, 1, '#4c5368');
  for (let x = 8; x < 160; x += 10) r(ctx, x, 86, 1, 6, '#4c5368');
  // janelas industriais (2 andares)
  drawIndustrialWindows(ctx, 14, 65, 6, 1, 14, 14, 24, 16, 41);
  drawIndustrialWindows(ctx, 14, 98, 2, 1, 14, 12, 22, 14, 83);
  // portão blindado com faixa de segurança
  r(ctx, 64, 96, 42, 40, '#13121a');
  hazardStripes(ctx, 64, 94, 42, 4);
  for (let y = 102; y < 134; y += 6) r(ctx, 66, y, 38, 2, '#252330');
  r(ctx, 84, 98, 2, 38, '#0b0a10');
  // tubulações grossas na lateral direita + exaustor
  r(ctx, 118, 64, 6, 72, '#3d4554');
  r(ctx, 120, 64, 2, 72, '#5a667a');
  r(ctx, 128, 72, 5, 64, '#323846');
  r(ctx, 116, 78, 20, 4, '#242934');
  r(ctx, 116, 108, 20, 4, '#242934');
  // letreiro neon no topo: "SETOR 4"
  r(ctx, 50, 40, 74, 16, '#0d0c16');
  neonRect(ctx, 51, 41, 72, 14, NEON_CIANO, 1.4);
  drawPixelText(ctx, 'SETOR 4', 56, 45, 2, '#c8fbff', NEON_CIANO);
  // barris e caixotes na calçada
  r(ctx, 10, 122, 14, 14, '#5a3a26');
  r(ctx, 10, 122, 14, 3, '#754d33');
  r(ctx, 140, 120, 10, 16, '#3b4a5e');
  r(ctx, 140, 126, 10, 2, '#1d2430');
  r(ctx, 152, 124, 9, 12, '#7a3328');
  return c;
}

function buildGalpao(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(164, 118);
  // telhado curvo corrugado
  ctx.fillStyle = '#1d1a26';
  ctx.beginPath();
  ctx.moveTo(2, 50); ctx.lineTo(26, 26); ctx.lineTo(138, 26); ctx.lineTo(162, 50);
  ctx.closePath(); ctx.fill();
  r(ctx, 26, 26, 112, 4, '#373245');
  for (let i = 0; i < 10; i++) {
    r(ctx, 18 + i * 14, 29, 2, 21, 'rgba(95,88,118,0.45)');
  }
  // exaustores no teto
  for (const vx of [44, 110]) {
    r(ctx, vx, 18, 14, 8, '#2d313d');
    r(ctx, vx - 2, 16, 18, 3, '#444b5c');
  }
  // parede do galpão
  r(ctx, 4, 50, 156, 68, '#2b2531');
  r(ctx, 4, 50, 156, 4, '#443b4d');
  r(ctx, 132, 50, 28, 68, 'rgba(0,0,0,0.28)');
  for (let x = 8; x < 156; x += 8) r(ctx, x, 54, 1, 64, 'rgba(0,0,0,0.28)');
  ditherRust(ctx, 6, 54, 150, 62, 207);
  // portão gigante com travas em X e listras de perigo
  r(ctx, 42, 66, 76, 52, '#17151f');
  hazardStripes(ctx, 40, 62, 80, 5);
  ctx.strokeStyle = 'rgba(130,92,66,0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(44, 68); ctx.lineTo(116, 116);
  ctx.moveTo(116, 68); ctx.lineTo(44, 116);
  ctx.stroke();
  r(ctx, 79, 67, 2, 51, '#0b0a10');
  // faixa neon rosa horizontal em cima do portão + letreiro "CYBER"
  r(ctx, 46, 36, 68, 18, '#0c0b15');
  neonRect(ctx, 47, 37, 66, 16, NEON_ROSA, 1.5);
  drawPixelText(ctx, 'CYBER', 56, 40, 2.2, '#ffd6ea', NEON_ROSA);
  // unidade de ar-condicionado + tubulação na esquerda
  r(ctx, 10, 64, 22, 16, '#363c48');
  r(ctx, 13, 67, 10, 10, '#181c24');
  r(ctx, 15, 71, 6, 2, '#4a5364');
  r(ctx, 25, 68, 4, 8, '#232832');
  // luminária de parede + brilho quente
  r(ctx, 128, 62, 10, 5, '#ffd080');
  const gl = ctx.createRadialGradient(133, 66, 1, 133, 66, 22);
  gl.addColorStop(0, 'rgba(255,195,100,0.38)');
  gl.addColorStop(1, 'rgba(255,195,100,0)');
  ctx.fillStyle = gl;
  ctx.beginPath(); ctx.arc(133, 66, 22, 0, Math.PI * 2); ctx.fill();
  // janelas superiores
  drawIndustrialWindows(ctx, 126, 78, 2, 1, 10, 10, 14, 12, 312);
  // caixotes / gerador na base
  r(ctx, 10, 102, 22, 16, '#3c342b');
  r(ctx, 12, 104, 18, 3, '#5c4f41');
  r(ctx, 136, 104, 18, 14, '#4c3226');
  return c;
}

function buildMegaTorre(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(120, 214);
  // antenas no topo
  r(ctx, 58, 4, 3, 28, '#4a5366');
  r(ctx, 36, 14, 2, 20, '#3a4152');
  r(ctx, 82, 18, 2, 16, '#3a4152');
  // coroa brutalista chanfrada
  r(ctx, 24, 32, 72, 14, '#1b1929');
  r(ctx, 24, 32, 72, 3, '#383452');
  // corpo principal da megatorre
  r(ctx, 14, 46, 92, 168, '#1e1b2c');
  r(ctx, 84, 46, 22, 168, 'rgba(0,0,0,0.34)');
  r(ctx, 14, 46, 4, 168, '#322e48');
  // módulos horizontais / andares técnicos com frisos neon sutis
  for (let y = 76; y < 190; y += 34) {
    r(ctx, 12, y, 96, 6, '#12101c');
    neonBar(ctx, 16, y + 2, 58, 2, y % 68 === 8 ? NEON_CIANO : NEON_ROSA);
  }
  // janelas verticais densas
  drawIndustrialWindows(ctx, 22, 54, 4, 2, 10, 6, 14, 10, 501);
  drawIndustrialWindows(ctx, 22, 86, 4, 2, 10, 6, 14, 10, 533);
  drawIndustrialWindows(ctx, 22, 120, 4, 2, 10, 6, 14, 10, 577);
  drawIndustrialWindows(ctx, 22, 154, 4, 2, 10, 6, 14, 10, 611);
  // letreiro lâmina vertical neon na lateral direita ("Z-04" em blocos verticais)
  r(ctx, 82, 54, 28, 118, '#0b0a14');
  neonRect(ctx, 83, 55, 26, 116, NEON_ROSA, 1.5);
  const chars = ['C', 'I', 'N', 'E', 'R', 'I', 'A'];
  chars.forEach((ch, idx) => {
    drawPixelText(ctx, ch, 92, 62 + idx * 15, 2.2, '#ffd6eb', NEON_ROSA);
  });
  // base fortificada de concreto + entrada iluminada
  r(ctx, 10, 186, 100, 28, '#171521');
  r(ctx, 10, 186, 100, 3, '#332f44');
  r(ctx, 36, 194, 34, 20, '#0d0c14');
  neonBar(ctx, 36, 192, 34, 2, NEON_CIANO);
  ditherRust(ctx, 14, 188, 92, 24, 650);
  return c;
}

function buildPainel(primary: string, secondary: string, title: string, sub: string,
  icon: 'eye' | 'bolt'): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(148, 158);
  // base industrial (cabine/galpão baixo)
  r(ctx, 14, 114, 120, 44, '#231f2a');
  r(ctx, 14, 114, 120, 4, '#3a3444');
  ditherRust(ctx, 16, 118, 116, 38, icon === 'eye' ? 701 : 733);
  hazardStripes(ctx, 18, 148, 112, 6);
  // treliça de sustentação do outdoor
  for (const px of [34, 106]) {
    r(ctx, px, 76, 8, 82, '#2d323f');
    r(ctx, px + 2, 76, 2, 82, '#475066');
  }
  ctx.strokeStyle = '#3d4558';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 86); ctx.lineTo(106, 114);
  ctx.moveTo(106, 86); ctx.lineTo(42, 114);
  ctx.stroke();
  // moldura metálica pesada do outdoor + refletores no topo
  r(ctx, 4, 12, 140, 74, '#1c1f29');
  r(ctx, 8, 16, 132, 66, '#090913');
  // refletores superiores
  for (const rx of [26, 70, 114]) {
    r(ctx, rx, 6, 8, 6, '#383f52');
    r(ctx, rx + 2, 11, 4, 2, '#d8f4ff');
  }
  // scanlines sutis no fundo da tela
  for (let y = 18; y < 80; y += 3) r(ctx, 9, y, 130, 1, 'rgba(255,255,255,0.035)');
  // moldura neon com bloom
  neonRect(ctx, 11, 19, 126, 60, primary, 2);
  // ícone cyberpunk à esquerda
  if (icon === 'eye') {
    // olho vigilante da Ordem estilizado em neon
    ctx.save();
    ctx.strokeStyle = primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(19, 48); ctx.quadraticCurveTo(37, 29, 55, 48);
    ctx.quadraticCurveTo(37, 67, 19, 48);
    ctx.closePath();
    ctx.globalAlpha = 0.35; ctx.lineWidth = 6; ctx.stroke();
    ctx.globalAlpha = 1; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = secondary;
    ctx.beginPath(); ctx.arc(37, 48, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#090913';
    ctx.beginPath(); ctx.arc(37, 48, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(39, 44, 2, 2);
    ctx.restore();
  } else {
    // raio cibernético + grade neon
    ctx.save();
    ctx.strokeStyle = secondary;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    for (let gx = 20; gx <= 52; gx += 8) {
      ctx.beginPath(); ctx.moveTo(gx, 28); ctx.lineTo(gx, 68); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(41, 27); ctx.lineTo(25, 49); ctx.lineTo(36, 49);
    ctx.lineTo(31, 69); ctx.lineTo(50, 44); ctx.lineTo(39, 44);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.55;
    ctx.fillRect(35, 36, 4, 10);
    ctx.restore();
  }
  // título + subtítulo em pixel art neon
  drawPixelText(ctx, title, 61, 28, 2.5, '#ffffff', primary);
  neonBar(ctx, 61, 47, 68, 2, secondary);
  drawPixelText(ctx, sub, 61, 55, 2.0, secondary, secondary);
  // cabos pendurados sob a placa
  ctx.strokeStyle = '#12131c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(22, 86); ctx.quadraticCurveTo(32, 102, 40, 114);
  ctx.moveTo(124, 86); ctx.quadraticCurveTo(116, 102, 108, 114);
  ctx.stroke();
  return c;
}

function buildPainelHolo(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(88, 172);
  // base metálica pesada na calçada
  r(ctx, 22, 148, 44, 24, '#242834');
  r(ctx, 26, 142, 36, 8, '#363d4f');
  hazardStripes(ctx, 24, 164, 40, 6);
  // projetor holográfico
  r(ctx, 34, 134, 20, 8, '#171b24');
  neonBar(ctx, 36, 132, 16, 3, NEON_CIANO);
  // feixe projetado de baixo para cima
  const beam = ctx.createLinearGradient(0, 134, 0, 16);
  beam.addColorStop(0, 'rgba(24,230,255,0.42)');
  beam.addColorStop(0.5, 'rgba(24,230,255,0.16)');
  beam.addColorStop(1, 'rgba(255,42,138,0.14)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(34, 134); ctx.lineTo(54, 134);
  ctx.lineTo(76, 14); ctx.lineTo(12, 14);
  ctx.closePath(); ctx.fill();
  // moldura holográfica translúcida
  ctx.fillStyle = 'rgba(12,24,42,0.72)';
  ctx.fillRect(14, 16, 60, 108);
  for (let y = 18; y < 122; y += 4) r(ctx, 15, y, 58, 1, 'rgba(24,230,255,0.16)');
  neonRect(ctx, 14, 16, 60, 108, NEON_CIANO, 1.8);
  // barras e texto holográfico
  drawPixelText(ctx, 'ZONA', 24, 26, 2.3, '#c8fcff', NEON_CIANO);
  drawPixelText(ctx, '04', 33, 44, 3.2, '#ffd0ea', NEON_ROSA);
  neonBar(ctx, 22, 68, 44, 2, NEON_CIANO);
  drawPixelText(ctx, '24H', 29, 78, 2.5, '#ffffff', NEON_CIANO);
  // barras de equalizador decorativas
  const heights = [12, 20, 14, 24, 16, 10];
  heights.forEach((h, i) => {
    r(ctx, 22 + i * 7, 118 - h, 5, h, i % 2 === 0 ? NEON_CIANO : NEON_ROSA);
  });
  return c;
}

function buildChamine(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(96, 204);
  // base de refinaria
  r(ctx, 8, 156, 80, 48, '#26212c');
  r(ctx, 8, 156, 80, 4, '#3e3648');
  ditherRust(ctx, 10, 160, 76, 40, 811);
  drawIndustrialWindows(ctx, 16, 168, 3, 1, 14, 12, 24, 14, 821);
  // torre da chaminé afunilada com volume 3D
  ctx.fillStyle = '#2d2630';
  ctx.beginPath();
  ctx.moveTo(35, 16); ctx.lineTo(61, 16);
  ctx.lineTo(68, 158); ctx.lineTo(28, 158);
  ctx.closePath(); ctx.fill();
  // destaque de luz à esquerda e sombra à direita
  ctx.fillStyle = '#403846';
  ctx.beginPath();
  ctx.moveTo(36, 16); ctx.lineTo(44, 16);
  ctx.lineTo(41, 158); ctx.lineTo(30, 158);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.moveTo(52, 16); ctx.lineTo(61, 16);
  ctx.lineTo(68, 158); ctx.lineTo(56, 158);
  ctx.closePath(); ctx.fill();
  // faixas de aviso + anéis metálicos
  for (let i = 0; i < 4; i++) {
    const y = 30 + i * 32;
    const hw = 14 + i * 1.6;
    r(ctx, 48 - hw, y, hw * 2, 7, i % 2 === 0 ? '#b34c2b' : '#4a4352');
    r(ctx, 48 - hw, y + 6, hw * 2, 2, '#17141e');
  }
  // boca da chaminé + escada lateral
  r(ctx, 32, 10, 32, 8, '#1d1924');
  r(ctx, 30, 8, 36, 3, '#3b3446');
  r(ctx, 64, 18, 2, 138, '#4a5266');
  for (let y = 24; y < 154; y += 8) r(ctx, 61, y, 5, 1, '#4a5266');
  return c;
}

function buildCaixa(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(100, 174);
  // pernas treliçadas de aço
  ctx.fillStyle = '#292d38';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(50 + sx * 24, 86); ctx.lineTo(50 + sx * 30, 86);
    ctx.lineTo(50 + sx * 42, 174); ctx.lineTo(50 + sx * 35, 174);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(50 + sx * 8, 86); ctx.lineTo(50 + sx * 13, 86);
    ctx.lineTo(50 + sx * 18, 174); ctx.lineTo(50 + sx * 13, 174);
    ctx.closePath(); ctx.fill();
  }
  // vigas horizontais + contraventamento em X
  ctx.strokeStyle = 'rgba(84,96,120,0.75)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const y0 = 96 + i * 26;
    const hw = 30 + i * 4;
    r(ctx, 50 - hw, y0, hw * 2, 3, '#373d4c');
    ctx.beginPath();
    ctx.moveTo(50 - hw + 2, y0 + 2); ctx.lineTo(50 + hw + 2, y0 + 26);
    ctx.moveTo(50 + hw - 2, y0 + 2); ctx.lineTo(50 - hw - 2, y0 + 26);
    ctx.stroke();
  }
  // cano central de descida
  r(ctx, 46, 86, 8, 88, '#363d4e');
  r(ctx, 48, 86, 2, 88, '#545f78');
  // tanque cilíndrico industrial com cúpula cônica
  ctx.fillStyle = '#25212d';
  ctx.beginPath();
  ctx.moveTo(12, 82); ctx.lineTo(88, 82); ctx.lineTo(74, 94); ctx.lineTo(26, 94);
  ctx.closePath(); ctx.fill();
  r(ctx, 12, 32, 76, 52, '#35303f');
  r(ctx, 16, 32, 16, 52, '#474156');
  r(ctx, 64, 32, 24, 52, 'rgba(0,0,0,0.30)');
  ditherRust(ctx, 14, 34, 72, 46, 901);
  // teto cônico
  ctx.fillStyle = '#1e1b26';
  ctx.beginPath();
  ctx.moveTo(8, 32); ctx.lineTo(50, 10); ctx.lineTo(92, 32);
  ctx.closePath(); ctx.fill();
  // cintas metálicas + faixa luminosa ciano de nível/pressão
  r(ctx, 12, 32, 76, 4, '#4c465c');
  r(ctx, 12, 54, 76, 4, '#a64d2b');
  r(ctx, 12, 76, 76, 4, '#211e2a');
  neonBar(ctx, 20, 44, 24, 3, NEON_CIANO);
  // passarela + escada lateral
  r(ctx, 8, 82, 84, 3, '#4c556a');
  r(ctx, 76, 32, 2, 142, '#505a70');
  r(ctx, 82, 32, 2, 142, '#505a70');
  for (let y = 38; y < 170; y += 8) r(ctx, 76, y, 8, 1, '#505a70');
  return c;
}

function buildTorre(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(96, 196);
  // pernas inclinadas
  ctx.fillStyle = '#252934';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(48 + sx * 19, 68); ctx.lineTo(48 + sx * 25, 68);
    ctx.lineTo(48 + sx * 40, 196); ctx.lineTo(48 + sx * 33, 196);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(84,96,120,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y0 = 78 + i * 29;
    const hw = 24 + i * 4;
    r(ctx, 48 - hw, y0, hw * 2, 3, '#333a4a');
    ctx.beginPath();
    ctx.moveTo(48 - hw + 2, y0 + 2); ctx.lineTo(48 + hw + 2, y0 + 29);
    ctx.moveTo(48 + hw - 2, y0 + 2); ctx.lineTo(48 - hw - 2, y0 + 29);
    ctx.stroke();
  }
  // cabine blindada da Ordem
  r(ctx, 14, 28, 68, 42, '#2a2634');
  r(ctx, 64, 28, 18, 42, 'rgba(0,0,0,0.32)');
  r(ctx, 12, 66, 72, 5, '#3b4254');
  hazardStripes(ctx, 16, 61, 64, 4);
  // visor horizontal brilhando vermelho/ciano
  r(ctx, 20, 38, 56, 14, '#0c0d14');
  neonBar(ctx, 23, 42, 50, 5, '#ff3c46');
  // teto blindado + antena + prato de radar
  ctx.fillStyle = '#1b1824';
  ctx.beginPath();
  ctx.moveTo(8, 28); ctx.lineTo(48, 12); ctx.lineTo(88, 28);
  ctx.closePath(); ctx.fill();
  r(ctx, 46, 2, 4, 14, '#4c556a');
  r(ctx, 66, 10, 10, 8, '#3d4558');
  // caixotes na base
  r(ctx, 16, 180, 18, 16, '#4c3828');
  return c;
}

function buildContainer(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(132, 96);
  // contêiner inferior (azul-aço enferrujado)
  r(ctx, 4, 46, 124, 50, '#223348');
  r(ctx, 104, 46, 24, 50, '#162232');
  r(ctx, 4, 46, 124, 4, '#364f6d');
  for (let x = 10; x < 102; x += 8) {
    r(ctx, x, 52, 2, 40, 'rgba(0,0,0,0.34)');
    r(ctx, x + 2, 52, 1, 40, 'rgba(130,175,220,0.16)');
  }
  ditherRust(ctx, 6, 50, 118, 44, 941);
  hazardStripes(ctx, 4, 90, 124, 5);
  drawPixelText(ctx, 'C-04', 18, 64, 2, 'rgba(215,232,250,0.72)');
  // contêiner superior deslocado (vermelho-ferrugem)
  r(ctx, 16, 8, 104, 38, '#5a262c');
  r(ctx, 98, 8, 22, 38, '#3b181d');
  r(ctx, 16, 8, 104, 4, '#7a373f');
  for (let x = 22; x < 96; x += 8) {
    r(ctx, x, 14, 2, 28, 'rgba(0,0,0,0.34)');
    r(ctx, x + 2, 14, 1, 28, 'rgba(230,140,140,0.16)');
  }
  ditherRust(ctx, 18, 12, 98, 32, 963);
  // terminal neon ciano grudado na lateral do contêiner inferior
  r(ctx, 108, 62, 14, 18, '#101420');
  neonRect(ctx, 109, 63, 12, 16, NEON_CIANO, 1.2);
  r(ctx, 111, 67, 8, 2, '#9ef8ff');
  r(ctx, 111, 72, 5, 2, NEON_ROSA);
  return c;
}

function buildCerca(): HTMLCanvasElement {
  const [c, ctx] = mkCanvas(116, 48);
  // mureta baixa de concreto Jersey na base
  r(ctx, 2, 32, 112, 16, '#2b2a34');
  r(ctx, 2, 32, 112, 3, '#454354');
  r(ctx, 2, 43, 112, 5, '#191820');
  // refletor de segurança sutil no meio da mureta
  neonBar(ctx, 44, 37, 28, 2, NEON_AMBAR);
  // tela de alambrado acima da mureta
  ctx.strokeStyle = 'rgba(116,128,150,0.45)';
  ctx.lineWidth = 1;
  for (let x = -16; x < 120; x += 10) {
    ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x + 22, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 22, 32); ctx.lineTo(x, 10); ctx.stroke();
  }
  // postes e barra superior + arame farpado
  r(ctx, 2, 10, 112, 2, '#454c5e');
  for (const px of [4, 56, 108]) r(ctx, px, 6, 4, 42, '#353a48');
  r(ctx, 2, 4, 112, 1, 'rgba(140,150,170,0.5)');
  // placa de aviso na grade
  r(ctx, 70, 15, 20, 12, '#62482c');
  r(ctx, 72, 17, 16, 2, '#e6c580');
  r(ctx, 72, 21, 11, 2, '#d4b370');
  return c;
}

function buildPosteInd(cyanLamp: boolean): HTMLCanvasElement {
  // Poste com mastro no centro horizontal (x=48) e braço apontando p/ DIREITA (+x).
  // Na pista: lado esquerdo (offset<0) NÃO espelha -> braço vai p/ direita (pista);
  // lado direito (offset>0) ESPELHA -> braço vai p/ esquerda (pista)!
  const [c, ctx] = mkCanvas(96, 188);
  const lampCol = cyanLamp ? '#9cf8ff' : '#ffd285';
  const accent = cyanLamp ? NEON_CIANO : NEON_AMBAR;
  // base de concreto + coluna de aço chanfrada
  r(ctx, 41, 172, 14, 16, '#232632');
  r(ctx, 44, 18, 7, 156, '#2f3442');
  r(ctx, 45, 18, 2, 156, '#4c546a');
  // caixa de energia com LED no mastro
  r(ctx, 42, 118, 10, 18, '#1d202b');
  neonBar(ctx, 45, 123, 4, 8, accent);
  // braço inclinado p/ a pista (direita)
  ctx.fillStyle = '#33394a';
  ctx.beginPath();
  ctx.moveTo(46, 20); ctx.lineTo(82, 8); ctx.lineTo(82, 13); ctx.lineTo(48, 27);
  ctx.closePath(); ctx.fill();
  // reforço diagonal
  ctx.strokeStyle = '#4a5368';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(49, 36); ctx.lineTo(68, 17); ctx.stroke();
  // luminária cobra-head
  r(ctx, 72, 6, 20, 6, '#1c202a');
  r(ctx, 74, 11, 16, 4, lampCol);
  // halo suave da lâmpada
  const g = ctx.createRadialGradient(82, 13, 2, 82, 13, 22);
  g.addColorStop(0, cyanLamp ? 'rgba(40,230,255,0.55)' : 'rgba(255,195,100,0.52)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(82, 13, 22, 0, Math.PI * 2); ctx.fill();
  return c;
}

// ── Texturas das 3 camadas de skyline em parallax (tile contínuo 720px) ──
const SKY_TILE_W = 720;
const SKY_TILE_H = 260;

interface SkyAssets {
  far: HTMLCanvasElement;
  mid: HTMLCanvasElement;
  near: HTMLCanvasElement;
  chimneys: { x: number; y: number; layer: 1 | 2; seed: number }[];
  beacons: { x: number; y: number; layer: 0 | 1 | 2; seed: number }[];
}

function buildSkyAssets(): SkyAssets {
  const [far, fCtx] = mkCanvas(SKY_TILE_W, SKY_TILE_H);
  const [mid, mCtx] = mkCanvas(SKY_TILE_W, SKY_TILE_H);
  const [near, nCtx] = mkCanvas(SKY_TILE_W, SKY_TILE_H);
  const chimneys: SkyAssets['chimneys'] = [];
  const beacons: SkyAssets['beacons'] = [];

  // 1) Camada distante: megaestruturas colossais + torres de resfriamento + guindastes
  for (let i = 0; i < 9; i++) {
    const x = i * 80;
    const s = 17 + i * 23;
    const h = 72 + Math.floor(hash(s) * 86);
    const w = 54 + Math.floor(hash(s + 3) * 34);
    const top = SKY_TILE_H - h;
    fCtx.fillStyle = '#0c0b19';
    if (i % 3 === 0) {
      // megatorre escalonada
      fCtx.fillRect(x + 4, top, w, h);
      fCtx.fillRect(x + 14, top - 24, w - 20, 24);
      fCtx.fillRect(x + w / 2, top - 44, 2, 22);
      beacons.push({ x: x + w / 2 + 1, y: top - 45, layer: 0, seed: s });
      // pontinhos mínimos de janela
      fCtx.fillStyle = 'rgba(130,195,240,0.22)';
      for (let wy = top + 10; wy < SKY_TILE_H - 36; wy += 12) {
        for (let wx = x + 10; wx < x + w - 8; wx += 9) {
          if (hash(s + wx * 3 + wy) > 0.72) fCtx.fillRect(wx, wy, 3, 2);
        }
      }
    } else if (i % 3 === 1) {
      // torre de resfriamento hiperbólica / refinaria
      fCtx.beginPath();
      fCtx.moveTo(x + 14, top + 14);
      fCtx.lineTo(x + 56, top + 14);
      fCtx.quadraticCurveTo(x + 52, top + h * 0.5, x + 68, SKY_TILE_H);
      fCtx.lineTo(x + 2, SKY_TILE_H);
      fCtx.quadraticCurveTo(x + 18, top + h * 0.5, x + 14, top + 14);
      fCtx.closePath();
      fCtx.fill();
      fCtx.fillRect(x + 58, top - 16, 12, h + 16);
    } else {
      // bloco largo + guindaste industrial no topo
      fCtx.fillRect(x, top + 20, w + 16, h);
      fCtx.fillRect(x + 22, top - 28, 4, 48);
      fCtx.fillRect(x + 6, top - 26, 56, 3);
      beacons.push({ x: x + 24, y: top - 30, layer: 0, seed: s });
    }
  }

  // 2) Camada média: fábricas dente-de-serra, chaminés, pontes de dutos e letreiros neon
  for (let i = 0; i < 6; i++) {
    const x = i * 120;
    const s = 109 + i * 37;
    const h = 68 + Math.floor(hash(s) * 64);
    const top = SKY_TILE_H - h;
    mCtx.fillStyle = '#141123';
    if (i % 2 === 0) {
      mCtx.fillRect(x + 2, top, 110, h);
      // dente-de-serra
      for (let t = 0; t < 3; t++) {
        mCtx.beginPath();
        mCtx.moveTo(x + 2 + t * 36, top);
        mCtx.lineTo(x + 26 + t * 36, top - 16);
        mCtx.lineTo(x + 38 + t * 36, top);
        mCtx.closePath(); mCtx.fill();
      }
      // duas chaminés com vapor registrado
      const cx1 = x + 20; const ch1 = top - 46 - Math.floor(hash(s + 9) * 26);
      mCtx.fillRect(cx1, ch1, 11, SKY_TILE_H - ch1);
      mCtx.fillRect(cx1 - 2, ch1 - 4, 15, 5);
      chimneys.push({ x: cx1 + 5, y: ch1 - 5, layer: 1, seed: s + 1 });
      const cx2 = x + 84; const ch2 = top - 32 - Math.floor(hash(s + 15) * 20);
      mCtx.fillRect(cx2, ch2, 9, SKY_TILE_H - ch2);
      chimneys.push({ x: cx2 + 4, y: ch2 - 3, layer: 1, seed: s + 2 });
    } else {
      // bloco alto + ponte de dutos
      mCtx.fillRect(x + 6, top - 18, 86, h + 18);
      mCtx.fillRect(x + 88, top + 12, 34, 8); // ponte ligando prédios
      mCtx.fillRect(x + 62, top - 54, 4, 38);
      beacons.push({ x: x + 64, y: top - 56, layer: 1, seed: s });
    }
    // janelinhas orgânicas (mistura de âmbar e ciano)
    for (let rI = 0; rI < 4; rI++) {
      for (let cI = 0; cI < 6; cI++) {
        const hv = hash(s + rI * 19 + cI * 7);
        if (hv > 0.78) {
          mCtx.fillStyle = hv > 0.89 ? 'rgba(60,220,255,0.48)' : 'rgba(255,190,95,0.45)';
          mCtx.fillRect(x + 12 + cI * 16, top + 12 + rI * 14, 7, 4);
        }
      }
    }
    // letreiro neon médio (bloco + halo suave)
    if (hash(s + 77) > 0.35) {
      const neon = i % 2 === 0 ? NEON_ROSA : NEON_CIANO;
      const sx = x + 28 + Math.floor(hash(s + 4) * 24);
      const sy = top + 16;
      const gl = mCtx.createRadialGradient(sx + 18, sy + 10, 2, sx + 18, sy + 10, 34);
      gl.addColorStop(0, i % 2 === 0 ? 'rgba(255,42,138,0.28)' : 'rgba(24,230,255,0.26)');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      mCtx.fillStyle = gl;
      mCtx.fillRect(sx - 18, sy - 24, 72, 68);
      mCtx.fillStyle = '#0a0914';
      mCtx.fillRect(sx, sy, 36, 18);
      mCtx.strokeStyle = neon;
      mCtx.lineWidth = 1.5;
      mCtx.strokeRect(sx, sy, 36, 18);
      mCtx.fillStyle = neon;
      mCtx.fillRect(sx + 5, sy + 5, 22, 3);
      mCtx.fillRect(sx + 5, sy + 11, 15, 2);
    }
  }

  // 3) Camada próxima: galpões, caixa d'água, letreiros verticais e antenas
  for (let i = 0; i < 5; i++) {
    const x = i * 144;
    const s = 301 + i * 53;
    const h = 44 + Math.floor(hash(s) * 48);
    const top = SKY_TILE_H - h;
    nCtx.fillStyle = '#1b1628';
    nCtx.fillRect(x + 4, top, 126, h);
    nCtx.fillStyle = '#262038';
    nCtx.fillRect(x + 4, top, 126, 3);
    if (i % 2 === 0) {
      // caixa d'água na laje
      nCtx.fillStyle = '#1b1628';
      nCtx.fillRect(x + 92, top - 28, 28, 20);
      nCtx.beginPath();
      nCtx.moveTo(x + 88, top - 28); nCtx.lineTo(x + 106, top - 38); nCtx.lineTo(x + 124, top - 28);
      nCtx.closePath(); nCtx.fill();
      nCtx.fillRect(x + 95, top - 8, 4, 10);
      nCtx.fillRect(x + 113, top - 8, 4, 10);
    } else {
      // chaminé curta + vapor próximo
      nCtx.fillStyle = '#1b1628';
      nCtx.fillRect(x + 20, top - 34, 12, 36);
      chimneys.push({ x: x + 26, y: top - 36, layer: 2, seed: s });
    }
    // letreiro neon vertical distante (mais contido p/ parecer prédio lá no fundo, não na pista)
    if (i % 2 === 1) {
      const neon = i === 1 ? NEON_CIANO : NEON_ROSA;
      const lx = x + 36; const ly = top + 4;
      const gl = nCtx.createRadialGradient(lx + 6, ly + 16, 2, lx + 6, ly + 16, 22);
      gl.addColorStop(0, i === 1 ? 'rgba(24,230,255,0.20)' : 'rgba(255,42,138,0.20)');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      nCtx.fillStyle = gl;
      nCtx.fillRect(lx - 16, ly - 8, 44, 48);
      nCtx.save();
      nCtx.globalAlpha = 0.62;
      nCtx.fillStyle = '#0b0a14';
      nCtx.fillRect(lx, ly, 12, 32);
      nCtx.strokeStyle = neon;
      nCtx.lineWidth = 1.2;
      nCtx.strokeRect(lx, ly, 12, 32);
      nCtx.fillStyle = neon;
      for (let k = 0; k < 4; k++) nCtx.fillRect(lx + 3, ly + 4 + k * 6, 6, 2);
      nCtx.restore();
    }
  }

  return { far, mid, near, chimneys, beacons };
}

// ── Cache preguiçoso das texturas offscreen ──────────────────────────────
interface SceneryCache {
  props: Record<string, HTMLCanvasElement>;
  sky: SkyAssets;
}
let cache: SceneryCache | null = null;

function getCache(): SceneryCache | null {
  if (typeof document === 'undefined') return null;
  if (!cache) {
    cache = {
      props: {
        fabrica: buildFabrica(),
        galpao: buildGalpao(),
        megatorre: buildMegaTorre(),
        painelRosa: buildPainel(NEON_ROSA, NEON_CIANO, 'ORDEM', '24H // S4', 'eye'),
        painelAzul: buildPainel(NEON_CIANO, NEON_AMBAR, 'CINERIA', 'SETOR 09', 'bolt'),
        painelHolo: buildPainelHolo(),
        chamine: buildChamine(),
        caixa: buildCaixa(),
        torre: buildTorre(),
        container: buildContainer(),
        cerca: buildCerca(),
        posteInd: buildPosteInd(false),
        posteCiano: buildPosteInd(true),
      },
      sky: buildSkyAssets(),
    };
  }
  return cache;
}

export const SCENERY_KINDS = new Set([
  'fabrica', 'galpao', 'megatorre', 'chamine', 'caixa', 'torre',
  'painelRosa', 'painelAzul', 'painelHolo', 'container', 'cerca',
  'posteInd', 'posteCiano',
]);

// ── Fumaça volumétrica suave (sem "bolinhas" enfileiradas) ───────────────
function drawSoftPlume(ctx: CanvasRenderingContext2D, x: number, y: number,
  scalePx: number, t: number, seed: number, alpha = 1): void {
  if (scalePx < 3 || alpha <= 0.02) return;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.14 + hash(seed * 7 + i * 11) + i / 4) % 1;
    const sway = Math.sin(k * 5 + seed) * scalePx * 0.35;
    const px = x + k * scalePx * 1.65 + sway;
    const py = y - k * scalePx * 2.4;
    const rad = scalePx * (0.48 + k * 1.05);
    const a = (1 - k) * (0.25 + 0.75 * Math.min(1, k * 4)) * 0.22 * alpha;
    if (a <= 0.005) continue;
    const g = ctx.createRadialGradient(px, py, rad * 0.1, px, py, rad);
    g.addColorStop(0, `rgba(175,180,205,${a})`);
    g.addColorStop(0.55, `rgba(120,118,150,${a * 0.55})`);
    g.addColorStop(1, 'rgba(70,65,95,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ── Céu Cyberpunk Industrial + Holofotes + 3 Camadas de Parallax ─────────
export function drawCyberpunkSky(ctx: CanvasRenderingContext2D, W: number, H: number,
  skyOffset: number, t: number): void {
  const horizonY = Math.round(H * 0.62);

  // 1) Gradiente noturno poluído com brilho quente/magenta baixo no horizonte
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#05060f');
  sky.addColorStop(0.38, '#0c0d22');
  sky.addColorStop(0.72, '#1c1532');
  sky.addColorStop(0.92, '#341d3c');
  sky.addColorStop(1, '#49253b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // 2) Estrelas bem sutis no alto (acima do smog)
  ctx.fillStyle = 'rgba(210,225,255,0.45)';
  for (let i = 0; i < 24; i++) {
    const sx = ((hash(i * 19 + 3) * W) - (skyOffset * 4) % W + W) % W;
    const sy = 10 + hash(i * 31 + 7) * (H * 0.22);
    const sz = hash(i * 13) > 0.78 ? 2 : 1;
    ctx.fillRect(sx, sy, sz, sz);
  }

  // 3) Lua enevoada com halo atmosférico
  const moonX = W * 0.80 - ((skyOffset * 12) % 80);
  const moonY = 56;
  const mHalo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 68);
  mHalo.addColorStop(0, 'rgba(255,220,210,0.34)');
  mHalo.addColorStop(0.45, 'rgba(170,115,180,0.12)');
  mHalo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = mHalo;
  ctx.beginPath(); ctx.arc(moonX, moonY, 68, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eee6d8';
  ctx.beginPath(); ctx.arc(moonX, moonY, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(140,130,155,0.28)';
  ctx.beginPath(); ctx.arc(moonX - 5, moonY - 3, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(moonX + 5, moonY + 4, 5, 0, Math.PI * 2); ctx.fill();

  // 4) Faixas lentas de nuvens de smog refletindo poluição luminosa
  for (let cI = 0; cI < 5; cI++) {
    const cx = ((cI * 260 - (skyOffset * 18 + t * 5)) % (W + 320) + (W + 320)) % (W + 320) - 160;
    const cy = 76 + (cI % 3) * 34;
    const cw = 180 + (cI % 2) * 90;
    const cg = ctx.createLinearGradient(cx, cy - 16, cx, cy + 16);
    cg.addColorStop(0, 'rgba(16,14,32,0)');
    cg.addColorStop(0.55, 'rgba(32,24,48,0.42)');
    cg.addColorStop(1, 'rgba(140,68,110,0.14)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5) Holofotes cyberpunk varrendo o céu atrás do skyline
  const beams = [
    { frac: 0.22, col: 'rgba(65,225,255,0.085)', spd: 0.42, phase: 0.2, swing: 0.36 },
    { frac: 0.56, col: 'rgba(255,75,165,0.075)', spd: 0.33, phase: 2.1, swing: 0.40 },
    { frac: 0.84, col: 'rgba(95,215,255,0.075)', spd: 0.48, phase: 4.0, swing: 0.34 },
  ];
  for (const b of beams) {
    const bx = W * b.frac - ((skyOffset * 28) % 160);
    const by = horizonY + 8;
    const ang = -Math.PI / 2 + Math.sin(t * b.spd + b.phase) * b.swing;
    const len = H * 0.85;
    const spread = 0.095;
    const grad = ctx.createLinearGradient(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
    grad.addColorStop(0, b.col);
    grad.addColorStop(0.7, b.col.replace(/0\.0\d+/, '0.025'));
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx - 5, by);
    ctx.lineTo(bx + 5, by);
    ctx.lineTo(bx + Math.cos(ang + spread) * len, by + Math.sin(ang + spread) * len);
    ctx.lineTo(bx + Math.cos(ang - spread) * len, by + Math.sin(ang - spread) * len);
    ctx.closePath();
    ctx.fill();
  }

  // 6) 3 camadas pré-renderizadas de skyline em parallax
  const c = getCache();
  if (!c) return;
  const { sky: sk } = c;
  const layers: { img: HTMLCanvasElement; speed: number; baseY: number; idx: 0 | 1 | 2 }[] = [
    { img: sk.far, speed: 24, baseY: Math.round(H * 0.56), idx: 0 },
    { img: sk.mid, speed: 56, baseY: Math.round(H * 0.59), idx: 1 },
    { img: sk.near, speed: 96, baseY: Math.round(H * 0.62), idx: 2 },
  ];

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (const l of layers) {
    const off = ((skyOffset * l.speed) % SKY_TILE_W + SKY_TILE_W) % SKY_TILE_W;
    const drawY = l.baseY - SKY_TILE_H + 22;
    for (let x = -off; x < W + SKY_TILE_W; x += SKY_TILE_W) {
      ctx.drawImage(l.img, Math.round(x), drawY);
      // fumaça orgânica saindo das chaminés desta camada
      for (const ch of sk.chimneys) {
        if (ch.layer !== l.idx) continue;
        const cx = x + ch.x;
        if (cx < -60 || cx > W + 60) continue;
        drawSoftPlume(ctx, cx, drawY + ch.y, l.idx === 1 ? 12 : 16, t, ch.seed, 0.9);
      }
      // luzes de aviação piscando no topo das torres/guindastes
      for (const bc of sk.beacons) {
        if (bc.layer !== l.idx) continue;
        const bx = x + bc.x;
        if (bx < -10 || bx > W + 10) continue;
        const on = Math.floor(t * 1.4 + bc.seed) % 2 === 0;
        ctx.fillStyle = on ? '#ff3a3a' : '#5e1a22';
        ctx.fillRect(Math.round(bx - 1), Math.round(drawY + bc.y - 1), 3, 3);
      }
    }
    // véu de névoa atmosférica entre as camadas (dá profundidade real)
    if (l.idx < 2) {
      const haze = ctx.createLinearGradient(0, l.baseY - 70, 0, l.baseY + 12);
      haze.addColorStop(0, 'rgba(34,20,44,0)');
      haze.addColorStop(1, l.idx === 0 ? 'rgba(56,28,56,0.34)' : 'rgba(28,18,40,0.36)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, l.baseY - 70, W, 82);
    }
  }
  ctx.restore();

  // 7) Brilho raso de smog/neon no horizonte fundindo cidade e pista
  const hGlow = ctx.createLinearGradient(0, horizonY - 40, 0, horizonY + 18);
  hGlow.addColorStop(0, 'rgba(24,18,36,0)');
  hGlow.addColorStop(0.6, 'rgba(50,24,52,0.32)');
  hGlow.addColorStop(1, 'rgba(18,16,28,0.85)');
  ctx.fillStyle = hGlow;
  ctx.fillRect(0, horizonY - 40, W, 58);
}

// ── Desenho dos props pré-renderizados + efeitos dinâmicos (luz/vapor) ───
const NO_FLIP_KINDS = new Set(['painelRosa', 'painelAzul', 'painelHolo']);

export function drawSceneryProp(ctx: CanvasRenderingContext2D, kind: string,
  destX: number, destY: number, destW: number, clipY: number,
  isLeftSide: boolean, t: number, seed: number, alpha = 1): void {
  if (destW < 2 || alpha <= 0.01) return;
  const c = getCache();
  const sprite = c?.props[kind];
  if (!sprite) return;

  const destH = destW * sprite.height / sprite.width;
  const clipH = clipY ? Math.max(0, destY - clipY) : 0;
  if (clipH >= destH) return;

  // postes dobram PARA A PISTA nos dois lados; outdoors não espelham o texto
  const flip = NO_FLIP_KINDS.has(kind)
    ? false
    : (kind === 'posteInd' || kind === 'posteCiano')
      ? !isLeftSide
      : isLeftSide;

  // zumbido elétrico sutil só em outdoors/holograma vistos de perto
  let effAlpha = alpha;
  if (NO_FLIP_KINDS.has(kind) && destW > 48) {
    if (hash(Math.floor(t * 10) + seed * 31) > 0.945) effAlpha *= 0.68;
  }

  ctx.save();
  ctx.globalAlpha = effAlpha;
  ctx.imageSmoothingEnabled = destW < 72;
  const drawH = destH - clipH;
  const srcH = sprite.height * (1 - clipH / destH);

  if (flip) {
    ctx.translate(destX, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(sprite, 0, 0, sprite.width, srcH, -destW / 2, destY - destH, destW, drawH);
  } else {
    ctx.drawImage(sprite, 0, 0, sprite.width, srcH, destX - destW / 2, destY - destH, destW, drawH);
  }
  ctx.restore();

  // efeitos dinâmicos sutis (respeitando recorte de crista/horizonte)
  ctx.save();
  if (clipY && clipY < destY + 60) {
    ctx.beginPath();
    ctx.rect(0, 0, ctx.canvas.width, clipY);
    ctx.clip();
  }
  const dir = flip ? -1 : 1;

  // cone volumétrico de luz nos postes industriais (sódio ou ciano)
  if ((kind === 'posteInd' || kind === 'posteCiano') && destW > 14) {
    const headX = destX + dir * destW * 0.35;
    const headY = destY - destH * 0.92;
    const coneBotY = destY + destW * 0.10;
    const coneGrad = ctx.createLinearGradient(headX, headY, headX + dir * destW * 0.25, coneBotY);
    const isCyan = kind === 'posteCiano';
    coneGrad.addColorStop(0, isCyan
      ? `rgba(40,230,255,${0.20 * alpha})`
      : `rgba(255,196,105,${0.20 * alpha})`);
    coneGrad.addColorStop(0.65, isCyan
      ? `rgba(40,230,255,${0.055 * alpha})`
      : `rgba(255,180,90,${0.055 * alpha})`);
    coneGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(headX - destW * 0.08, headY);
    ctx.lineTo(headX + destW * 0.08, headY);
    ctx.lineTo(headX + dir * destW * 0.52 + destW * 0.34, coneBotY);
    ctx.lineTo(headX + dir * destW * 0.12 - destW * 0.38, coneBotY);
    ctx.closePath();
    ctx.fill();
  }

  // fumaça orgânica subindo de chaminés e fábricas
  if (kind === 'chamine' && destW > 18) {
    drawSoftPlume(ctx, destX, destY - destH * 0.97, destW * 0.20, t, seed, alpha);
  } else if (kind === 'fabrica' && destW > 38) {
    drawSoftPlume(ctx, destX + dir * destW * -0.33, destY - destH * 0.95, destW * 0.09, t, seed, alpha);
    drawSoftPlume(ctx, destX + dir * destW * 0.25, destY - destH * 0.95, destW * 0.09, t, seed + 5, alpha);
  }

  // holofote giratório na torre de vigilância da Ordem
  if (kind === 'torre' && destW > 20) {
    const sx = destX;
    const sy = destY - destH * 0.77;
    const sway = Math.sin(t * 1.1 + seed) * 0.55;
    const len = destH * 1.05;
    const ang = (isLeftSide ? 0.55 : Math.PI - 0.55) + sway * 0.45;
    const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
    g.addColorStop(0, `rgba(255,90,90,${0.26 * alpha})`);
    g.addColorStop(0.7, `rgba(110,220,255,${0.08 * alpha})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(ang - 0.14) * len, sy + Math.sin(ang - 0.14) * len);
    ctx.lineTo(sx + Math.cos(ang + 0.14) * len, sy + Math.sin(ang + 0.14) * len);
    ctx.closePath();
    ctx.fill();
  }

  // luz de aviação piscando no topo de estruturas altas
  if ((kind === 'megatorre' || kind === 'chamine' || kind === 'caixa' || kind === 'torre') && destW > 14) {
    const on = Math.floor(t * 1.6 + seed) % 2 === 0;
    const bx = destX;
    const by = destY - destH * (kind === 'caixa' ? 0.95 : 0.985);
    const br = Math.max(1.5, destW * 0.025);
    ctx.fillStyle = on ? `rgba(255,58,58,${alpha})` : `rgba(110,28,32,${alpha})`;
    ctx.fillRect(bx - br, by - br, br * 2, br * 2);
    if (on) {
      ctx.fillStyle = `rgba(255,58,58,${0.26 * alpha})`;
      ctx.beginPath(); ctx.arc(bx, by, br * 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ── Pórtico de leitor de placa cyberpunk (treliça + painel LED + scanners) ─
export function drawPortico(ctx: CanvasRenderingContext2D, cx: number, baseY: number,
  roadHalfW: number, scale: number, clipY: number, t: number, seed: number,
  refW: number, canvasH: number): void {
  const postX = roadHalfW * 1.24;
  const topY = baseY - scale * 1650 * canvasH / 2;
  const beamH = Math.max(3, scale * 220 * canvasH / 2);
  const postW = Math.max(2, scale * 110 * refW / 2);
  const bot = Math.min(baseY, clipY || baseY);
  if (bot <= topY) return;

  // pilares laterais blindados + filetes neon ciano/rosa
  for (const sx of [-1, 1]) {
    const px = cx + sx * postX;
    ctx.fillStyle = '#202430';
    ctx.fillRect(px - postW / 2, topY, postW, bot - topY);
    ctx.fillStyle = '#363d50';
    ctx.fillRect(px - postW / 2, topY, Math.max(1, postW * 0.25), bot - topY);
    // fita neon vertical no pilar
    ctx.fillStyle = sx < 0 ? NEON_CIANO : NEON_ROSA;
    ctx.fillRect(px - sx * postW * 0.15, topY + beamH, Math.max(1, postW * 0.16), Math.max(0, bot - topY - beamH));
    // treliça diagonal
    ctx.strokeStyle = 'rgba(105,120,148,0.65)';
    ctx.lineWidth = Math.max(1, postW * 0.22);
    for (let i = 0; i < 5; i++) {
      const y0 = topY + (bot - topY) * i / 5;
      const y1 = topY + (bot - topY) * (i + 1) / 5;
      ctx.beginPath();
      ctx.moveTo(px - postW * 0.8, i % 2 ? y1 : y0);
      ctx.lineTo(px + postW * 0.8, i % 2 ? y0 : y1);
      ctx.stroke();
    }
  }

  // viga superior pesada + caixa escura de LED
  ctx.fillStyle = '#1b1f2b';
  ctx.fillRect(cx - postX - postW * 0.4, topY, postX * 2 + postW * 0.8, beamH);
  ctx.fillStyle = '#363e52';
  ctx.fillRect(cx - postX, topY, postX * 2, Math.max(1, beamH * 0.18));
  ctx.fillRect(cx - postX, topY + beamH * 0.82, postX * 2, Math.max(1, beamH * 0.18));

  // painel central de LED na viga (pisca sutilmente em ciano/vermelho)
  const signW = postX * 0.86;
  const signH = beamH * 0.62;
  ctx.fillStyle = '#090a12';
  ctx.fillRect(cx - signW / 2, topY + beamH * 0.19, signW, signH);
  ctx.strokeStyle = NEON_CIANO;
  ctx.lineWidth = Math.max(1, beamH * 0.08);
  ctx.strokeRect(cx - signW / 2, topY + beamH * 0.19, signW, signH);
  if (signH >= 7) {
    ctx.fillStyle = '#b4f8ff';
    ctx.font = `bold ${Math.max(6, Math.round(signH * 0.68))}px monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('ORDEM // SCANNER', cx, topY + beamH * 0.19 + signH * 0.74);
    ctx.textAlign = 'left';
  }

  // 3 câmeras/leitores de placa + feixe de scanner discreto para o asfalto
  const camW = Math.max(2.5, scale * 160 * refW / 2);
  const camH = Math.max(2, scale * 115 * canvasH / 2);
  for (const fx of [-0.56, 0, 0.56]) {
    const px = cx + fx * roadHalfW;
    const cy = topY + beamH;
    // feixe laser sutil descendo da câmera
    const scanH = Math.min(bot - (cy + camH), (bot - cy) * 0.45);
    if (scanH > 8 && camW > 6) {
      const scanOn = Math.floor(t * 2.4 + seed + fx * 5) % 2 === 0;
      const sg = ctx.createLinearGradient(px, cy + camH, px, cy + camH + scanH);
      sg.addColorStop(0, scanOn ? 'rgba(255,48,88,0.22)' : 'rgba(24,230,255,0.18)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(px - camW * 0.25, cy + camH);
      ctx.lineTo(px + camW * 0.25, cy + camH);
      ctx.lineTo(px + camW * 1.15, cy + camH + scanH);
      ctx.lineTo(px - camW * 1.15, cy + camH + scanH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#171b24';
    ctx.fillRect(px - camW / 2, cy, camW, camH);
    ctx.fillStyle = '#3e4658';
    ctx.fillRect(px - camW / 2, cy, camW, camH * 0.24);
    ctx.fillStyle = '#09101a';
    ctx.beginPath();
    ctx.arc(px, cy + camH * 0.62, Math.max(1, camW * 0.22), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = Math.floor(t * 2.5 + seed + fx * 3) % 2 === 0 ? '#ff3a44' : '#7a1c24';
    ctx.fillRect(px + camW * 0.26, cy + camH * 0.14, Math.max(1, camW * 0.15), Math.max(1, camW * 0.15));
  }
}

// ── Ponte aérea industrial / passarela de dutos com torres de apoio ──────
export function drawOverheadPipeBridge(ctx: CanvasRenderingContext2D, cx: number, baseY: number,
  roadHalfW: number, scale: number, clipY: number, t: number, seed: number,
  canvasH: number): void {
  const postX = roadHalfW * 1.48;
  const topY = baseY - scale * 2150 * canvasH / 2;
  const h = Math.max(3, scale * 250 * canvasH / 2);
  const postW = Math.max(2, scale * 165 * canvasH / 2);
  const bot = Math.min(baseY, clipY || baseY);
  if (bot <= topY) return;

  // torres metálicas de sustentação nos dois lados da avenida
  for (const sx of [-1, 1]) {
    const px = cx + sx * postX;
    ctx.fillStyle = '#181a26';
    ctx.fillRect(px - postW / 2, topY, postW, bot - topY);
    ctx.fillStyle = '#2d3246';
    ctx.fillRect(px - postW / 2, topY, Math.max(1, postW * 0.22), bot - topY);
    ctx.strokeStyle = 'rgba(84,96,124,0.55)';
    ctx.lineWidth = Math.max(1, postW * 0.14);
    for (let i = 0; i < 6; i++) {
      const y0 = topY + (bot - topY) * i / 6;
      const y1 = topY + (bot - topY) * (i + 1) / 6;
      ctx.beginPath();
      ctx.moveTo(px - postW * 0.45, i % 2 ? y1 : y0);
      ctx.lineTo(px + postW * 0.45, i % 2 ? y0 : y1);
      ctx.stroke();
    }
  }

  // viga treliçada principal com tubulações pesadas
  const span = postX + postW * 0.45;
  ctx.fillStyle = '#151724';
  ctx.fillRect(cx - span, topY, span * 2, h);
  ctx.fillStyle = '#2b3145';
  ctx.fillRect(cx - span, topY, span * 2, Math.max(1, h * 0.20));
  ctx.fillRect(cx - span, topY + h * 0.80, span * 2, Math.max(1, h * 0.20));
  // diagonais da treliça da ponte
  ctx.strokeStyle = 'rgba(78,90,118,0.65)';
  ctx.lineWidth = Math.max(1, h * 0.08);
  const cells = 10;
  for (let i = 0; i < cells; i++) {
    const x0 = cx - span + (span * 2) * i / cells;
    const x1 = cx - span + (span * 2) * (i + 1) / cells;
    ctx.beginPath();
    ctx.moveTo(x0, i % 2 ? topY + h : topY);
    ctx.lineTo(x1, i % 2 ? topY : topY + h);
    ctx.stroke();
  }
  // cabo pendurado em catenária abaixo da ponte
  ctx.strokeStyle = 'rgba(18,20,30,0.8)';
  ctx.lineWidth = Math.max(1, h * 0.06);
  const sag = scale * 220 * canvasH / 2;
  ctx.beginPath();
  ctx.moveTo(cx - postX, topY + h);
  ctx.quadraticCurveTo(cx, topY + h + sag, cx + postX, topY + h);
  ctx.stroke();
  // sinalização luminosa discreta
  const blink = Math.floor(t * 1.8 + seed) % 2 === 0;
  const dot = Math.max(1.5, h * 0.20);
  ctx.fillStyle = blink ? '#ff3a44' : '#6c1f28';
  ctx.fillRect(cx - dot / 2, topY + h * 0.40, dot, dot);
  ctx.fillStyle = NEON_CIANO;
  ctx.fillRect(cx - postX * 0.55, topY + h * 0.42, dot * 2, Math.max(1, dot * 0.55));
  ctx.fillRect(cx + postX * 0.55 - dot * 2, topY + h * 0.42, dot * 2, Math.max(1, dot * 0.55));
}
