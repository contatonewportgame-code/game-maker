// ── Fase 2 — SANGUE FRIO (protótipo jogável) ─────────────────────────────
// Base: capítulo 4 de "O Preço da Ordem" (caps. 2–3 viram a intro).
// Desenho aprovado: ~/workspace/game-maker-book-analysis/fase-2-sangue-frio.md
//
// Arquitetura (precedente = sala de treino): estado, nível, update e render
// PRÓPRIOS, sem reusar 'playing'/'paused'/'victory'/'gameover' da fase 1
// (aqueles caminhos têm ranking, checkpoints fixos por X e respawn que
// reconstrói a fase 1). O Game.tsx só entra nos pontos mínimos: submenu de
// fases sobre o menu, startFase2(), ramo de update/render vizinho ao treino.
//
// Este módulo NÃO importa Game.tsx, render.ts nem physics.ts: as funções de
// física e de desenho chegam injetadas (Fase2Deps / Fase2DrawAssets). Isso
// mantém o grafo de imports limpo (render/physics puxam assets .webp) e
// permite testar a lógica pura com tsx, sem navegador.
//
// O nível inteiro fica abaixo de x=19000 de propósito: a física da fase 1
// tem acoplamentos por X absoluto (escada de incêndio x≈21945+, rios
// x≈24820+) que não podem disparar aqui.

import type { Bullet, Drone, Keys, Particle, Platform, Player } from './types';
import {
  CANVAS_H, CANVAS_W, GROUND_Y, PLAYER_H, PLAYER_LIVES, PLAYER_MAX_HEALTH,
  PLAYER_ROLL_H, PLAYER_W, DRONE_H, DRONE_W, CAMERA_LEAD_X,
  HIT_INVINCIBILITY, HIT_STUN_DURATION,
} from './constants';
import { t } from './lang';

export type Fase2Screen = 'intro' | 'playing' | 'paused' | 'gameover' | 'fim';

export type Fase2Event =
  | 'alert'          // começou a ser visto (borda)
  | 'detected'       // alerta encheu — drone hostil
  | 'collect'        // pacote coletado
  | 'checkpoint'
  | 'shot'           // drone hostil atirou
  | 'hit'            // jogador atingido
  | 'death'
  | 'execShot'       // tiro da execução no beco (+ silêncio)
  | 'execEnd'        // fim do beco — música volta
  | 'guardShot'      // Jay atira no guarda (pistola dela)
  | 'jalecoVoice'    // "Não, por favor..." (balão já aprovado, agora com voz)
  | 'guardVoice'     // "Não se mexa!" (balão já aprovado, agora com voz)
  | 'guardPain'      // grito de dor do guarda no tiro do joelho/perna
  | 'guardBackup'    // "Preciso de reforços!" no rádio, após o tiro no joelho (Cris, 2026-12-28)
  | 'jalecoPain'     // grito de dor do jaleco ao morrer (Dor 1 do capanga)
  | 'guardDeath'     // grito de morte do guarda no tiro final (Dor 4 do Dente)
  | 'guardRifleShot' // guarda atira de fuzil (não é laser)
  | 'knifeThrow'     // faca sai da mão da Jay
  | 'knife'          // faca na lente do drone
  | 'countdownZero'  // os cinco minutos zeraram — patrulha agressiva
  | 'door'           // saída dos fundos liberada (5/5)
  | 'finish'
  | 'gameover';

export interface Fase2Input {
  keys: Keys;
  confirm: boolean;   // Espaço/Enter/SELECIONAR (borda, já consumido pelo Game)
  esc: boolean;       // Esc / botão pausa do celular (borda)
  navUp: boolean;
  navDown: boolean;
  click: { x: number; y: number } | null; // clique/toque no canvas (coords lógicas)
}

export interface Fase2Deps {
  updatePlayer: (p: Player, keys: Keys, platforms: Platform[], dt: number,
    spawnParticle: (x: number, y: number, color: string) => void) => void;
  updateDrone: (drone: Drone, player: Player, bullets: Bullet[], dt: number,
    spawnParticle: (x: number, y: number, color: string) => void,
    platforms: Platform[]) => number;
  spawnParticle: (particles: Particle[], x: number, y: number, color: string) => void;
}

export interface Fase2DrawAssets {
  // Sprites da Jay (mesmo estilo/tamanho das folhas do Horácio); se ainda
  // não carregaram, drawJay cai para o desenho por código.
  jayRunSheet?: HTMLImageElement | null;
  jayIdle?: HTMLImageElement | null;
  jayCrouch?: HTMLImageElement | null;
  jayJumpSheet?: HTMLImageElement | null;
  jayRollSheet?: HTMLImageElement | null;
  jayClimbSheet?: HTMLImageElement | null;
  coverPneus?: HTMLImageElement | null;
  coverLixeira?: HTMLImageElement | null;
  coverCacamba?: HTMLImageElement | null;
  guardWalkSheet?: HTMLImageElement | null;
  manCoatSheet?: HTMLImageElement | null;
  guardDownSheet?: HTMLImageElement | null;
  guardKillSheet?: HTMLImageElement | null;
  jayActionSheet?: HTMLImageElement | null;
  jayShootSheet?: HTMLImageElement | null;
  jayThrowSheet?: HTMLImageElement | null;
  standingTire?: HTMLImageElement | null;
  drawPlatforms: (ctx: CanvasRenderingContext2D) => void;
  drawPlayer: (ctx: CanvasRenderingContext2D) => void;
  drawDrone: (ctx: CanvasRenderingContext2D) => void;
  drawBullets: (ctx: CanvasRenderingContext2D) => void;
  drawParticles: (ctx: CanvasRenderingContext2D) => void;
}

// ── Geometria do nível (comprimida; alvo 2:30–4:00) ─────────────────────
export const FASE2_END_X = 19450;      // trigger do fim (viaduto)
export const FASE2_LEVEL_MAX_X = 20000;
const DOOR_X = 12280;                  // saída dos fundos do galpão
const GALPAO_ENTRY_X = 9250;           // queda pela lateral do telhado
const BECO_TRIGGER_X = 12400; // logo ao sair do galpão
const BECO_BOX_X = 12560;     // caixas atrás das quais Prata e Jay assistem
const BECO_VICTIM_X = 12860;  // homem de jaleco (centro do sprite)
const BECO_DRONE_X = 12980;   // drone da execução, já no beco mirando o homem
// Enquadramento da cena: de Prata/Jay (12400) ao drone (13044) são ~644px,
// então cabe até na largura lógica mínima do celular (700) com a câmera
// centrada em 12720 — mover só a caixa não trazia o drone (13240) para a tela.
const BECO_SCENE_CENTER_X = 12720;
// Linha do tempo (ms) da cena em que a Jay derruba o guarda.
const GUARDA_T = {
  land: 900,      // Jay termina o pulo do caixote e saca
  lowAim: 1150,   // mira baixa (pernas)
  shot1: 1300,    // tiro na perna
  hitEnd: 1550,   // fim do tranco: começa a cair de joelho
  backup: 1650,   // guarda pede reforços no rádio (balão + voz Neto)
  kneel: 1850,    // ajoelhado segurando a perna
  // +250ms daqui em diante (2026-12-28): respiro p/ o pedido de
  // reforços caber entre o grito de dor e o tiro fatal.
  aim: 2400,      // ergue o fuzil para a Jay
  highAim: 2800,  // Jay sobe a mira para a cabeça
  shot2: 3300,    // tiro na cabeça
  topple: 3550,   // tomba
  dead: 3850,     // caído
  line: 4000,     // fala do Prata
  end: 5650,
} as const;
const GUARD_STOP_X = 13650; // onde o guarda para quando leva o primeiro tiro
const SHOT_FLASH_MS = 90;
// Ponta do cano da Jay dentro do frame de 190×158 (mira baixa / mira alta)
const JAY_MUZZLE_LOW: [number, number] = [128, 112]; // já com o recuo
const JAY_MUZZLE_HIGH: [number, number] = [149, 60];

function drawMuzzleFlash(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(255,200,90,0.35)';
  ctx.beginPath(); ctx.arc(6, 0, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(20, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6d0';
  ctx.fillRect(0, -2, 9, 4);
  ctx.restore();
}
// Linha do tempo (ms) da execução do homem de jaleco no beco.
const JALECO_T = {
  plead: 0,       // mãos pra cima: "Não, por favor..."
  tremble: 900,   // recua tremendo, drone mirando
  shot: 1380,     // clarão do tiro (antes do tranco)
  clutch: 1750,   // mão no peito, cambaleando
  buckle: 2050,   // joelhos cedendo
  kneel: 2350,    // de joelhos, cabeça baixa
  topple: 2700,   // tombando de lado
  dead: 3050,     // caído
  droneLeave: 3200, // drone sai voando sem vê-los
  line: 3400,     // fala da Jay
  end: 5000,
} as const;
const GUARDA_TRIGGER_X = 13180; // Prata para atrás da caixa e observa o guarda vindo // depois da caixa (13280–13372): automático ao pular a caixa, Jay toma a frente
const KNIFE_TRIGGER_X = 16280;
// Linha do tempo (ms) da cena da faca no drone de apoio.
const FACA_T = {
  draw: 0,        // Jay saca a faca
  windup: 350,    // arma o braço
  release: 650,   // solta a faca
  impact: 1150,   // faca crava na lente
  fall: 1250,     // drone começa a cair girando
  dead: 2300,     // destroço no chão, faca cravada
  // Diálogo do livro (cap. 4, Cris 2026-12-28): depois do drone
  // caído, respiro, Prata em choque, Jay seca, e o "Sem olho"
  // fecha como antes. Cena estendida só no trecho das falas.
  prataLine: 2650, // "Você... matou o guarda. Direto assim." (3,83s)
  jayReply: 6880,  // "Ele já tava morto..." (5,05s)
  line: 12330,     // "Sem olho, sem caça. Anda."
  end: 15230,
} as const;
const COUNTDOWN_MS = 5 * 60 * 1000;    // "cinco minutos, e a gente sai"

export interface TrechoDef {
  id: number;
  startX: number;        // onde o trecho começa (checkpoint na entrada)
  checkpointX: number;   // respawn em chão firme
  objective: string;     // texto discreto do HUD (PT; traduzido via lang.ts)
  jayRespawn: { x: number; y: number };
}

export const TRECHOS: TrechoDef[] = [
  { id: 0, startX: 0,     checkpointX: 140,   objective: 'Siga a Jay. Abaixe na frente da cobertura quando a luz passar.', jayRespawn: { x: 320, y: GROUND_Y } },
  { id: 1, startX: 2300,  checkpointX: 2380,  objective: 'Atravesse o território cinza sem ser visto.', jayRespawn: { x: 2560, y: GROUND_Y } },
  { id: 2, startX: 5600,  checkpointX: 5680,  objective: 'Passe pelos guardas sem ser visto.', jayRespawn: { x: 5860, y: GROUND_Y } },
  { id: 3, startX: 9250,  checkpointX: 9420,  objective: 'Colete os 5 pacotes de remédios.', jayRespawn: { x: 9340, y: GROUND_Y } }, // Jay junto do Prata no início do galpão, não na porta longe dele
  { id: 4, startX: 12400, checkpointX: 12500, objective: 'Saia pelos fundos com a mochila cheia.', jayRespawn: { x: 12473, y: GROUND_Y } },
  { id: 5, startX: 13450, checkpointX: 13500, objective: 'CORRE!', jayRespawn: { x: 13700, y: GROUND_Y } },
  { id: 6, startX: 16500, checkpointX: 16580, objective: 'Atravesse o túnel. Role sob os canos.', jayRespawn: { x: 16800, y: GROUND_Y } },
  { id: 7, startX: 18650, checkpointX: 18720, objective: 'Caminhe com a Jay até o fim do viaduto.', jayRespawn: { x: 18850, y: GROUND_Y } }, // depois do 2º tubo (18300–18600): checkpoint em chão firme, fora da hitbox
];

export function trechoAtX(x: number): number {
  let id = 0;
  for (const tr of TRECHOS) if (x >= tr.startX) id = tr.id;
  return id;
}

// ── Entidades da furtividade ─────────────────────────────────────────────
export interface Fase2Camera {
  x: number; y: number;
  baseAngle: number;  // rad; 0 = direita, PI/2 = baixo
  amp: number;        // amplitude do giro (rad)
  speed: number;      // rad/ms do seno
  phase: number;
  range: number;
  halfAngle: number;
  rate: number;       // alerta por segundo dentro do cone
  kind: 'camera' | 'torre';
  back?: boolean;     // de costas para a tela: sem lente, luz atrás dela;
                      // esconderijo inverte — passa-se POR TRÁS dos objetos
}

export interface Fase2Sensor {
  x1: number; x2: number; y: number; // feixe horizontal entre postes
  period: number; phase: number;      // pisca: ativo 62% do ciclo
}

export interface Fase2Package { x: number; y: number; taken: boolean; daJay?: boolean }
export interface HideZone { x: number; y: number; w: number; h: number; label: 'lona' | 'sombra' | 'cobertura' }

// Coberturas do tutorial (pneus/lixeira/caçamba em pixel art): objetos de
// FUNDO no caminho varrido pela câmera alta, sem colisão — como o pneu do
// ferro-velho da fase 1 (o tiro acerta o pneu, não o Horácio), invertido:
// o Prata passa NA FRENTE do objeto, mas só ABAIXADO a luz não o
// identifica; em pé não adianta. E atravessar a luz não é opção: a taxa
// é alta o bastante para a barra encher no meio da travessia — tem que
// respeitar as coberturas e esperar a luz passar.
export interface CoverProp { x: number; w: number; h: number; kind: 'pneus' | 'lixeira' | 'cacamba'; front?: boolean }
const COVERS: CoverProp[] = [
  // Trecho 0 — tutorial
  { x: 1240, w: 150, h: 70, kind: 'pneus' },
  { x: 1490, w: 120, h: 120, kind: 'lixeira' },
  { x: 1710, w: 150, h: 70, kind: 'pneus' },
  { x: 1950, w: 190, h: 83, kind: 'cacamba' },
  // Trecho 1 — território cinza, de cobertura em cobertura
  { x: 2420, w: 150, h: 70, kind: 'pneus' },
  { x: 3030, w: 120, h: 120, kind: 'lixeira' },
  { x: 3400, w: 150, h: 70, kind: 'pneus' },
  { x: 4080, w: 120, h: 120, kind: 'lixeira' },
  { x: 4460, w: 190, h: 83, kind: 'cacamba' },
  // Zona da câmera de costas: objetos em PRIMEIRO PLANO (passar por trás)
  { x: 5030, w: 120, h: 120, kind: 'lixeira', front: true },
  { x: 5300, w: 150, h: 70, kind: 'pneus', front: true },
  { x: 5620, w: 190, h: 83, kind: 'cacamba', front: true }, // mais à esquerda: esconde sem cair no cone
  // Área neutra dos guardas (entre câmeras e galpão): só pneus da fase 1
  { x: 6250, w: 150, h: 70, kind: 'pneus' },
  { x: 6700, w: 150, h: 70, kind: 'pneus' },
  { x: 7150, w: 150, h: 70, kind: 'pneus' },
];

const CAMERAS: Fase2Camera[] = [
  // Trecho 0 — tutorial: câmera ALTA no poste, varrendo a rua de um lado
  // ao outro (scan lento). O caminho tem pneus/lixeiras/caçamba para
  // agachar atrás quando a luz passa — avançar com calma, de cobertura
  // em cobertura.
  { x: 1700, y: GROUND_Y - 300, baseAngle: Math.PI / 2, amp: 0.85, speed: 0.00052, phase: 0, range: 580, halfAngle: 0.30, rate: 1000, kind: 'camera' },
  // Trecho 1 — mais câmeras altas de scan, mesmo detector do tutorial:
  // atravessar a luz enche a barra; abaixar na frente da cobertura salva.
  // amp maior nesta câmera: com 0.85 o cone nunca abria janela limpa entre
  // a lixeira (3030) e os pneus (3400) — travessia sem entrar no feixe era
  // impossível e a Jay ficava esperando na lixeira sem avançar.
  { x: 3300, y: GROUND_Y - 300, baseAngle: Math.PI / 2, amp: 0.96, speed: 0.00057, phase: 1.2, range: 580, halfAngle: 0.30, rate: 1000, kind: 'camera' },
  { x: 4450, y: GROUND_Y - 300, baseAngle: Math.PI / 2, amp: 0.85, speed: 0.00062, phase: 3.4, range: 580, halfAngle: 0.30, rate: 1000, kind: 'camera' },
  // Última do trecho 1: câmera DE COSTAS para a tela escaneando — a lente
  // não aparece, só a luz atrás dela. Aqui o esconderijo inverte: os
  // objetos ficam em primeiro plano e eles passam POR TRÁS, como o
  // Horácio atrás dos pneus do ferro-velho na fase 1.
  { x: 5450, y: GROUND_Y - 300, baseAngle: Math.PI / 2, amp: 0.85, speed: 0.00068, phase: 5.1, range: 580, halfAngle: 0.30, rate: 1000, kind: 'camera', back: true },
  // Trecho 2 — luz da torre sobre o telhado (feixe pálido, sem cor neon)
  { x: 8980, y: 26, baseAngle: Math.PI / 2, amp: 0.55, speed: 0.0007, phase: 0.6, range: 420, halfAngle: 0.30, rate: 520, kind: 'torre' },
  // Trecho 3 — interior
  { x: 10850, y: 122, baseAngle: Math.PI / 2, amp: 0.8, speed: 0.00085, phase: 2.0, range: 430, halfAngle: 0.37, rate: 260, kind: 'camera' } // galpão: só dive roll,
];

const SENSORS: Fase2Sensor[] = [
  { x1: 3760, x2: 3910, y: GROUND_Y - 36, period: 1600, phase: 0 }, // no lugar do pneu; lixeira livre
  { x1: 10050, x2: 10250, y: GROUND_Y - 36, period: 1500, phase: 200 },
  { x1: 11100, x2: 11300, y: GROUND_Y - 36, period: 1300, phase: 700 },
];

// Esconderijos legíveis: dentro da zona (atrás de lona/sombra marcada)
// nenhum cone/feixe enche o alerta. Desenhados como lona escura / sombra.
const HIDE_ZONES: HideZone[] = [
  // Tutorial: ABAIXADO na frente de cada cobertura, a luz não identifica
  // (em pé não adianta — a câmera vê por cima do objeto).
  ...COVERS.map(c => ({
    x: c.x - 4, y: GROUND_Y - 80, w: c.w + 8, h: 80, label: 'cobertura' as const,
  })),
  { x: 10380, y: GROUND_Y - 84, w: 170, h: 84, label: 'lona' },   // interior
  { x: 11580, y: GROUND_Y - 84, w: 170, h: 84, label: 'lona' },   // interior
];

const OIL_ZONES = [
  { x1: 14650, x2: 14950 },  // fuga
  { x1: 15550, x2: 15800 },  // fuga
  { x1: 17850, x2: 18100 },  // graxa no túnel
];

const VAPOR_VENTS = [15050, 16120];

// Waypoints da Jay (x, y dos pés). Ela corre à frente até o ponto seguro
// do trecho e espera agachada se o jogador atrasar. Sem HP, sem escolta.
const JAY_WAYPOINTS: { x: number; y: number }[] = [
  { x: 700, y: GROUND_Y }, { x: 1780, y: GROUND_Y },                    // T0
  { x: 2900, y: GROUND_Y }, { x: 4480, y: GROUND_Y }, { x: 5450, y: GROUND_Y }, // T1 (pula o buraco 4200–4360)
  { x: 6750, y: GROUND_Y }, { x: 7520, y: GROUND_Y }, { x: 7730, y: GROUND_Y - 170 },             // T2 grade
  { x: 8050, y: GROUND_Y - 124 }, { x: 8660, y: 150 }, { x: 9120, y: 150 }, // caixas → canos → telhado
  { x: 9420, y: GROUND_Y },                                             // cai p/ dentro
  { x: 11950, y: GROUND_Y },                                            // T3 espera na saída
  { x: 12473, y: GROUND_Y },                                            // T4 ao lado do Prata, atrás das caixas
  { x: 13760, y: GROUND_Y }, { x: 15600, y: GROUND_Y }, { x: 16360, y: GROUND_Y }, // T5 fuga
  { x: 17000, y: GROUND_Y }, { x: 18150, y: GROUND_Y },                 // T6 túnel (pula a água)
  { x: 18850, y: GROUND_Y }, { x: 19360, y: GROUND_Y },                 // T7 viaduto
];

interface SpeechTrigger { x: number; text: string; shown: boolean }
function makeSpeech(): SpeechTrigger[] {
  return [
    { x: 350, text: 'Cinéria. Setor 8. Fica atrás de mim.', shown: false },
    { x: 1050, text: 'Abaixa na frente dos pneus e das lixeiras quando a luz passar. Atravessar a luz, nem pensar.', shown: false },
    { x: 2450, text: 'Mais câmeras varrendo. De cobertura em cobertura — e os sensores piscam.', shown: false },
    { x: 4920, text: 'Essa câmera tá de costas. Aqui a gente passa por trás dos objetos.', shown: false },
    { x: 5950, text: 'Guardas com lanterna. Atrás dos pneus quando o feixe passar.', shown: false },
    { x: 7450, text: 'Pela grade. O telhado é o caminho.', shown: false },
    { x: 9500, text: 'Cinco minutos, cinco pacotes. Cruz dourada eu pego, vermelhos são seus.', shown: false },
    { x: 13550, text: 'Não para. Não olha pra trás.', shown: false },
    { x: 16650, text: 'Por aqui. O túnel leva pra fora.', shown: false },
    { x: 18600, text: 'Eu só tô cansada... de só sobreviver.', shown: false },
  ];
}

// ── Nível (Platform[]) ───────────────────────────────────────────────────
function P(x: number, y: number, w: number, h: number, type: Platform['type'],
  extra?: Partial<Platform>): Platform {
  return { x, y, w, h, type, ...extra };
}
const GY = GROUND_Y;

export function generateFase2Level(): { platforms: Platform[]; door: Platform } {
  const platforms: Platform[] = [
    // Chão com dois buracos (destroços no T1, água no túnel)
    P(-400, GY, 4600, 90, 'ground'),            // -400..4200
    P(4360, GY, 13440, 90, 'ground'),           // 4360..17800
    P(17980, GY, 2020, 90, 'ground'),           // 17980..20000 (água 17800..17980)
    P(-80, -200, 40, GY + 200, 'wall'),         // parede inicial
    P(19900, -200, 60, GY + 200, 'wall'),       // fim do viaduto

    // ── Trecho 0 — tutorial ──
    P(620, GY - 52, 92, 52, 'box'),
    P(980, GY - 96, 210, 96, 'box'),   // contêiner

    // ── Trecho 1 — território cinza ──
    P(2750, GY - 96, 220, 96, 'box'),  // contêiner
    P(3300, GY - 132, 380, 16, 'platform', { oneWay: true }),// telhado baixo
    P(3560, GY - 62, 92, 62, 'box'),
    P(3652, GY - 124, 92, 124, 'box'),
    P(4700, GY - 96, 240, 96, 'box'),  // contêiner

    // ── Trecho 2 — entrada do galpão ──
    P(7720, GY - 170, 18, 170, 'wall', { climbable: true }), // grade
    P(8000, GY - 62, 92, 62, 'box'),
    P(8000, GY - 124, 92, 62, 'box'),
    P(8250, GY - 192, 320, 14, 'platform', { oneWay: true }),// canos
    P(8550, 150, 720, 18, 'platform'),                        // telhado do galpão
    P(9180, 168, 24, GY - 168, 'wall'),                       // parede lateral (entrada é por cima)
    P(12280, -100, 26, 250, 'wall'),    // muro visível fim do telhado

    // ── Trecho 3 — interior ──
    P(9500, 92, DOOR_X + 26 - 9500, 16, 'platform'),          // teto interno
    P(9600, GY - 120, 420, 14, 'platform', { oneWay: true }), // prateleiras
    P(10150, GY - 212, 420, 14, 'platform', { oneWay: true }),
    P(10750, GY - 120, 420, 14, 'platform', { oneWay: true }),
    P(11300, GY - 212, 420, 14, 'platform', { oneWay: true }),
    P(11750, GY - 120, 380, 14, 'platform', { oneWay: true }),
    P(9850, GY - 72, 96, 72, 'box'),                          // pilhas sob lona
    P(10450, GY - 112, 96, 112, 'box'),
    P(11050, GY - 72, 96, 72, 'box'),
    P(11650, GY - 112, 96, 112, 'box'),

    // ── Trecho 4 — beco ──
    P(BECO_BOX_X, GY - 92, 170, 92, 'wall'),                       // caixas do esconderijo
    P(13280, GY - 58, 92, 58, 'box'),

    // ── Trecho 5 — fuga ──
    P(14200, GY - 96, 220, 96, 'box'), // contêineres
    P(15200, GY - 96, 220, 96, 'box'),
    P(15900, GY - 170, 18, 170, 'wall', { climbable: true }),// grade

    // ── Trecho 6 — túnel ──
    // Canos baixos: hitbox deixa 40px de folga — rolar/agachar passa.
    P(17300, GY - 125, 260, 62, 'platform', {
      // freeHitbox: sem ele o clampBox corta a hitbox p/ h=62 (fundo GY-63,
      // acima da cabeça em pé GY-50) e o Prata atravessa em pé.
      isRollUnder: true, freeHitbox: true, collisionBoxes: [{ x: 0, y: 0, w: 260, h: 91 }], // só rolando
    }),
    P(17120, GY - 224, 54, 224, 'wall', { isLadder: true, hideRender: true }), // escada manutenção
    P(17060, GY - 224, 280, 14, 'platform', { oneWay: true }),
    P(18300, GY - 125, 300, 62, 'platform', {
      isRollUnder: true, freeHitbox: true, collisionBoxes: [{ x: 0, y: 0, w: 300, h: 91 }], // só rolando
    }),

    // ── Trecho 7 — viaduto ──
    P(19000, GY - 46, 120, 46, 'obstacle'),                   // destroço no deck
  ];
  // Porta dos fundos: parede inteira até o teto (não dá pra pular por cima);
  // abre deslizando para cima quando os 5 pacotes estão na mochila.
  for (const plat of platforms) {
    if (plat.type === 'platform') plat.hideRender = true;
    // Desenho próprio exato (drawCustomPlatforms): o render da fase 1
    // desenha caixas em módulos de 55px e elas flutuavam sobre o chão.
    if (plat.type === 'box' || plat.type === 'obstacle') plat.hideRender = true;
    if (plat.type === 'wall' && plat.w >= 150) plat.hideRender = true; // contêineres/beco
    if (plat.x === 9180) plat.hideRender = true; // parede lateral do galpão
  }
  const door = P(DOOR_X, 92, 26, GY - 92, 'wall'); // até o teto, sem vão
  platforms.push(door);
  return { platforms, door };
}

function makePackages(): Fase2Package[] {
  return [
    { x: 9750, y: GY - 26, taken: false },        // chão, atrás das caixas
    { x: 9960, y: GY - 120 - 26, taken: false },  // prateleira baixa
    { x: 10080, y: GY - 26, taken: false, daJay: true },  // chão, no caminho da Jay
    { x: 10880, y: GY - 26, taken: false, daJay: true },  // chão, no caminho da Jay
    { x: 11920, y: GY - 120 - 26, taken: false }, // perto da saída
  ];
}

// ── Estado ───────────────────────────────────────────────────────────────
export interface Fase2State {
  screen: Fase2Screen;
  introPage: number;
  player: Player;
  drone: Drone;               // drone hostil / de apoio (updateDrone)
  droneActive: boolean;
  bullets: Bullet[];
  particles: Particle[];
  platforms: Platform[];
  door: Platform;
  doorOpen: boolean;
  camera: { x: number; y: number };
  time: number;               // ms de gameplay (sem intro/pausa)
  lives: number;
  trecho: number;
  checkpointTrecho: number;
  alert: number;              // 0..100
  seenNow: boolean;
  hostile: boolean;           // drone perseguindo por detecção
  fugaDrone: boolean;         // drone de apoio do trecho 5 (forçado)
  detectedCount: number;
  packages: Fase2Package[];
  packagesCollected: number;
  countdownMs: number;        // cinco minutos a partir da entrada no galpão
  countdownStarted: boolean;
  aggressive: boolean;        // contagem zerou: patrulha mais agressiva
  // Jay é um corpo físico de verdade (Player + updatePlayer com teclas de IA):
  // corre, pula buracos, escala grades/contêineres e rola sob canos pelas
  // mesmas regras do Prata — nada de voar/atravessar entre waypoints.
  // x/y são o centro/pés do corpo, sincronizados a cada frame p/ desenho/falas.
  jay: {
    x: number; y: number; wp: number; facingRight: boolean;
    crouching: boolean; running: boolean; animTimer: number;
    body: Player; stuckMs: number; lastX: number; falls: number;
    hideMs: number; dashMs: number;
    mirror: { t: number; keys: Keys }[];
  };
  speech: { text: string; until: number; speaker: 'jay' | 'prata' } | null;
  pendingSpeechVoices: string[]; // textos de balão (Jay/Prata) aguardando voz (Game drena)
  speechTriggers: SpeechTrigger[];
  patrolDrone: { x: number; dir: 1 | -1 };   // patrulha do trecho 1
  guards: { x: number; dir: 1 | -1; min: number; max: number; shootMs: number }[];
  radioMs: number;   // guarda avistou: rádio -> tiro -> um drone
  scripted: { kind: 'beco' | 'guarda' | 'faca' | 'fim'; t: number } | null;
  becoDone: boolean;
  becoDroneWaiting: boolean; // drone da execução já posicionado, mirando o homem (não caça o Prata)
  becoPleadPlayed: boolean;   // súplica do jaleco já disparou na aproximação
  guardaDone: boolean;
  knifeDone: boolean;
  victimDown: boolean;        // homem de jaleco
  victimStage: number;        // quadro da folha do jaleco (0 mãos pra cima … 6 caído)
  guardDown: boolean;
  guardLeg: boolean;
  guardAim: boolean;
  droneDown: { x: number; y: number } | null; // drone derrubado pela faca
  knife: { x: number; y: number; tx: number; ty: number; t: number } | null;
  menuFocus: number;          // pausa/gameover/fim
  shake: number;
  finalStats: { timeMs: number; packages: number; detected: number } | null;
  doorMsgUntil: number;
}

export function createFase2State(
  makePlayer: () => Player,
  makeDrone: () => Drone,
  skipIntro = false,
): Fase2State {
  const { platforms, door } = generateFase2Level();
  const player = makePlayer();
  player.x = 140;
  player.y = GY - PLAYER_H;
  const drone = makeDrone();
  drone.x = -400; drone.y = 90;
  const jayBody = makePlayer();
  jayBody.x = 320 - PLAYER_W / 2;
  jayBody.y = GY - PLAYER_H;
  return {
    screen: skipIntro ? 'playing' : 'intro',
    introPage: 0,
    player, drone, droneActive: false,
    bullets: [], particles: [],
    platforms, door, doorOpen: false,
    camera: { x: 0, y: 0 },
    time: 0, lives: PLAYER_LIVES,
    trecho: 0, checkpointTrecho: 0,
    alert: 0, seenNow: false, hostile: false, fugaDrone: false,
    detectedCount: 0,
    packages: makePackages(), packagesCollected: 0,
    countdownMs: COUNTDOWN_MS, countdownStarted: false, aggressive: false,
    jay: {
      x: 320, y: GY, wp: 0, facingRight: true, crouching: false, running: false,
      animTimer: 0, body: jayBody, stuckMs: 0, lastX: 320, falls: 0, hideMs: 0, dashMs: 0, mirror: [],
    },
    speech: null, speechTriggers: makeSpeech(), pendingSpeechVoices: [],
    patrolDrone: { x: 2800, dir: 1 },
    radioMs: 0,
    guards: [
      { x: 6400, dir: 1, min: 6150, max: 6650, shootMs: 0 },
      { x: 7250, dir: -1, min: 6850, max: 7500, shootMs: 0 },
    ],
    scripted: null, becoDone: false, becoDroneWaiting: false, becoPleadPlayed: false, guardaDone: false, knifeDone: false,
    victimDown: false, victimStage: 0, guardDown: false, guardLeg: false, guardAim: false, droneDown: null, knife: null,
    menuFocus: 0, shake: 0, finalStats: null, doorMsgUntil: 0,
  };
}

// ── Funções puras (testáveis) ────────────────────────────────────────────
export function cameraAngleAt(cam: Fase2Camera, timeMs: number): number {
  return cam.baseAngle + Math.sin(timeMs * cam.speed + cam.phase) * cam.amp;
}

function angleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}

export function pointInCone(
  ox: number, oy: number, angle: number, range: number, halfAngle: number,
  px: number, py: number,
): boolean {
  const dx = px - ox, dy = py - oy;
  const dist = Math.hypot(dx, dy);
  if (dist > range || dist < 1) return false;
  return angleDiff(Math.atan2(dy, dx), angle) <= halfAngle;
}

export function sensorActiveAt(sensor: Fase2Sensor, timeMs: number): boolean {
  const cyc = ((timeMs + sensor.phase) % sensor.period) / sensor.period;
  return cyc < 0.62;
}

// Ambiente sonoro da furtividade (Cris, 2026-12-28): o Game lê isto a
// cada frame e posiciona os sons — só o laser mais perto é audível
// (nunca três hums empilhados) e o drone de patrulha só existe no
// trecho 1 sem hostil, como o desenho dele. Função pura p/ simular.
export interface Fase2Ambient {
  laserIndex: number;   // sensor mais perto do Prata
  laserActive: boolean; // feixe aceso agora (mesmo estado do desenho)
  laserDist: number;    // px do centro do sensor ao centro do Prata
  laserPan: number;     // -0.8..0.8 (sensor à esquerda/direita)
  patrolActive: boolean;
  patrolDist: number;
  patrolPan: number;
}

export function fase2AmbientAt(s: Fase2State): Fase2Ambient {
  const cx = s.player.x + PLAYER_W / 2;
  let laserIndex = 0, laserDist = Infinity, laserCx = 0;
  SENSORS.forEach((sen, i) => {
    const scx = (sen.x1 + sen.x2) / 2;
    const d = Math.abs(scx - cx);
    if (d < laserDist) { laserDist = d; laserIndex = i; laserCx = scx; }
  });
  const clampPan = (dx: number, range: number) =>
    Math.max(-0.8, Math.min(0.8, dx / range));
  return {
    laserIndex,
    laserActive: sensorActiveAt(SENSORS[laserIndex], s.time),
    laserDist,
    laserPan: clampPan(laserCx - cx, 600),
    patrolActive: s.trecho === 1 && !s.hostile,
    patrolDist: Math.abs(s.patrolDrone.x - cx),
    patrolPan: clampPan(s.patrolDrone.x - cx, 700),
  };
}

export function playerHiddenAt(px: number, py: number, crouched = false): boolean {
  const cx = px + PLAYER_W / 2, cy = py + PLAYER_H / 2;
  return HIDE_ZONES.some(z =>
    // Cobertura só esconde abaixado; lona/sombra escondem sempre.
    (z.label !== 'cobertura' || crouched) &&
    cx >= z.x && cx <= z.x + z.w && cy >= z.y - 10 && cy <= z.y + z.h);
}

function playerCrouched(s: Fase2State): boolean {
  const p = s.player;
  return p.isCrouching || p.forcedCrouch || p.isRolling;
}

// Segmento câmera→jogador bloqueado por contêiner/caixa alta (LOS simples).
function segmentBlocked(x1: number, y1: number, x2: number, y2: number): boolean {
  for (const p of LOS_BLOCKERS) {
    // amostragem grosseira é suficiente p/ protótipo e é determinística
    for (let i = 1; i < 12; i++) {
      const f = i / 12;
      const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
      if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return true;
    }
  }
  return false;
}
const LOS_BLOCKERS = [
  { x: 980, y: GY - 96, w: 210, h: 96 },
  { x: 2750, y: GY - 96, w: 220, h: 96 },
  { x: 4700, y: GY - 96, w: 240, h: 96 },
  { x: 7720, y: GY - 170, w: 18, h: 170 }, // muro/grade dos guardas bloqueia luz
  { x: 10450, y: GY - 112, w: 96, h: 112 },
  { x: 11650, y: GY - 112, w: 96, h: 112 },
  { x: BECO_BOX_X, y: GY - 92, w: 170, h: 92 },
  { x: 14200, y: GY - 96, w: 220, h: 96 },
  { x: 15200, y: GY - 96, w: 220, h: 96 },
];

/** Taxa de alerta (por segundo) que o jogador está sofrendo agora. 0 = não visto. */
export function detectionRateAt(s: Fase2State): number {
  const p = s.player;
  const cx = p.x + PLAYER_W / 2;
  const ph = p.isRolling ? PLAYER_ROLL_H : PLAYER_H;
  const cy = p.y + ph / 2;
  if (playerHiddenAt(p.x, p.y, playerCrouched(s))) return 0;
  let rate = 0;
  for (const cam of CAMERAS) {
    if (Math.abs(cam.x - cx) > cam.range + 80) continue;
    const ang = cameraAngleAt(cam, s.time);
    if (pointInCone(cam.x, cam.y, ang, cam.range, cam.halfAngle, cx, cy) &&
        !segmentBlocked(cam.x, cam.y, cx, cy)) {
      rate = Math.max(rate, cam.rate);
    }
  }
  for (const sen of SENSORS) {
    if (!sensorActiveAt(sen, s.time)) continue;
    const top = p.y + (PLAYER_H - ph);
    const crouched = p.isCrouching || p.forcedCrouch;
    const effTop = crouched ? GY - 30 : top;
    if (cx >= sen.x1 && cx <= sen.x2 && effTop <= sen.y && p.y + PLAYER_H >= sen.y) {
      rate = Math.max(rate, sen.x1 > 9000 ? 260 : 1000); // laser galpão dive-only
    }
  }
  // Drone de patrulha (trecho 1): luz de busca apontada p/ baixo-frente
  if (s.trecho === 1 && !s.hostile) {
    const dx = s.patrolDrone.x, dy = 88;
    const ang = Math.PI / 2 + s.patrolDrone.dir * 0.38;
    if (pointInCone(dx, dy, ang, 360, 0.32, cx, cy) && !segmentBlocked(dx, dy, cx, cy)) {
      rate = Math.max(rate, 1000);
    }
  }
  // Lanterna dos guardas (antes do galpão): feixe na frente deles
  if (s.trecho === 2 || s.hostile || (s.camera.x > 5200 && s.camera.x < 8200)) {
    for (const g of s.guards) {
      const ang = g.dir > 0 ? 0.10 : Math.PI - 0.10;
      if (pointInCone(g.x, GY - 72, ang, 270, 0.24, cx, cy) &&
          !segmentBlocked(g.x, GY - 72, cx, cy)) {
        rate = Math.max(rate, 1000);
      }
      // Pular por cima do guarda também é detectado
      if (Math.abs(cx - g.x) < 110 && cy < GY - 30) rate = Math.max(rate, 1000);
    }
  }
  // Torre da entrada: só dive roll (rápido) atravessa; abaixo, é pego
  if (cx > 8400 && cx < 9600 && rate > 0 && Math.abs(p.vx) >= 13) rate *= 0.25;
  const noGalpao = cx > 9000 && cx < 12500;
  if (noGalpao && rate > 0 && rate <= 260 && Math.abs(p.vx) >= 13) rate *= 0.25; // só dive roll
  if (s.aggressive && rate > 0) rate *= 1.6;
  return rate;
}

/**
 * Avança o medidor de alerta. Retorna eventos de borda:
 * 'alert' ao começar a ser visto, 'detected' UMA vez ao encher.
 */
export function updateAlert(s: Fase2State, dt: number, events: Fase2Event[]): void {
  const rate = detectionRateAt(s);
  const wasSeen = s.seenNow;
  s.seenNow = rate > 0;
  if (s.seenNow && !wasSeen && s.alert < 100) events.push('alert');
  if (rate > 0) {
    s.alert = Math.min(100, s.alert + (rate * dt) / 1000);
  } else {
    const decay = s.hostile ? 17 : playerHiddenAt(s.player.x, s.player.y, playerCrouched(s)) ? 46 : 27;
    s.alert = Math.max(0, s.alert - (decay * dt) / 1000);
  }
  if (s.alert >= 100 && !s.hostile && !s.fugaDrone) {
    s.hostile = true;
    s.detectedCount++;
    if (s.trecho === 2) {
      // Primeiro o rádio, depois o tiro, depois UM drone de reforço.
      s.radioMs = 2100;
      s.droneActive = false;
    } else {
      s.droneActive = true;
    }
    // O drone hostil entra pela lateral mais próxima (posição real, sem
    // teleporte para cima do jogador).
    s.drone.x = s.player.x - 460;
    s.drone.y = Math.max(40, s.player.y - 150);
    s.drone.vx = 0; s.drone.vy = 0;
    s.drone.shootTimer = 700;
    events.push('detected');
  }
  if (s.hostile && !s.seenNow && s.alert <= 22) {
    // Escondeu e o alerta baixou: o drone perde o alvo e vai embora.
    s.hostile = false;
    s.droneActive = false;
    s.bullets = [];
  }
}

export function collectPackagesNear(s: Fase2State, events: Fase2Event[]): void {
  const p = s.player;
  for (const pkg of s.packages) {
    if (pkg.taken) continue;
    // Jay recolhe os kits dela quando passa perto, deixando os do Prata.
    const jayPerto = Math.abs(s.jay.body.x - pkg.x) < 260;
    const quem = pkg.daJay ? (jayPerto ? s.jay.body : p) : p;
    const raio = pkg.daJay ? 70 : 34;
    if (Math.abs(quem.x + PLAYER_W / 2 - (pkg.x + 14)) < raio &&
        Math.abs(quem.y + PLAYER_H / 2 - (pkg.y + 13)) < (pkg.daJay ? 90 : 46)) {
      pkg.taken = true;
      s.packagesCollected++;
      events.push('collect');
      if (s.packagesCollected >= 5 && !s.doorOpen && Math.abs(s.jay.body.x - DOOR_X) < 420) {
        s.doorOpen = true;
        events.push('door');
        say(s, 'Mochila cheia. Sai pelos fundos — agora.', 3400);
      }
    }
  }
}

// Duração (ms) de cada clipe de voz da Jay na Fase 2 (Bia, a mesma da
// Fase 3): o balão acompanha a fala, como na Fase 3. Preenchido com as
// durações reais dos arquivos publicados.
export const JAY_FASE2_VOICE_MS: Record<string, number> = {
  "Cinéria. Setor 8. Fica atrás de mim.": 2491,
  "Abaixa na frente dos pneus e das lixeiras quando a luz passar. Atravessar a luz, nem pensar.": 5278,
  "Mais câmeras varrendo. De cobertura em cobertura — e os sensores piscam.": 5162,
  "Essa câmera tá de costas. Aqui a gente passa por trás dos objetos.": 4637,
  "Guardas com lanterna. Atrás dos pneus quando o feixe passar.": 3555,
  "Pela grade. O telhado é o caminho.": 2283,
  "Cinco minutos, cinco pacotes. Cruz dourada eu pego, vermelhos são seus.": 4804,
  "Não para. Não olha pra trás.": 2073,
  "Por aqui. O túnel leva pra fora.": 2024,
  "Eu só tô cansada... de só sobreviver.": 3368,
  "Mochila cheia. Sai pelos fundos — agora.": 2872,
  "Acabou o tempo. Eles vão apertar a patrulha.": 2736,
  "Abaixa. Não faz barulho.": 1955,
  "Ainda faltam 5 pacotes. Não saio sem todos.": 3727,
  "Ainda faltam 4 pacotes.": 2076,
  "Ainda faltam 3 pacotes.": 2007,
  "Ainda faltam 2 pacotes.": 2029,
  "Ainda falta 1 pacote.": 1634,
  "Se continuar olhando, vai ser o próximo.": 2869,
  "Ele chamou reforço. O drone vem logo atrás — CORRE!": 3147,
  "Ele já tava morto do momento que ele viu a gente. Ele só não sabia disso ainda.": 5045,
  "Sem olho, sem caça. Anda.": 2417,
};

// Primeira fala do Prata no jogo (Cris, 2026-12-28): voz Theo,
// variante A aprovada na prévia.
export const PRATA_FASE2_VOICE_MS: Record<string, number> = {
  "Você... matou o guarda. Direto assim.": 3829,
};

export function say(s: Fase2State, text: string, ms = 3200, speaker: 'jay' | 'prata' = 'jay'): void {
  const voiceMs = speaker === 'prata' ? PRATA_FASE2_VOICE_MS[text] : JAY_FASE2_VOICE_MS[text];
  s.speech = { text, until: s.time + Math.max(ms, voiceMs ? voiceMs + 300 : 0), speaker };
  // Balão com voz (Cris, 2026-12-28). "Espera a Jay..." é aviso
  // em terceira pessoa, não fala dela: fica só no balão.
  if (voiceMs) s.pendingSpeechVoices.push(text);
}

/** Respawn no checkpoint do trecho, preservando pacotes/tempo/detectado. */
export function respawnAtCheckpoint(s: Fase2State): void {
  // Só 2 checkpoints, sempre: início da fase ou início do galpão.
  // Qualquer outro valor (atalho de teste, estado antigo) é clampado.
  s.checkpointTrecho = s.checkpointTrecho >= 3 ? 3 : 0;
  const tr = TRECHOS[s.checkpointTrecho];
  s.scripted = null; // morrer no meio de cena não deixa a cena rodando no respawn
  s.speech = null; // fala da cena anterior não vaza para o respawn
  s.pendingSpeechVoices = [];
  s.knife = null;
  s.jay.mirror = [];
  const p = s.player;
  p.x = tr.checkpointX;
  p.y = GY - PLAYER_H;
  p.vx = 0; p.vy = 0;
  p.health = PLAYER_MAX_HEALTH;
  p.state = 'idle';
  p.invincible = true;
  p.invincibleTimer = 1200;
  p.hurtStunTimer = 0;
  p.isRolling = false; p.isClimbing = false; p.isDivejumping = false;
  p.isWallRunning = false; p.isSideFlipping = false; p.forcedCrouch = false;
  p.kongVaultPhase = null; p.facingRight = true; p.killedByFall = false;
  s.trecho = tr.id;
  s.alert = 0; s.seenNow = false; s.hostile = false;
  s.becoDroneWaiting = false;
  if (!s.becoDone) s.becoPleadPlayed = false; // morreu antes do beco: a súplica toca de novo na aproximação
  s.bullets = [];
  if (s.fugaDrone && !s.knifeDone && s.checkpointTrecho >= 5) {
    // Warp de teste na fuga: o drone de apoio volta a caçar do checkpoint.
    s.drone.x = tr.checkpointX - 520;
    s.drone.y = 100; s.drone.vx = 0; s.drone.vy = 0;
    s.droneActive = true;
  } else {
    s.droneActive = false;
    if (s.fugaDrone && !s.knifeDone) {
      // Morreu na fuga e voltou ao galpão (só 2 checkpoints): o drone não
      // caça dentro do galpão; a cena do guarda rearma e ele reentra depois.
      s.fugaDrone = false;
      s.guardaDone = false;
      s.guardDown = false; s.guardLeg = false; s.guardAim = false;
    }
  }
  // Jay reposiciona no ponto seguro do trecho (só no respawn).
  placeJay(s, tr.jayRespawn.x, tr.jayRespawn.y);
  s.camera.x = Math.max(0, p.x - CANVAS_W * CAMERA_LEAD_X);
  s.camera.y = 0;
}

/** Coloca o corpo da Jay num ponto seguro (respawn/warp/queda em buraco). */
export function placeJay(s: Fase2State, cx: number, feetY: number): void {
  const b = s.jay.body;
  b.x = cx - PLAYER_W / 2;
  b.y = feetY - PLAYER_H;
  b.vx = 0; b.vy = 0;
  b.state = 'idle';
  b.health = PLAYER_MAX_HEALTH;
  b.invincible = false; b.hurtStunTimer = 0;
  b.isRolling = false; b.isClimbing = false; b.isDivejumping = false;
  b.isWallRunning = false; b.isWallClimbUp = false; b.isWallHanging = false;
  b.isSideFlipping = false; b.forcedCrouch = false; b.isCrouching = false;
  b.kongVaultPhase = null; b.facingRight = true; b.killedByFall = false;
  b.onGround = true; b.coyoteTime = 0; b.jumpCount = 0;
  s.jay.x = cx;
  s.jay.y = feetY;
  s.jay.wp = JAY_WAYPOINTS.findIndex(w => w.x >= cx);
  if (s.jay.wp < 0) s.jay.wp = JAY_WAYPOINTS.length - 1;
  s.jay.stuckMs = 0;
  s.jay.hideMs = 0;
  s.jay.dashMs = 0;
  s.jay.lastX = cx;
}

// ── Update ───────────────────────────────────────────────────────────────
export type Fase2Action = 'none' | 'menu' | 'restart';

const INTRO_PAGES = 3;
const PAUSE_ITEMS = 3;   // continuar / reiniciar / menu
const END_ITEMS = 2;     // jogar de novo / menu

function menuButtons(screen: Fase2Screen): { x: number; y: number; w: number; h: number }[] {
  const cx = CANVAS_W / 2;
  const n = screen === 'paused' ? PAUSE_ITEMS : END_ITEMS;
  const y0 = screen === 'paused' ? CANVAS_H / 2 - 10 : CANVAS_H / 2 + 58;
  return Array.from({ length: n }, (_, i) => ({ x: cx - 150, y: y0 + i * 52, w: 300, h: 42 }));
}

function clickedButton(s: Fase2State, click: { x: number; y: number } | null): number {
  if (!click) return -1;
  const btns = menuButtons(s.screen);
  for (let i = 0; i < btns.length; i++) {
    const b = btns[i];
    if (click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h) return i;
  }
  return -1;
}

export function updateFase2(
  s: Fase2State,
  input: Fase2Input,
  dt: number,
  deps: Fase2Deps,
): { action: Fase2Action; events: Fase2Event[] } {
  const events: Fase2Event[] = [];
  const spawnP = (x: number, y: number, color: string) => deps.spawnParticle(s.particles, x, y, color);

  // ── Telas ──
  if (s.screen === 'intro') {
    if (input.esc) {
      s.screen = 'playing';
    } else if (input.confirm || input.click) {
      s.introPage++;
      if (s.introPage >= INTRO_PAGES) s.screen = 'playing';
    }
    updateCamera(s, dt);
    return { action: 'none', events };
  }
  if (s.screen === 'paused' || s.screen === 'gameover' || s.screen === 'fim') {
    const n = s.screen === 'paused' ? PAUSE_ITEMS : END_ITEMS;
    if (input.navUp) s.menuFocus = (s.menuFocus - 1 + n) % n;
    if (input.navDown) s.menuFocus = (s.menuFocus + 1) % n;
    const clicked = clickedButton(s, input.click);
    if (clicked >= 0) s.menuFocus = clicked;
    if (s.screen === 'paused' && input.esc) {
      s.screen = 'playing';
      return { action: 'none', events };
    }
    if ((s.screen === 'gameover' || s.screen === 'fim') && input.esc) {
      return { action: 'menu', events };
    }
    if (input.confirm || clicked >= 0) {
      const f = s.menuFocus;
      if (s.screen === 'paused') {
        if (f === 0) { s.screen = 'playing'; return { action: 'none', events }; }
        if (f === 1) return { action: 'restart', events };
        return { action: 'menu', events };
      }
      return { action: f === 0 ? 'restart' : 'menu', events };
    }
    return { action: 'none', events };
  }

  // ── Gameplay ──
  if (input.esc && !s.scripted) {
    s.screen = 'paused';
    s.menuFocus = 0;
    return { action: 'none', events };
  }
  s.time += dt;
  const p = s.player;

  // Contagem dos cinco minutos: começa ao entrar no galpão (documentado —
  // é a janela que a Jay anuncia para a coleta). Zerar não falha a missão:
  // a patrulha fica agressiva (detecção 1,6×, drone atira mais rápido).
  if (!s.countdownStarted && p.x >= GALPAO_ENTRY_X && p.y > 200) {
    s.countdownStarted = true;
  }
  if (s.countdownStarted && !s.aggressive) {
    s.countdownMs -= dt;
    if (s.countdownMs <= 0) {
      s.countdownMs = 0;
      s.aggressive = true;
      events.push('countdownZero');
      say(s, 'Acabou o tempo. Eles vão apertar a patrulha.', 3600);
    }
  }

  // Trecho / checkpoint (só avança; respawn usa o último alcançado)
  const trNow = trechoAtX(p.x);
  // Só 2 checkpoints: início da fase e início do galpão.
  const cpNow = trNow >= 3 ? 3 : 0;
  if (cpNow > s.checkpointTrecho) {
    s.checkpointTrecho = cpNow;
    events.push('checkpoint');
  }
  if (trNow === 1 && s.trecho !== 1) {
    // patrulha entra voando pelo início da tela, nunca surge do nada
    s.patrolDrone.x = s.camera.x - 140;
    s.patrolDrone.dir = 1;
  }
  s.trecho = trNow;

  // Roteirizados disparam uma única vez
  if (!s.becoDone && !s.scripted && p.x >= BECO_TRIGGER_X - 900) {
    // O drone já está lá com o homem antes de eles chegarem, parado
    // mirando nele: não entra no updateDrone hostil (que caçaria o
    // Prata) e o reposicionamento para quando a cena começa, para a
    // saída voando dele não ser anulada quadro a quadro.
    s.becoDroneWaiting = true;
    s.droneActive = true;
    s.drone.x = BECO_DRONE_X;
    s.drone.y = 260; // mais baixo: tiro de frente no peito dele
    s.drone.vx = 0; s.drone.vy = 0;
    s.drone.propAngle += 0.4;
  }
  // Súplica do jaleco (voz ElevenLabs aprovada, uma vez só igual ao
  // balão, 1,92s): começa na aproximação, com a porta aberta e os 5
  // pacotes, para terminar junto do tiro (cena t=1380ms) sem mudar
  // nenhum tempo aprovado da execução. Correndo direto daqui
  // (x=12260) são ~0,36s até o gatilho da cena + 1,38s até o tiro.
  // Se o jogador demorar, ela já foi ouvida vindo do beco; o balão
  // aprovado continua aparecendo na cena. Fallback no início da cena,
  // abaixo, cobre warp e porta que só abre com o Prata já na saída.
  if (!s.becoDone && !s.becoPleadPlayed && !s.scripted && s.doorOpen &&
      s.packagesCollected >= 5 && p.x >= BECO_TRIGGER_X - 140 && p.x < BECO_BOX_X) {
    s.becoPleadPlayed = true;
    events.push('jalecoVoice');
  }
  if (!s.scripted && !s.becoDone && s.doorOpen && p.x >= BECO_TRIGGER_X && p.x < BECO_BOX_X && p.onGround && p.y > GY - PLAYER_H - 4 && s.packagesCollected >= 5) { // onGround: sair pulando não congela o Prata no ar
    s.scripted = { kind: 'beco', t: 0 };
    say(s, 'Abaixa. Não faz barulho.', 2400);
  } else if (!s.scripted && s.becoDone && !s.guardaDone && p.x >= GUARDA_TRIGGER_X) { // onGround: pular a caixa não congela o Prata no ar
    s.scripted = { kind: 'guarda', t: 0 };
  } else if (!s.scripted && s.guardaDone && !s.knifeDone && p.x >= KNIFE_TRIGGER_X) { // cruzar pulando dispara a cena e ele cai durante ela
    s.scripted = { kind: 'faca', t: 0 };
    s.knife = null; // nasce na mão dela no FACA_T.release
  }

  if (s.scripted) {
    updateScripted(s, dt, events, spawnP);
  } else {
    // Combo dive ↓+Espaço é injetado pelo Game (mesmo da fase 1/treino).
    deps.updatePlayer(p, input.keys, s.platforms, dt, spawnP);
    if (s.becoDone && !s.guardaDone) s.jay.mirror.push({ t: s.time, keys: { ...input.keys } });
    applyOil(s, dt);
  }

  // Porta dos fundos desliza quando liberada; mensagem se tentar antes.
  if (s.doorOpen && s.door.y > 108 - (GY - 108)) {
    s.door.y = Math.max(92 - (GY - 92), s.door.y - dt * 0.22);
  }
  if (!s.doorOpen && s.packagesCollected >= 5 && Math.abs(s.jay.body.x - DOOR_X) < 420) {
    s.doorOpen = true; events.push('door');
    say(s, 'Mochila cheia. Sai pelos fundos — agora.', 3400);
  }
  if (!s.doorOpen && p.x > DOOR_X - 240 && s.time > s.doorMsgUntil) {
    s.doorMsgUntil = s.time + 4200;
    if (s.packagesCollected >= 5) {
      // Pacotes completos, mas a Jay ainda não chegou: é ela quem abre.
      say(s, 'Espera a Jay — é ela quem sabe abrir essa porta.', 3000);
    } else {
      // Frase completa só quando faltam os 5 (Cris, 2026-12-28);
      // depois, só a contagem, sem repetir "Não saio sem todos".
      const faltam = 5 - s.packagesCollected;
      say(s, faltam >= 5
        ? `${t('Ainda faltam')} 5 ${t('pacotes. Não saio sem todos.')}`
        : faltam === 1
          ? `${t('Ainda falta')} 1 ${t('pacote.')}`
          : `${t('Ainda faltam')} ${faltam} ${t('pacotes.')}`, 3000);
    }
  }

  collectPackagesNear(s, events);

  // Falas por posição
  for (const st of s.speechTriggers) {
    if (!st.shown && p.x >= st.x) {
      st.shown = true;
      say(s, st.text, 3600);
    }
  }

  // Detecção (não durante roteirizado: o beco é silêncio, não furtividade)
  if (!s.scripted) updateAlert(s, dt, events);

  // Drone de patrulha cruza o céu do trecho 1
  if (s.trecho === 1 && !s.hostile) {
    s.patrolDrone.x += s.patrolDrone.dir * dt * 0.16;
    if (s.patrolDrone.x > 5500) s.patrolDrone.dir = -1;
    if (s.patrolDrone.x < 2550) s.patrolDrone.dir = 1;
  }

  if (s.radioMs > 0) {
    s.radioMs -= dt;
    if (s.radioMs <= 0 && s.hostile && !s.droneActive) {
      s.droneActive = true;
      s.drone.x = p.x - 460;
      s.drone.y = Math.max(40, p.y - 150);
      s.drone.vx = 0; s.drone.vy = 0;
      s.drone.shootTimer = 700;
    }
  }
  // Guardas patrulham; avistando: rádio, depois tiro no lugar — nunca
  // somem, mesmo com o drone em cena.
  if (s.trecho === 2 || s.hostile) {
    for (const g of s.guards) {
      if (!s.hostile) {
        g.x += g.dir * dt * 0.085;
        if (g.x > g.max) g.dir = -1;
        if (g.x < g.min) g.dir = 1;
      } else {
        g.dir = p.x >= g.x ? 1 : -1;
        g.shootMs -= dt;
        if (s.radioMs < 900 && g.shootMs <= 0 && Math.abs(p.x - g.x) < 620) {
          g.shootMs = 850;
          const sx = g.x + g.dir * 26, sy = GY - 62;
          s.bullets.push({ x: sx, y: sy, vx: g.dir * 15, vy: 0, age: 0 });
          events.push('guardRifleShot');
        }
      }
    }
  }

  // Drone hostil / de apoio: movimento e tiro do updateDrone da fase 1.
  if (s.droneActive && !s.scripted && !s.becoDroneWaiting && !s.knifeDone) { // destroço não persegue
    const bulletsBefore = s.bullets.length;
    const shake = deps.updateDrone(s.drone, p, s.bullets, dt, spawnP, s.platforms);
    // Drone fase 2 mais rápido/agressivo: perseguição extra + tiro frequente
    s.drone.x += Math.sign(p.x - s.drone.x) * Math.min(Math.abs(p.x - s.drone.x), dt * 0.09);
    s.drone.y += Math.sign((p.y - 130) - s.drone.y) * Math.min(Math.abs((p.y - 130) - s.drone.y), dt * 0.05);
    s.drone.shootTimer -= dt * 0.7;
    for (let bi = bulletsBefore; bi < s.bullets.length; bi++) {
      const nb = s.bullets[bi]; const sp = Math.hypot(nb.vx, nb.vy) || 1;
      nb.vx = nb.vx / sp * 15 + p.vx * 0.35; nb.vy = nb.vy / sp * 15; // 15 + mira preditiva
    }
    if (s.bullets.length > bulletsBefore) {
      events.push('shot');
      if (s.hostile && !s.fugaDrone && !s.aggressive) s.drone.shootTimer += 450;
    }
    if (shake > 0) s.shake = Math.max(s.shake, shake);
    if (s.aggressive) s.drone.shootTimer -= dt * 0.55; // atira mais rápido
  }
  updateFase2Bullets(s, dt, events, spawnP);

  updateJay(s, dt, deps);
  s.particles = s.particles.filter(pt => {
    pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.15; pt.life -= dt;
    return pt.life > 0;
  });
  // Vapor dos canos na fuga
  for (const vx of VAPOR_VENTS) {
    if (Math.abs(p.x - vx) < 700 && Math.floor(s.time / 90) !== Math.floor((s.time - dt) / 90)) {
      spawnP(vx, GY - 6, 'rgba(200,205,215,0.8)');
    }
  }
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 0.02);

  // Morte: HP zerado ou queda em buraco (queda do salto final não é morte)
  if (s.scripted?.kind !== 'fim' && (p.health <= 0 || p.state === 'dead' || p.y > CANVAS_H + 40 || p.killedByFall)) {
    s.lives--;
    events.push('death');
    if (s.lives <= 0) {
      s.screen = 'gameover';
      s.menuFocus = 0;
      events.push('gameover');
    } else {
      respawnAtCheckpoint(s);
    }
    return { action: 'none', events };
  }

  // Fim do viaduto
  if (p.x >= FASE2_END_X && !s.scripted && p.onGround && s.jay.body.onGround) { // os dois no chão: sem snap se cruzar pulando
    s.scripted = { kind: 'fim', t: 0 };
    return { action: 'none', events };
  }
  if (s.scripted?.kind === 'fim' && (s.scripted.t >= 2200 || (s.scripted.t >= 1200 && p.y + PLAYER_H > GY + 130 && s.jay.body.y + PLAYER_H > GY + 130))) {
    s.scripted = null;
    s.screen = 'fim';
    s.menuFocus = 0;
    s.finalStats = { timeMs: s.time, packages: s.packagesCollected, detected: s.detectedCount };
    events.push('finish');
    return { action: 'none', events };
  }

  updateCamera(s, dt);
  return { action: 'none', events };
}

function updateCamera(s: Fase2State, _dt: number): void {
  const p = s.player;
  // Na cena do beco a câmera enquadra a cena inteira (Prata/Jay atrás da
  // caixa, homem e drone), inclusive no celular; fora dela, lead normal.
  const targetX = s.scripted?.kind === 'beco'
    ? BECO_SCENE_CENTER_X - CANVAS_W / 2
    : p.x - CANVAS_W * CAMERA_LEAD_X;
  s.camera.x += (targetX - s.camera.x) * 0.12;
  if (s.camera.x < 0) s.camera.x = 0;
  const maxCam = FASE2_LEVEL_MAX_X - CANVAS_W;
  if (s.camera.x > maxCam) s.camera.x = maxCam;
  const feetY = p.y + PLAYER_H;
  let targetY = s.camera.y;
  if (p.onGround && feetY < 250) targetY = Math.max(-80, feetY - 250);
  else if (feetY > 320) targetY = 0;
  s.camera.y += (targetY - s.camera.y) * 0.12;
  if (Math.abs(s.camera.y) < 0.5) s.camera.y = 0;
}

function applyOil(s: Fase2State, _dt: number): void {
  const p = s.player;
  if (!p.onGround) return;
  const cx = p.x + PLAYER_W / 2;
  const inOil = OIL_ZONES.some(z => cx >= z.x1 && cx <= z.x2);
  if (!inOil) return;
  // Óleo/graxa: desliza — mantém e até ganha um pouco de velocidade,
  // frear demora. Sem dano, é só controle escorregadio.
  if (Math.abs(p.vx) > 1) {
    p.vx = Math.sign(p.vx) * Math.min(9, Math.abs(p.vx) * 1.014);
  }
}

// Balas próprias (documentado): o updateBullets da fase 1 destrói caixas/
// pneus por índice e mexe em NPCs — aqui as caixas do galpão precisam ficar
// de pé e não há NPCs atingíveis. Colisão simples: plataforma sólida ou
// jogador (respeita invencibilidade e side-flip, como na fase 1).
export function updateFase2Bullets(
  s: Fase2State, dt: number, events: Fase2Event[],
  spawnP: (x: number, y: number, color: string) => void,
): void {
  const p = s.player;
  const ph = p.isRolling ? PLAYER_ROLL_H : PLAYER_H;
  const surviving: Bullet[] = [];
  for (const b of s.bullets) {
    b.x += b.vx * dt / 16.7; b.y += b.vy * dt / 16.7; if (b.vy !== 0) b.vy += 0.00035 * dt; b.age += dt;
    if (b.age > 3000 || b.y > CANVAS_H + 50 || b.x < s.camera.x - 600) continue;
    let hit = false;
    for (const plat of s.platforms) {
      if (plat.type === 'platform' || plat.isLadder) continue; // atravessa prateleira/escada
      if (b.x + 4 > plat.x && b.x - 4 < plat.x + plat.w &&
          b.y + 4 > plat.y && b.y - 4 < plat.y + plat.h) {
        spawnP(b.x, b.y, '#c9a24a');
        hit = true;
        break;
      }
    }
    if (hit) continue;
    // Topo real do corpo desenhado: em pé o sprite tem ~118px (a hitbox
    // de 50px deixava o tiro do guarda, a GY-62, passar por cima dele);
    // agachado/rolando o topo desce e o tiro passa por cima.
    const feetY = p.y + PLAYER_H;
    const bodyTop = (p.isRolling || p.isCrouching || p.forcedCrouch)
      ? feetY - 30 : p.y - 40;
    if (!p.invincible && !p.sideFlipImmune && p.state !== 'dead' &&
        b.x + 4 > p.x && b.x - 4 < p.x + p.w && b.y + 4 > bodyTop && b.y - 4 < p.y + ph) {
      p.health = s.fugaDrone && b.vy !== 0 ? Math.max(0, p.health - 2) : 0; // drone final: 2 HP; resto mata na hora
      p.invincible = true;
      p.invincibleTimer = HIT_INVINCIBILITY;
      p.hurtStunTimer = HIT_STUN_DURATION;
      p.vx = 0;
      p.isRolling = false;
      p.state = p.health <= 0 ? 'dead' : 'hurt';
      s.shake = Math.max(s.shake, 4);
      events.push('hit');
      continue;
    }
    surviving.push(b);
  }
  s.bullets = surviving;
}

function updateScripted(
  s: Fase2State, dt: number, events: Fase2Event[],
  spawnP: (x: number, y: number, color: string) => void,
): void {
  const sc = s.scripted!;
  const prev = sc.t;
  sc.t += dt;
  const p = s.player;
  // Controle pausado: o Prata fica onde está (atrás das caixas no beco).
  // Na cena final o vy é da física do salto — não zerar nem aplicar queda.
  p.vx = 0;
  if (sc.kind !== 'fim') {
    if (!p.onGround && p.y < GY - PLAYER_H) { p.vy += 0.55 * dt / 16.7; p.y = Math.min(GY - PLAYER_H, p.y + p.vy * dt / 16.7); if (p.y >= GY - PLAYER_H) { p.onGround = true; p.vy = 0; } } // gravidade real: cai durante a cena, sem paralisar no ar
    if (p.onGround) p.vy = 0;
    p.state = p.onGround ? 'idle' : 'fall';
  } else p.onGround = false;

  if (sc.kind === 'beco') {
    if (prev === 0 && !s.becoPleadPlayed) { s.becoPleadPlayed = true; events.push('jalecoVoice'); } // fallback: súplica junto do balão aprovado
    p.forcedCrouch = true;
    // O drone já está lá, mirando o homem quando eles chegam.
    s.droneActive = true;
    if (sc.t < JALECO_T.droneLeave) {
      s.drone.x += (BECO_DRONE_X - s.drone.x) * 0.2;
      s.drone.y += (260 - s.drone.y) * 0.2;
    } else {
      // Depois do tiro ele sai voando, sem ver Prata e Jay escondidos.
      s.drone.x += dt * 0.55;
      s.drone.y -= dt * 0.22;
    }
    s.drone.propAngle += 0.4;
    if (prev < JALECO_T.tremble && sc.t >= JALECO_T.tremble) s.victimStage = 1;
    if (prev < JALECO_T.shot && sc.t >= JALECO_T.shot) {
      // Sem gore: clarão e projétil primeiro; o tranco vem depois do impacto.
      s.shake = Math.max(s.shake, 3);
      for (let i = 0; i < 6; i++) spawnP(BECO_VICTIM_X, GY - 80, '#ffd9a0');
      events.push('execShot');
      events.push('jalecoPain'); // grito de dor ao morrer, no impacto
    }
    if (prev < JALECO_T.clutch && sc.t >= JALECO_T.clutch) s.victimStage = 2;
    if (prev < JALECO_T.buckle && sc.t >= JALECO_T.buckle) s.victimStage = 3;
    if (prev < JALECO_T.kneel && sc.t >= JALECO_T.kneel) s.victimStage = 4;
    if (prev < JALECO_T.topple && sc.t >= JALECO_T.topple) s.victimStage = 5;
    if (prev < JALECO_T.dead && sc.t >= JALECO_T.dead) { s.victimStage = 6; s.victimDown = true; }
    if (prev < JALECO_T.line && sc.t >= JALECO_T.line) {
      say(s, 'Se continuar olhando, vai ser o próximo.', 3400);
    }
    if (sc.t >= JALECO_T.end) {
      s.scripted = null;
      s.becoDone = true;
      s.becoDroneWaiting = false;
      p.forcedCrouch = false;
      s.droneActive = false;
      s.drone.x = -400;
      events.push('execEnd'); // só 2 checkpoints: sem checkpoint novo no beco
    }
  } else if (sc.kind === 'fim') {
    // Pulo com a física real do gameplay (vy -13, gravidade 0,55/quadro,
    // corrida 6,5px/quadro): parábola menor, caem atrás do corrimão e
    // somem antes da pilastra (x19900), sem pintar o chão por cima.
    const step = dt / 16.7;
    p.facingRight = true;
    if (p.vy === 0 && sc.t < 100) p.vy = -13;
    p.vy = Math.min(18, p.vy + 0.55 * step);
    p.x += 6.5 * step;
    p.y += p.vy * step;
    p.state = p.vy < 0 ? 'jump' : 'fall';
    const jb = s.jay.body;
    jb.facingRight = true;
    if (sc.t < 180) {
      jb.x += 6.5 * step; // corre até o ponto do salto, no chão
      jb.y = GY - PLAYER_H;
    } else {
      if (jb.vy === 0 || sc.t - dt < 180) jb.vy = -13;
      jb.vy = Math.min(18, jb.vy + 0.55 * step);
      jb.x += 6.5 * step;
      jb.y += jb.vy * step;
    }
    jb.state = jb.vy < 0 ? 'jump' : 'fall';
  } else if (sc.kind === 'guarda') {
    // Coreografia (ver GUARDA_T): tiro na perna → ele trava e cai de joelho →
    // ajoelhado, ergue o fuzil para a Jay ("Fica parada!") → ela sobe a mira
    // e acerta a cabeça → ele tomba. Sem gore: clarão, faíscas e recuo.
    if (prev < 400 && sc.t >= 400) events.push('guardVoice'); // "Não se mexa!" junto do balão
    if (prev < GUARDA_T.shot1 && sc.t >= GUARDA_T.shot1) {
      s.guardLeg = true; // Jay acerta a perna
      events.push('guardShot');
      events.push('guardPain'); // dor no joelho, depois da fala dele
      s.shake = Math.max(s.shake, 2);
      for (let i = 0; i < 6; i++) spawnP(GUARD_STOP_X - 10, GY - 34, '#ffd9a0');
    }
    if (prev < GUARDA_T.backup && sc.t >= GUARDA_T.backup) events.push('guardBackup'); // pede reforços: o drone da sequência foi chamado por ele
    if (prev < GUARDA_T.aim && sc.t >= GUARDA_T.aim) s.guardAim = true; // ameaça a Jay
    if (prev < GUARDA_T.shot2 && sc.t >= GUARDA_T.shot2) {
      s.guardAim = false;
      events.push('guardShot');
      events.push('guardDeath'); // grito de morte no tiro final
      s.shake = Math.max(s.shake, 4);
      for (let i = 0; i < 8; i++) spawnP(GUARD_STOP_X - 6, GY - 92, '#ffd9a0');
    }
    if (prev < GUARDA_T.dead && sc.t >= GUARDA_T.dead) s.guardDown = true; // caído de vez
    if (prev < GUARDA_T.line && sc.t >= GUARDA_T.line) {
      say(s, 'Ele chamou reforço. O drone vem logo atrás — CORRE!', 2600);
    }
    if (sc.t >= GUARDA_T.end) {
      s.scripted = null;
      s.guardaDone = true;
      // Drone de apoio entra caçando — perseguição forçada até a faca.
      s.fugaDrone = true;
      s.droneActive = true;
      s.drone.x = p.x - 520;
      s.drone.y = 96;
      s.drone.vx = 0; s.drone.vy = 0;
      s.drone.shootTimer = 900;
    }
  } else if (sc.kind === 'faca') {
    if (prev < FACA_T.release && sc.t >= FACA_T.release) {
      events.push('knifeThrow');
      s.knife = { x: s.jay.body.x + PLAYER_W / 2 + (s.drone.x + DRONE_W / 2 >= s.jay.body.x + PLAYER_W / 2 ? 52 : -52), y: GY - 72, tx: s.drone.x + DRONE_W / 2, ty: s.drone.y + DRONE_H / 2, t: 0 };
    }
    if (s.knife && sc.t < FACA_T.impact) {
      const k = Math.max(0, Math.min(1, (sc.t - FACA_T.release) / (FACA_T.impact - FACA_T.release)));
      const sx = s.jay.body.x + PLAYER_W / 2 + (s.drone.x + DRONE_W / 2 >= s.jay.body.x + PLAYER_W / 2 ? 58 : -58), sy = GY - 80;
      s.knife.x = sx + (s.knife.tx - sx) * k;
      s.knife.y = sy + (s.knife.ty - sy) * k - Math.sin(k * Math.PI) * 26; // arco leve
    }
    if (prev < FACA_T.impact && sc.t >= FACA_T.impact) {
      events.push('knife');
      s.shake = Math.max(s.shake, 5);
      for (let i = 0; i < 12; i++) spawnP(s.drone.x + DRONE_W / 2, s.drone.y + DRONE_H / 2, '#ffb060');
    }
    if (sc.t >= FACA_T.fall && sc.t < FACA_T.dead) {
      s.drone.y = Math.min(GY - DRONE_H, s.drone.y + dt * 0.42);
      s.drone.x += dt * 0.08;
      s.drone.wobble = Math.sin(sc.t * 0.05) * 0.7;
      s.drone.propAngle += 0.08;
      if (s.knife) { s.knife.x = s.drone.x + DRONE_W / 2; s.knife.y = s.drone.y + DRONE_H / 2; }
      if (Math.floor(sc.t / 120) !== Math.floor(prev / 120)) {
        spawnP(s.drone.x + DRONE_W / 2, s.drone.y, 'rgba(90,90,95,0.9)');
      }
    }
    if (prev < FACA_T.prataLine && sc.t >= FACA_T.prataLine) say(s, 'Você... matou o guarda. Direto assim.', 3800, 'prata');
    if (prev < FACA_T.jayReply && sc.t >= FACA_T.jayReply) say(s, 'Ele já tava morto do momento que ele viu a gente. Ele só não sabia disso ainda.', 5300);
    if (prev < FACA_T.line && sc.t >= FACA_T.line) say(s, 'Sem olho, sem caça. Anda.', 3000);
    if (sc.t >= FACA_T.end) {
      s.scripted = null;
      s.knifeDone = true;
      s.fugaDrone = false;
      s.hostile = false;
      // Mesmo drone, agora destroço no chão (desenhado pelo drawDrone real)
      s.drone.y = GY - DRONE_H;
      s.drone.wobble = 0.45;
      s.droneDown = { x: s.drone.x, y: GY - DRONE_H };
      if (s.knife) { s.knife.x = s.drone.x + DRONE_W / 2; s.knife.y = GY - DRONE_H / 2; }
      s.bullets = [];
      s.alert = Math.min(s.alert, 20);
      // só 2 checkpoints: sem checkpoint novo depois da faca
    }
  }
}

// ── Jay física ───────────────────────────────────────────────────────────
// A Jay é um Player de verdade dirigido por teclas de IA sobre o MESMO
// updatePlayer do Prata: gravidade, colisão, pulo, wall-run/climb, rolamento.
// Os waypoints só dizem PARA ONDE ir; como chegar é física — ela pula os
// buracos, sobe contêineres/caixas, escala as grades e rola sob os canos.
function jaySupportAt(s: Fase2State, x: number, feetY: number): boolean {
  return s.platforms.some(plat =>
    !plat.isLadder && x >= plat.x && x <= plat.x + plat.w &&
    plat.y >= feetY - 8 && plat.y <= feetY + 46);
}

function jayWallAhead(s: Fase2State, dir: number): { top: number; dist: number } | null {
  const b = s.jay.body;
  const feetY = b.y + (b.isRolling || b.forcedCrouch ? PLAYER_ROLL_H : PLAYER_H);
  let best: { top: number; dist: number } | null = null;
  for (const plat of s.platforms) {
    if (plat.type === 'platform' || plat.isLadder || plat.isRollUnder) continue;
    const edge = dir > 0 ? plat.x - (b.x + b.w) : b.x - (plat.x + plat.w);
    if (edge < -6 || edge > 84) continue;
    // Obstáculo que sobe acima dos pés e bloqueia o corpo
    if (plat.y >= feetY - 12 || plat.y + plat.h <= feetY - 30) continue;
    if (!best || edge < best.dist) best = { top: plat.y, dist: edge };
  }
  return best;
}

/** Numa cobertura, o caminho até a próxima está livre do scan pelo tempo
 *  da corrida? Se não, ela espera abaixada — não atravessa a luz. */
function jayGuardDanger(s: Fase2State, cx: number): boolean {
  if (s.trecho !== 2 || s.hostile) return false;
  for (const g of s.guards) {
    const ang = g.dir > 0 ? 0.10 : Math.PI - 0.10;
    for (const probe of [cx, cx + 80]) {
      if (pointInCone(g.x, GY - 72, ang, 270, 0.24, probe, GY - 25)) return true;
    }
  }
  return false;
}

function jayPatrolDanger(s: Fase2State, cx: number): boolean {
  if (s.trecho !== 1 || s.hostile) return false;
  const dx = s.patrolDrone.x, dy = 88;
  const ang = Math.PI / 2 + s.patrolDrone.dir * 0.38;
  for (const probe of [cx - 40, cx, cx + 90, cx + 180]) {
    if (pointInCone(dx, dy, ang, 360, 0.32, probe, GY - 25)) return true;
  }
  return false;
}

function jayDashUnsafe(s: Fase2State, cx: number, targetArg?: number): boolean {
  let targetX = targetArg;
  if (targetX === undefined) {
    const here = COVERS.find(c => Math.abs(c.x + c.w / 2 - cx) < 92);
    if (!here) return false;
    const next = COVERS.find(c => c.x + c.w / 2 > cx + 60);
    // Depois dos últimos pneus dos guardas (7225) não há outra cobertura:
    // o alvo é a base do muro (7600), e ela só sai com a lanterna livre.
    if (!next && cx <= 7000) return false;
    targetX = next ? next.x + next.w / 2 : 7680; // até o pulo do muro, não só a base
  }
  // Trajetória real quadro a quadro (6,5px/quadro, velocidade instantânea
  // da física): se em qualquer quadro ela cair num cone de câmera, no
  // feixe do drone de patrulha ou na lanterna de um guarda, a travessia
  // não é limpa e ela espera. Sondas espaçadas deixavam passar exposições
  // de 13–19 quadros, e sem exceção a partir de 5300: a câmera de costas
  // (5450) continua varrendo pneus/caçamba a caminho dos guardas.
  // Margem de 0,015 rad no cone: janela no fio da navalha não conta, para
  // um quadro de atraso ao levantar não virar exposição.
  let px = s.patrolDrone.x, pdir = s.patrolDrone.dir;
  const guards = s.guards.map(g => ({ ...g }));
  let x = cx;
  let feet = GY, vy = 0;
  for (let f = 0; f < 240; f++) {
    x += 6.5;
    // Saída p/ o muro: a partir de 7520 ela pula p/ escalar — o corpo sobe
    // e entra no eixo da lanterna (no chão passava por baixo do cone).
    if (targetX >= 7680 && x >= 7520 && feet >= GY && vy === 0) vy = -13;
    if (vy !== 0) { vy += 0.55; feet += vy; if (feet >= GY) { feet = GY; vy = 0; } }
    const t = s.time + f * (1000 / 60);
    for (const cam of CAMERAS) {
      if (cam.kind !== 'camera' || cam.rate < 200) continue;
      if (Math.abs(cam.x - x) > 720) continue;
      if (pointInCone(cam.x, cam.y, cameraAngleAt(cam, t),
          cam.range, cam.halfAngle + 0.015, x, GY - 25)) return true;
    }
    if (s.trecho === 1 && !s.hostile && cx < 5300) {
      const ang = Math.PI / 2 + pdir * 0.38;
      if (pointInCone(px, 88, ang, 360, 0.32 + 0.015, x, GY - 25)) return true;
      px += pdir * 0.16 * (1000 / 60);
      if (px > 5500) pdir = -1;
      if (px < 2550) pdir = 1;
    }
    if (s.trecho === 2 && !s.hostile) {
      for (const g of guards) {
        const ang = g.dir > 0 ? 0.10 : Math.PI - 0.10;
        if (pointInCone(g.x, GY - 72, ang, 270, 0.24 + 0.015, x, feet - 25)) return true;
        // Último guarda: ela espera ele PASSAR TOTALMENTE por ela —
        // voltar de costas, já além dos pneus — p/ só então avançar
        // atrás dele. Nada de passar do lado dele como se ele não visse,
        // nem sair com o feixe voltando por cima dos pneus.
        if (f === 0 && targetX >= 7680 && g.max >= 7500 && !(g.dir < 0 && g.x < 7080)) return true;
        g.x += g.dir * 0.085 * (1000 / 60);
        if (g.x > g.max) g.dir = -1;
        if (g.x < g.min) g.dir = 1;
      }
    }
    if (x >= targetX) break;
  }
  return false;
}

/** Ela está dentro do cone agora (centro do corpo)? */
function jayInCone(s: Fase2State, cx: number): boolean {
  for (const cam of CAMERAS) {
    if (cam.kind !== 'camera' || cam.rate < 200) continue;
    if (Math.abs(cam.x - cx) > 720) continue;
    if (pointInCone(cam.x, cam.y, cameraAngleAt(cam, s.time),
        cam.range, cam.halfAngle, cx, GY - 25)) return true;
  }
  return false;
}

/** O scan de alguma câmera alta está sobre (ou chegando em) este x? */
function jayLightDanger(s: Fase2State, cx: number): boolean {
  for (const cam of CAMERAS) {
    if (cam.kind !== 'camera' || cam.rate < 200) continue; // só os scans
    if (Math.abs(cam.x - cx) > 720) continue;
    const ang = cameraAngleAt(cam, s.time);
    // centro dela ou um passo à frente/atrás dentro do cone = perigo
    for (const probe of [cx - 60, cx, cx + 110, cx + 230]) {
      if (pointInCone(cam.x, cam.y, ang, cam.range, cam.halfAngle, probe, GY - 25)) {
        return true;
      }
    }
  }
  return false;
}

/** Ela já está dentro de algum feixe agora? (Aí o certo é correr p/ cobertura.) */
function jayInBeam(s: Fase2State, cx: number): boolean {
  if (jayInCone(s, cx)) return true;
  if (s.trecho === 1 && !s.hostile) {
    const ang = Math.PI / 2 + s.patrolDrone.dir * 0.38;
    if (pointInCone(s.patrolDrone.x, 88, ang, 360, 0.32, cx, GY - 25)) return true;
  }
  if (s.trecho === 2 && !s.hostile) {
    for (const g of s.guards) {
      const ang = g.dir > 0 ? 0.10 : Math.PI - 0.10;
      if (pointInCone(g.x, GY - 72, ang, 270, 0.24, cx, GY - 25)) return true;
    }
  }
  return false;
}

/** Pulo sobre a caixa do galpão (10450) + corrida até o ponto do mergulho
 *  (10850) sem entrar no cone da câmera interna: se o cone cobre esse
 *  trecho, ela espera agachada na lona e só pula na janela limpa — dentro
 *  do galpão a regra é a mesma do Prata, só o dive roll atravessa a luz. */
function jayGalpaoJumpUnsafe(s: Fase2State, cx: number): boolean {
  const cam = CAMERAS[CAMERAS.length - 1]; // câmera interna do galpão
  let x = cx + 25; // corrida curta até o ponto do pulo
  let feet = GY;
  let vy = -13;
  for (let f = 1; f <= 90; f++) {
    x += 6.5;
    if (feet < GY || vy < 0) { vy += 0.55; feet = Math.min(GY, feet + vy); }
    const t = s.time + (f + 4) * (1000 / 60);
    if (pointInCone(cam.x, cam.y, cameraAngleAt(cam, t),
        cam.range, cam.halfAngle + 0.015, x, feet - 25)) return true;
    if (x >= 10850) break;
  }
  return false;
}

function updateJay(s: Fase2State, dt: number, deps: Fase2Deps): void {
  const jay = s.jay;
  const b = jay.body;
  const p = s.player;
  jay.animTimer += dt;
  if (b.isRolling && b.rollTimer <= 0) { b.isRolling = false; b.forcedCrouch = false; } // nunca fica rolando travada
  if (s.becoDone && !s.guardaDone && !s.scripted) {
    // Espelha o Prata com ~180ms de atraso: esquerda, direita, pulo.
    while (jay.mirror.length > 1 && jay.mirror[1].t <= s.time - 180) jay.mirror.shift();
    const mk = jay.mirror[0]?.t <= s.time - 180 ? jay.mirror[0].keys
      : { left: false, right: false, up: false, down: false, space: false, shift: false, z: false, dive: false };
    deps.updatePlayer(b, mk, s.platforms, dt,
      (x, y, color) => deps.spawnParticle(s.particles, x, y, color));
    jay.x = b.x + PLAYER_W / 2; jay.y = b.y + PLAYER_H;
    jay.facingRight = b.facingRight;
    jay.running = b.onGround && Math.abs(b.vx) > 1;
    jay.crouching = b.forcedCrouch || b.isRolling;
    return;
  }
  if (s.becoDone && !s.guardaDone && b.x > 13470) { b.x = 13470; b.vx = Math.min(b.vx, 0); }
  if (s.doorOpen && !s.becoDone && p.x > DOOR_X - 300) {
    // Desde que a porta abre, ela sai da IA solta: caminha no chão ao
    // lado do Prata (sem pular) e para atrás da caixa com ele.
    const tx = 12460; // ponto fixo atrás da caixa: vai andando e espera o Prata
    b.x += Math.max(-6.5, Math.min(6.5, tx - b.x)); // corre na velocidade das pernas, sem escorregar
    b.vx = 0; b.vy = 0; b.y = GY - PLAYER_H; b.onGround = true;
    b.isRolling = false; b.forcedCrouch = Math.abs(tx - b.x) < 8;
    b.facingRight = true; b.state = 'idle';
    jay.x = b.x + PLAYER_W / 2; jay.y = GY; jay.facingRight = true;
    jay.running = Math.abs(tx - b.x) >= 8; jay.crouching = b.forcedCrouch;
    return;
  }
  if ((s.scripted as { kind: string } | null)?.kind === 'fim') {
    // Cena final é dela também: sem IA solta correndo de volta ao waypoint
    // contra o salto roteirizado (ela ficava no lugar, virava de costas e
    // teleportava ao afundar no chão). Só sincroniza a fachada p/ desenho.
    b.vx = 0; b.isRolling = false; b.forcedCrouch = false;
    b.facingRight = true; b.onGround = false;
    b.state = b.vy < 0 ? 'jump' : 'fall'; // vy é da física do salto, não sobrescrever
    jay.x = b.x + PLAYER_W / 2; jay.y = b.y + PLAYER_H;
    jay.facingRight = true; jay.running = false; jay.crouching = false;
    return;
  }
  if ((s.scripted as { kind: string } | null)?.kind === 'guarda') {
    const gt = (s.scripted as { t: number }).t;
    if (gt < 900) { // corre, pula POR CIMA do caixote (13280–13372) e cai do outro lado
      const k = Math.max(0, Math.min(1, gt / 900));
      b.x = 13050 + k * 420;
      b.y = GY - PLAYER_H - Math.sin(k * Math.PI) * 110;
      b.onGround = k >= 1;
      jay.running = k < 0.35; b.vy = k < 0.5 ? -5 : 5;
      jay.x = b.x + PLAYER_W / 2; jay.y = b.y + PLAYER_H; jay.crouching = false;
    } else { b.x = 13470; b.y = GY - PLAYER_H; b.onGround = true; }
    b.vx = 0; b.vy = 0; b.isRolling = false;
    b.forcedCrouch = false; b.facingRight = true; b.state = 'idle';
    jay.x = b.x + PLAYER_W / 2; jay.y = GY; jay.facingRight = true;
    jay.running = false; jay.crouching = false;
    return;
  }
  // Só congela quando a cena do beco começa. Antes disso ela caminha
  // (física normal, alvo ao lado do Prata abaixo) e para agachada ao
  // chegar — congelar ao cruzar x=12350 a deixava longe do Prata, e o
  // retorno antecipado sem sincronizar a fachada mantinha jay.running
  // ligado: ela animava corrida parada no lugar.
  if ((s.scripted as { kind: string } | null)?.kind === 'faca' && b.onGround) {
    // Cena da faca é dela: para onde está, de frente pro drone, sem a
    // IA solta sair correndo pro próximo waypoint durante o arremesso.
    b.vx = 0; b.vy = 0; b.isRolling = false; b.forcedCrouch = false;
    b.facingRight = s.drone.x + DRONE_W / 2 >= b.x + PLAYER_W / 2;
    b.state = 'idle';
    jay.x = b.x + PLAYER_W / 2; jay.y = b.y + PLAYER_H;
    jay.facingRight = b.facingRight;
    jay.running = false; jay.crouching = false;
    return;
  }
  if ((s.scripted as { kind: string } | null)?.kind === 'beco' &&
      b.x + PLAYER_W / 2 < p.x - 110) {
    // Gatilho logo na saída do galpão: se ela ainda vem atrás, caminha
    // (física) até ao lado do Prata em vez de congelar onde estiver.
    const keys: Keys = {
      left: false, right: true, up: false, down: false,
      space: false, shift: false, z: false, dive: false,
    };
    deps.updatePlayer(b, keys, s.platforms, dt,
      (x, y, color) => deps.spawnParticle(s.particles, x, y, color));
    jay.x = b.x + PLAYER_W / 2;
    jay.y = b.y + PLAYER_H;
    jay.facingRight = true;
    jay.running = b.onGround && Math.abs(b.vx) > 1;
    jay.crouching = false;
    return;
  }
  if ((s.scripted as { kind: string } | null)?.kind === 'beco') {
    if (b.x > 12460) b.x = 12460; // atrás da caixa, assistindo com o Prata
    b.vx = 0; b.vy = 0; b.y = GY - PLAYER_H; b.onGround = true;
    b.isRolling = false; b.forcedCrouch = true;
    b.facingRight = true; b.state = 'idle';
    jay.x = b.x + PLAYER_W / 2; jay.y = GY; jay.facingRight = true;
    jay.running = false; jay.crouching = true;
    return;
  }

  // Queda em buraco (destroços/água): volta ao waypoint anterior, em chão
  // firme — ela não morre nem some; tenta o salto de novo.
  if (b.y > GY + 90 || b.state === 'dead') {
    jay.falls++;
    const back = JAY_WAYPOINTS[Math.max(0, jay.wp - 1)];
    const keepWp = jay.wp;
    placeJay(s, back.x, back.y);
    jay.wp = keepWp;
    return;
  }

  const feetY = b.y + (b.isRolling || b.forcedCrouch ? PLAYER_ROLL_H : PLAYER_H);
  const cx = b.x + PLAYER_W / 2;

  // Beco: ela corre (física) até o esconderijo e agacha ao lado do Prata.
  const beco = s.scripted?.kind === 'beco' || (s.trecho === 4 && !s.becoDone);
  const target = beco
    ? { x: 12473, y: GY } // atrás da caixa (12560), ao lado do Prata — alvo dentro da caixa a fazia colar nela e teleportar para trás ao congelar
    : (s.becoDone && !s.guardaDone && s.trecho >= 4)
      ? { x: 13470, y: GY } // mantém a distância de tiro desde o início, sem colar no guarda
      : JAY_WAYPOINTS[Math.min(jay.wp, JAY_WAYPOINTS.length - 1)];

  // Avança de waypoint ao chegar perto (x e altura compatíveis), sem deixar
  // o jogador para trás: se ele atrasou muito, ela espera no ponto seguro.
  const playerFarBehind = p.x < cx - 500 && !(s.trecho === 2 && cx > 7300);
  // Rota é sempre para a direita: passar do x do waypoint em chão firme
  // conta como chegada, mesmo se ela está sobre o contêiner/caixa do ponto
  // (pés acima do y do waypoint) — senão ela oscila sobre o objeto.
  // ...mas waypoint alto (grade/caixas/telhado) só conta se ela realmente
  // subiu até perto daquela altura — passar por baixo, no chão, não vale:
  // ela volta e sobe do jeito certo.
  const heightOk = feetY <= target.y + 80;
  // Limiar de avanço igual ao de "chegou" (28px): com 26px ela parava a
  // 27px do waypoint (ex.: 16333 e 16973, logo depois da cena da faca),
  // considerada chegada mas sem avançar — travada para sempre, dependendo
  // de onde pisava ao derrubar o drone.
  if (!beco && jay.wp < JAY_WAYPOINTS.length - 1 &&
      cx >= target.x - 28 && b.onGround && heightOk && !playerFarBehind) {
    jay.wp++;
  }
  let wp = beco ? target
    : JAY_WAYPOINTS[Math.min(jay.wp, JAY_WAYPOINTS.length - 1)];
  // Porta dos fundos fechada: espera agachada junto à saída, sem bater nela.
  if (!s.doorOpen && cx < DOOR_X && wp.x > DOOR_X) {
    wp = { x: DOOR_X - 110, y: GY };
  }

  // Jay respeita a luz igual ao Prata: se o scan está sobre ela (ou
  // chegando), ela vai para a cobertura mais próxima e abaixa na frente
  // dela até a luz passar — nada de atravessar o cone na cara dura.
  let jayHiding = false;
  // Na zona de scan ela anda de cobertura em cobertura: o alvo temporário
  // é sempre a próxima cobertura, e nela ela abaixa até o caminho liberar.
  if (!beco && s.trecho <= 2 && Math.abs(feetY - GY) < 30) {
    const nextCover = COVERS.find(c => c.x + c.w / 2 > cx + 30);
    if (nextCover && nextCover.x + nextCover.w / 2 - cx < 680 &&
        CAMERAS.some(cam => cam.rate >= 200 && Math.abs(cam.x - cx) < 880)) {
      wp = { x: nextCover.x + nextCover.w / 2, y: GY };
    }
  }
  // Regra: ela SEMPRE espera a luz passar para atravessar — nunca corre
  // na frente do cone. Só sai da cobertura com a travessia livre.
  const atCover = COVERS.some(c => Math.abs(c.x + c.w / 2 - cx) < 92);
  if (!beco && s.trecho <= 2 && Math.abs(feetY - GY) < 30 &&
      (jayDashUnsafe(s, cx) || jayPatrolDanger(s, cx) || (!atCover && jayGuardDanger(s, cx)) ||
       (!atCover && jayLightDanger(s, cx)))) {
    // Já numa cobertura: fica abaixada nela até a luz passar / caminho livre.
    // Mas se já saiu correndo dela (passou do centro), completa a travessia
    // até a próxima — voltar atrás na borda fazia ela oscilar exposta em pé
    // na lateral da cobertura, sem avançar nem se esconder.
    const hereCover = COVERS.find(c => Math.abs(c.x + c.w / 2 - cx) < 92 &&
      (cx <= c.x + c.w / 2 + 30 || jay.crouching));
    if (hereCover) {
      wp = { x: hereCover.x + hereCover.w / 2, y: GY };
      jayHiding = true;
    }
    // Só cobertura atual ou à frente: depois que ela sai de uma, não volta
    // para trás no meio do scan (senão oscila e nunca atravessa).
    let best: CoverProp | null = null;
    let bestDist = Infinity;
    for (const c of COVERS) {
      const center = c.x + c.w / 2;
      if (center < cx - 40) continue;
      const d = Math.abs(center - cx);
      if (d < bestDist) { bestDist = d; best = c; }
    }
    if (!hereCover && best && bestDist < 720) {
      // Regra absoluta: ela nunca fica abaixada num lugar vulnerável.
      // Fora de cobertura, o alvo é a cobertura — só abaixa nela.
      wp = { x: best.x + best.w / 2, y: GY };
      jayHiding = bestDist < 30;
    }
  }

  // Não corre para longe do jogador: espera agachada no ponto seguro.
  // Na fuga (trecho 5) e no beco ela não espera — é urgência da cena.
  // Histerese na cobertura: disparou a espera (>540), ela centra e continua
  // esperando até o jogador chegar a 420 — sem isto, centrar liberava a
  // espera e o alvo seguinte a puxava de volta, oscilando na borda exposta.
  const waitForPlayer = !beco && s.trecho !== 5 && ((cx - p.x > 540) ||
    // histerese só centrando ou já centrada na cobertura — no meio da
    // travessia, passar a 57px do centro com o jogador 423 atrás disparava
    // a espera e ela oscilava na lateral da lixeira, exposta em pé
    (cx - p.x > 420 && COVERS.some(c => {
      const center = c.x + c.w / 2;
      return Math.abs(center - cx) < 60 &&
        (Math.abs(center - cx) < 28 || (center - cx) * b.vx > 0 || Math.abs(b.vx) < 0.6);
    })) ||
    (cx > 9300 && p.x < 9250) || (cx > 7820 && cx < 8600 && p.x < 7720)) && b.onGround &&
    // na zona de scan, só espera abaixada numa cobertura — nunca exposta
    ((cx > 7820 && cx < 8600 && p.x < 7720) || (cx > 9300 && p.x < 9250) || s.trecho > 2 || COVERS.some(c => Math.abs(c.x + c.w / 2 - cx) < 60));
  // Escondendo/esperando numa cobertura, o alvo é o CENTRO dela: sem isto
  // ela congelava onde o perigo disparasse — até 92px do centro, que numa
  // lixeira estreita é fora da zona segura e dentro do cone (agachada à
  // direita da lixeira, no feixe). Ela volta ao centro e só então abaixa.
  const nearCover = !beco && s.trecho <= 2 && (jayHiding || waitForPlayer)
    ? COVERS.find(c => Math.abs(c.x + c.w / 2 - cx) < 92)
    : undefined;
  if (nearCover) wp = { x: nearCover.x + nearCover.w / 2, y: GY };

  const dx = wp.x - cx;
  // Zona morta: perto do alvo ela para — sem oscilar de um lado pro outro
  // (parecia duplicar) virando o sprite a cada frame.
  const dir = Math.abs(dx) < 24 ? (b.facingRight ? 1 : -1) : (dx > 0 ? 1 : -1);
  const arrived = Math.abs(dx) < (wp.y >= GY - 10 ? 28 : 16) && Math.abs(wp.y - feetY) < 60;
  // Ainda sem cobertura (ex.: chegando aos primeiros pneus do tutorial) e
  // com feixe logo à frente: para ANTES de entrar nele, em pé, esperando
  // passar — nunca atravessa o holofote para alcançar a cobertura. Se já
  // estiver dentro do feixe, aí sim corre para a cobertura.
  const coverAhead = COVERS.find(c => c.x + c.w / 2 > cx + 30);
  // Só espera no aberto se ainda não saiu (antes da primeira cobertura ou
  // já parada): no meio da travessia, parar no aberto deixa o cone varrer
  // até ela — aí o certo é completar até a cobertura.
  const jayWaitBeam = !beco && s.trecho <= 2 && b.onGround &&
    Math.abs(feetY - GY) < 30 && !atCover && dx > 0 &&
    coverAhead !== undefined && coverAhead.x + coverAhead.w / 2 - cx >= 92 &&
    !jayInBeam(s, cx) && (cx < 1315 || Math.abs(b.vx) < 0.6) &&
    jayDashUnsafe(s, cx, coverAhead.x + coverAhead.w / 2);
  // Na zona de scan, esconder/esperar só segura ela já centrada no alvo;
  // longe do centro ela anda até lá em vez de congelar exposta na borda.
  // Sensor do galpão: ela pula a caixa (9850) e pousa do outro lado do
  // feixe — só pula se o sensor estiver apagado na janela do pouso.
  const jayWaitSensor = !beco && b.onGround && Math.abs(feetY - GY) < 30 &&
    cx > 9780 && cx < 9850 &&
    (sensorActiveAt(SENSORS[1], s.time + 850) || sensorActiveAt(SENSORS[1], s.time + 1150));
  // Câmera interna: espera na lona até o pulo da caixa sair limpo do cone.
  const jayWaitGalpao = !beco && b.onGround && Math.abs(feetY - GY) < 30 &&
    cx > 10360 && cx < 10450 && jayGalpaoJumpUnsafe(s, cx);
  const hold = (arrived && b.onGround) || jayWaitBeam || jayWaitSensor || jayWaitGalpao ||
    ((waitForPlayer || (jayHiding && b.onGround)) &&
     (!nearCover || Math.abs(dx) < 28));

  const keys: Keys = {
    left: false, right: false, up: false, down: false,
    space: false, shift: false, z: false, dive: false,
  };

  if (!hold) {
    if (dir > 0) keys.right = true; else keys.left = true;
    const wall = jayWallAhead(s, dir);
    const wallH = wall ? feetY - wall.top : 0;
    // Cano baixo do túnel à frente/sobre ela: rola por baixo (↓+frente).
    const lowPipe = s.platforms.some(plat => plat.isRollUnder &&
      cx + dir * 54 >= plat.x && cx + dir * 54 <= plat.x + plat.w &&
      Math.abs(feetY - GY) < 30);
    if (lowPipe && b.onGround && !b.isRolling) {
      keys.down = true;
    } else if (b.onGround && wall && wall.dist < 46 && wallH <= 150) {
      keys.space = true; // pula sobre caixa/contêiner/destroço
    } else if (b.onGround && wall && wallH > 150 && wall.dist < 78) {
      keys.space = true; // salta em direção à grade/parede alta p/ escalar
    } else if (b.onGround && wp.y < feetY - 36 && Math.abs(dx) < 210) {
      keys.space = true; // alvo acima (canos/telhado/prateleira)
    } else if (b.onGround && wp.y <= feetY + 24 &&
               !jaySupportAt(s, cx + dir * 72, feetY)) {
      keys.space = true; // buraco à frente: pula (não despenca)
    }
    // No ar encostada na parede: segura ↑+frente — wall-run vira escalada
    // até o topo (mesma mecânica do Prata), em vez de escorregar de volta.
    if (!b.onGround && (b.touchingWall || b.isWallRunning) && !b.isWallClimbUp) {
      keys.up = true;
      keys.space = false;
    }
    if (b.isWallClimbUp || b.isClimbing) {
      keys.up = true;
      keys.space = false;
    }
    // Pendurada na borda: espaço+frente iça para cima do muro/grade
    // (sem isso ela fica pendurada para sempre, como um jogador que não aperta).
    if (b.isWallHanging) {
      keys.space = true;
      keys.up = false;
    }
    // Presa contra algo que a sonda não viu: pula/escala para sair.
    if (b.onGround && Math.abs(b.vx) < 0.6 && jay.stuckMs > 450) {
      keys.space = true;
      keys.up = true;
    }
  } else if (b.onGround) {
    // Esperando/chegou: agacha (ponto seguro) — no trecho 3, junto à saída.
    // Esperando o feixe passar sem cobertura, fica em pé: nunca agacha exposta.
    keys.down = !jayWaitBeam && (waitForPlayer || beco || s.trecho === 3 || jayHiding);
    b.vx = 0; b.facingRight = true; // esperando: parada, sem girar
  }

  // Luz da torre (telhado) e câmera do galpão: sem janela limpa correndo,
  // ela atravessa de dive roll, igual ao Prata — nunca correndo no feixe.
  if (!hold && b.onGround && !b.isRolling &&
      ((cx >= 8830 && cx < 8980 && feetY > 120 && feetY < 180) ||
       (cx >= 10850 && cx < 10940 && Math.abs(feetY - GY) < 30))) {
    keys.right = true; keys.left = false;
    keys.dive = true; keys.space = false; keys.down = false;
    b.diveEnergy = Math.max(b.diveEnergy, 34);
  }

  // Se o jogador disparou na frente, ela acelera o passo (dt maior = mesma
  // física, mais rápida) para não ficar para trás nem teleportar.
  const catchUp = p.x > cx + 320 && !beco ? 1.45 : 1;
  deps.updatePlayer(b, keys, s.platforms, dt * catchUp,
    (x, y, color) => deps.spawnParticle(s.particles, x, y, color));

  // Progresso/presa
  if (Math.abs(cx - jay.lastX) > 3) {
    jay.lastX = cx;
    jay.stuckMs = 0;
  } else if (!hold) {
    jay.stuckMs += dt;
    if (jay.stuckMs > 3200) {
      // Último recurso (não deveria acontecer): reposiciona no waypoint
      // anterior em chão firme e tenta de novo — nunca atravessa voando.
      const back = JAY_WAYPOINTS[Math.max(0, jay.wp - 1)];
      const keepWp = jay.wp;
      placeJay(s, back.x, back.y);
      jay.wp = keepWp;
      return;
    }
  }

  // Sincroniza a fachada (centro/pés) usada por desenho, falas e faca.
  jay.x = b.x + PLAYER_W / 2;
  jay.y = b.y + (b.isRolling || b.forcedCrouch ? PLAYER_ROLL_H : PLAYER_H);
  jay.facingRight = b.facingRight;
  jay.running = b.onGround && Math.abs(b.vx) > 1 && !b.isRolling;
  jay.crouching = b.isCrouching || b.forcedCrouch || (hold && b.onGround && keys.down);
}

/** Debug/teste (?fase2=1&x=NNNN): posiciona o jogador e acerta as flags. */
export function debugWarpFase2(s: Fase2State, x: number): void {
  s.screen = 'playing';
  const tr = trechoAtX(x);
  s.checkpointTrecho = tr >= 3 ? 3 : 0; // atalho não cria checkpoint escondido
  s.trecho = tr;
  if (x > DOOR_X) {
    s.packages.forEach(pkg => { pkg.taken = true; });
    s.packagesCollected = 5;
    s.doorOpen = true;
    s.door.y = 92 - (GY - 92);
  }
  if (x >= GALPAO_ENTRY_X) s.countdownStarted = true;
  if (x > 13450) { s.becoDone = true; s.becoPleadPlayed = true; s.victimDown = true; }
  if (x > GUARDA_TRIGGER_X + 400) {
    s.guardaDone = true; s.guardDown = true;
    if (x < KNIFE_TRIGGER_X) {
      s.fugaDrone = true; s.droneActive = true;
      s.drone.x = x - 520; s.drone.y = 96;
    }
  }
  if (x > KNIFE_TRIGGER_X + 400) {
    s.knifeDone = true;
    s.droneDown = { x: 16380, y: GY - DRONE_H };
  }
  s.speechTriggers.forEach(st => { if (st.x < x) st.shown = true; });
  s.player.x = x;
  s.player.y = GY - PLAYER_H;
  const jr = TRECHOS[tr].jayRespawn;
  let jx = x - 80; // Jay nasce junto do Prata no atalho de teste
  if (jx > 4200 && jx < 4360) jx = 4400;       // não nasce sobre o buraco
  if (jx > 17800 && jx < 17980) jx = 18020;    // idem, água do túnel
  placeJay(s, jx, GY);
  s.camera.x = Math.max(0, x - CANVAS_W * CAMERA_LEAD_X);
}

// ── Desenho ──────────────────────────────────────────────────────────────
// Paleta: ferrugem/cinza/laranja apagado em Cinéria, azul frio no galpão,
// túnel quase preto. Fundo sombrio original, sem luzes coloridas/neon.
function fmtTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  const tenth = Math.floor((ms % 1000) / 100);
  return `${m}:${String(sec).padStart(2, '0')}.${tenth}`;
}
function fmtCountdown(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  return `${Math.floor(totalSec / 60)}:${String(totalSec % 60).padStart(2, '0')}`;
}

const INTRO_TEXT: { title: string; lines: string[] }[] = [
  {
    title: 'O REFÚGIO',
    lines: [
      'Horácio acorda num colchão fino, com o corpo moído',
      'e a cabeça cheia de sirenes.',
      '',
      '— Levanta. Você dormiu demais.',
      'Jay, Palito e Kadu. Três nomes, um teto de lona,',
      'e nenhuma pergunta sobre o passado.',
    ],
  },
  {
    title: 'PRATA',
    lines: [
      'Regras do Refúgio: ninguém rouba de ninguém.',
      'Ninguém entrega ninguém. Quem sai, volta antes do toque.',
      '',
      'Treino no quintal de terra, todo dia, até o corpo obedecer.',
      '— Horácio morreu lá fora. Aqui você é o Prata.',
    ],
  },
  {
    title: 'CINÉRIA — SETOR 8',
    lines: [
      '— Galpão do setor 8. Antibióticos e analgésicos.',
      'Cinco minutos, e a gente sai.',
      '',
      'Fábricas mortas, câmeras acordadas.',
      'Ser visto é o que chama o perigo.',
    ],
  },
];

// Grade do viaduto + borda do deck. No salto final ela é redesenhada
// DEPOIS dos dois: eles caem ATRÁS do cenário, não na frente.
function drawViaductRail(ctx: CanvasRenderingContext2D, front = false): void {
  const railEnd = front ? 20350 : 19900; // na frente, cobre toda a queda (até x20215)

  ctx.strokeStyle = 'rgba(130,115,95,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(18250, GY - 64); ctx.lineTo(railEnd, GY - 64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18250, GY - 34); ctx.lineTo(railEnd, GY - 34); ctx.stroke();
  ctx.lineWidth = 2;
  for (let rx = 18260; rx < railEnd; rx += 46) {
    ctx.beginPath(); ctx.moveTo(rx, GY - 64); ctx.lineTo(rx, GY); ctx.stroke();
  }
  if (!front) {
    ctx.fillStyle = '#141114';
    for (let px = 18400; px < 19900; px += 420) {
      ctx.fillRect(px, GY + 20, 44, 90);
    }
  }
  ctx.lineWidth = 1;
}

export function drawFase2(
  ctx: CanvasRenderingContext2D,
  s: Fase2State,
  assets: Fase2DrawAssets,
): void {
  if (s.screen === 'intro') {
    drawBackdrop(ctx, s);
    drawIntro(ctx, s);
    return;
  }
  drawWorld(ctx, s, assets);
  drawHUD2(ctx, s);
  if (s.screen === 'paused') drawPause2(ctx, s);
  if (s.screen === 'gameover') drawGameOver2(ctx, s);
  if (s.screen === 'fim') drawFim(ctx, s);
}

function zoneAt(camX: number): 'exterior' | 'interior' | 'tunel' | 'viaduto' {
  const cx = camX + CANVAS_W / 2;
  if (cx >= 9180 && cx <= 12400) return 'interior';
  if (cx >= 16450 && cx <= 18250) return 'tunel';
  if (cx > 18250) return 'viaduto';
  return 'exterior';
}

function drawBackdrop(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const zone = zoneAt(s.camera.x);
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  if (zone === 'interior') {
    g.addColorStop(0, '#0a1018'); g.addColorStop(1, '#10161f');
  } else if (zone === 'tunel') {
    g.addColorStop(0, '#050505'); g.addColorStop(1, '#0a0908');
  } else if (zone === 'viaduto') {
    g.addColorStop(0, '#0c0b10'); g.addColorStop(0.7, '#181016'); g.addColorStop(1, '#20141a');
  } else {
    g.addColorStop(0, '#0c0b10'); g.addColorStop(0.65, '#14100e'); g.addColorStop(1, '#1c130d');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  if (zone === 'tunel') return; // exterior aparece mesmo dentro do galpão

  // Parallax: fábricas, chaminés e torres de vigilância (determinístico)
  const rand = (i: number, seed: number) => {
    const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const layer = (par: number, baseY: number, minH: number, maxH: number, color: string, seed: number) => {
    const widths: number[] = [];
    let total = 0;
    for (let i = 0; i < 18; i++) { const w = 90 + rand(i, seed) * 130; widths.push(w); total += w; }
    let x = -((s.camera.x * par) % total);
    for (let rep = 0; rep < 2; rep++) {
      for (let i = 0; i < 18; i++) {
        const w = widths[i];
        const h = minH + rand(i, seed + 1) * (maxH - minH);
        if (x + w > -4 && x < CANVAS_W + 4) {
          ctx.fillStyle = color;
          ctx.fillRect(x, baseY - h, w - 4, h);
          if (rand(i, seed + 2) > 0.55) { // chaminé
            ctx.fillRect(x + w * 0.62, baseY - h - 46, 13, 46);
          }
          if (rand(i, seed + 3) > 0.78) { // torre de vigilância
            ctx.fillRect(x + w * 0.3, baseY - h - 58, 8, 58);
            ctx.fillRect(x + w * 0.3 - 11, baseY - h - 74, 30, 18);
          }
          // janelas apagadas / raras acesas em laranja fosco
          for (let wy = baseY - h + 14; wy < baseY - 16; wy += 24) {
            for (let wx = x + 10; wx < x + w - 16; wx += 22) {
              if (rand(wx * 3 + wy, seed + 4) > 0.86) {
                ctx.fillStyle = 'rgba(255,150,70,0.13)';
                ctx.fillRect(wx, wy, 7, 9);
                ctx.fillStyle = color;
              }
            }
          }
        }
        x += w;
      }
    }
  };
  layer(0.15, GY + 6, 130, 300, 'rgba(26,22,20,0.9)', 11);
  layer(0.42, GY + 10, 70, 190, 'rgba(18,16,15,0.96)', 23);
}

function drawWorld(ctx: CanvasRenderingContext2D, s: Fase2State, assets: Fase2DrawAssets): void {
  drawBackdrop(ctx, s);
  const camX = s.camera.x, camY = s.camera.y;
  const zone = zoneAt(camX);

  ctx.save();
  ctx.translate(-camX, -camY);

  // Chão
  for (const plat of s.platforms) {
    if (plat.type !== 'ground') continue;
    if (plat.x + plat.w < camX - 40 || plat.x > camX + CANVAS_W + 40) continue;
    ctx.fillStyle = zone === 'interior' ? '#141a21' : zone === 'tunel' ? '#100e0c' : '#1a1714';
    ctx.fillRect(plat.x, plat.y, plat.w, 90);
    ctx.fillStyle = zone === 'interior' ? '#2b3644' : '#4a3423';
    ctx.fillRect(plat.x, plat.y, plat.w, 4);
    ctx.strokeStyle = 'rgba(90,80,70,0.35)';
    ctx.lineWidth = 1;
    for (let cx = plat.x + 26; cx < plat.x + plat.w; cx += 64) {
      if (cx < camX - 20 || cx > camX + CANVAS_W + 20) continue;
      ctx.beginPath();
      ctx.moveTo(cx, plat.y + 6);
      ctx.lineTo(cx + 14, plat.y + 15);
      ctx.stroke();
    }
  }
  // Buracos: água escura no túnel, vazio nos destroços
  ctx.fillStyle = 'rgba(30,50,60,0.85)';
  ctx.fillRect(17800, GY + 34, 180, 56);
  ctx.fillStyle = 'rgba(140,180,200,0.25)';
  ctx.fillRect(17800, GY + 34, 180, 3);

  // Fachada do galpão + símbolo farmacêutico desbotado
  ctx.fillStyle = '#23201d';
  ctx.fillRect(8550, 150, 630, GY - 150);
  ctx.strokeStyle = 'rgba(120,105,85,0.25)';
  for (let fx = 8550; fx < 9180; fx += 52) {
    ctx.beginPath(); ctx.moveTo(fx, 150); ctx.lineTo(fx, GY); ctx.stroke();
  }
  ctx.save();
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = '#9db8a4';
  const symX = 8865, symY = 268;
  ctx.fillRect(symX - 9, symY - 34, 18, 68);
  ctx.fillRect(symX - 34, symY - 9, 68, 18);
  ctx.strokeStyle = '#9db8a4';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(symX, symY, 48, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = 'rgba(190,175,150,0.4)';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('FARMA— SETOR 8', 8865, 356);
  ctx.textAlign = 'left';

  // Interior: parede do fundo com prateleiras desenhadas
  if (zone === 'interior' || (camX + CANVAS_W > 9000 && camX < 12600)) {
    ctx.fillStyle = '#10161f';
    ctx.fillRect(9204, 92, DOOR_X + 26 - 9204, GY - 92);
    ctx.strokeStyle = 'rgba(70,90,110,0.18)';
    for (let fx = 9260; fx < DOOR_X; fx += 78) {
      ctx.beginPath(); ctx.moveTo(fx, 92); ctx.lineTo(fx, GY); ctx.stroke();
    }
  }
  // Túnel: parede de ferrugem ao fundo
  if (camX + CANVAS_W > 16450 && camX < 18700) {
    ctx.fillStyle = '#2a1c12';
    ctx.fillRect(16450, 60, 2250, GY - 60);
    for (let fx = 16450; fx < 18700; fx += 90) {
      ctx.fillStyle = (fx / 90) % 2 ? 'rgba(150,80,35,0.20)' : 'rgba(90,45,20,0.25)';
      ctx.fillRect(fx, 60, 88, GY - 60);
      ctx.fillStyle = 'rgba(190,110,50,0.16)';
      ctx.fillRect(fx + 12, 120 + ((fx * 7) % 160), 40, 26);
      ctx.fillRect(fx + 40, 240 + ((fx * 11) % 120), 30, 20);
    }
    ctx.strokeStyle = 'rgba(60,35,18,0.6)';
    for (let fx = 16450; fx < 18700; fx += 90) {
      ctx.beginPath(); ctx.moveTo(fx, 60); ctx.lineTo(fx, GY); ctx.stroke();
    }
  }
  // Túnel: teto baixo e arcos
  if (camX + CANVAS_W > 16300 && camX < 18400) {
    ctx.fillStyle = '#0b0a09';
    ctx.fillRect(16450, -80, 1800, 150);
    ctx.strokeStyle = 'rgba(110,95,75,0.22)';
    ctx.lineWidth = 6;
    for (let ax = 16560; ax < 18250; ax += 300) {
      ctx.beginPath();
      ctx.arc(ax, GY, 190, Math.PI, 0);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  }
  // Viaduto: grade e pilares
  if (camX + CANVAS_W > 18100) drawViaductRail(ctx);

  // Óleo/graxa
  for (const z of OIL_ZONES) {
    ctx.fillStyle = 'rgba(12,12,16,0.9)';
    ctx.beginPath();
    ctx.ellipse((z.x1 + z.x2) / 2, GY + 3, (z.x2 - z.x1) / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,140,170,0.18)';
    ctx.beginPath();
    ctx.ellipse((z.x1 + z.x2) / 2 - 30, GY + 2, (z.x2 - z.x1) / 3, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Esconderijos (lona/sombra legível)
  for (const z of HIDE_ZONES) {
    if (z.label === 'cobertura') continue; // desenhada em drawCovers
    if (z.x + z.w < camX - 30 || z.x > camX + CANVAS_W + 30) continue;
    if (z.label === 'lona') {
      ctx.fillStyle = 'rgba(24,30,26,0.92)';
      ctx.beginPath();
      ctx.moveTo(z.x, GY);
      ctx.lineTo(z.x + 8, z.y + 10);
      ctx.quadraticCurveTo(z.x + z.w / 2, z.y - 8, z.x + z.w - 8, z.y + 10);
      ctx.lineTo(z.x + z.w, GY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,140,120,0.35)';
      ctx.stroke();
      ctx.fillStyle = 'rgba(200,210,195,0.5)';
      ctx.font = '8px monospace';
      ctx.fillText(t('ESCONDERIJO'), z.x + 8, z.y + 22);
    } else {
      ctx.fillStyle = 'rgba(5,5,8,0.55)';
      ctx.fillRect(z.x, z.y, z.w, z.h);
      ctx.fillStyle = 'rgba(200,210,195,0.45)';
      ctx.font = '8px monospace';
      ctx.fillText(t('SOMBRA'), z.x + 8, z.y + 16);
    }
  }

  // Cones de visão (amarelo → vermelho conforme o alerta)
  const alertF = s.alert / 100;
  for (const cam of CAMERAS) {
    if (Math.abs(cam.x - (camX + CANVAS_W / 2)) > CANVAS_W) continue;
    const ang = cameraAngleAt(cam, s.time);
    const seen = s.seenNow && pointInCone(cam.x, cam.y, ang, cam.range, cam.halfAngle,
      s.player.x + PLAYER_W / 2, s.player.y + PLAYER_H / 2);
    const base = cam.kind === 'torre'
      ? `rgba(235,230,210,${0.10 + alertF * 0.10})`
      : seen
        ? `rgba(255,${Math.round(190 - alertF * 140)},60,${0.16 + alertF * 0.20})`
        : 'rgba(255,205,90,0.11)';
    const grad = ctx.createRadialGradient(cam.x, cam.y, 10, cam.x, cam.y, cam.range);
    grad.addColorStop(0, base);
    grad.addColorStop(1, 'rgba(255,205,90,0)');
    ctx.fillStyle = grad;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cam.x - cam.range - 20, -240, cam.range * 2 + 40, GY + 240);
    ctx.clip(); // a luz para rente à base do chão, não entra na terra
    ctx.beginPath();
    ctx.moveTo(cam.x, cam.y);
    ctx.arc(cam.x, cam.y, cam.range, ang - cam.halfAngle, ang + cam.halfAngle);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // corpo da câmera / torre
    if (cam.kind === 'camera' && cam.back) {
      // De costas para a tela: poste + carcaça traseira, SEM lente —
      // só a luz do cone atrás dela (o cone já foi desenhado).
      ctx.fillStyle = '#232327';
      ctx.fillRect(cam.x - 5, cam.y, 10, GY + 110 - cam.y); // haste passa do chão (primeiro plano)
      ctx.fillStyle = '#333338';
      ctx.beginPath();
      ctx.roundRect(cam.x - 17, cam.y - 13, 34, 24, 4); // carcaça
      ctx.fill();
      ctx.strokeStyle = 'rgba(170,170,180,0.35)';
      ctx.stroke();
      // respiros da carcaça + cabo descendo pelo poste
      ctx.fillStyle = 'rgba(12,12,14,0.8)';
      for (let vx = -11; vx <= 11; vx += 6) ctx.fillRect(cam.x + vx, cam.y - 8, 3, 12);
      ctx.strokeStyle = 'rgba(20,20,22,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cam.x + 8, cam.y + 11);
      ctx.quadraticCurveTo(cam.x + 14, cam.y + 60, cam.x + 6, cam.y + 120);
      ctx.stroke();
      ctx.lineWidth = 1;
      // LED traseiro discreto (não é a lente)
      ctx.fillStyle = seen ? '#ff3b30' : 'rgba(200,162,74,0.8)';
      ctx.beginPath(); ctx.arc(cam.x + 12, cam.y - 9, 2, 0, Math.PI * 2); ctx.fill();
    } else if (cam.kind === 'camera') {
      ctx.fillStyle = '#2c2c30';
      ctx.fillRect(cam.x - 4, cam.y, 8, GY - cam.y); // poste (só desenho)
      ctx.fillStyle = '#2c2c30';
      ctx.fillRect(cam.x - 11, cam.y - 8, 22, 15);
      ctx.fillStyle = seen ? '#ff3b30' : '#c8a24a';
      ctx.beginPath();
      ctx.arc(cam.x + Math.cos(ang) * 10, cam.y + Math.sin(ang) * 8, 3.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#1d1a17';
      ctx.fillRect(cam.x - 26, -10, 52, 44);
      ctx.fillStyle = 'rgba(240,235,215,0.9)';
      ctx.beginPath(); ctx.arc(cam.x, cam.y, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Drone de patrulha + luz de busca (trecho 1)
  if (s.trecho === 1 && !s.hostile) {
    const dx = s.patrolDrone.x, dy = 88 + Math.sin(s.time * 0.003) * 6;
    const ang = Math.PI / 2 + s.patrolDrone.dir * 0.38;
    const grad = ctx.createRadialGradient(dx, dy, 8, dx, dy, 360);
    grad.addColorStop(0, `rgba(255,215,130,${0.13 + alertF * 0.16})`);
    grad.addColorStop(1, 'rgba(255,215,130,0)');
    ctx.fillStyle = grad;
    ctx.save();
    ctx.beginPath();
    ctx.rect(dx - 380, -240, 760, GY + 240);
    ctx.clip(); // idem: luz do patrulha para no chão
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.arc(dx, dy, 360, ang - 0.32, ang + 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // sentinela detalhado (modelo especial)
    ctx.save(); ctx.translate(dx, dy);
    ctx.fillStyle = '#20242c'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a5568'; ctx.lineWidth = 3;
    for (const sx2 of [-42, 42]) { ctx.beginPath(); ctx.moveTo(sx2 - 18, -16); ctx.lineTo(sx2 + 18, -16); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(sx2, -14); ctx.stroke(); }
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(-30, 8, 60, 4);
    ctx.fillStyle = '#ff3040'; ctx.beginPath(); ctx.arc(s.patrolDrone.dir * 14, 2, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.patrolDrone.dir * 16, 0, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14181f'; ctx.fillRect(-6, 14, 12, 12);
    ctx.restore();
  }

  // Guardas de preto com balaclava e lanterna (área neutra)
  if (s.trecho === 2 || s.hostile || (s.camera.x > 5200 && s.camera.x < 8200)) {
    for (const g of s.guards) {
      if (g.x < camX - 420 || g.x > camX + CANVAS_W + 420) continue;
      const ang = g.dir > 0 ? 0.10 : Math.PI - 0.10;
      const grad = ctx.createRadialGradient(g.x + g.dir * 52, GY - 78, 6, g.x + g.dir * 52, GY - 78, 270);
      grad.addColorStop(0, 'rgba(255,230,160,0.30)');
      grad.addColorStop(1, 'rgba(255,230,160,0)');
      ctx.fillStyle = grad;
      ctx.save();
      ctx.beginPath(); ctx.rect(g.dir > 0 ? g.x - 380 : 7720, -240, g.dir > 0 ? 7720 - (g.x - 380) : 760, GY + 240); ctx.clip(); // luz para no muro
      ctx.beginPath();
      ctx.moveTo(g.x + g.dir * 52, GY - 78);
      ctx.arc(g.x + g.dir * 52, GY - 78, 270, ang - 0.24, ang + 0.24);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      if (s.radioMs > 900) {
        ctx.fillStyle = '#ffd34d';
        ctx.font = 'bold 15px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(')))', g.x + 18, GY - 132);
        ctx.textAlign = 'left';
      }
      const sheet = assets.guardWalkSheet;
      if (sheet && sheet.complete && sheet.naturalWidth > 0) {
        const frame = s.hostile ? 2 : Math.floor(s.time / 110 + g.x / 40) % 8;
        ctx.save();
        ctx.translate(g.x, GY);
        if (g.dir < 0) ctx.scale(-1, 1);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(sheet, frame * 190, 0, 190, 158, -71, -118, 142, 118);
        ctx.imageSmoothingEnabled = true;
        ctx.restore();
        continue;
      }
      // corpo todo de preto, andando (pernas alternam)
      const step = Math.sin(s.time * 0.012 + g.x) * (s.hostile ? 0 : 7);
      ctx.fillStyle = '#101013';
      ctx.fillRect(g.x - 9 + step * 0.4, GY - 52, 8, 52);   // perna
      ctx.fillRect(g.x + 2 - step * 0.4, GY - 52, 8, 52);   // perna
      ctx.fillRect(g.x - 13, GY - 104, 26, 56);             // tronco/colete
      ctx.fillStyle = '#1c1c20';
      ctx.fillRect(g.x - 13, GY - 92, 26, 20);              // colete
      // balaclava: cabeça preta, só a fenda dos olhos
      ctx.fillStyle = '#0b0b0d';
      ctx.beginPath(); ctx.arc(g.x, GY - 116, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a184';
      ctx.fillRect(g.x + (g.dir > 0 ? 2 : -11), GY - 120, 9, 5);
      ctx.fillStyle = '#0b0b0d';
      ctx.fillRect(g.x + (g.dir > 0 ? 7 : -9), GY - 119, 3, 3);
      // fuzil + lanterna na frente
      ctx.strokeStyle = '#26262b'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(g.x + g.dir * 6, GY - 88);
      ctx.lineTo(g.x + g.dir * 34, GY - 80);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(g.x + g.dir * 30, GY - 74, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Sensores: postes + feixe piscando
  for (const sen of SENSORS) {
    if (sen.x2 < camX - 30 || sen.x1 > camX + CANVAS_W + 30) continue;
    ctx.fillStyle = '#33302c';
    ctx.fillRect(sen.x1 - 4, GY - 64, 8, 64);
    ctx.fillRect(sen.x2 - 4, GY - 64, 8, 64);
    const active = sensorActiveAt(sen, s.time);
    ctx.fillStyle = active ? '#ff5040' : 'rgba(255,80,64,0.3)';
    ctx.beginPath(); ctx.arc(sen.x1, sen.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sen.x2, sen.y, 4, 0, Math.PI * 2); ctx.fill();
    if (active) {
      ctx.strokeStyle = 'rgba(255,70,55,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sen.x1, sen.y); ctx.lineTo(sen.x2, sen.y); ctx.stroke();
      ctx.lineWidth = 1;
    }
  }

  // Coberturas por cima da luz (a luz passa ATRÁS dos objetos) e atrás
  // do Prata, que é desenhado depois: ele passa na frente delas.
  drawCovers(ctx, s, assets);

  // Pacotes de remédios
  for (const pkg of s.packages) {
    if (pkg.taken) continue;
    const bob = Math.sin(s.time * 0.004 + pkg.x) * 2;
    ctx.fillStyle = '#d8d2c4';
    ctx.fillRect(pkg.x, pkg.y + bob, 28, 24);
    ctx.strokeStyle = '#8a7a5c';
    ctx.strokeRect(pkg.x, pkg.y + bob, 28, 24);
    ctx.fillStyle = pkg.daJay ? '#c9a24a' : '#b03a30';
    ctx.fillRect(pkg.x + 11, pkg.y + 5 + bob, 6, 14);
    ctx.fillRect(pkg.x + 7, pkg.y + 9 + bob, 14, 6);
    ctx.fillStyle = 'rgba(255,220,150,0.85)';
    ctx.beginPath();
    ctx.arc(pkg.x + 14, pkg.y + 12 + bob, 20, 0, Math.PI * 2);
    ctx.globalAlpha = 0.10 + 0.05 * Math.sin(s.time * 0.005);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Porta dos fundos
  ctx.fillStyle = '#2e3844';
  ctx.fillRect(s.door.x, Math.max(s.door.y, 108), s.door.w, GY - Math.max(s.door.y, 108));
  ctx.strokeStyle = s.doorOpen ? 'rgba(140,220,160,0.8)' : 'rgba(220,120,90,0.8)';
  ctx.strokeRect(s.door.x, Math.max(s.door.y, 108), s.door.w, GY - Math.max(s.door.y, 108));
  ctx.fillStyle = 'rgba(220,225,235,0.75)';
  ctx.font = 'bold 9px monospace';
  ctx.fillText(s.doorOpen ? t('SAÍDA') : `${s.packagesCollected}/5`, s.door.x - 6, 130);

  drawCustomPlatforms(ctx, s);

  // Homem de jaleco (beco) e guarda (esquina)
  drawManInCoat(ctx, BECO_VICTIM_X, s.victimStage, assets);
  if (s.scripted?.kind === 'beco' && s.scripted.t >= JALECO_T.shot && s.scripted.t < JALECO_T.shot + 260) {
    // Tiro visível: clarão no drone e projétil traçante até o peito dele.
    const mx = s.drone.x + DRONE_W / 2, my = s.drone.y + DRONE_H / 2;
    const tx = BECO_VICTIM_X + 6, ty = GY - 85; // peito dele
    const k = Math.min(1, (s.scripted.t - JALECO_T.shot) / 70);
    const bx = mx + (tx - mx) * k, by = my + (ty - my) * k;
    const tail = Math.max(0, k - 0.45);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,211,77,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx + (tx - mx) * tail, my + (ty - my) * tail);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.fillStyle = '#fff6d0';
    ctx.beginPath(); ctx.arc(bx, by, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (s.scripted.t < JALECO_T.shot + SHOT_FLASH_MS) {
      drawMuzzleFlash(ctx, mx, my, Math.atan2(ty - my, tx - mx));
    }
  }
  if (s.scripted?.kind === 'beco' && s.scripted.t < 1500) {
    ctx.fillStyle = 'rgba(10,10,14,0.88)';
    ctx.strokeStyle = 'rgba(255,211,77,0.7)';
    ctx.beginPath(); ctx.roundRect(BECO_VICTIM_X - 95, GY - 205, 190, 34, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(BECO_VICTIM_X - 6, GY - 171); ctx.lineTo(BECO_VICTIM_X + 6, GY - 171); ctx.lineTo(BECO_VICTIM_X, GY - 161); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(t('Não, por favor...'), BECO_VICTIM_X, GY - 183);
    ctx.textAlign = 'left';
  }
  if (s.trecho >= 4 && s.trecho <= 5) {
    const gsc = s.scripted?.kind === 'guarda' ? s.scripted : null;
    const walking = !!gsc && gsc.t < GUARDA_T.shot1 && !s.guardLeg && !s.guardDown;
    const gx = s.guardLeg || s.guardDown ? GUARD_STOP_X
      : gsc ? Math.max(GUARD_STOP_X, 13850 - gsc.t * (200 / GUARDA_T.shot1)) : 13850;
    drawGuard(ctx, gx, s.guardDown, s.guardLeg, assets, s.guardAim, guardKillFrame(s), walking ? 13850 - gx : 0);
    if (gsc && gsc.t >= 400 && gsc.t < GUARDA_T.shot1) { // ele avista a Jay e manda parar, antes de levar o tiro
      // Vindo, ele avista a Jay e manda ela parar
      ctx.fillStyle = 'rgba(10,10,14,0.88)';
      ctx.strokeStyle = 'rgba(255,211,77,0.7)';
      ctx.beginPath(); ctx.roundRect(GUARD_STOP_X - 80, GY - 165, 160, 34, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(GUARD_STOP_X - 6, GY - 131); ctx.lineTo(GUARD_STOP_X + 6, GY - 131); ctx.lineTo(GUARD_STOP_X, GY - 121); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(t('Não se mexa!'), GUARD_STOP_X, GY - 143);
      ctx.textAlign = 'left';
    }
    if (gsc && gsc.t >= GUARDA_T.backup && gsc.t < GUARDA_T.shot2) { // ajoelhado, pede reforços no rádio
      ctx.fillStyle = 'rgba(10,10,14,0.88)';
      ctx.strokeStyle = 'rgba(255,211,77,0.7)';
      ctx.beginPath(); ctx.roundRect(GUARD_STOP_X - 110, GY - 165, 220, 34, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(GUARD_STOP_X - 6, GY - 131); ctx.lineTo(GUARD_STOP_X + 6, GY - 131); ctx.lineTo(GUARD_STOP_X, GY - 121); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(t('Preciso de reforços!'), GUARD_STOP_X, GY - 143);
      ctx.textAlign = 'left';
    }
  }

  // Jay (no salto final, recortada abaixo do chão: some atrás do deck)
  if (s.scripted?.kind === 'fim') {
    ctx.save();
    ctx.beginPath(); ctx.rect(camX - 50, -300, CANVAS_W + 100, GY + 300); ctx.clip();
    drawJay(ctx, s, assets);
    ctx.restore();
  } else drawJay(ctx, s, assets);

  // Drone derrubado + faca
  if (s.droneDown && !s.droneActive) { /* destroço desenhado pelo drawDrone real */ }
  if (s.knife) {
    ctx.save();
    ctx.translate(s.knife.x, s.knife.y);
    ctx.rotate(s.scripted?.kind === 'faca' && s.scripted.t < FACA_T.impact ? (s.scripted.t - FACA_T.release) * 0.025 : -0.6); // gira voando; cravada, parada
    // lâmina curva + cabo (não um círculo)
    ctx.fillStyle = '#dfe7f2';
    ctx.beginPath();
    ctx.moveTo(-16, 3); ctx.quadraticCurveTo(2, -7, 18, -2);
    ctx.quadraticCurveTo(4, 3, -12, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(-22, 1, 8, 5);
    ctx.restore();
    ctx.lineWidth = 1;
  }

  ctx.restore();

  // Plataformas + entidades da fase 1 (sprites reais, posição real)
  ctx.save();
  ctx.translate(0, -camY);
  assets.drawPlatforms(ctx);
  drawContainerDetails(ctx, s);
  if (s.scripted?.kind === 'fim') {
    ctx.save();
    ctx.beginPath(); ctx.rect(-50, -300, CANVAS_W + 100, GY + 300); ctx.clip();
    assets.drawPlayer(ctx);
    drawBackpack(ctx, s);
    ctx.restore();
  } else {
    assets.drawPlayer(ctx);
    drawBackpack(ctx, s);
  }
  // Objetos da câmera de costas em primeiro plano: Prata e Jay passam
  // POR TRÁS deles (ocultos pelo objeto, como atrás dos pneus da fase 1).
  ctx.save();
  ctx.translate(-camX, -camY);
  drawCovers(ctx, s, assets, true);
  // Mastro + carcaça da câmera de costas por cima dos objetos frontais:
  // o pneu está do outro lado do mastro.
  for (const cam of CAMERAS) {
    if (!cam.back) continue;
    ctx.fillStyle = '#232327';
    ctx.fillRect(cam.x - 5, cam.y, 10, GY + 110 - cam.y);
    ctx.fillStyle = '#333338';
    ctx.beginPath();
    ctx.roundRect(cam.x - 17, cam.y - 13, 34, 24, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(170,170,180,0.35)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(12,12,14,0.8)';
    for (let vx = -11; vx <= 11; vx += 6) ctx.fillRect(cam.x + vx, cam.y - 8, 3, 12);
  }
  ctx.restore();
  if (s.scripted?.kind === 'fim') {
    // Salto final: grade e deck na frente — os dois caem atrás do cenário.
    ctx.save();
    ctx.translate(-camX, -camY);
    drawViaductRail(ctx, true);
    ctx.restore();
  }
  if (s.droneActive) assets.drawDrone(ctx);
  assets.drawBullets(ctx);
  assets.drawParticles(ctx);
  ctx.restore();

  // Escurecimento do túnel (vinheta forte, sem esconder o jogador)
  if (zone === 'tunel') {
    const px = s.player.x - camX + PLAYER_W / 2;
    const py = s.player.y - camY + PLAYER_H / 2;
    const vg = ctx.createRadialGradient(px, py, 90, px, py, 460);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.22)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // Balão de fala (Jay ou Prata)
  if (s.speech && s.time < s.speech.until && s.screen === 'playing') {
    drawSpeech(ctx, s);
  }
}

// Pneus, lixeira e caçamba do tutorial — FUNDO, sem colisão: o Prata
// passa na frente e, alinhado, a câmera não o identifica (como o tiro
// que acerta o pneu do ferro-velho na fase 1). Sombra marca a zona.
function drawCovers(ctx: CanvasRenderingContext2D, s: Fase2State, assets?: Fase2DrawAssets, front = false): void {
  const camX = s.camera.x;
  for (const c of COVERS) {
    if (!!c.front !== front) continue;
    if (c.x + c.w < camX - 30 || c.x > camX + CANVAS_W + 30) continue;
    const top = GY - c.h;
    // sombra/zona segura no chão
    ctx.fillStyle = 'rgba(5,5,8,0.45)';
    ctx.beginPath();
    ctx.ellipse(c.x + c.w / 2, GY + 4, c.w / 2 + 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (c.kind === 'pneus' && c.x >= 6000 && assets?.standingTire?.complete) {
      // mesmos pneus em pé do ferro-velho da fase 1, duas colunas
      ctx.imageSmoothingEnabled = true;
      const tw = assets.standingTire.naturalWidth, th = assets.standingTire.naturalHeight;
      const cropY = th * 0.505; // só 4 pneus, base reta no chão
      ctx.drawImage(assets.standingTire, 0, cropY, tw, th - cropY, c.x, GY - 62, 78, 62);
      ctx.drawImage(assets.standingTire, 0, cropY, tw, th - cropY, c.x + 72, GY - 62, 78, 62);
      continue;
    }
    const img = c.kind === 'pneus' ? assets?.coverPneus
      : c.kind === 'lixeira' ? assets?.coverLixeira : assets?.coverCacamba;
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      // Frente: afundadinha (pés de quem está atrás não aparecem).
      // Fundo: um pouco mais em cima, como objeto atrás dele.
      const sink = c.front
        ? (c.kind === 'lixeira' ? 18 : c.kind === 'cacamba' ? 10 : 16)
        : (c.kind === 'lixeira' ? 12 : 2);
      ctx.drawImage(img, c.x, GY - c.h + sink, c.w, c.h);
      ctx.imageSmoothingEnabled = true;
      continue;
    }
    if (c.kind === 'pneus') {
      // pilha de pneus: dois embaixo, um em cima, borracha escura com aro
      const tire = (cx: number, cy: number, r: number) => {
        ctx.fillStyle = '#17181c';
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(150,150,160,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#26272c';
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3a3b42';
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.18, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 1;
      };
      tire(c.x + 24, GY - 16, 17);
      tire(c.x + c.w - 24, GY - 16, 17);
      tire(c.x + c.w / 2, GY - 40, 16);
    } else if (c.kind === 'lixeira') {
      // lixeira metálica enferrujada com tampa
      ctx.fillStyle = '#2e3a34';
      ctx.fillRect(c.x + 4, top + 10, c.w - 8, c.h - 10);
      ctx.fillStyle = '#3d4c43';
      ctx.fillRect(c.x, top + 2, c.w, 10); // tampa
      ctx.fillStyle = 'rgba(190,120,70,0.35)'; // ferrugem
      ctx.fillRect(c.x + 10, top + 26, 14, 20);
      ctx.fillRect(c.x + c.w - 24, top + 38, 10, 14);
      ctx.strokeStyle = 'rgba(160,175,160,0.35)';
      ctx.strokeRect(c.x + 4, top + 10, c.w - 8, c.h - 10);
      ctx.fillStyle = '#14161a';
      ctx.beginPath(); ctx.arc(c.x + 16, GY - 4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(c.x + c.w - 16, GY - 4, 6, 0, Math.PI * 2); ctx.fill();
    } else {
      // caçamba de entulho
      ctx.fillStyle = '#3a332a';
      ctx.beginPath();
      ctx.moveTo(c.x + 8, GY);
      ctx.lineTo(c.x, top + 8);
      ctx.lineTo(c.x + c.w, top + 8);
      ctx.lineTo(c.x + c.w - 8, GY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a4234';
      ctx.fillRect(c.x - 2, top, c.w + 4, 9); // borda
      ctx.fillStyle = 'rgba(190,120,70,0.30)';
      ctx.fillRect(c.x + 18, top + 24, 26, 16);
      ctx.fillRect(c.x + c.w - 44, top + 36, 18, 12);
      ctx.strokeStyle = 'rgba(180,160,130,0.35)';
      ctx.beginPath();
      ctx.moveTo(c.x + 8, GY);
      ctx.lineTo(c.x, top + 8);
      ctx.lineTo(c.x + c.w, top + 8);
      ctx.lineTo(c.x + c.w - 8, GY);
      ctx.stroke();
      // entulho espiando por cima
      ctx.fillStyle = '#55483a';
      ctx.beginPath();
      ctx.moveTo(c.x + 16, top + 2);
      ctx.lineTo(c.x + 44, top - 8);
      ctx.lineTo(c.x + 72, top + 2);
      ctx.closePath();
      ctx.fill();
    }
  }
}

// Prateleiras, telhado, teto, canos baixos, grades e escada — desenho
// próprio (o tipo 'platform' da fase 1 é um ar-condicionado bege).
function drawCustomPlatforms(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const camX = s.camera.x;
  for (const plat of s.platforms) {
    if (plat.x + plat.w < camX - 30 || plat.x > camX + CANVAS_W + 30) continue;
    if (plat.isLadder) {
      ctx.strokeStyle = 'rgba(150,140,120,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(plat.x + 6, plat.y); ctx.lineTo(plat.x + 6, plat.y + plat.h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(plat.x + plat.w - 6, plat.y); ctx.lineTo(plat.x + plat.w - 6, plat.y + plat.h); ctx.stroke();
      ctx.lineWidth = 2;
      for (let ry = plat.y + 14; ry < plat.y + plat.h; ry += 26) {
        ctx.beginPath(); ctx.moveTo(plat.x + 6, ry); ctx.lineTo(plat.x + plat.w - 6, ry); ctx.stroke();
      }
      ctx.lineWidth = 1;
      continue;
    }
    if (plat.type === 'wall' && plat.climbable && plat.w <= 20) {
      // Grade: quadro + malha cheia na largura exata da hitbox
      ctx.fillStyle = 'rgba(90,95,102,0.28)';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.strokeStyle = 'rgba(165,170,178,0.9)';
      ctx.lineWidth = 2;
      ctx.strokeRect(plat.x + 1, plat.y + 1, plat.w - 2, plat.h - 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(150,155,163,0.65)';
      for (let gx = plat.x + 6; gx < plat.x + plat.w; gx += 6) {
        ctx.beginPath(); ctx.moveTo(gx, plat.y); ctx.lineTo(gx, plat.y + plat.h); ctx.stroke();
      }
      for (let gy = plat.y + 12; gy < plat.y + plat.h; gy += 14) {
        ctx.beginPath(); ctx.moveTo(plat.x, gy); ctx.lineTo(plat.x + plat.w, gy); ctx.stroke();
      }
      continue;
    }
    if ((plat.type === 'box' && plat.w < 150) || (plat.type === 'wall' && plat.x === BECO_BOX_X)) {
      // Caixas empilhadas ocupando a hitbox inteira, base rente ao chão
      const numCrates = Math.max(1, Math.round(plat.h / 55));
      const crateH = plat.h / numCrates;
      for (let i = 0; i < numCrates; i++) {
        const cy = plat.y + i * crateH;
        ctx.fillStyle = '#5c3d1a';
        ctx.fillRect(plat.x, cy, plat.w, crateH);
        ctx.fillStyle = '#7a5228';
        ctx.fillRect(plat.x, cy, plat.w, 5);
        ctx.fillStyle = '#3a2510';
        ctx.fillRect(plat.x, cy + crateH - 5, plat.w, 5);
        ctx.strokeStyle = '#3d2410';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(plat.x + 4, cy + 4); ctx.lineTo(plat.x + plat.w - 4, cy + crateH - 4);
        ctx.moveTo(plat.x + plat.w - 4, cy + 4); ctx.lineTo(plat.x + 4, cy + crateH - 4);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(30,18,6,0.8)';
        ctx.strokeRect(plat.x + 0.5, cy + 0.5, plat.w - 1, crateH - 1);
      }
      continue;
    }
    if ((plat.type === 'wall' || plat.type === 'box') && plat.w >= 150) {
      // Contêiner: corpo exato da hitbox, nervuras e borda superior
      ctx.fillStyle = '#4a3220';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#6b4a2c';
      ctx.fillRect(plat.x, plat.y, plat.w, 6);
      ctx.fillStyle = 'rgba(20,12,6,0.55)';
      ctx.fillRect(plat.x, plat.y + plat.h - 6, plat.w, 6);
      ctx.strokeStyle = 'rgba(35,22,12,0.85)';
      for (let rx = plat.x + 14; rx < plat.x + plat.w - 6; rx += 24) {
        ctx.beginPath(); ctx.moveTo(rx, plat.y + 6); ctx.lineTo(rx, plat.y + plat.h - 6); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(150,110,70,0.5)';
      ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
      continue;
    }
    if (plat.x === 9180) {
      // Parede lateral do galpão: coluna exata da hitbox
      ctx.fillStyle = '#2b2620';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#4a4034';
      ctx.fillRect(plat.x, plat.y, 4, plat.h);
      continue;
    }
    if (plat.type === 'obstacle') {
      // Destroço no deck: entulho ocupando a hitbox, base no chão
      ctx.fillStyle = '#3a332a';
      ctx.beginPath();
      ctx.moveTo(plat.x, plat.y + plat.h);
      ctx.lineTo(plat.x + 14, plat.y + 10);
      ctx.lineTo(plat.x + plat.w / 2, plat.y);
      ctx.lineTo(plat.x + plat.w - 12, plat.y + 12);
      ctx.lineTo(plat.x + plat.w, plat.y + plat.h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(170,150,120,0.35)';
      ctx.fillRect(plat.x + 22, plat.y + 16, 26, 8);
      ctx.fillRect(plat.x + plat.w - 48, plat.y + 24, 30, 8);
      continue;
    }
    if (plat.type !== 'platform') continue;
    if (plat.isRollUnder) {
      // Canos baixos do túnel
      for (const off of [8, 34]) {
        ctx.fillStyle = '#33302c';
        ctx.beginPath();
        ctx.roundRect(plat.x, plat.y + off, plat.w, 20, 9);
        ctx.fill();
        ctx.fillStyle = 'rgba(190,180,160,0.20)';
        ctx.fillRect(plat.x + 4, plat.y + off + 3, plat.w - 8, 4);
      }
      ctx.fillStyle = 'rgba(120,105,85,0.8)';
      for (let bx = plat.x + 30; bx < plat.x + plat.w; bx += 70) {
        ctx.fillRect(bx, plat.y + 4, 6, 56);
      }
    } else if (plat.w > 600) {
      // Telhado do galpão / teto interno: laje escura
      ctx.fillStyle = '#26221e';
      ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
      ctx.fillStyle = '#4a4034';
      ctx.fillRect(plat.x, plat.y, plat.w, 3);
    } else {
      // Prateleira / telhado baixo / canos: prancha metálica + apoios
      ctx.fillStyle = '#35322c';
      ctx.fillRect(plat.x, plat.y, plat.w, 10);
      ctx.fillStyle = '#6a5a44';
      ctx.fillRect(plat.x, plat.y, plat.w, 3);
      ctx.strokeStyle = 'rgba(110,100,85,0.7)';
      for (let sx = plat.x + 18; sx < plat.x + plat.w - 10; sx += 86) {
        ctx.beginPath();
        ctx.moveTo(sx, plat.y + 10);
        ctx.lineTo(sx + 22, plat.y + 34);
        ctx.stroke();
      }
    }
  }
}

function drawContainerDetails(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  // Nervuras de contêiner sobre os blocos climbable (coords de tela: o
  // drawPlatforms já subtrai camX; aqui estamos em translate(0,-camY)).
  const camX = s.camera.x;
  for (const plat of s.platforms) {
    if (plat.type !== 'wall' || !plat.climbable || plat.w < 150) continue;
    const sx = plat.x - camX;
    if (sx + plat.w < -20 || sx > CANVAS_W + 20) continue;
    ctx.fillStyle = 'rgba(122,74,44,0.38)';
    ctx.fillRect(sx, plat.y, plat.w, plat.h);
    ctx.strokeStyle = 'rgba(60,38,24,0.8)';
    for (let rx = sx + 14; rx < sx + plat.w - 6; rx += 24) {
      ctx.beginPath(); ctx.moveTo(rx, plat.y + 4); ctx.lineTo(rx, plat.y + plat.h - 4); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(190,140,95,0.7)';
    ctx.strokeRect(sx + 1, plat.y + 1, plat.w - 2, plat.h - 2);
  }
}

function drawBackpack(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  if (s.packagesCollected <= 0) return;
  const p = s.player;
  const px = p.x - s.camera.x;
  const ph = p.isRolling ? PLAYER_ROLL_H : PLAYER_H;
  const bx = p.facingRight ? px - 10 : px + p.w - 6;
  const by = p.y + ph - 80;
  ctx.fillStyle = '#4a4232';
  ctx.beginPath();
  ctx.roundRect(bx, by, 16, 22, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,180,140,0.7)';
  ctx.stroke();
  ctx.fillStyle = '#d8d2c4';
  ctx.fillRect(bx + 3, by - 5, 10, 7); // pacote aparecendo no topo
  ctx.fillStyle = '#b03a30';
  ctx.fillRect(bx + 7, by - 4, 2, 5);
  ctx.fillRect(bx + 5, by - 2, 6, 2);
}

function drawSimpleDrone(ctx: CanvasRenderingContext2D, cx: number, cy: number, dir: 1 | -1, down = false): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (down) ctx.rotate(0.5);
  ctx.strokeStyle = 'rgba(170,175,185,0.7)';
  ctx.lineWidth = 2;
  for (const rx of [-24, 24]) {
    ctx.beginPath(); ctx.moveTo(rx - 15, -13); ctx.lineTo(rx + 15, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx, -13); ctx.lineTo(rx * 0.55, -4); ctx.stroke();
  }
  ctx.fillStyle = down ? '#2a2c30' : '#3a3c40';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,150,165,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = down ? '#571d18' : '#ff2e22';
  ctx.beginPath();
  ctx.arc(dir * 13, 2, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawManInCoat(ctx: CanvasRenderingContext2D, x: number, stage: number, assets?: Fase2DrawAssets): void {
  const sheet = assets?.manCoatSheet;
  if (sheet && sheet.complete && sheet.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    // A folha nova é de perfil para a esquerda; o drone fica à direita dele,
    // então espelha para ele implorar/cair de frente para o drone.
    ctx.save();
    ctx.translate(2 * x, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, stage * 320, 0, 320, 158, x - 160, GY - 158, 320, 158);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    return;
  }
  ctx.save();
  ctx.translate(x, GY);
  if (stage >= 6) {
    // Corpo caído, sem gore: jaleco branco no chão, imóvel.
    ctx.fillStyle = '#cfc9ba';
    ctx.beginPath();
    ctx.ellipse(16, -6, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6248';
    ctx.beginPath(); ctx.arc(-16, -6, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(-6, -24, 5, 24);
    ctx.fillRect(2, -24, 5, 24);
    ctx.fillStyle = '#ddd6c6'; // jaleco
    ctx.fillRect(-9, -46, 18, 26);
    ctx.fillStyle = '#8a6248';
    ctx.beginPath(); ctx.arc(0, -52, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a3230';
    ctx.fillRect(-7, -59, 14, 5);
  }
  ctx.restore();
}

// Frame da folha guard_kill_sheet (7 × 260×158, virado para a esquerda, pés
// na base): 0 tranco na perna, 1 caindo de joelho, 2 ajoelhado, 3 ajoelhado
// mirando, 4 tiro na cabeça, 5 tombando, 6 caído. -1 = ainda andando.
function guardKillFrame(s: Fase2State): number {
  if (s.scripted?.kind !== 'guarda') return s.guardDown ? 6 : s.guardLeg ? 2 : -1;
  const t = s.scripted.t;
  if (t < GUARDA_T.shot1) return -1;
  if (t < GUARDA_T.hitEnd) return 0;
  if (t < GUARDA_T.kneel) return 1;
  if (t < GUARDA_T.aim) return 2;
  if (t < GUARDA_T.shot2) return 3;
  if (t < GUARDA_T.topple) return 4;
  if (t < GUARDA_T.dead) return 5;
  return 6;
}

function drawGuard(ctx: CanvasRenderingContext2D, x: number, down: boolean, leg = false, assets?: Fase2DrawAssets, aim = false, killFrame = -1, walkT = 0): void {
  const killSheet = assets?.guardKillSheet;
  if (killFrame >= 0 && killSheet && killSheet.complete && killSheet.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(killSheet, killFrame * 260, 0, 260, 158, x - 130, GY - 158, 260, 158);
    ctx.imageSmoothingEnabled = true;
    return;
  }
  const downSheet = assets?.guardDownSheet;
  if ((leg || aim || down) && downSheet && downSheet.complete && downSheet.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(downSheet, down ? 520 : aim ? 260 : 0, 0, 260, 158, x - 130, GY - 158, 260, 158);
    ctx.imageSmoothingEnabled = true;
    return;
  }
  const sheet = assets?.guardWalkSheet;
  if (sheet && sheet.complete && sheet.naturalWidth > 0) {
    ctx.save();
    ctx.translate(x, GY);
    ctx.scale(-1, 1); // virado para a Jay
    ctx.imageSmoothingEnabled = false;
    const walkFrame = walkT > 0 ? Math.floor(walkT / 9.4) % 8 : 2; // walkT = px andados; passada casada com o corpo
    if (down) {
      ctx.rotate(-Math.PI / 2);
      ctx.drawImage(sheet, 2 * 190, 0, 190, 158, -20, -118, 142, 118);
    } else if (leg) {
      ctx.drawImage(sheet, 2 * 190, 0, 190, 158, -71, -86, 142, 86); // ajoelhado
    } else {
      ctx.drawImage(sheet, walkFrame * 190, 0, 190, 158, -71, -118, 142, 118);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(x, GY);
  if (down) {
    ctx.fillStyle = '#23262e';
    ctx.beginPath();
    ctx.ellipse(14, -6, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a563e';
    ctx.beginPath(); ctx.arc(-15, -6, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#1c1f27';
    ctx.fillRect(-6, -24, 5, 24);
    ctx.fillRect(2, -24, 5, 24);
    ctx.fillStyle = '#2a2f3a';
    ctx.fillRect(-9, -46, 18, 26);
    ctx.fillStyle = '#7a563e';
    ctx.beginPath(); ctx.arc(0, -52, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14161c'; // quepe
    ctx.fillRect(-8, -60, 16, 5);
    ctx.fillRect(-11, -56, 9, 3);
    ctx.strokeStyle = '#101216';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, -36); ctx.lineTo(-20, -30); ctx.stroke();
    ctx.lineWidth = 1;
  }
  ctx.restore();
}

// Jay: sprites no mesmo estilo e tamanho das folhas do Horácio (corrida
// 424x158 exibida a 160px; parada/agachada 108x135 a 131px; pulo 424x150 a
// 125px; rolamento 424x150 a 175px; escalada 424x150 a 185/210px — mesmos
// números de render.ts). A pose vem do corpo físico: correndo, no ar,
// rolando, escalando a parede/grade, agachada ou parada. Sem a imagem
// carregada, cai para o desenho por código abaixo.
function drawJay(ctx: CanvasRenderingContext2D, s: Fase2State, assets: Fase2DrawAssets): void {
  const jay = s.jay;
  const b = jay.body;
  const FOOT_OFFSET = 26; // mesmo anchor do drawPlayer (render.ts)
  let img: HTMLImageElement | null | undefined;
  let dw = 0, dh = 0, sx = 0, sw = 106, sh = 150;
  let destYOffset = FOOT_OFFSET;
  let destXOffset = 0;

  if (s.scripted?.kind === 'guarda' && s.scripted.t < 900 && assets.jayJumpSheet?.complete) {
    const frame = s.scripted.t < 450 ? 0 : 1;
    // Âncora pelo centro do tronco medido na folha (exibição a 135px,
    // mesma da Fase 3): subida −3px e descida −20px em relação ao
    // centro do quadro. Sem o deslocamento o tronco saltava ~17px
    // para trás ao trocar de quadro no ápice do pulo sobre o caixote.
    // Nesta cena ela sempre pula virada para a direita.
    const anchor = frame === 0 ? 3 : 20;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(assets.jayJumpSheet, frame * 212, 0, 212, 150,
      b.x + PLAYER_W / 2 - 95 + anchor, b.y + PLAYER_H - 135, 191, 135);
    ctx.imageSmoothingEnabled = true;
    return;
  }
  if (s.scripted?.kind === 'guarda' && s.scripted.t >= 900 && assets.jayActionSheet?.complete) { // antes: sprite de corrida/pulo, sem deslizar
    const t = s.scripted.t;
    // jay_shoot_sheet (5 × 190×158): 0 saca, 1 mira baixa, 2 mira alta,
    // 3 recuo baixo, 4 recuo alto. Sem ela, cai nos 3 frames antigos.
    const shoot = assets.jayShootSheet?.complete && assets.jayShootSheet.naturalWidth > 0 ? assets.jayShootSheet : null;
    const recoil1 = t >= GUARDA_T.shot1 && t < GUARDA_T.shot1 + 160;
    const recoil2 = t >= GUARDA_T.shot2 && t < GUARDA_T.shot2 + 160;
    let frame = t < GUARDA_T.lowAim ? 0 : t < GUARDA_T.highAim ? 1 : 2;
    if (shoot && recoil1) frame = 3;
    if (shoot && recoil2) frame = 4;
    const dx = b.x + PLAYER_W / 2 - 95, dy = GY - 158;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(shoot ?? assets.jayActionSheet, frame * 190, 0, 190, 158, dx, dy, 190, 158);
    ctx.imageSmoothingEnabled = true;
    // Clarão do disparo na ponta do cano
    const flashLow = t >= GUARDA_T.shot1 && t < GUARDA_T.shot1 + SHOT_FLASH_MS;
    const flashHigh = t >= GUARDA_T.shot2 && t < GUARDA_T.shot2 + SHOT_FLASH_MS;
    if (flashLow || flashHigh) {
      const [mx, my] = flashLow ? JAY_MUZZLE_LOW : JAY_MUZZLE_HIGH;
      drawMuzzleFlash(ctx, dx + mx, dy + my, flashLow ? 0.35 : 0);
    }
    return;
  }
  if (s.scripted?.kind === 'faca' && s.scripted.t < FACA_T.impact + 500 && assets.jayThrowSheet?.complete) {
    const frame = s.scripted.t < FACA_T.windup ? 0 : s.scripted.t < FACA_T.release ? 1 : s.scripted.t < FACA_T.impact ? 2 : 3;
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(b.x + PLAYER_W / 2, b.y + PLAYER_H - 142); // um pouquinho menor, a pedido dele
    ctx.scale(s.drone.x + DRONE_W / 2 >= b.x + PLAYER_W / 2 ? 1 : -1, 1); // virada para o drone
    ctx.drawImage(assets.jayThrowSheet, frame * 190, 0, 190, 158, -85, 0, 171, 142);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    return;
  }
  if (b.isWallClimbUp || b.isWallHanging || b.isClimbing || b.isWallRunning) {
    img = assets.jayClimbSheet;
    const climbT = b.wallClimbAdjustedDuration > 0
      ? Math.max(0, Math.min(1, 1 - b.wallClimbTimer / b.wallClimbAdjustedDuration))
      : 0;
    const hang = b.isWallHanging || (b.isWallClimbUp && climbT >= 0.10);
    const frame = hang ? 2
      : b.isClimbing || b.isWallRunning
        ? Math.floor(jay.animTimer / 190) % 2
        : 0;
    sx = frame * 106;
    dh = hang ? 210 : 185;
    dw = Math.round(dh * (106 / 150));
    destYOffset = 24; // WALL_CLIMB_SHEET.offsetY
    if (frame === 0) destXOffset = -38; // firstFrameOffsetX
  } else if (b.isRolling) {
    img = assets.jayRollSheet;
    const progress = Math.max(0, Math.min(1, 1 - b.rollTimer / 300));
    const frame = Math.min(3, Math.floor(progress * 4));
    sx = frame * 106;
    dh = 175; // mesmo displayH do rolamento do Prata (ROLL_SHEET)
    dw = Math.round(dh * (106 / 150));
    destYOffset = 24; // base do corpo na mesma linha dos pés da corrida, sem afundar
  } else if (!b.onGround) {
    img = assets.jayJumpSheet;
    const jumpFrame = b.vy < 0 ? 0 : 1;
    sx = jumpFrame * 212;
    sw = 212;
    dh = 135; // um pouquinho maior: corpo na mesma altura da corrida
    dw = Math.round(dh * (212 / 150));
    // Âncora pelo centro do tronco medido na folha (mesma da Fase 3):
    // subida −3px e descida −20px em relação ao centro do quadro.
    // Deslocar o centro de desenho pelo mesmo tanto põe o tronco
    // sobre a posição física nos dois quadros — sem salto lateral de
    // ~17px no ápice. O espelho abaixo (em torno de jay.x) inverte o
    // deslocamento junto com o rosto.
    destXOffset = jumpFrame === 0 ? 3 : 20;
  } else if (jay.running) {
    img = assets.jayRunSheet;
    sx = (Math.floor(jay.animTimer / 80) % 4) * 106;
    sh = 158;
    dh = 160;
    dw = Math.round(dh * (106 / 158));
  } else {
    img = jay.crouching ? (assets.jayCrouch ?? assets.jayIdle) : assets.jayIdle;
    sw = 108; sh = 135;
    dh = 131;
    dw = Math.round(dh * (108 / 135));
  }

  if (img && img.complete && img.naturalWidth > 0) {
    const destX = jay.x - dw / 2 + destXOffset;
    const destY = jay.y + destYOffset - dh;
    ctx.save();
    if (!jay.facingRight) {
      ctx.translate(jay.x, 0);
      ctx.scale(-1, 1);
      ctx.translate(-jay.x, 0);
    }
    ctx.drawImage(img, sx, 0, sw, sh, destX, destY, dw, dh);
    ctx.restore();
    return;
  }
  drawJayFallback(ctx, s);
}

// Fallback por código (só enquanto o sprite não carrega): tranças longas,
// faixa vermelha, roupa escura.
function drawJayFallback(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const jay = s.jay;
  const run = jay.running;
  const swing = run ? Math.sin(jay.animTimer * 0.022) : 0;
  const crouch = jay.crouching;
  const hScale = crouch ? 0.68 : 1;
  ctx.save();
  ctx.translate(jay.x, jay.y);
  ctx.scale(jay.facingRight ? 1 : -1, 1);
  // pernas
  ctx.strokeStyle = '#22242e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const hipY = -24 * hScale;
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(run ? swing * 11 : 5, crouch ? -3 : 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(run ? -swing * 11 : -5, crouch ? -2 : 0);
  ctx.stroke();
  // tronco (roupa escura)
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, hipY);
  ctx.lineTo(crouch ? 5 : 1, -42 * hScale);
  ctx.stroke();
  // braços
  ctx.strokeStyle = '#6b4630';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1, -40 * hScale);
  ctx.lineTo(run ? -swing * 9 : 7, -26 * hScale);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, -40 * hScale);
  ctx.lineTo(run ? swing * 9 : -6, -26 * hScale);
  ctx.stroke();
  // cabeça + tranças longas + faixa vermelha
  const headY = -50 * hScale;
  ctx.fillStyle = '#7a4e33';
  ctx.beginPath(); ctx.arc(2, headY, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#17120e';
  ctx.lineWidth = 4;
  const braidSwing = run ? swing * 4 : 0;
  ctx.beginPath();
  ctx.moveTo(-3, headY - 3);
  ctx.quadraticCurveTo(-9 + braidSwing, headY + 16, -7 + braidSwing * 1.6, headY + 30 * hScale);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, headY - 4);
  ctx.quadraticCurveTo(10 + braidSwing, headY + 14, 8 + braidSwing * 1.6, headY + 27 * hScale);
  ctx.stroke();
  ctx.fillStyle = '#a52a24'; // faixa vermelha
  ctx.fillRect(-5, headY - 8, 14, 4);
  ctx.restore();
}

function drawSpeech(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const text = t(s.speech!.text);
  // Balão junto de quem fala: Jay ou Prata (primeira fala dele, 2026-12-28).
  const spk = s.speech!.speaker === 'prata'
    ? { x: s.player.x + PLAYER_W / 2, y: s.player.y + PLAYER_H }
    : { x: s.jay.x, y: s.jay.y };
  ctx.font = 'bold 12px monospace';
  const w = Math.min(CANVAS_W - 40, ctx.measureText(text).width + 26);
  let bx = spk.x - s.camera.x - w / 2;
  bx = Math.max(10, Math.min(CANVAS_W - w - 10, bx));
  const by = Math.max(56, spk.y - s.camera.y - 198); // acima da cabeça, sem tapar
  ctx.fillStyle = 'rgba(10,13,24,0.92)';
  ctx.beginPath();
  ctx.roundRect(bx, by, w, 32, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.75)';
  ctx.stroke();
  ctx.beginPath();
  const tailX = Math.max(bx + 14, Math.min(bx + w - 14, spk.x - s.camera.x));
  ctx.moveTo(tailX - 6, by + 32);
  ctx.lineTo(tailX + 6, by + 32);
  ctx.lineTo(tailX, by + 42);
  ctx.closePath();
  ctx.fillStyle = 'rgba(10,13,24,0.92)';
  ctx.fill();
  ctx.fillStyle = '#f0e6d2';
  ctx.textAlign = 'center';
  ctx.fillText(text, bx + w / 2, by + 21);
  ctx.textAlign = 'left';
}

function drawHUD2(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  // Painel HP/vidas (mesma linguagem do HUD da fase 1)
  const PX = 10, PY = 10, PW = 232, PH = 66;
  const grad = ctx.createLinearGradient(0, PY, 0, PY + PH);
  grad.addColorStop(0, 'rgba(24,20,28,0.90)');
  grad.addColorStop(1, 'rgba(10,9,14,0.90)');
  ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 8);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.45)'; ctx.stroke();
  ctx.font = 'bold 10px monospace';
  ctx.fillStyle = 'rgba(232,200,122,0.9)';
  ctx.fillText('HP', PX + 12, PY + 20);
  ctx.fillText(t('VIDAS'), PX + 12, PY + 48);
  for (let i = 0; i < PLAYER_MAX_HEALTH; i++) {
    const x = PX + 62 + i * 32;
    ctx.beginPath(); ctx.roundRect(x, PY + 9, 27, 13, 3);
    ctx.fillStyle = i < s.player.health ? '#c0392b' : 'rgba(255,255,255,0.08)';
    ctx.fill();
    if (i < s.player.health) {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x + 1, PY + 10, 25, 5);
    }
  }
  for (let i = 0; i < PLAYER_LIVES; i++) {
    const x = PX + 62 + i * 32;
    ctx.beginPath(); ctx.roundRect(x, PY + 37, 27, 13, 3);
    ctx.fillStyle = i < s.lives ? '#2f7de1' : 'rgba(255,255,255,0.08)';
    ctx.fill();
  }

  // Medidor de alerta (olho) — topo, centro
  if (s.alert > 0.5 || s.hostile || s.fugaDrone) {
    const cx = CANVAS_W / 2;
    const w = 210;
    ctx.fillStyle = 'rgba(10,9,14,0.82)';
    ctx.beginPath(); ctx.roundRect(cx - w / 2, 10, w, 40, 8); ctx.fill();
    ctx.strokeStyle = s.hostile || s.fugaDrone ? 'rgba(255,70,55,0.9)' : 'rgba(255,205,90,0.7)';
    ctx.stroke();
    // olho
    const eyeX = cx - w / 2 + 26, eyeY = 30;
    ctx.strokeStyle = '#e8dcc2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, 13, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    const pupilOff = s.seenNow ? 3 : 0;
    ctx.fillStyle = s.alert >= 99 || s.hostile ? '#ff2e22' : '#e8b23a';
    ctx.beginPath(); ctx.arc(eyeX + pupilOff, eyeY, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1;
    // barra
    const barX = cx - w / 2 + 50, barW = w - 62;
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.roundRect(barX, 24, barW, 12, 4); ctx.fill();
    const f = s.fugaDrone ? 1 : s.alert / 100;
    ctx.fillStyle = f > 0.75 ? '#ff4030' : f > 0.4 ? '#e87e2a' : '#e8b23a';
    if (f > 0) {
      ctx.beginPath(); ctx.roundRect(barX, 24, Math.max(8, barW * f), 12, 4); ctx.fill();
    }
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = 'rgba(240,230,210,0.85)';
    ctx.textAlign = 'center';
    ctx.fillText(s.hostile || s.fugaDrone ? t('DETECTADO — ESCONDA-SE') : t('ALERTA'), cx + 18, 47);
    ctx.textAlign = 'left';
  }

  // Mochila + contagem (topo direito, discretos)
  const rx = CANVAS_W - 142;
  ctx.fillStyle = 'rgba(10,9,14,0.82)';
  ctx.beginPath(); ctx.roundRect(rx, 10, 132, s.countdownStarted ? 58 : 40, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.45)'; ctx.stroke();
  // ícone mochila
  ctx.fillStyle = '#4a4232';
  ctx.beginPath(); ctx.roundRect(rx + 12, 20, 18, 22, 5); ctx.fill();
  ctx.strokeStyle = 'rgba(200,180,140,0.7)'; ctx.stroke();
  if (s.packagesCollected > 0) {
    ctx.fillStyle = '#d8d2c4';
    ctx.fillRect(rx + 16, 14, 10, 8);
    ctx.fillStyle = '#b03a30';
    ctx.fillRect(rx + 20, 15, 2, 6);
    ctx.fillRect(rx + 18, 17, 6, 2);
  }
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = s.packagesCollected >= 5 ? '#9fe8b0' : '#f0e6d2';
  ctx.fillText(`${s.packagesCollected}/5`, rx + 42, 37);
  ctx.font = '8px monospace';
  ctx.fillStyle = 'rgba(220,210,190,0.7)';
  ctx.fillText(t('REMÉDIOS'), rx + 82, 37);
  if (s.countdownStarted) {
    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = s.aggressive ? '#ff6a55' : 'rgba(240,230,210,0.85)';
    ctx.fillText(`◷ ${fmtCountdown(s.countdownMs)}`, rx + 14, 60);
    if (s.aggressive) {
      ctx.font = '8px monospace';
      ctx.fillText(t('PATRULHA AGRESSIVA'), rx + 70, 60);
    }
  }

  // Objetivo atual + tempo (rodapé, discreto)
  ctx.font = 'bold 11px monospace';
  const obj = t(TRECHOS[s.trecho].objective);
  const ow = ctx.measureText(obj).width + 24;
  ctx.fillStyle = 'rgba(10,9,14,0.72)';
  ctx.beginPath(); ctx.roundRect(10, CANVAS_H - 34, ow, 24, 6); ctx.fill();
  ctx.fillStyle = 'rgba(240,230,210,0.92)';
  ctx.fillText(obj, 22, CANVAS_H - 18);
  ctx.font = '11px monospace';
  ctx.fillStyle = 'rgba(220,210,190,0.65)';
  ctx.textAlign = 'right';
  ctx.fillText(fmtTime(s.time), CANVAS_W - 12, CANVAS_H - 18);
  ctx.textAlign = 'left';
}

// Cartão navy + moldura dourada + olho vermelho (estilo atual do jogo)
function drawCard(ctx: CanvasRenderingContext2D, w: number, h: number): { x: number; y: number } {
  const x = CANVAS_W / 2 - w / 2, y = CANVAS_H / 2 - h / 2;
  ctx.fillStyle = 'rgba(4,6,14,0.66)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 10;
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, 'rgba(17,22,42,0.97)');
  grad.addColorStop(1, 'rgba(9,11,24,0.98)');
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = grad; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14);
  ctx.strokeStyle = 'rgba(200,160,75,0.55)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.roundRect(x + 5, y + 5, w - 10, h - 10, 10);
  ctx.strokeStyle = 'rgba(200,160,75,0.22)'; ctx.stroke();
  // olho pulsante
  const cx = CANVAS_W / 2;
  const pulse = 0.6 + 0.4 * Math.sin(performance.now() * 0.005);
  const eg = ctx.createRadialGradient(cx, y + 24, 0, cx, y + 24, 16);
  eg.addColorStop(0, `rgba(255,60,50,${0.55 * pulse})`);
  eg.addColorStop(1, 'rgba(255,60,50,0)');
  ctx.fillStyle = eg;
  ctx.beginPath(); ctx.arc(cx, y + 24, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff4a3d';
  ctx.beginPath(); ctx.arc(cx, y + 24, 3.2, 0, Math.PI * 2); ctx.fill();
  return { x, y };
}

function drawCardTitle(ctx: CanvasRenderingContext2D, title: string, y: number): void {
  const cx = CANVAS_W / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(90,160,255,0.65)';
  ctx.shadowBlur = 16;
  const grad = ctx.createLinearGradient(0, y - 24, 0, y + 6);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.55, '#cfe4ff');
  grad.addColorStop(1, '#7fb2ff');
  ctx.fillStyle = grad;
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(t(title), cx, y);
  ctx.restore();
  const line = ctx.createLinearGradient(cx - 165, 0, cx + 165, 0);
  line.addColorStop(0, 'rgba(255,70,60,0)');
  line.addColorStop(0.5, 'rgba(255,70,60,0.75)');
  line.addColorStop(1, 'rgba(255,70,60,0)');
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx - 165, y + 14); ctx.lineTo(cx + 165, y + 14); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.textAlign = 'left';
}

function drawMenuButtons(ctx: CanvasRenderingContext2D, s: Fase2State, labels: string[]): void {
  const btns = menuButtons(s.screen);
  labels.forEach((label, i) => {
    const b = btns[i];
    const focused = s.menuFocus === i;
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    if (focused) {
      g.addColorStop(0, '#5db2ff'); g.addColorStop(0.5, '#2f7de1'); g.addColorStop(1, '#1d5fc0');
    } else {
      g.addColorStop(0, '#2c5ea8'); g.addColorStop(0.5, '#21497f'); g.addColorStop(1, '#18365f');
    }
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 7);
    ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.roundRect(b.x + 2, b.y + 2, b.w - 4, b.h / 2 - 2, 5);
    ctx.fillStyle = focused ? 'rgba(255,255,255,0.20)' : 'rgba(255,255,255,0.10)';
    ctx.fill();
    if (focused) {
      ctx.save();
      ctx.shadowColor = 'rgba(125,211,252,1)';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(125,211,252,1)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 7); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.fillText('▶', b.x + 14, b.y + b.h / 2 + 4);
    }
    ctx.fillStyle = focused ? '#ffffff' : '#eaf3ff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(t(label), b.x + b.w / 2, b.y + b.h / 2 + 5);
    ctx.textAlign = 'left';
  });
}

function drawIntro(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const page = INTRO_TEXT[Math.min(s.introPage, INTRO_PAGES - 1)];
  const { y } = drawCard(ctx, 560, 330);
  drawCardTitle(ctx, page.title, y + 74);
  ctx.font = '14px monospace';
  ctx.fillStyle = 'rgba(230,235,245,0.94)';
  ctx.textAlign = 'center';
  page.lines.forEach((line, i) => {
    ctx.fillText(t(line), CANVAS_W / 2, y + 128 + i * 24);
  });
  // pontos de progresso
  for (let i = 0; i < INTRO_PAGES; i++) {
    ctx.fillStyle = i === s.introPage ? '#e8c87a' : 'rgba(200,190,170,0.35)';
    ctx.beginPath();
    ctx.arc(CANVAS_W / 2 + (i - 1) * 22, y + 288, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '10px monospace';
  ctx.fillStyle = 'rgba(200,215,240,0.75)';
  ctx.fillText(t('ESPAÇO / ENTER / TOQUE — CONTINUAR   |   ESC — PULAR'), CANVAS_W / 2, y + 314);
  ctx.textAlign = 'left';
}

function drawPause2(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const { y } = drawCard(ctx, 460, 330);
  drawCardTitle(ctx, '⏸ PAUSADO', y + 74);
  ctx.font = '11px monospace';
  ctx.fillStyle = 'rgba(220,210,190,0.8)';
  ctx.textAlign = 'center';
  ctx.fillText('SANGUE FRIO', CANVAS_W / 2, y + 112);
  ctx.textAlign = 'left';
  drawMenuButtons(ctx, s, ['CONTINUAR', 'REINICIAR FASE', 'MENU INICIAL']);
}

function drawGameOver2(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const { y } = drawCard(ctx, 460, 340);
  drawCardTitle(ctx, 'CAPTURADO', y + 74);
  ctx.font = '13px monospace';
  ctx.fillStyle = 'rgba(230,235,245,0.92)';
  ctx.textAlign = 'center';
  ctx.fillText(t('"Se eu sumir agora → quem nota?"'), CANVAS_W / 2, y + 122);
  ctx.font = '11px monospace';
  ctx.fillStyle = 'rgba(200,215,240,0.75)';
  ctx.fillText(`${t('TEMPO')} ${fmtTime(s.time)}   ·   ${t('REMÉDIOS')} ${s.packagesCollected}/5   ·   ${t('DETECTADO')} ${s.detectedCount}×`, CANVAS_W / 2, y + 152);
  ctx.textAlign = 'left';
  drawMenuButtons(ctx, s, ['TENTAR DE NOVO', 'MENU INICIAL']);
}

function drawFim(ctx: CanvasRenderingContext2D, s: Fase2State): void {
  const { y } = drawCard(ctx, 500, 360);
  drawCardTitle(ctx, 'SANGUE FRIO — concluído', y + 74);
  const st = s.finalStats ?? { timeMs: s.time, packages: s.packagesCollected, detected: s.detectedCount };
  ctx.textAlign = 'center';
  ctx.font = '13px monospace';
  ctx.fillStyle = 'rgba(230,235,245,0.92)';
  ctx.fillText(t('A mochila chegou. Ninguém viu a gente sair.'), CANVAS_W / 2, y + 118);
  ctx.font = 'bold 16px monospace';
  ctx.fillStyle = '#f0e6d2';
  ctx.fillText(`${t('TEMPO')}  ${fmtTime(st.timeMs)}`, CANVAS_W / 2, y + 150);
  ctx.fillText(`${t('PACOTES ENTREGUES')}  ${st.packages}/5`, CANVAS_W / 2, y + 176);
  ctx.fillText(`${t('VEZES DETECTADO')}  ${st.detected}`, CANVAS_W / 2, y + 202);
  ctx.font = '10px monospace';
  ctx.fillStyle = 'rgba(200,215,240,0.65)';
  ctx.fillText(t('Protótipo — sem envio ao ranking nesta versão.'), CANVAS_W / 2, y + 228);
  ctx.textAlign = 'left';
  drawMenuButtons(ctx, s, ['JOGAR DE NOVO', 'MENU INICIAL']);
}
