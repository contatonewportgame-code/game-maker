// ── Fase 4 — Sem Volta (capítulo 8 de "O Preço da Ordem") ───────────────
// Adaptação jogável do capítulo: Prata pilota a moto roubada do posto e
// Jay vai na garupa virada p/ trás atirando. Visão lateral 2D igual às
// outras fases, rua com 3 faixas de profundidade (↑/↓ troca de faixa,
// estilo Streets of Rage), moto correndo sozinha da esquerda p/ direita.
// Mecânica do livro: a mira da Jay só trava em drone, pneu e farol —
// NUNCA em policial (nem há policial exposto como alvo na perseguição).
// Sem ranking. Sprites pixel art próprios (folha fase4_sprites_v1,
// embutida como data URI p/ viajar no mesmo envio de texto), HUD/balões
// nos padrões das Fases 2/3, fundo sombrio original do jogo (noite em
// Cinéria — não o entardecer da Fase 3). Vozes novas NÃO foram geradas:
// diálogos só em balão, aguardando prévia/aprovação do Cris.
import { CANVAS_W, CANVAS_H } from './constants';
import { t } from './lang';

export type Fase4Event =
  | 'shot' | 'reload' | 'empty' | 'hit' | 'crash' | 'knock' | 'checkpoint'
  | 'engineStart' | 'siren' | 'skid' | 'fish' | 'droneDown' | 'carDown'
  | 'clank' | 'death' | 'finish' | 'musicStart' | 'musicStop' | 'horn'
  | 'leitor' | 'gas';

export interface Fase4Input {
  keys: { up: boolean; down: boolean; left: boolean; right: boolean; c?: boolean; space: boolean };
  confirm: boolean;
  esc: boolean;
  reload: boolean;
  click: { x: number; y: number } | null;
}

export interface Fase4DrawAssets {
  prataIdle?: HTMLImageElement | null;
  jayIdle?: HTMLImageElement | null;
  prataRun?: HTMLImageElement | null;
  jayRun?: HTMLImageElement | null;
  prataAim?: HTMLImageElement | null;
}

// Faixas de profundidade: y do chão e escala por faixa (cima = mais longe).
export const FASE4_LANES = [
  { y: 356, scale: 0.84 },
  { y: 400, scale: 0.94 },
  { y: 446, scale: 1.04 },
] as const;

// Trechos (x do mundo) — ação primeiro, cada fórmula no máximo ~2x.
export const FASE4_SEGMENTS = {
  ruas: 0,          // desvio + leitores de placa + corte entre ônibus
  feira: 19000,     // barracas, frutas, peixe no capacete
  zonaVerde: 33000, // neblina, sirene, voz metálica
  perseguicao: 38000, // 3 viaturas + drones; Jay atira p/ trás
  parque: 62000,    // bancos, fonte, carrinho de pipoca, derrapada
  beco: 75000,      // lixo, drone por cima, táxi, escadaria
  onibus: 95500,    // ônibus atravessado: passar abaixado entre as rodas
  final: 104000,    // rua silenciosa, beco sem saída, rendição
} as const;
export const FASE4_CHECKPOINTS = [38000, 62000, 87500];
export const FASE4_MAG = 12;
export const FASE4_RESERVE = 48;
export const FASE4_HP = 5;
export const FASE4_LIVES = 4;

type Act = 'contexto' | 'abertura' | 'ride' | 'final' | 'cartao' | 'gameover';
type ObstKind = 'carro1' | 'carro2' | 'cone' | 'barraca1' | 'barraca2' | 'caixa'
  | 'banco' | 'fonte' | 'carrinho' | 'lixo' | 'onibus' | 'onibus2' | 'placa' | 'poste';

interface Obstacle {
  x: number; lane: number; kind: ObstKind; w: number;
  hit: boolean; knockT: number; solid: boolean;
}
interface Viatura {
  relX: number; lane: number; laneTarget: number;
  state: 'chase' | 'capota' | 'poste' | 'gone';
  lightHp: number; tireHp: number; rot: number; smoke: number; id: number;
  ramCd: number;
}
interface Drone4 {
  relX: number; lane: number; yOff: number; hp: number;
  state: 'chase' | 'dive' | 'down' | 'gone';
  diveT: number; diveCd: number; rot: number; id: number; spawnX: number;
}
interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number; grav: number }
interface Tracer { x1: number; y1: number; x2: number; y2: number; life: number }
interface Dialogue { who: string; text: string; until: number; kind: 'fala' | 'comentario' | 'aviso' }

export interface Fase4State {
  act: Act;
  t: number;
  introT: number;
  finalT: number;
  x: number;            // posição da moto no mundo
  lanePos: number;      // faixa contínua 0..2 (troca suave, sem teleporte)
  laneTarget: number;
  laneCd: number;
  speed: number;
  hp: number;
  lives: number;
  mag: number;
  reserve: number;
  reloading: number;
  cooldown: number;
  invuln: number;
  slowT: number;
  shake: number;
  duck: boolean;
  airY: number;         // escadaria: altura do voo
  slideRot: number;
  obstacles: Obstacle[];
  viaturas: Viatura[];
  drones: Drone4[];
  particles: Particle[];
  tracers: Tracer[];
  dialogue: Dialogue | null;
  dialogueQueue: Dialogue[];
  beats: Set<string>;
  checkpointIdx: number;
  muzzle: number;
  wheelAngle: number;
  fish: { x: number; y: number; vx: number; vy: number; active: boolean } | null;
  taxi: { t: number; active: boolean; done: boolean };
  leitorFlash: number;
  fadeBlack: number;
  cardFocus: number;
  hintT: number;
  sirenOn: boolean;
  engineOn: boolean;
  speedNorm: number;
  respawnT: number;
  finalStopX: number;
  blindadaRelX: number;
  surrender: number;    // 0 andando, 1 deitados
  gasT: number;
}

const OBST_W: Record<ObstKind, number> = {
  carro1: 205, carro2: 205, cone: 36, barraca1: 165, barraca2: 165, caixa: 68,
  banco: 118, fonte: 175, carrinho: 100, lixo: 95, onibus: 345, onibus2: 345,
  placa: 60, poste: 44,
};
const SOFT: ObstKind[] = ['cone', 'caixa', 'lixo', 'barraca1', 'barraca2'];

function makeObstacles(): Obstacle[] {
  const list: [number, number, ObstKind][] = [
    // Ruas de Cinéria — desvio
    [2600, 1, 'carro1'], [4300, 0, 'cone'], [4500, 0, 'cone'],
    [6200, 2, 'carro2'], [8200, 0, 'carro1'], [10100, 1, 'cone'],
    [10300, 2, 'cone'], [12100, 2, 'carro1'], [14000, 0, 'carro2'],
    // corte entre dois ônibus: vão na faixa do meio
    [16200, 0, 'onibus'], [16200, 2, 'onibus2'],
    [18300, 1, 'placa'],
    // Feira
    [20500, 0, 'barraca1'], [22300, 2, 'barraca2'], [24100, 1, 'caixa'],
    [24300, 1, 'caixa'], [26100, 0, 'barraca2'], [27900, 2, 'barraca1'],
    [29700, 1, 'barraca1'], [31500, 0, 'caixa'], [31700, 2, 'caixa'],
    // Zona Verde (respiro, neblina)
    [35200, 1, 'cone'], [36800, 2, 'lixo'],
    // Perseguição (desvio leve enquanto atira)
    [44000, 0, 'carro2'], [49200, 2, 'carro1'], [54500, 1, 'cone'],
    [54700, 1, 'cone'], [59800, 0, 'carro1'],
    // Parque
    [64000, 1, 'banco'], [65800, 2, 'fonte'], [67800, 0, 'banco'],
    [69600, 1, 'carrinho'], [71600, 2, 'banco'], [73400, 0, 'fonte'],
    // Beco / cruzamento
    [76800, 1, 'lixo'], [78600, 0, 'lixo'], [78800, 2, 'caixa'],
    [80600, 2, 'lixo'], [84200, 0, 'carro2'], [86200, 1, 'lixo'],
    [90500, 2, 'cone'], [90700, 0, 'cone'], [92800, 1, 'carro1'],
  ];
  return list.map(([x, lane, kind]) => ({
    x, lane, kind, w: OBST_W[kind], hit: false, knockT: 0,
    solid: !SOFT.includes(kind),
  }));
}

export function createFase4State(warp: string | null = null): Fase4State {
  const s: Fase4State = {
    act: 'contexto', t: 0, introT: 0, finalT: 0,
    x: 0, lanePos: 1, laneTarget: 1, laneCd: 0, speed: 0,
    hp: FASE4_HP, lives: FASE4_LIVES, mag: FASE4_MAG, reserve: FASE4_RESERVE,
    reloading: 0, cooldown: 0, invuln: 0, slowT: 0, shake: 0,
    duck: false, airY: 0, slideRot: 0,
    obstacles: makeObstacles(), viaturas: [], drones: [],
    particles: [], tracers: [], dialogue: null, dialogueQueue: [],
    beats: new Set(), checkpointIdx: -1, muzzle: 0, wheelAngle: 0,
    fish: null, taxi: { t: 0, active: false, done: false },
    leitorFlash: 0, fadeBlack: 0, cardFocus: 0, hintT: 9,
    sirenOn: false, engineOn: false, speedNorm: 0, respawnT: 0,
    finalStopX: 0, blindadaRelX: -1400, surrender: 0, gasT: 0,
  };
  if (warp) debugWarpFase4(s, warp);
  return s;
}

export function debugWarpFase4(s: Fase4State, warp: string): void {
  const named: Record<string, number> = {
    ruas: 1200, feira: 19800, zona: 33600, perseguicao: 38600,
    parque: 62600, beco: 75600, escadaria: 86800, onibus: 94000,
    final: 103200,
  };
  if (warp === 'abertura') { s.act = 'abertura'; return; }
  const x = named[warp] ?? (Number.isFinite(Number(warp)) ? Number(warp) : 1200);
  s.act = 'ride';
  s.x = x;
  s.engineOn = true;
  s.speed = speedAt(x);
  // checkpoints já cruzados contam; beats anteriores não disparam de novo
  s.checkpointIdx = FASE4_CHECKPOINTS.filter((c) => x >= c).length - 1;
  for (const b of ['onibusCorte', 'peixe', 'sirene', 'perseguicao', 'derrapada',
    'droneBeco', 'taxi', 'escadaria', 'onibusAtravessado']) {
    if (x > beatX(b) + 600) s.beats.add(b);
  }
  if (x >= FASE4_SEGMENTS.perseguicao) spawnChase(s, true);
}

function beatX(b: string): number {
  switch (b) {
    case 'onibusCorte': return 16200;
    case 'peixe': return 25200;
    case 'sirene': return 34200;
    case 'perseguicao': return 38000;
    case 'derrapada': return 70600;
    case 'droneBeco': return 79600;
    case 'taxi': return 82400;
    case 'escadaria': return 88200;
    case 'onibusAtravessado': return 97200;
    default: return 0;
  }
}

export function speedAt(x: number): number {
  if (x < FASE4_SEGMENTS.feira) return 435;
  if (x < FASE4_SEGMENTS.zonaVerde) return 408;
  if (x < FASE4_SEGMENTS.perseguicao) return 388;
  if (x < FASE4_SEGMENTS.parque) return 568;
  if (x < FASE4_SEGMENTS.beco) return 508;
  if (x < FASE4_SEGMENTS.onibus) return 528;
  if (x < FASE4_SEGMENTS.final) return 492;
  return 380;
}

function say(s: Fase4State, who: string, text: string, dur = 2.6,
  kind: Dialogue['kind'] = 'fala'): void {
  s.dialogueQueue.push({ who, text, until: dur, kind });
}
function aviso(s: Fase4State, text: string, dur = 2.4): void {
  // aviso fura a fila (padrão BOMBA/GRANADA da Fase 3)
  s.dialogueQueue.unshift({ who: '', text, until: dur, kind: 'aviso' });
  if (s.dialogue && s.dialogue.kind !== 'aviso') {
    s.dialogueQueue.splice(1, 0, s.dialogue);
    s.dialogue = null;
  }
}

function spawnChase(s: Fase4State, warp = false): void {
  if (s.viaturas.length === 0) {
    s.viaturas = [0, 1, 2].map((i) => ({
      relX: warp ? -360 - i * 230 : -980 - i * 260,
      lane: [1, 0, 2][i], laneTarget: [1, 0, 2][i],
      state: 'chase' as const, lightHp: 1, tireHp: 2, rot: 0, smoke: 0,
      id: i, ramCd: 0,
    }));
  }
  if (!s.drones.some((d) => d.id === 0)) {
    s.drones.push({ relX: -520, lane: 0, yOff: -150, hp: 2, state: 'chase',
      diveT: 0, diveCd: 5, rot: 0, id: 0, spawnX: FASE4_SEGMENTS.perseguicao });
    s.drones.push({ relX: -760, lane: 2, yOff: -170, hp: 2, state: 'chase',
      diveT: 0, diveCd: 8, rot: 0, id: 1, spawnX: FASE4_SEGMENTS.perseguicao });
  }
  s.sirenOn = true;
}

function laneY(lanePos: number): number {
  const i = Math.max(0, Math.min(1, Math.floor(lanePos)));
  const f = Math.max(0, Math.min(1, lanePos - i));
  return FASE4_LANES[i].y + (FASE4_LANES[i + 1].y - FASE4_LANES[i].y) * f;
}
function laneScale(lanePos: number): number {
  const i = Math.max(0, Math.min(1, Math.floor(lanePos)));
  const f = Math.max(0, Math.min(1, lanePos - i));
  return FASE4_LANES[i].scale + (FASE4_LANES[i + 1].scale - FASE4_LANES[i].scale) * f;
}
export function motoScreenX(): number { return CANVAS_W * 0.42; }

function burst(s: Fase4State, x: number, y: number, color: string, n = 10,
  spd = 160, grav = 300, size = 3): void {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = spd * (0.35 + Math.random() * 0.85);
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.45 + Math.random() * 0.5, color, size: 2 + Math.random() * size, grav });
  }
}

function damage(s: Fase4State, events: Fase4Event[], big = true): void {
  if (s.invuln > 0 || s.act !== 'ride') return;
  s.hp -= 1;
  s.invuln = 1.6;
  s.slowT = 1.1;
  s.shake = big ? 9 : 5;
  events.push('hit', 'crash');
  burst(s, s.x + 60, laneY(s.lanePos) - 50, '#ffb060', 14, 220);
  if (s.hp <= 0) {
    s.lives -= 1;
    events.push('death');
    if (s.lives < 0) {
      s.act = 'gameover';
      s.engineOn = false; s.sirenOn = false;
      events.push('musicStop');
    } else {
      s.respawnT = 1.4;
    }
  }
}

function respawn(s: Fase4State): void {
  const cp = s.checkpointIdx >= 0 ? FASE4_CHECKPOINTS[s.checkpointIdx] : 1200;
  s.x = cp + 200;
  s.lanePos = 1; s.laneTarget = 1;
  s.hp = FASE4_HP;
  s.mag = FASE4_MAG;
  s.reserve = Math.max(s.reserve, 24);
  s.invuln = 2;
  s.speed = speedAt(s.x);
  s.dialogue = null; s.dialogueQueue = [];
  // perseguidores voltam p/ trás, desativados continuam desativados
  for (const v of s.viaturas) if (v.state === 'chase') v.relX = Math.min(v.relX, -520);
  for (const d of s.drones) if (d.state === 'chase' || d.state === 'dive') {
    d.state = 'chase'; d.relX = Math.min(d.relX, -520);
  }
  if (s.x >= FASE4_SEGMENTS.perseguicao && s.viaturas.length === 0) spawnChase(s, true);
  s.sirenOn = s.x >= FASE4_SEGMENTS.zonaVerde && s.x < FASE4_SEGMENTS.final;
}

// Alvo válido mais próximo atrás: drone, farol ou pneu. Nunca policial.
export interface Fase4Target { kind: 'drone' | 'farol' | 'pneu'; x: number; y: number;
  drone?: Drone4; viatura?: Viatura }
export function currentTarget(s: Fase4State): Fase4Target | null {
  let best: Fase4Target | null = null;
  const consider = (cand: Fase4Target) => {
    const rel = cand.x - s.x;
    if (rel > -70 || rel < -700) return;
    if (!best || cand.x > best.x) best = cand;
  };
  for (const d of s.drones) {
    if (d.state !== 'chase' && d.state !== 'dive') continue;
    consider({ kind: 'drone', x: s.x + d.relX, y: laneY(d.lane) + d.yOff, drone: d });
  }
  for (const v of s.viaturas) {
    if (v.state !== 'chase') continue;
    const gy = laneY(v.lane);
    if (v.lightHp > 0) {
      consider({ kind: 'farol', x: s.x + v.relX + 118, y: gy - 42, viatura: v });
    } else if (v.tireHp > 0) {
      consider({ kind: 'pneu', x: s.x + v.relX - 72, y: gy - 22, viatura: v });
    }
  }
  return best;
}

function shoot(s: Fase4State, events: Fase4Event[]): void {
  if (s.reloading > 0 || s.cooldown > 0) return;
  if (s.mag <= 0) {
    if (s.reserve > 0) { startReload(s, events); }
    else if (!s.beats.has('semMunicao')) {
      s.beats.add('semMunicao');
      say(s, 'Jay', 'Acabou a munição!', 2.2);
      events.push('empty');
    } else events.push('empty');
    s.cooldown = 0.3;
    return;
  }
  s.mag -= 1;
  s.cooldown = 0.22;
  s.muzzle = 0.07;
  events.push('shot');
  const gunX = s.x - 92 * laneScale(s.lanePos);
  const gunY = laneY(s.lanePos) - 108 * laneScale(s.lanePos) - s.airY;
  const tgt = currentTarget(s);
  const tx = tgt ? tgt.x : s.x - 560;
  const ty = tgt ? tgt.y : gunY - 26;
  s.tracers.push({ x1: gunX, y1: gunY, x2: tx, y2: ty, life: 0.09 });
  if (tgt?.kind === 'drone' && tgt.drone) {
    tgt.drone.hp -= 1;
    burst(s, tx, ty, '#ffd060', 8, 180);
    if (tgt.drone.hp <= 0) {
      tgt.drone.state = 'down';
      events.push('droneDown');
      burst(s, tx, ty, '#ff9040', 22, 260);
      if (!s.beats.has('primeiroDrone')) {
        s.beats.add('primeiroDrone');
        say(s, 'Prata', 'NOS POLICIAIS, NÃO!', 2.4);
        say(s, 'Jay', 'Eu sei! Pneu, farol e drone!', 2.4);
      }
    }
  } else if (tgt?.viatura) {
    const v = tgt.viatura;
    burst(s, tx, ty, '#ffe9a0', 9, 200);
    if (tgt.kind === 'farol') {
      v.lightHp -= 1;
      say(s, 'Jay', 'Farol apagado!', 1.6);
    } else {
      v.tireHp -= 1;
      if (v.tireHp <= 0) {
        // livro: uma capota na curva, outra roda e bate no poste
        v.state = v.id === 1 ? 'poste' : 'capota';
        events.push('carDown', 'skid');
        say(s, 'Prata', v.state === 'capota' ? 'Capotou na curva!' : 'Rodou e bateu no poste!', 2.4);
      } else {
        say(s, 'Jay', 'Pneu furando!', 1.6);
      }
    }
  }
  if (s.mag === 0 && s.reserve > 0) startReload(s, events);
}
function startReload(s: Fase4State, events: Fase4Event[]): void {
  if (s.reloading > 0 || s.reserve <= 0 || s.mag >= FASE4_MAG) return;
  s.reloading = 1.1;
  events.push('reload');
}

// ── Abertura no posto (cena automática fluida, diálogos do livro) ────────
// Linha do tempo (s): contexto -> conversa na sombra -> Prata avança ->
// chave no chão -> Jay pega -> capacetes -> moto ruge e sai.
const INTRO_BEATS: { t: number; who: string; text: string; dur: number }[] = [
  { t: 0.4, who: 'Prata', text: 'Vai dar merda. Mas também, tudo já deu, né?', dur: 3.0 },
  { t: 3.6, who: 'Jay', text: 'Ou a gente rouba essa moto ou não chega na Zona Verde antes da ronda noturna. Escolhe, Prata.', dur: 3.8 },
  { t: 7.6, who: 'Prata', text: 'Tá. Mas nada de machucar ele, beleza?', dur: 2.6 },
  { t: 10.4, who: 'Jay', text: 'A gente só vai apontar a arma. Ele entrega. E vai embora com um bom susto.', dur: 3.4 },
  { t: 14.2, who: 'Prata', text: 'Cala o telefone. Encosta na parede. Larga a chave no chão. Sem truque.', dur: 3.6 },
  { t: 19.6, who: 'Jay', text: 'Então a gente corre como fantasmas. Invisíveis. Leves. E certeiros.', dur: 3.2 },
];
const INTRO_END = 25.5;

const FINAL_BEATS: { t: number; who: string; text: string; dur: number }[] = [
  { t: 1.2, who: 'Prata', text: 'Espera... respira... respira...', dur: 2.8 },
  { t: 4.4, who: 'Jay', text: 'Acabou a munição...', dur: 2.6 },
  { t: 7.4, who: 'Prata', text: 'Só se a gente começar a bater neles com palavrão agora.', dur: 3.2 },
  { t: 11.0, who: 'Prata', text: 'Isso... isso tudo... não tem mais volta, né?', dur: 3.2 },
  { t: 14.6, who: 'Jay', text: 'Já não tinha desde o primeiro drone.', dur: 3.0 },
  { t: 19.4, who: 'Policial', text: 'DEITAM NO CHÃO. SEM GRACINHA. AGORA!', dur: 3.2 },
  { t: 24.6, who: 'Prata', text: 'Sem saída. Sem caminho.', dur: 2.8 },
  { t: 29.0, who: 'Prata', text: 'Gás do adianto...', dur: 2.6 },
  { t: 32.0, who: 'Jay', text: 'Vai apagar tudo. E a gente vai acordar em uma cela. Isso se acordar.', dur: 3.6 },
  { t: 36.2, who: 'Prata', text: 'Me desculpa... se eu soubesse que ia acabar assim, talvez tivesse feito tudo igual. Mas te envolvido menos.', dur: 4.2 },
  { t: 40.8, who: 'Jay', text: 'A gente fez o que tinha que fazer. A gente fez o certo... Fantasmas... até o fim.', dur: 4.4 },
];
const FINAL_END = 47.5;

function updateDialogue(s: Fase4State, dt: number): void {
  if (s.dialogue) {
    s.dialogue.until -= dt;
    if (s.dialogue.until <= 0) s.dialogue = null;
  }
  if (!s.dialogue && s.dialogueQueue.length > 0) {
    s.dialogue = s.dialogueQueue.shift()!;
  }
}

export function updateFase4(
  s: Fase4State, input: Fase4Input, dtRaw: number,
): { action: 'none' | 'restart' | 'menu'; events: Fase4Event[] } {
  const events: Fase4Event[] = [];
  const dt = Math.min(dtRaw, 0.05);
  s.t += dt;
  s.shake = Math.max(0, s.shake - dt * 26);
  s.muzzle = Math.max(0, s.muzzle - dt);
  s.leitorFlash = Math.max(0, s.leitorFlash - dt);
  for (const p of s.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  for (const tr of s.tracers) tr.life -= dt;
  s.tracers = s.tracers.filter((tr) => tr.life > 0);
  updateDialogue(s, dt);

  if (s.act === 'contexto') {
    if (input.confirm || input.esc || input.click) {
      s.act = 'abertura'; s.introT = 0;
      s.dialogue = null; s.dialogueQueue = [];
    }
    return { action: 'none', events };
  }

  if (s.act === 'abertura') {
    s.introT += dt;
    for (const b of INTRO_BEATS) {
      const key = `intro${b.t}`;
      if (s.introT >= b.t && !s.beats.has(key)) {
        s.beats.add(key);
        say(s, b.who, b.text, b.dur);
      }
    }
    if (s.introT >= 22.6 && !s.beats.has('engineStart')) {
      s.beats.add('engineStart');
      s.engineOn = true;
      events.push('engineStart');
    }
    if (input.confirm) {
      // confirm adianta p/ a próxima fala (sem teleporte de sprite:
      // as posições nascem do relógio da cena)
      const next = INTRO_BEATS.find((b) => b.t > s.introT + 0.1);
      s.introT = next ? next.t : INTRO_END;
      s.dialogue = null;
    }
    if (input.esc || s.introT >= INTRO_END) {
      s.act = 'ride';
      s.x = 600; s.speed = speedAt(600); s.engineOn = true;
      s.dialogue = null; s.dialogueQueue = [];
      events.push('musicStart');
      say(s, 'Prata', 'Caraca... tô com o peito doendo de tanto prever caminho!', 3.0);
      say(s, 'Jay', 'Então desliga e só sente a estrada, Prata!', 2.8);
      aviso(s, '↑ ↓ TROCA DE FAIXA · ← FREIA · → ACELERA', 3.4);
    }
    s.speedNorm = s.introT > 22.6 ? Math.min(1, (s.introT - 22.6) / 2.4) : 0;
    return { action: 'none', events };
  }

  if (s.act === 'cartao' || s.act === 'gameover') {
    if (input.keys.up || input.keys.down) s.cardFocus = s.cardFocus === 0 ? 1 : 0;
    if (input.click) {
      const cy = CANVAS_H / 2;
      if (Math.abs(input.click.y - (cy + 66)) < 24) s.cardFocus = 0;
      else if (Math.abs(input.click.y - (cy + 112)) < 24) s.cardFocus = 1;
      else return { action: 'none', events };
      return { action: s.cardFocus === 0 ? 'restart' : 'menu', events };
    }
    if (input.confirm) return { action: s.cardFocus === 0 ? 'restart' : 'menu', events };
    if (input.esc) return { action: 'menu', events };
    return { action: 'none', events };
  }

  if (s.act === 'final') {
    s.finalT += dt;
    s.speed = Math.max(0, s.speed - dt * 260);
    s.x += s.speed * dt;
    s.wheelAngle += s.speed * dt * 0.045;
    s.speedNorm = s.speed / 560;
    if (s.finalT >= 0.8 && !s.beats.has('finalEngineOff')) {
      s.beats.add('finalEngineOff');
      s.engineOn = false; s.sirenOn = false;
      s.mag = 0; s.reserve = 0; // roteiro: a munição acabou
      events.push('musicStop');
    }
    for (const b of FINAL_BEATS) {
      const key = `final${b.t}`;
      if (s.finalT >= b.t && !s.beats.has(key)) {
        s.beats.add(key);
        say(s, b.who, b.text, b.dur);
      }
    }
    if (s.finalT >= 18.2 && !s.beats.has('clank')) {
      s.beats.add('clank');
      events.push('clank', 'siren');
      aviso(s, 'CLANK!', 1.6);
    }
    if (s.finalT > 18.2) {
      s.blindadaRelX = Math.min(-430, s.blindadaRelX + dt * 620);
    }
    if (s.finalT >= 23.2) s.surrender = Math.min(1, s.surrender + dt * 0.8);
    if (s.finalT >= 28.4 && !s.beats.has('gas')) {
      s.beats.add('gas');
      events.push('gas');
    }
    if (s.finalT > 41) s.fadeBlack = Math.min(1, (s.finalT - 41) / 4.5);
    if (input.confirm && s.finalT > 2) {
      const next = FINAL_BEATS.find((b) => b.t > s.finalT + 0.1);
      s.finalT = next ? next.t : FINAL_END;
      s.dialogue = null;
    }
    if (s.finalT >= FINAL_END) {
      s.act = 'cartao';
      s.fadeBlack = 1;
      events.push('finish');
    }
    return { action: 'none', events };
  }

  // ── ride ────────────────────────────────────────────────────────────────
  if (s.respawnT > 0) {
    s.respawnT -= dt;
    s.speed = Math.max(0, s.speed - dt * 500);
    if (s.respawnT <= 0) respawn(s);
    return { action: 'none', events };
  }
  s.hintT = Math.max(0, s.hintT - dt);
  s.invuln = Math.max(0, s.invuln - dt);
  s.cooldown = Math.max(0, s.cooldown - dt);
  s.slowT = Math.max(0, s.slowT - dt);
  if (s.reloading > 0) {
    s.reloading -= dt;
    if (s.reloading <= 0) {
      const take = Math.min(FASE4_MAG - s.mag, s.reserve);
      s.mag += take; s.reserve -= take;
    }
  }
  if (input.reload) startReload(s, events);

  // troca de faixa: borda + repetição segurando, movimento suave
  s.laneCd = Math.max(0, s.laneCd - dt);
  const wantLane = (input.keys.up ? -1 : 0) + (input.keys.down ? 1 : 0);
  if (wantLane !== 0 && s.laneCd <= 0) {
    const nt = Math.max(0, Math.min(2, s.laneTarget + wantLane));
    if (nt !== s.laneTarget) { s.laneTarget = nt; s.laneCd = 0.26; }
  }
  const laneStep = 3.4 * dt;
  if (s.lanePos < s.laneTarget) s.lanePos = Math.min(s.laneTarget, s.lanePos + laneStep);
  else if (s.lanePos > s.laneTarget) s.lanePos = Math.max(s.laneTarget, s.lanePos - laneStep);
  s.duck = input.keys.down && s.x > FASE4_SEGMENTS.onibus - 2600;

  // velocidade automática por trecho; ← freia, → acelera (leve)
  let target = speedAt(s.x);
  if (input.keys.left) target *= 0.8;
  if (input.keys.right) target *= 1.17;
  if (s.slowT > 0) target *= 0.45;
  const accel = target > s.speed ? 240 : 420;
  s.speed += Math.max(-accel * dt, Math.min(accel * dt, target - s.speed));
  s.x += s.speed * dt;
  s.wheelAngle += s.speed * dt * 0.045;
  s.speedNorm = s.speed / 620;

  // checkpoints
  for (let i = 0; i < FASE4_CHECKPOINTS.length; i++) {
    if (s.x >= FASE4_CHECKPOINTS[i] && s.checkpointIdx < i) {
      s.checkpointIdx = i;
      s.hp = Math.min(FASE4_HP, s.hp + 2);
      events.push('checkpoint');
      aviso(s, 'CHECKPOINT', 1.8);
    }
  }

  // beats roteirizados por posição
  const beat = (key: string, at: number, fn: () => void) => {
    if (s.x >= at && !s.beats.has(key)) { s.beats.add(key); fn(); }
  };
  beat('leitor1', 5600, () => aviso(s, 'LEITOR DE PLACA À FRENTE — SAI DA FAIXA DELE!', 2.8));
  beat('onibusCorte', 15400, () => aviso(s, 'CORTA ENTRE OS DOIS ÔNIBUS — FAIXA DO MEIO!', 3.0));
  beat('raspaPlaca', 17600, () => {
    events.push('knock');
    s.shake = Math.max(s.shake, 4);
    say(s, 'Jay', 'Foi por pouco, idiota!', 2.4);
    say(s, 'Prata', 'Mas foi o suficiente!', 2.2);
  });
  beat('feira', FASE4_SEGMENTS.feira + 200, () => {
    say(s, 'Prata', 'FEIRA?! Sério?!', 2.2);
    aviso(s, 'DESVIA DAS BARRACAS!', 2.4);
  });
  beat('peixe', beatX('peixe'), () => {
    s.fish = { x: s.x + 330, y: laneY(s.lanePos) - 190, vx: -520, vy: 40, active: true };
  });
  beat('sirene', beatX('sirene'), () => {
    s.sirenOn = true;
    events.push('siren');
    say(s, 'Voz metálica', 'Mãos à mostra. Ajoelhem-se. Esta é sua última advertência.', 3.6, 'comentario');
    say(s, 'Prata', 'Merda...', 1.8);
    say(s, 'Jay', 'VEM!', 1.6);
  });
  beat('perseguicao', FASE4_SEGMENTS.perseguicao, () => {
    spawnChase(s);
    aviso(s, 'C ATIRA P/ TRÁS — SÓ DRONE, PNEU E FAROL!', 3.6);
  });
  beat('drone2', 51200, () => {
    if (!s.drones.some((d) => d.id === 2)) {
      s.drones.push({ relX: -640, lane: 1, yOff: -160, hp: 2, state: 'chase',
        diveT: 0, diveCd: 6, rot: 0, id: 2, spawnX: 51200 });
    }
  });
  beat('parque', FASE4_SEGMENTS.parque + 200, () => {
    say(s, 'Jay', 'PELO PARQUE?!', 2.0);
    aviso(s, 'BANCOS, FONTE E CARRINHO DE PIPOCA!', 2.6);
  });
  beat('derrapada', beatX('derrapada'), () => {
    events.push('skid');
    s.slowT = Math.max(s.slowT, 0.7);
    s.shake = Math.max(s.shake, 5);
    say(s, 'Prata', 'SEGUROU!', 1.8);
    say(s, 'Jay', 'AGORA VAI!', 1.8);
  });
  beat('droneBeco', beatX('droneBeco'), () => {
    if (!s.drones.some((d) => d.id === 3)) {
      s.drones.push({ relX: 420, lane: s.laneTarget, yOff: -190, hp: 3, state: 'chase',
        diveT: 0, diveCd: 3.2, rot: 0, id: 3, spawnX: beatX('droneBeco') });
      aviso(s, 'DRONE CORTANDO POR CIMA!', 2.4);
    }
  });
  beat('taxi', beatX('taxi'), () => {
    s.taxi.active = true; s.taxi.t = 0;
    events.push('horn');
    aviso(s, 'TÁXI NO CRUZAMENTO!', 2.2);
  });
  beat('escadariaAviso', 87200, () => aviso(s, 'ESCADARIA DE PEDESTRES À FRENTE!', 2.6));
  beat('escadaria', beatX('escadaria'), () => {
    say(s, 'Jay', 'ISSO É LOUCURA!', 2.2);
    events.push('skid');
  });
  beat('onibusAtravessado', 95800, () => {
    aviso(s, 'ÔNIBUS ATRAVESSADO — FAIXA DE BAIXO E SEGURA ↓ P/ ABAIXAR!', 3.6);
  });
  beat('final', FASE4_SEGMENTS.final, () => {
    s.act = 'final';
    s.finalT = 0;
    s.finalStopX = s.x + 900;
    s.dialogue = null; s.dialogueQueue = [];
    for (const v of s.viaturas) v.state = 'gone';
    for (const d of s.drones) d.state = 'gone';
  });

  // escadaria: voo + deslize roteirizados (jogador troca de faixa antes/depois)
  const escX = beatX('escadaria');
  if (s.x > escX && s.x < escX + 1500) {
    const p = (s.x - escX) / 1500;
    s.airY = Math.sin(Math.min(1, p * 1.15) * Math.PI) * 120;
    s.slideRot = p > 0.62 ? Math.sin((p - 0.62) / 0.38 * Math.PI) * 0.5 : -p * 0.18;
    if (p > 0.6 && !s.beats.has('escadariaPouso')) {
      s.beats.add('escadariaPouso');
      events.push('crash', 'skid');
      s.shake = Math.max(s.shake, 7);
      burst(s, s.x, laneY(s.lanePos), '#c8b090', 18, 240);
    }
  } else { s.airY = 0; s.slideRot = 0; }

  // leitores de placa: passar na faixa do leitor dispara o flash
  for (const [lx, ll] of [[6400, 0], [13200, 2]] as const) {
    const key = `leitor${lx}`;
    if (s.x >= lx && !s.beats.has(key)) {
      s.beats.add(key);
      if (Math.abs(s.lanePos - ll) < 0.55) {
        s.leitorFlash = 0.5;
        events.push('leitor');
        say(s, 'Jay', 'O leitor pegou a placa!', 2.2);
        say(s, 'Prata', 'Então agora é correr de verdade!', 2.2);
      }
    }
  }

  // peixe da feira
  if (s.fish?.active) {
    s.fish.x += s.fish.vx * dt;
    s.fish.y += s.fish.vy * dt;
    s.fish.vy += 260 * dt;
    const jayY = laneY(s.lanePos) - 128 * laneScale(s.lanePos);
    if (s.fish.x <= s.x - 60 && s.fish.y > jayY - 46) {
      s.fish.active = false;
      events.push('fish');
      burst(s, s.x - 60, jayY, '#a8c8dc', 10, 150);
      say(s, 'Jay', 'Eu vou matar você!', 2.4);
      say(s, 'Prata', 'Se não morrerem antes, pode matar à vontade!', 2.8);
    } else if (s.fish.y > laneY(s.lanePos) + 10) s.fish.active = false;
  }

  // táxi do cruzamento: desce as faixas e bate no poste
  if (s.taxi.active && !s.taxi.done) {
    s.taxi.t += dt;
    if (s.taxi.t >= 1.5) {
      s.taxi.done = true;
      events.push('crash');
      s.shake = Math.max(s.shake, 6);
      if (Math.abs(s.lanePos - 2) < 0.55) damage(s, events);
      else say(s, 'Prata', 'O táxi bateu no poste!', 2.2);
    }
  }

  // ônibus atravessado: entre as rodas, abaixado, na faixa de baixo
  if (s.x >= 97200 && !s.beats.has('onibusPassou')) {
    s.beats.add('onibusPassou');
    if (s.lanePos > 1.45 && input.keys.down) {
      say(s, 'Jay', 'Quase esmagados... mas vivos!', 2.4);
      events.push('skid');
    } else {
      aviso(s, 'BATEU NO ÔNIBUS!', 2.0);
      damage(s, events);
      s.laneTarget = 2;
    }
  }

  // obstáculos
  for (const o of s.obstacles) {
    if (o.hit) { o.knockT += dt; continue; }
    const dx = o.x - s.x;
    if (Math.abs(dx) < o.w / 2 + 46 && Math.abs(s.lanePos - o.lane) < 0.55 && s.airY < 40) {
      o.hit = true; o.knockT = 0;
      const oy = laneY(o.lane);
      if (o.solid) {
        burst(s, o.x, oy - 50, '#ffb060', 16, 240);
        if (o.kind === 'onibus' || o.kind === 'onibus2') s.laneTarget = 1;
        damage(s, events);
      } else {
        events.push('knock');
        s.slowT = Math.max(s.slowT, 0.45);
        s.shake = Math.max(s.shake, 3.5);
        burst(s, o.x, oy - 60, o.kind.startsWith('barraca') ? '#ff9a50' : '#d8c8a0', 18, 260);
        if (o.kind.startsWith('barraca')) {
          say(s, 'Prata', 'Desculpa! Desculpa!', 1.8);
        }
      }
    }
  }

  // viaturas perseguidoras
  for (const v of s.viaturas) {
    if (v.state === 'gone') continue;
    v.ramCd = Math.max(0, v.ramCd - dt);
    if (v.state === 'chase') {
      // aproxima até a distância de pressão, oscilando; segue a faixa
      const pressure = -345 - v.id * 155 + Math.sin(s.t * 0.7 + v.id * 2.1) * 62;
      const relSpeed = Math.max(-260, Math.min(300, (pressure - v.relX) * 0.9));
      v.relX += relSpeed * dt;
      if (Math.random() < dt * 0.22) v.laneTarget = s.laneTarget;
      const ls = 1.05 * dt;
      if (v.lane < v.laneTarget) v.lane = Math.min(v.laneTarget, v.lane + ls);
      else if (v.lane > v.laneTarget) v.lane = Math.max(v.laneTarget, v.lane - ls);
      // encostou na mesma faixa = batida (dano + empurrão p/ trás)
      if (v.relX > -188 && Math.abs(v.lane - s.lanePos) < 0.5 && v.ramCd <= 0) {
        v.ramCd = 3.6;
        v.relX = -580;
        damage(s, events);
        say(s, 'Jay', 'Ele encostou na gente!', 2.0);
      }
      // sem munição a fase continua vencível: no parque/beco elas
      // perdem a moto nas curvas e ficam p/ trás
      if (s.x > FASE4_SEGMENTS.beco && v.id > 0) v.state = v.id === 1 ? 'poste' : 'capota';
      if (s.x > 93500) v.state = 'capota';
    } else {
      v.relX -= 420 * dt;
      v.rot = Math.min(v.state === 'capota' ? Math.PI : 0.55, v.rot + dt * 2.6);
      v.smoke += dt;
      if (Math.random() < dt * 14) {
        burst(s, s.x + v.relX + 60, laneY(v.lane) - 60, '#8a8f98', 2, 60, -120, 5);
      }
      if (v.relX < -1150) v.state = 'gone';
    }
  }

  // drones
  for (const d of s.drones) {
    if (d.state === 'gone') continue;
    if (d.state === 'down') {
      d.relX -= 300 * dt;
      d.yOff += 340 * dt;
      d.rot += dt * 9;
      if (d.yOff > -30) {
        burst(s, s.x + d.relX, laneY(d.lane) - 20, '#ff9040', 16, 220);
        d.state = 'gone';
        events.push('crash');
      }
      continue;
    }
    d.diveCd -= dt;
    if (d.state === 'chase') {
      const pressure = d.id === 3 ? -260 : -340 - d.id * 90;
      d.relX += Math.max(-280, Math.min(320, (pressure - d.relX) * 0.85)) * dt;
      const ls = 1.8 * dt;
      if (d.lane < s.laneTarget) d.lane = Math.min(s.laneTarget, d.lane + ls);
      else if (d.lane > s.laneTarget) d.lane = Math.max(s.laneTarget, d.lane - ls);
      d.yOff = -158 + Math.sin(s.t * 3 + d.id * 2) * 9;
      if (d.diveCd <= 0 && s.x > FASE4_SEGMENTS.perseguicao) {
        d.state = 'dive'; d.diveT = 0;
        aviso(s, 'DRONE INVESTINDO — TROCA DE FAIXA OU ATIRA!', 2.2);
      }
      if (s.x > 93500) d.state = 'gone';
    } else if (d.state === 'dive') {
      d.diveT += dt;
      d.relX += 470 * dt;
      d.yOff += ( -64 - d.yOff) * Math.min(1, dt * 3.2);
      if (Math.abs(d.relX) < 52 && Math.abs(d.lane - s.lanePos) < 0.42) {
        damage(s, events, false);
        d.state = 'chase'; d.relX = -520; d.diveCd = 8.5;
      } else if (d.relX > 240) {
        d.state = 'chase'; d.relX = -560; d.diveCd = 8.5;
        say(s, 'Jay', 'Passou raspando!', 1.8);
      }
    }
  }

  // tiro da Jay p/ trás (C / □ / ATIRAR)
  if (input.keys.c) shoot(s, events);

  return { action: 'none', events };
}

// ── Desenho ───────────────────────────────────────────────────────────────
// Folha fase4_sprites_v1 (pixel art própria, sem borda branca) embutida.
const ATLAS_SRC = 'data:image/webp;base64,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';
const ATLAS_RECTS: Record<string, [number, number, number, number]> = {"poste": [4, 4, 56, 220], "leitor": [64, 4, 88, 200], "moto": [156, 4, 250, 160], "moto_vazia": [410, 4, 250, 160], "blindada": [664, 4, 330, 156], "onibus": [4, 228, 370, 148], "onibus2": [378, 228, 370, 148], "placa": [752, 228, 76, 140], "barraca1": [832, 228, 180, 132], "barraca2": [4, 380, 180, 132], "dono": [188, 380, 84, 132], "dono_maos": [276, 380, 84, 132], "policial": [364, 380, 84, 132], "bomba": [452, 380, 76, 128], "carrinho": [532, 380, 110, 122], "viatura": [646, 380, 260, 112], "fonte": [4, 516, 190, 108], "taxi": [198, 516, 230, 100], "carro1": [432, 516, 230, 100], "carro2": [666, 516, 230, 100], "lixo": [900, 516, 104, 76], "banco": [4, 628, 130, 62], "drone": [138, 628, 104, 62], "roda": [246, 628, 60, 60], "prata_deitado": [310, 628, 164, 56], "jay_deitada": [478, 628, 164, 56], "caixa": [646, 628, 76, 56], "cone": [726, 628, 44, 54], "peixe": [774, 628, 56, 28]};
let atlasImg: HTMLImageElement | null = null;
function getAtlas(): HTMLImageElement | null {
  if (typeof Image === 'undefined') return null;
  if (!atlasImg) {
    atlasImg = new Image();
    atlasImg.src = ATLAS_SRC;
  }
  return atlasImg.complete && atlasImg.naturalWidth > 0 ? atlasImg : null;
}
function spr(ctx: CanvasRenderingContext2D, name: string, cx: number,
  groundY: number, scale = 1, rot = 0, alpha = 1): void {
  const img = getAtlas();
  const r = ATLAS_RECTS[name];
  if (!img || !r) return;
  const w = r[2] * scale, h = r[3] * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, groundY);
  if (rot) ctx.rotate(rot);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, r[0], r[1], r[2], r[3], -w / 2, -h, w, h);
  ctx.restore();
}
function sprSize(name: string): [number, number] {
  const r = ATLAS_RECTS[name];
  return r ? [r[2], r[3]] : [0, 0];
}

// pseudo-aleatório determinístico p/ cenário (mesma rua a cada frame)
function hash(n: number): number {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function drawBackground4(ctx: CanvasRenderingContext2D, s: Fase4State, camX: number): void {
  // céu sombrio original do jogo (noite de Cinéria)
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  grad.addColorStop(0, '#0a0909');
  grad.addColorStop(0.45, '#100c0c');
  grad.addColorStop(0.75, '#1a0e0a');
  grad.addColorStop(1, '#220e08');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const hGrad = ctx.createLinearGradient(0, CANVAS_H * 0.48, 0, CANVAS_H);
  hGrad.addColorStop(0, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.7, 'rgba(160,25,8,0.20)');
  hGrad.addColorStop(1, 'rgba(200,30,8,0.30)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, CANVAS_H * 0.48, CANVAS_W, CANVAS_H * 0.52);
  // lua + fumaça
  ctx.fillStyle = 'rgba(226,222,205,0.85)';
  ctx.beginPath(); ctx.arc(CANVAS_W - 120, 58, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(16,13,12,0.55)';
  ctx.beginPath(); ctx.arc(CANVAS_W - 130, 52, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(18,12,10,0.6)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 340 - camX * 0.05) % (CANVAS_W + 360) + CANVAS_W + 360) % (CANVAS_W + 360) - 180;
    ctx.beginPath();
    ctx.ellipse(cx, 34 + (i % 3) * 26, 150, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const inPark = s.x > FASE4_SEGMENTS.parque - 1500 && s.x < FASE4_SEGMENTS.beco + 800;
  const inGreen = s.x > FASE4_SEGMENTS.zonaVerde - 1200 && s.x < FASE4_SEGMENTS.perseguicao + 2500;
  const inFair = s.x > FASE4_SEGMENTS.feira - 1200 && s.x < FASE4_SEGMENTS.zonaVerde;
  // prédios (parallax) ou árvores (parque/Zona Verde)
  for (const [par, baseY, col, seed] of [
    [0.16, 332, '#141212', 7], [0.42, 344, '#1b1917', 13],
  ] as const) {
    const bw = 150;
    const start = Math.floor((camX * par) / bw) - 1;
    for (let i = start; i < start + Math.ceil(CANVAS_W / bw) + 2; i++) {
      const sx = i * bw - camX * par;
      const hgt = 120 + hash(i * seed) * 150;
      if (inPark || inGreen) {
        // copa de árvore
        ctx.fillStyle = '#10140e';
        ctx.fillRect(sx + bw / 2 - 5, baseY - 70, 10, 70);
        ctx.fillStyle = par < 0.2 ? '#131a10' : '#182212';
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.arc(sx + bw / 2 + (hash(i * 31 + j) - 0.5) * 90,
            baseY - 96 - hash(i * 17 + j) * 56, 40 + hash(i * 7 + j) * 26, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = col;
        ctx.fillRect(sx + 4, baseY - hgt, bw - 10, hgt);
        ctx.fillStyle = 'rgba(255,255,255,0.03)';
        ctx.fillRect(sx + 4, baseY - hgt, 2, hgt);
        for (let wy = 0; wy < Math.floor(hgt / 26); wy++) {
          for (let wx = 0; wx < 4; wx++) {
            const lit = hash(i * 101 + wy * 13 + wx * 7 + seed) > 0.72;
            ctx.fillStyle = lit ? 'rgba(255,170,80,0.5)' : 'rgba(8,8,10,0.9)';
            ctx.fillRect(sx + 18 + wx * 32, baseY - hgt + 14 + wy * 26, 13, 15);
          }
        }
        if (inFair && par > 0.2) {
          // cordão de luzes da feira
          ctx.strokeStyle = 'rgba(255,200,110,0.35)';
          ctx.beginPath();
          ctx.moveTo(sx, baseY - 118);
          ctx.quadraticCurveTo(sx + bw / 2, baseY - 92, sx + bw, baseY - 118);
          ctx.stroke();
          for (let j = 0; j <= 6; j++) {
            const px = sx + (bw / 6) * j;
            const py = baseY - 118 + Math.sin((j / 6) * Math.PI) * 13;
            ctx.fillStyle = ['#ffcf70', '#ff8a60', '#9ad8ff'][j % 3];
            ctx.beginPath(); ctx.arc(px, py + 4, 3, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }
  }
}

function drawRoad4(ctx: CanvasRenderingContext2D, s: Fase4State, camX: number): void {
  // calçada + asfalto das 3 faixas
  ctx.fillStyle = '#23201d';
  ctx.fillRect(0, 318, CANVAS_W, 26);
  ctx.fillStyle = '#17161a';
  ctx.fillRect(0, 344, CANVAS_W, CANVAS_H - 344);
  ctx.fillStyle = 'rgba(122,26,20,0.8)';
  ctx.fillRect(0, 342, CANVAS_W, 3);
  // linhas tracejadas entre as faixas (rolam com o mundo)
  for (const ly of [378, 423]) {
    ctx.fillStyle = 'rgba(216,204,170,0.5)';
    const off = -(camX % 92);
    for (let x = off - 92; x < CANVAS_W + 92; x += 92) ctx.fillRect(x, ly, 46, 4);
  }
  // meio-fio inferior
  ctx.fillStyle = '#201d1a';
  ctx.fillRect(0, 472, CANVAS_W, CANVAS_H - 472);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  const off2 = -(camX % 64);
  for (let x = off2 - 64; x < CANVAS_W + 64; x += 64) ctx.fillRect(x, 486, 30, 3);
  // postes/placas de rua passando (fora das faixas)
  const step = 1250;
  const start = Math.floor(camX / step) - 1;
  for (let i = start; i < start + 4; i++) {
    const wx = i * step + 420;
    const sx = wx - camX;
    if (sx < -120 || sx > CANVAS_W + 120) continue;
    if (s.act === 'ride' && wx > FASE4_SEGMENTS.parque && wx < FASE4_SEGMENTS.beco) continue;
    spr(ctx, 'poste', sx, 348, 0.82);
    const glow = ctx.createRadialGradient(sx + 26, 176, 0, sx + 26, 176, 90);
    glow.addColorStop(0, 'rgba(255,224,150,0.20)');
    glow.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 70, 80, 200, 200);
  }
  // leitores de placa (semáforo + câmera)
  for (const [lx, ll] of [[6400, 0], [13200, 2]] as const) {
    const sx = lx - camX;
    if (sx < -140 || sx > CANVAS_W + 140) continue;
    spr(ctx, 'leitor', sx, FASE4_LANES[ll].y + 6, 0.92);
    const blink = Math.floor(s.t * 2.4) % 2 === 0;
    if (blink) {
      ctx.fillStyle = 'rgba(255,45,38,0.9)';
      ctx.beginPath(); ctx.arc(sx + 28, FASE4_LANES[ll].y - 178, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawMoto4(ctx: CanvasRenderingContext2D, s: Fase4State, cx: number,
  groundY: number, scale: number, lean = 0, alpha = 1): void {
  const [mw, mh] = sprSize('moto');
  ctx.save();
  ctx.translate(cx, groundY - s.airY * scale);
  ctx.rotate(lean + s.slideRot);
  ctx.scale(1, s.duck && s.act === 'ride' ? 0.84 : 1);
  ctx.translate(-cx, -(groundY - s.airY * scale));
  // sombra
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, groundY + 4, 104 * scale, 9 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  spr(ctx, 'moto', cx, groundY - s.airY * scale, scale, 0, alpha);
  // rodas girando por cima dos cubos (centros da folha: 52/198,128 de 250x160)
  for (const hx of [52, 198]) {
    const wx = cx + (hx - mw / 2) * scale;
    const wy = groundY - s.airY * scale - (mh - 128) * scale;
    spr(ctx, 'roda', wx, wy + 30 * scale, scale * 0.92, s.wheelAngle, alpha * 0.9);
  }
  // clarão do tiro da Jay (pistola apontando p/ trás)
  if (s.muzzle > 0) {
    const gx = cx - 112 * scale;
    const gy = groundY - s.airY * scale - 112 * scale;
    ctx.save();
    ctx.globalAlpha = Math.min(1, s.muzzle / 0.07);
    ctx.fillStyle = '#ffd970';
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 34 * scale, gy - 10 * scale);
    ctx.lineTo(gx - 24 * scale, gy);
    ctx.lineTo(gx - 36 * scale, gy + 10 * scale);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath(); ctx.arc(gx - 8 * scale, gy, 7 * scale, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // farol aceso
  if (s.engineOn) {
    const fx = cx + 118 * scale;
    const fy = groundY - s.airY * scale - 76 * scale;
    const g = ctx.createRadialGradient(fx, fy, 0, fx + 90 * scale, fy + 16 * scale, 130 * scale);
    g.addColorStop(0, 'rgba(255,238,175,0.34)');
    g.addColorStop(1, 'rgba(255,238,175,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 8 * scale);
    ctx.lineTo(fx + 170 * scale, fy + 34 * scale);
    ctx.lineTo(fx + 170 * scale, fy + 62 * scale);
    ctx.lineTo(fx, fy + 10 * scale);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function wrapText4(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

// FALA: balão navy/dourado junto de quem fala (padrão Fase 3).
// COMENTÁRIO: faixa roxa no topo. AVISO: faixa escura/vermelha no topo.
function drawDialogue4(ctx: CanvasRenderingContext2D, s: Fase4State,
  speakerPos: (who: string) => { x: number; y: number } | null): void {
  const d = s.dialogue;
  if (!d) return;
  ctx.font = 'bold 12px monospace';
  const lines = wrapText4(ctx, t(d.text), 420);
  const w = Math.min(CANVAS_W - 40, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30);
  const h = 18 + lines.length * 17;
  if (d.kind !== 'fala') {
    const bx = CANVAS_W / 2 - w / 2;
    const by = d.kind === 'aviso' ? 96 : 52;
    ctx.fillStyle = d.kind === 'aviso' ? 'rgba(46,12,12,0.94)' : 'rgba(43,27,66,0.94)';
    ctx.beginPath(); ctx.roundRect(bx, by, w, h + 14, 8); ctx.fill();
    ctx.strokeStyle = d.kind === 'aviso' ? 'rgba(255,110,90,0.8)' : 'rgba(196,164,255,0.75)';
    ctx.stroke();
    ctx.fillStyle = d.kind === 'aviso' ? 'rgba(255,190,170,0.9)' : 'rgba(216,196,255,0.9)';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(t(d.kind === 'aviso' ? 'AVISO' : 'COMENTÁRIO'), CANVAS_W / 2, by + 13);
    ctx.fillStyle = '#f3edff';
    ctx.font = 'italic bold 12px monospace';
    lines.forEach((ln, i) => ctx.fillText(ln, CANVAS_W / 2, by + 32 + i * 17));
    ctx.textAlign = 'left';
    return;
  }
  const pos = speakerPos(d.who) ?? { x: motoScreenX(), y: laneY(s.lanePos) - 150 };
  let bx = pos.x - w / 2;
  bx = Math.max(10, Math.min(CANVAS_W - w - 10, bx));
  const by = Math.max(96, pos.y - h - 14);
  ctx.fillStyle = 'rgba(10,13,24,0.92)';
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.75)'; ctx.stroke();
  ctx.beginPath();
  const tailX = Math.max(bx + 14, Math.min(bx + w - 14, pos.x));
  ctx.moveTo(tailX - 6, by + h);
  ctx.lineTo(tailX + 6, by + h);
  ctx.lineTo(tailX, by + h + 10);
  ctx.closePath();
  ctx.fillStyle = 'rgba(10,13,24,0.92)';
  ctx.fill();
  ctx.fillStyle = '#f0e6d2';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  lines.forEach((ln, i) => ctx.fillText(ln, bx + w / 2, by + 22 + i * 17));
  ctx.textAlign = 'left';
}

function drawHUD4(ctx: CanvasRenderingContext2D, s: Fase4State): void {
  if (s.act === 'contexto' || s.act === 'cartao' || s.act === 'gameover') return;
  const PX = 10, PY = 10, PW = 252, PH = 78;
  const panelGrad = ctx.createLinearGradient(0, PY, 0, PY + PH);
  panelGrad.addColorStop(0, 'rgba(24,20,28,0.90)');
  panelGrad.addColorStop(1, 'rgba(10,9,14,0.90)');
  ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 8);
  ctx.fillStyle = panelGrad; ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.45)'; ctx.lineWidth = 1; ctx.stroke();
  const SEG_X = PX + 64, SEG_W = 30, SEG_H = 13, SEG_GAP = 5;
  const segs = (y: number, total: number, filled: number,
    top: string, bottom: string, border: string) => {
    for (let i = 0; i < total; i++) {
      const x = SEG_X + i * (SEG_W + SEG_GAP);
      ctx.beginPath(); ctx.roundRect(x, y, SEG_W, SEG_H, 3);
      if (i < filled) {
        const g = ctx.createLinearGradient(0, y, 0, y + SEG_H);
        g.addColorStop(0, top); g.addColorStop(1, bottom);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = border; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, SEG_W - 3, SEG_H / 2 - 1.5, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();
      }
    }
  };
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.75)';
  ctx.fillText(t('HP'), PX + 14, PY + 18);
  ctx.fillText(t('VIDAS'), PX + 14, PY + 38);
  segs(PY + 11, FASE4_HP, Math.max(0, s.hp), '#ff6a55', '#a80f1d', 'rgba(255,130,115,0.55)');
  segs(PY + 31, FASE4_LIVES, Math.max(0, s.lives), '#5ee9ff', '#0d74b8', 'rgba(110,225,255,0.55)');
  ctx.beginPath(); ctx.moveTo(PX + 14, PY + 54); ctx.lineTo(PX + PW - 14, PY + 54);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.stroke();
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.55)';
  ctx.fillText(t('FASE 4 — SEM VOLTA'), PX + 14, PY + 66);
  // munição da Jay (canto superior direito, padrão Fase 3)
  const AW = 168, AX = CANVAS_W - AW - 10;
  ctx.beginPath(); ctx.roundRect(AX, PY, AW, 52, 8);
  ctx.fillStyle = panelGrad; ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.45)'; ctx.stroke();
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.75)';
  ctx.fillText(t('JAY — PISTOLA'), AX + 12, PY + 14);
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = s.mag === 0 ? '#ff6a55' : '#f0e6d2';
  ctx.fillText(`${s.mag}`, AX + 12, PY + 38);
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.6)';
  ctx.fillText(`/ ${s.reserve}`, AX + 52, PY + 38);
  if (s.reloading > 0) {
    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = '#ffd968';
    ctx.fillText(t('recarregando…'), AX + 96, PY + 38);
  }
  ctx.textBaseline = 'alphabetic';
  if (s.hintT > 0 && s.act === 'ride') {
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(216,208,200,0.75)';
    ctx.fillText(t('↑ ↓ FAIXA · C ATIRA P/ TRÁS · R RECARREGA · ESC PAUSA'),
      CANVAS_W / 2, CANVAS_H - 12);
    ctx.textAlign = 'left';
  }
}

function drawCard4(ctx: CanvasRenderingContext2D, w: number, h: number): { x: number; y: number } {
  const x = CANVAS_W / 2 - w / 2, y = CANVAS_H / 2 - h / 2;
  ctx.fillStyle = 'rgba(4,6,14,0.66)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 42; ctx.shadowOffsetY = 10;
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
function drawCardTitle4(ctx: CanvasRenderingContext2D, title: string, y: number): void {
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
  ctx.fillText(title, cx, y);
  ctx.restore();
  const line = ctx.createLinearGradient(cx - 165, 0, cx + 165, 0);
  line.addColorStop(0, 'rgba(255,70,60,0)');
  line.addColorStop(0.5, 'rgba(255,70,60,0.75)');
  line.addColorStop(1, 'rgba(255,70,60,0)');
  ctx.strokeStyle = line; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx - 165, y + 14); ctx.lineTo(cx + 165, y + 14); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.textAlign = 'left';
}
function drawGlassButton4(ctx: CanvasRenderingContext2D, label: string,
  cx: number, y: number, focused: boolean): void {
  const bw = 340, bh = 40;
  const bx = cx - bw / 2, by = y - bh / 2;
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
  }
  ctx.fillStyle = focused ? '#ffffff' : '#eaf3ff';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, y + 5);
  ctx.textAlign = 'left';
}

function imgOk4(img?: HTMLImageElement | null): img is HTMLImageElement {
  return !!img && img.complete && img.naturalWidth > 0;
}
// Personagem em pé com sprite real do jogo (abertura/final); altura ~118px
// na mesma escala do Prata/Jay das outras fases.
function drawStanding4(ctx: CanvasRenderingContext2D, img: HTMLImageElement | null | undefined,
  cx: number, groundY: number, flip = false, crouch = false, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(cx, groundY + 3, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (imgOk4(img)) {
    const h = crouch ? 92 : 122;
    const w = h * (img.naturalWidth / img.naturalHeight);
    ctx.translate(cx, groundY);
    if (flip) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = false;
    // folhas de ação têm moldura larga: desenha centrado pelos pés
    ctx.drawImage(img, -Math.min(w, 190) / 2, -h, Math.min(w, 190), h);
  } else {
    ctx.fillStyle = '#2c2a3a';
    ctx.fillRect(cx - 13, groundY - 84, 26, 84);
    ctx.beginPath(); ctx.arc(cx, groundY - 98, 17, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawFase4(ctx: CanvasRenderingContext2D, s: Fase4State,
  assets: Fase4DrawAssets = {}): void {
  const camX = s.act === 'ride' || s.act === 'final'
    ? s.x - motoScreenX() : 0;
  ctx.save();
  if (s.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  }
  drawBackground4(ctx, s, camX);
  drawRoad4(ctx, s, camX);

  if (s.act === 'contexto') {
    // caixa de contexto mínima (caps. 6-7): o resto fica no livro
    drawRoad4(ctx, s, 0);
    const { y } = drawCard4(ctx, 560, 330);
    drawCardTitle4(ctx, t('FASE 4 — SEM VOLTA'), y + 66);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232,200,122,0.9)';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(t('CAPÍTULO 8 · CINÉRIA, À NOITE'), CANVAS_W / 2, y + 92);
    ctx.fillStyle = '#e8e2d4';
    ctx.font = '13px monospace';
    const lines = [
      t('Kadu continua fora. Palito fica.'),
      t('Prata e Jay precisam chegar à Zona Verde'),
      t('antes da próxima ronda noturna.'),
      t('Ônibus, nem pensar: têm leitor facial.'),
      t('Só resta conseguir um transporte... por fora.'),
    ];
    lines.forEach((ln, i) => ctx.fillText(ln, CANVAS_W / 2, y + 132 + i * 24));
    ctx.fillStyle = 'rgba(180,190,215,0.85)';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(t('ESPAÇO / ENTER — CONTINUAR'), CANVAS_W / 2, y + 292);
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }

  if (s.act === 'abertura') {
    drawOpening4(ctx, s, assets);
    drawHUD4(ctx, s);
    ctx.restore();
    return;
  }

  if (s.act === 'cartao' || s.act === 'gameover') {
    ctx.fillStyle = '#000';
    ctx.fillRect(-20, -20, CANVAS_W + 40, CANVAS_H + 40);
    const { y } = drawCard4(ctx, 560, 360);
    if (s.act === 'gameover') {
      drawCardTitle4(ctx, t('SEM VOLTA'), y + 70);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#e8e2d4';
      ctx.font = '13px monospace';
      ctx.fillText(t('A moto não aguentou. A Zona Verde ficou longe.'), CANVAS_W / 2, y + 116);
      ctx.fillText(t('Fantasmas também caem.'), CANVAS_W / 2, y + 142);
    } else {
      drawCardTitle4(ctx, t('SEM VOLTA'), y + 70);
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(232,200,122,0.9)';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(t('FIM DO CAPÍTULO 8'), CANVAS_W / 2, y + 96);
      ctx.fillStyle = '#e8e2d4';
      ctx.font = '13px monospace';
      ctx.fillText(t('“Fantasmas... até o fim.”'), CANVAS_W / 2, y + 130);
      ctx.fillText(t('KLUNK — a porta da cabine se abriu.'), CANVAS_W / 2, y + 156);
      ctx.fillStyle = 'rgba(180,190,215,0.8)';
      ctx.font = '11px monospace';
      ctx.fillText(t('O que espera do outro lado fica no livro — capítulo 9.'), CANVAS_W / 2, y + 184);
    }
    const cy = CANVAS_H / 2;
    drawGlassButton4(ctx, t('JOGAR DE NOVO'), CANVAS_W / 2, cy + 66, s.cardFocus === 0);
    drawGlassButton4(ctx, t('MENU INICIAL'), CANVAS_W / 2, cy + 112, s.cardFocus === 1);
    ctx.textAlign = 'left';
    ctx.restore();
    return;
  }

  // ── ride / final: entidades ordenadas pela faixa (baixo desenha na frente)
  const mx = motoScreenX();
  type Layer = { lane: number; fn: () => void };
  const layers: Layer[] = [];

  for (const o of s.obstacles) {
    const sx = o.x - camX;
    if (sx < -260 || sx > CANVAS_W + 260) continue;
    layers.push({ lane: o.lane, fn: () => {
      const gy = FASE4_LANES[o.lane].y;
      const sc = FASE4_LANES[o.lane].scale;
      const rot = o.hit ? Math.min(1, o.knockT * 2.2) * (o.kind.startsWith('barraca') ? 0.9 : 0.35) : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath(); ctx.ellipse(sx, gy + 3, o.w * sc * 0.46, 7 * sc, 0, 0, Math.PI * 2); ctx.fill();
      spr(ctx, o.kind, sx, gy, sc, rot);
      if (o.kind.startsWith('barraca') && !o.hit) {
        // frutas voando quando a moto passa perto
        if (Math.abs(o.x - s.x) < 420 && Math.random() < 0.3) {
          burst(s, o.x, gy - 90, '#ff9a50', 2, 200);
        }
      }
    } });
  }

  // escadaria de pedestres (cenário do trecho roteirizado)
  {
    const escX = beatX('escadaria');
    const sx = escX - camX;
    if (sx > -700 && sx < CANVAS_W + 200) {
      layers.push({ lane: -1, fn: () => {
        ctx.fillStyle = '#2a2724';
        for (let i = 0; i < 9; i++) {
          ctx.fillRect(sx + i * 46, 446 - i * 13, 46, 13 + i * 13);
          ctx.fillStyle = '#35312c';
          ctx.fillRect(sx + i * 46, 446 - i * 13, 46, 3);
          ctx.fillStyle = '#2a2724';
        }
        ctx.strokeStyle = 'rgba(160,150,130,0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx - 10, 408);
        ctx.lineTo(sx + 420, 292);
        ctx.stroke();
        ctx.lineWidth = 1;
      } });
    }
  }

  // ônibus atravessado (entre as rodas, abaixado)
  {
    const bx = 97200 - camX;
    if (bx > -320 && bx < CANVAS_W + 320 && s.act === 'ride') {
      layers.push({ lane: 1.5, fn: () => {
        ctx.save();
        ctx.translate(bx, 452);
        ctx.rotate(Math.PI / 2);
        ctx.translate(-bx, -452);
        spr(ctx, 'onibus', bx, 452 + 175, 1.02);
        ctx.restore();
        // vão entre as rodas na faixa de baixo
        ctx.fillStyle = 'rgba(255,217,104,0.16)';
        ctx.fillRect(bx - 52, 398, 104, 54);
      } });
    }
  }

  // táxi do cruzamento
  if (s.taxi.active) {
    const tx = beatX('taxi') + 620 - camX;
    const p = Math.min(1, s.taxi.t / 1.5);
    const ty = 356 + p * 92;
    layers.push({ lane: p * 2, fn: () => {
      spr(ctx, 'taxi', tx, ty, 0.9 + p * 0.14, s.taxi.done ? 0.16 : 0);
      if (s.taxi.done) spr(ctx, 'poste', tx + 150, 452, 0.9, 0.22);
    } });
  }

  for (const v of s.viaturas) {
    if (v.state === 'gone') continue;
    const sx = mx + v.relX;
    if (sx < -340 || sx > CANVAS_W + 200) continue;
    layers.push({ lane: v.lane, fn: () => {
      const gy = laneY(v.lane);
      const sc = laneScale(v.lane);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath(); ctx.ellipse(sx, gy + 3, 118 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.fill();
      spr(ctx, 'viatura', sx, gy, sc, v.state === 'capota' ? -v.rot : v.rot * 0.6);
      if (v.state === 'poste') spr(ctx, 'poste', sx + 150 * sc, gy + 4, sc * 0.9, 0.3);
      // giroflex piscando
      if (v.state === 'chase') {
        const ph = Math.floor(s.t * 6 + v.id) % 2 === 0;
        const gx = sx + 0 * sc, gyTop = gy - 96 * sc;
        const col = ph ? 'rgba(255,60,50,' : 'rgba(70,150,255,';
        const g = ctx.createRadialGradient(gx, gyTop, 0, gx, gyTop, 120 * sc);
        g.addColorStop(0, col + '0.34)');
        g.addColorStop(1, col + '0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - 130 * sc, gyTop - 90 * sc, 260 * sc, 180 * sc);
        // farol aceso (se ainda inteiro)
        if (v.lightHp > 0) {
          const fx = sx + 124 * sc, fy = gy - 42 * sc;
          const fg = ctx.createRadialGradient(fx, fy, 0, fx + 70 * sc, fy, 90 * sc);
          fg.addColorStop(0, 'rgba(255,238,175,0.4)');
          fg.addColorStop(1, 'rgba(255,238,175,0)');
          ctx.fillStyle = fg;
          ctx.fillRect(fx - 10, fy - 30 * sc, 120 * sc, 60 * sc);
        }
      }
    } });
  }

  // moto dos heróis
  const blink = s.invuln > 0.15 && Math.floor(s.t * 14) % 2 === 0 && s.act === 'ride';
  layers.push({ lane: s.lanePos, fn: () => {
    if (blink) return;
    const lean = (s.laneTarget - s.lanePos) * 0.16;
    if (s.act === 'final' && s.finalT > 2.2) {
      // desmontaram: moto vazia encostada, heróis ao lado (drawFinal4)
      spr(ctx, 'moto_vazia', mx, laneY(s.lanePos), laneScale(s.lanePos), 0.04);
    } else {
      drawMoto4(ctx, s, mx, laneY(s.lanePos), laneScale(s.lanePos), lean);
    }
  } });

  layers.sort((a, b) => a.lane - b.lane);
  for (const l of layers) l.fn();

  // drones (por cima, com luz azul)
  for (const d of s.drones) {
    if (d.state === 'gone') continue;
    const sx = mx + d.relX;
    const sy = laneY(d.lane) + d.yOff;
    if (sx < -160 || sx > CANVAS_W + 160) continue;
    const ph = Math.floor(s.t * 7 + d.id) % 2 === 0;
    const g = ctx.createRadialGradient(sx, sy - 30, 0, sx, sy - 30, 84);
    g.addColorStop(0, ph ? 'rgba(70,150,255,0.36)' : 'rgba(255,60,50,0.28)');
    g.addColorStop(1, 'rgba(70,150,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 90, sy - 120, 180, 180);
    // feixe de luz p/ baixo
    ctx.fillStyle = 'rgba(120,190,255,0.10)';
    ctx.beginPath();
    ctx.moveTo(sx - 8, sy - 14);
    ctx.lineTo(sx + 8, sy - 14);
    ctx.lineTo(sx + 44, laneY(d.lane));
    ctx.lineTo(sx - 44, laneY(d.lane));
    ctx.closePath(); ctx.fill();
    spr(ctx, 'drone', sx, sy, 0.95, d.rot);
  }

  // peixe voador da feira
  if (s.fish?.active) {
    spr(ctx, 'peixe', s.fish.x - camX, s.fish.y + 14, 1, -0.5);
  }

  // traçantes + retícula no alvo válido
  for (const tr of s.tracers) {
    ctx.strokeStyle = `rgba(255,220,140,${Math.min(1, tr.life / 0.09)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tr.x1 - camX, tr.y1);
    ctx.lineTo(tr.x2 - camX, tr.y2);
    ctx.stroke();
    ctx.lineWidth = 1;
  }
  if (s.act === 'ride') {
    const tgt = currentTarget(s);
    if (tgt) {
      const tx = tgt.x - camX, ty = tgt.y;
      const pulse = 13 + Math.sin(s.t * 9) * 2.5;
      ctx.strokeStyle = 'rgba(255,217,104,0.95)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(tx, ty, pulse, 0, Math.PI * 2); ctx.stroke();
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
        ctx.beginPath();
        ctx.moveTo(tx + dx * (pulse + 2), ty + dy * (pulse + 2));
        ctx.lineTo(tx + dx * (pulse + 9), ty + dy * (pulse + 9));
        ctx.stroke();
      }
      ctx.lineWidth = 1;
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,217,104,0.95)';
      ctx.fillText(t(tgt.kind === 'drone' ? 'DRONE' : tgt.kind === 'farol' ? 'FAROL' : 'PNEU'),
        tx, ty - pulse - 8);
      ctx.textAlign = 'left';
    }
  }

  // partículas
  for (const p of s.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 2.2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - camX - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // neblina da Zona Verde / final
  const fog = s.x > FASE4_SEGMENTS.zonaVerde - 2000 && s.x < FASE4_SEGMENTS.perseguicao + 4000
    ? 0.34 : s.act === 'final' ? 0.2 : 0.08;
  ctx.fillStyle = `rgba(168,178,190,${fog * 0.5})`;
  for (let i = 0; i < 4; i++) {
    const fx = ((i * 420 - camX * 0.55) % (CANVAS_W + 500) + CANVAS_W + 500) % (CANVAS_W + 500) - 250;
    ctx.beginPath();
    ctx.ellipse(fx, 330 + i * 34, 260, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (s.leitorFlash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${s.leitorFlash * 0.75})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
  // flash do giroflex nas bordas durante a perseguição
  if (s.sirenOn && s.act === 'ride') {
    const ph = Math.floor(s.t * 5) % 2 === 0;
    const g = ctx.createLinearGradient(0, 0, CANVAS_W, 0);
    g.addColorStop(0, ph ? 'rgba(255,50,42,0.13)' : 'rgba(70,150,255,0.13)');
    g.addColorStop(0.4, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  if (s.act === 'final') drawFinal4(ctx, s, assets, camX);

  drawHUD4(ctx, s);
  drawDialogue4(ctx, s, (who) => {
    if (who.startsWith('Jay')) return { x: mx - 52, y: laneY(s.lanePos) - 148 };
    if (who.startsWith('Policial')) return { x: mx + s.blindadaRelX + 190, y: 300 };
    return { x: mx + 40, y: laneY(s.lanePos) - 156 };
  });
  if (s.fadeBlack > 0) {
    ctx.fillStyle = `rgba(0,0,0,${s.fadeBlack})`;
    ctx.fillRect(-20, -20, CANVAS_W + 40, CANVAS_H + 40);
    if (s.act === 'final' && s.finalT > 28.4 && s.fadeBlack < 0.92) {
      // compartimento: jato de gás + mãos dadas tremendo
      ctx.fillStyle = 'rgba(200,215,225,0.20)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(CANVAS_W / 2 + Math.sin(s.t * 1.3 + i) * 60, 210 + i * 46, 190, 30, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const tremble = Math.sin(s.t * 31) * 1.6;
      ctx.fillStyle = '#7a4828';
      ctx.beginPath(); ctx.ellipse(CANVAS_W / 2 - 16 + tremble, 356, 17, 11, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#96603a';
      ctx.beginPath(); ctx.ellipse(CANVAS_W / 2 + 14 + tremble, 358, 16, 10, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// Abertura: posto antigo, moto na sombra, dono no celular.
function drawOpening4(ctx: CanvasRenderingContext2D, s: Fase4State,
  assets: Fase4DrawAssets): void {
  const T = s.introT;
  const gy = 446;
  // marquise do posto
  ctx.fillStyle = '#1d1a20';
  ctx.fillRect(430, 128, 470, 20);
  ctx.fillStyle = '#8c2428';
  ctx.fillRect(430, 148, 470, 7);
  for (const px of [452, 858]) ctx.fillRect(px, 148, 12, gy - 148);
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,214,150,0.92)';
  ctx.fillText(t('POSTO'), 665, 143);
  ctx.textAlign = 'left';
  // sombra sob a marquise
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(430, 155, 470, gy - 155);
  spr(ctx, 'bomba', 520, gy, 1.05);
  spr(ctx, 'bomba', 806, gy, 1.05);
  // carro velho do dono
  spr(ctx, 'carro2', 742, gy, 0.98);
  // moto parada na sombra (sem pilotos até montarem)
  const mounted = T >= 21.4;
  const motoX = mounted
    ? 612 + Math.max(0, T - 22.6) * Math.max(0, T - 22.6) * 46
    : 612;
  if (!mounted) {
    spr(ctx, 'moto_vazia', motoX, gy, 0.98);
    // capacete pendurado no guidão
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath(); ctx.arc(motoX + 104, gy - 104, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#962428';
    ctx.fillRect(motoX + 92, gy - 112, 25, 6);
  } else {
    const prevAir = s.airY; s.airY = 0;
    drawMoto4(ctx, s, motoX, gy, 0.98);
    s.airY = prevAir;
  }
  // dono: celular -> mãos p/ cima (ninguém machucado)
  const donoHands = T >= 14.6;
  spr(ctx, donoHands ? 'dono_maos' : 'dono', 700, gy, 0.96);
  if (donoHands && T < 19) {
    // chave no chão brilhando
    const kx = 664, ky = gy - 3;
    ctx.fillStyle = '#ffd968';
    ctx.beginPath(); ctx.arc(kx, ky, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,104,0.8)';
    ctx.beginPath(); ctx.arc(kx, ky, 8 + Math.sin(s.t * 6) * 2, 0, Math.PI * 2); ctx.stroke();
  }
  // Prata e Jay: agachados na sombra -> Prata avança -> Jay pega a chave
  const lerp = (a: number, b: number, p: number) => a + (b - a) * Math.max(0, Math.min(1, p));
  if (!mounted) {
    const prataX = T < 13.8 ? 300 : lerp(300, 596, (T - 13.8) / 1.6);
    const jayX = T < 16.4 ? 226 : T < 19.4 ? lerp(226, 656, (T - 16.4) / 2.6)
      : lerp(656, 566, (T - 19.4) / 1.8);
    const aiming = T >= 14.2 && T < 21.4;
    drawStanding4(ctx, aiming ? assets.prataAim : assets.prataIdle,
      prataX, gy, false, T < 13.8);
    drawStanding4(ctx, assets.jayIdle, jayX, gy, false, T < 16.4);
  }
  drawDialogue4(ctx, s, (who) => {
    if (who.startsWith('Jay')) return { x: mounted ? motoX - 52 : 226, y: gy - 150 };
    return { x: mounted ? motoX + 40 : (T < 13.8 ? 300 : 596), y: gy - 158 };
  });
}

// Final: beco sem saída, blindada cerca a boca, rendição, gás.
function drawFinal4(ctx: CanvasRenderingContext2D, s: Fase4State,
  assets: Fase4DrawAssets, camX: number): void {
  const mx = motoScreenX();
  const gy = laneY(s.lanePos);
  // parede do fundo do beco
  const wallX = mx + 330;
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(wallX, 150, CANVAS_W - wallX + 40, 322);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let yy = 166; yy < 460; yy += 26) ctx.fillRect(wallX, yy, CANVAS_W - wallX + 40, 2);
  ctx.fillStyle = 'rgba(200,60,50,0.5)';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(t('SEM SAÍDA'), wallX + 26, 210);
  // blindada cercando a boca do beco
  if (s.blindadaRelX > -1350) {
    const bx = mx + s.blindadaRelX;
    spr(ctx, 'blindada', bx, 452, 1.0);
    const ph = Math.floor(s.t * 6) % 2 === 0;
    const g = ctx.createRadialGradient(bx, 306, 0, bx, 306, 170);
    g.addColorStop(0, ph ? 'rgba(255,60,50,0.30)' : 'rgba(70,150,255,0.30)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(bx - 180, 130, 360, 360);
    // policiais descendo (cena de rendição — não são alvo de mira)
    if (s.finalT > 19.6) {
      for (let i = 0; i < 4; i++) {
        spr(ctx, 'policial', bx + 196 + i * 52, 452, 0.94);
      }
    }
  }
  // heróis: de pé ao lado da moto -> deitados, mãos na cabeça
  if (s.finalT > 2.2 && s.surrender < 1) {
    drawStanding4(ctx, assets.prataIdle, mx + 96, gy + 6);
    drawStanding4(ctx, assets.jayIdle, mx - 108, gy + 6, true);
  }
  if (s.surrender > 0) {
    const a = s.surrender;
    spr(ctx, 'prata_deitado', mx + 96, gy + 8, 0.98, 0, a);
    spr(ctx, 'jay_deitada', mx - 96, gy + 20, 0.98, 0, a);
  }
  void camX;
}
