// ── Fase 3 — O PESO DO GATILHO ─────────────────────────────────────────────
// Base: capítulo 5 de "O Preço da Ordem". Desenho aprovado por Cris em
// 2026-12-18; núcleo e cenário aprovados no mesmo dia ("aprovado").
// Fase completa: abertura no tiroteio → negociação em Tamaré → tiroteio
// de cobertura controlando a JAY, alternando com o PALITO (rifle de
// alcance bem maior, porém lento; tecla C / botão TROCAR), com o PRATA
// seguindo atrás sem atirar → cena automática do Prata matando o Dente
// (único tiro dele na fase, como no livro) → fuga → interlúdio jogável do
// Kadu limpando o galpão (mira firme, sem tremor) → chegada do trio e o
// diálogo do plano duplo → libertação dos prisioneiros sem combate.
//
// Arquitetura igual à da fase 2: estado, update e render PRÓPRIOS, sem
// importar Game.tsx/render.ts/physics.ts. O Game.tsx só entra nos pontos
// mínimos (seleção no Modo História, atalho ?fase3=1, ramo de
// update/render com os assets reais injetados, sons por evento).
// Lógica pura testável com tsx/node, sem navegador.
//
// APRESENTAÇÃO (correção de 2026-12-18, após o Cris rejeitar a primeira
// versão — "isso aqui é outro jogo"): nada de cenário/personagem/HUD
// desenhados por código numa paleta própria. O cenário é o do livro
// (ruínas habitacionais de Tamaré: mato, ferrugem, concreto rachado e
// descascado) sob céu de entardecer pesado pedido pelo Cris para ESTA
// fase — as fases 1/2 seguem no fundo sombrio original. Prata e Jay usam os SPRITES
// REAIS das fases 1/2 nos tamanhos calibrados (idle 131px, corrida
// 160px), as coberturas são do local (pneus reaproveitados a pedido do
// Cris; muretas quebradas e bloco de concreto em SPRITES pixel art
// bem desenhados como os covers da Fase 2, pedido do Cris; muros e
// destroços das ruínas) e HUD/balão/cartões seguem os padrões da Fase 2. Personagens
// novos são DERIVADOS das folhas existentes com recolor que preserva a
// pele (mesma técnica do convidado online): inimigos/capanga da folha do
// guarda, Dente do guarda em roxo
// escuro com sobretudo desenhado atrás e o dente de ouro. O PALITO
// ganhou folhas próprias em 2026-12-18 (pedido do Cris, conforme o
// livro: magro e esbugalhado, olhos que não param, mãos de graxa,
// alicate/fios no cinto, colete remendado, rifle improvisado) no
// mesmo pixel art e tamanho do Prata/Jay. O KADU também ganhou folhas
// próprias em 2026-12-18 (pedido do Cris, conforme o livro: braços
// cruzados, cigarro artesanal no canto da boca, ex-força especial de
// olhar pesado, sentado sobre os três corpos limpando as mãos na
// calça); folha própria para o Dente fica para uma rodada seguinte.
//
// Regras do Cris aplicadas: cenas com linha do tempo nomeada, poses
// dedicadas, clarão de disparo, respiro/diálogo entre batidas, ordem causal
// (fala/mira antes do tiro, projétil sai da arma e acerta antes da reação),
// animações fluidas sem teleporte nem corte de câmera (reposicionamento só
// sob fade completo do flashback), personagens no tamanho de exibição do
// Prata/Jay (~130-160px), pés na linha do chão, opacos.

import type { Keys } from './types';
import { t } from './lang';
import { CANVAS_H, CANVAS_W, GROUND_Y } from './constants';

export type Fase3Act =
  | 'abertura'      // vinheta roteirizada no meio do tiroteio
  | 'negociacao'    // andar até o trio + cena da troca com o Dente
  | 'tiroteio'      // cobertura jogável
  | 'flash'         // flash do treino com o Kadu (sobre o tiroteio)
  | 'dente'         // cena automática: o Prata mata o Dente (único tiro dele)
  | 'fuga'          // silêncio + corrida para o beco
  | 'kadu'          // interlúdio jogável: Kadu limpa o galpão (mira firme)
  | 'chegada'       // trio encontra o Kadu; diálogo do plano duplo
  | 'libertacao'    // sem combate: distribuir e libertar
  | 'fim'           // cartão de fim de fase
  | 'gameover';

export type Fase3Event =
  | 'shot' | 'enemyShot' | 'jayShot' | 'hit' | 'playerHit' | 'grenade'
  | 'explosion' | 'estalo' | 'silence' | 'flash' | 'reload' | 'empty' | 'swap'
  | 'death' | 'finish';

export interface Fase3Input {
  keys: Keys;
  confirm: boolean; // Espaço/Enter (borda)
  esc: boolean;     // Esc (borda)
  reload: boolean;  // R (borda)
  swap: boolean;    // C / botão TROCAR (borda): alterna Jay ⇄ Palito
}

export type Fase3Action = 'none' | 'menu' | 'restart';

type Pose = 'stand' | 'crouch' | 'prone' | 'run' | 'aim' | 'aimCrouch' | 'dead' | 'fall' | 'sit' | 'reach';
type Kind = 'prata' | 'jay' | 'palito' | 'dente' | 'capanga' | 'inimigo' | 'kadu'
  | 'prisioneiro' | 'senhor' | 'menina' | 'crianca';

interface Actor {
  kind: Kind;
  x: number;
  feetY: number;
  face: 1 | -1;
  pose: Pose;
  anim: number;
  muzzle: number; // ms restantes do clarão
  flash: number;  // ms restantes do flash de dano
  scale?: number; // exibição proporcional (criança/menina menores)
  hue?: number;   // recolor das roupas (prisioneiros variados)
  lift?: number;  // 0..1 levantando do chão (criança)
  mag?: number;     // munição própria (Jay/Palito/Kadu jogáveis)
  reserve?: number;
}

interface Enemy extends Actor {
  id: number;
  hp: number;
  roof: boolean;
  phase: 'hide' | 'aim' | 'dead';
  timer: number;
  entered: boolean;
}

interface Bullet {
  x: number; y: number; tx: number; ty: number;
  speed: number;
  from: 'prata' | 'jay' | 'palito' | 'enemy' | 'dente' | 'kadu';
  enemyId: number; // alvo (tiros do trio) ou -1
  hitPlayer: boolean;
}

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }

interface Cover { x: number; w: number; h: number; kind: 'pneus' | 'muro' | 'mureta' | 'muretaLarga' | 'bloco' | 'destrocos' | 'caixote' | 'barris' | 'maquina' }

// Coberturas de Tamaré: pneus pixel art da Fase 2 (150×70, mantidos a
// pedido do Cris) e, no lugar das reaproveitadas, muretas quebradas e
// blocos de concreto das ruínas — mesmas posições e hitboxes de antes
// (120×120 e 190×83), só a identidade visual muda.
export const FASE3_COVERS: Cover[] = [
  { x: 280, w: 150, h: 70, kind: 'pneus' },
  { x: 500, w: 150, h: 76, kind: 'muro' },
  { x: 720, w: 120, h: 120, kind: 'mureta' },
  { x: 940, w: 150, h: 64, kind: 'destrocos' },
  { x: 1160, w: 150, h: 70, kind: 'pneus' },
  { x: 1380, w: 150, h: 76, kind: 'muro' },
  { x: 1600, w: 120, h: 120, kind: 'bloco' },
  { x: 1820, w: 150, h: 64, kind: 'destrocos' },
  { x: 2040, w: 190, h: 83, kind: 'muretaLarga' },
];

// Coberturas do galpão industrial (interlúdio do Kadu): caixotes,
// barris e máquinas enferrujadas, na mesma escala das coberturas de rua.
export const GALPAO_COVERS: Cover[] = [
  { x: 230, w: 150, h: 78, kind: 'caixote' },
  { x: 520, w: 130, h: 86, kind: 'barris' },
  { x: 810, w: 170, h: 92, kind: 'maquina' },
  { x: 1100, w: 150, h: 78, kind: 'caixote' },
  { x: 1390, w: 130, h: 86, kind: 'barris' },
  { x: 1660, w: 170, h: 92, kind: 'maquina' },
];

const WORLD_MIN = 90;
const WORLD_MAX = 2520;
const ROOF_Y = GROUND_Y - 148;

function actor(kind: Kind, x: number, feetY = GROUND_Y): Actor {
  return { kind, x, feetY, face: 1, pose: 'stand', anim: 0, muzzle: 0, flash: 0, mag: 6, reserve: 24 };
}

export interface Fase3State {
  act: Fase3Act;
  actT: number;          // segundos no ato atual
  time: number;
  camera: { x: number };
  shake: number;
  fade: number;          // 0..1 (desbotamento do flashback)
  fadeDir: 0 | 1 | -1;
  fadeNext: Fase3Act | null;
  prata: Actor;
  jay: Actor;
  palito: Actor;
  dente: Actor;
  capanga: Actor;
  kadu: Actor;
  enemies: Enemy[];
  bullets: Bullet[];
  particles: Particle[];
  hp: number;
  activeHero: 'jay' | 'palito'; // quem o jogador controla no tiroteio
  mag: number; // espelho da munição do herói ativo (HUD)
  reserve: number;
  reloading: number;     // segundos restantes
  shotCooldown: number;
  shotsFired: number;
  flashDone: boolean;
  tiroteioT: number;
  grenade: { x: number; y: number; tx: number; t: number; dur: number; sx: number; sy: number } | null;
  grenadeTimer: number;
  rearSpawned: boolean;
  wave2Spawned: boolean;
  invuln: number;
  dialogue: { who: string; text: string; until: number } | null;
  objective: string;
  beatsFired: Set<string>;
  // cena automática do Dente (sem controle do jogador)
  triggerHeld: boolean;
  denteShotFired: boolean;
  prataShots: number;    // tiros do Prata na fase (só o do Dente: deve ser 1)
  silenceT: number;
  checkpoint: 'tiroteio' | 'dente' | 'kadu';
  rngState: number;
  endStats: { shots: number; hits: number };
  hits: number;
  // segunda metade: galpão, prisioneiros e libertação
  prisoners: Actor[];
  senhor: Actor;
  menina: Actor;
  crianca: Actor;
  kaduDone: boolean;      // galpão limpo → cena de sentar nos corpos
  kaduSitT: number;       // relógio da cena final do interlúdio
  kaduSeatedT: number;    // tempo já sentado sobre os corpos
  liberStep: number;      // próxima interação da libertação (0..5)
  interactT: number;      // trava de movimento durante uma interação
  childLift: number;      // 0..1 criança levantando com a mão do Prata
  freedCount: number;     // prisioneiros alcançados na libertação
}

function rng(s: Fase3State): number {
  // mulberry32 — determinístico p/ simulação reproduzível
  s.rngState = (s.rngState + 0x6d2b79f5) | 0;
  let t = s.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function makeEnemy(id: number, x: number, hp: number, roof = false): Enemy {
  return {
    ...actor('inimigo', x, roof ? ROOF_Y : GROUND_Y),
    face: -1, pose: 'crouch', id, hp, roof,
    phase: 'hide', timer: 1 + id * 0.37, entered: false,
  };
}

// Prisioneiros do galpão: grupos sentados no cativeiro (direita do
// galpão), roupas variadas por recolor, mesmo tamanho dos demais.
function makePrisoners(): Actor[] {
  // três baias do cativeiro ao longo do galpão (comida, água, rádios)
  const spots: { x: number; hue: number }[] = [
    { x: 690, hue: 210 }, { x: 765, hue: 350 },
    { x: 1190, hue: 45 }, { x: 1265, hue: 150 },
    { x: 1690, hue: 275 }, { x: 1765, hue: 20 },
  ];
  return spots.map((p) => {
    const a = actor('prisioneiro', p.x);
    a.face = -1; a.pose = 'sit'; a.hue = p.hue;
    return a;
  });
}

export function createFase3State(skipAbertura = false): Fase3State {
  const s: Fase3State = {
    act: 'abertura', actT: 0, time: 0,
    camera: { x: 150 }, shake: 0,
    fade: 0, fadeDir: 0, fadeNext: null,
    prata: actor('prata', 565), jay: actor('jay', 445), palito: actor('palito', 280),
    dente: actor('dente', 980), capanga: actor('capanga', 905), kadu: actor('kadu', 0),
    enemies: [], bullets: [], particles: [],
    hp: 100, activeHero: 'jay', mag: 6, reserve: 36, reloading: 0, shotCooldown: 0,
    shotsFired: 0, flashDone: false, tiroteioT: 0,
    grenade: null, grenadeTimer: 10,
    rearSpawned: false, wave2Spawned: false,
    invuln: 0, dialogue: null, objective: '', beatsFired: new Set(),
    triggerHeld: false, denteShotFired: false, prataShots: 0,
    silenceT: 0, checkpoint: 'tiroteio', rngState: 1234567,
    endStats: { shots: 0, hits: 0 }, hits: 0,
    prisoners: makePrisoners(),
    senhor: { ...actor('senhor', 1935), face: -1, pose: 'sit', hue: 220 },
    menina: { ...actor('menina', 2200), face: -1, pose: 'sit', scale: 0.78, hue: 320 },
    crianca: { ...actor('crianca', 2410), face: -1, pose: 'sit', scale: 0.6, hue: 55 },
    kaduDone: false, kaduSitT: 0, kaduSeatedT: 0,
    liberStep: 0, interactT: 0, childLift: 0, freedCount: 0,
  };
  s.prata.pose = 'aimCrouch'; s.prata.face = 1;
  s.jay.pose = 'aimCrouch'; s.jay.face = 1;
  s.palito.pose = 'prone'; s.palito.face = 1;
  s.dente.face = -1; s.capanga.face = -1;
  s.jay.mag = 6; s.jay.reserve = 36;
  s.palito.mag = 5; s.palito.reserve = 25;
  s.kadu.mag = 6; s.kadu.reserve = 24;
  if (skipAbertura) setupNegociacao(s);
  return s;
}

function say(s: Fase3State, who: string, text: string, dur = 3.2): void {
  s.dialogue = { who, text, until: s.time + dur };
}

function dust(s: Fase3State, x: number, y: number, n: number, color = '#9a8f7d'): void {
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x, y, vx: (rng(s) - 0.5) * 160, vy: -rng(s) * 130,
      life: 0.5 + rng(s) * 0.8, color, size: 2 + rng(s) * 4,
    });
  }
}

function fireBullet(
  s: Fase3State, from: Bullet['from'], sx: number, sy: number,
  tx: number, ty: number, enemyId = -1, hitPlayer = false,
): void {
  s.bullets.push({ x: sx, y: sy, tx, ty, speed: 950, from, enemyId, hitPlayer });
}

// Boca da arma de um ator (origem medida do clarão/projétil)
function muzzleOf(a: Actor): { x: number; y: number } {
  // Origem medida nos sprites de exibição: pistola do Prata/Jay ~52px à
  // frente e 92px acima dos pés; rifle deitado do Palito ~70px à frente.
  // Palito (folhas próprias, proporção adulta/caricatura do Prata/Jay):
  // ponta do cano medida nos sprites — deitado +88px/30px acima dos
  // pés; em pé mirando +72px/87px (cabeça ampliada p/ casar com a Jay).
  if (a.pose === 'prone') return { x: a.x + a.face * 88, y: a.feetY - 30 };
  if (a.kind === 'palito') return { x: a.x + a.face * 72, y: a.feetY - 87 }; // rifle
  // Kadu (folhas próprias): ponta da pistola medida no sprite de mira
  if (a.kind === 'kadu') return { x: a.x + a.face * 52, y: a.feetY - 92 };
  const h = a.pose === 'crouch' || a.pose === 'aimCrouch' ? 72 : 84;
  return { x: a.x + a.face * 54, y: a.feetY - h };
}
function chestOf(a: Actor): { x: number; y: number } {
  const h = a.pose === 'prone' ? 22 : a.pose === 'crouch' || a.pose === 'aimCrouch' ? 68 : 86;
  return { x: a.x, y: a.feetY - h };
}

// Anda/correr fluido até um x (sem teleporte); retorna true se chegou.
function moveToward(a: Actor, tx: number, speed: number, dt: number): boolean {
  const dx = tx - a.x;
  if (Math.abs(dx) < 3) { a.x = tx; return true; }
  a.face = dx > 0 ? 1 : -1;
  a.pose = 'run';
  a.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  a.anim += dt * speed * 0.041; // pernas casadas com o chão (32,5px/quadro, como na Fase 1)
  return false;
}

function beat(s: Fase3State, name: string, at: number, fn: () => void): void {
  if (s.actT >= at && !s.beatsFired.has(name)) {
    s.beatsFired.add(name);
    fn();
  }
}

function setAct(s: Fase3State, act: Fase3Act): void {
  s.act = act;
  s.actT = 0;
  s.beatsFired = new Set();
}

// ── Montagens de ato (posições só mudam sob fade completo ou no início) ────
function setupNegociacao(s: Fase3State): void {
  setAct(s, 'negociacao');
  s.prata = actor('prata', 150); s.prata.face = 1;
  s.jay = actor('jay', 590); s.jay.face = -1;
  s.palito = actor('palito', 470); s.palito.face = -1;
  s.dente = actor('dente', 1010); s.dente.face = -1;
  s.capanga = actor('capanga', 915); s.capanga.face = -1;
  s.enemies = []; s.bullets = []; s.grenade = null;
  s.objective = 'Ruínas de Tamaré — algumas horas antes. Vá até a Jay e o Palito (← →)';
  s.camera.x = 60;
}

function setupTiroteio(s: Fase3State, fromCheckpoint = false): void {
  setAct(s, 'tiroteio');
  s.checkpoint = 'tiroteio';
  s.hp = 100; s.activeHero = 'jay';
  s.jay.mag = 6; s.jay.reserve = Math.max(s.jay.reserve ?? 0, 30);
  s.palito.mag = 5; s.palito.reserve = Math.max(s.palito.reserve ?? 0, 20);
  s.mag = s.jay.mag; s.reserve = s.jay.reserve;
  s.reloading = 0; s.shotCooldown = 0; s.grenade = null; s.grenadeTimer = 10;
  s.tiroteioT = 0; s.invuln = 1;
  s.rearSpawned = false; s.wave2Spawned = false;
  s.triggerHeld = true; // Espaço segurado da cena não vira tiro
  // Dente fora de cena até o confronto (na vinda da negociação ele
  // recuou para x=1260, fora da janela da câmera; sem isto ficava
  // parado em pose de corrida no meio do tiroteio, ao lado do 1º guarda)
  s.dente.x = 2400;
  if (fromCheckpoint) {
    // Jay ativa no muro, Prata agachado nos pneus atrás dela,
    // Palito deitado com o rifle na cobertura anterior
    s.jay.x = 565; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = 355; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = 280; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 200;
  }
  s.capanga.x = 890; s.capanga.pose = 'dead'; s.capanga.face = -1;
  s.enemies = [
    makeEnemy(1, 1210, 3),
    makeEnemy(2, 1445, 3),
    makeEnemy(3, 1760, 2, true),
    makeEnemy(4, 1885, 3),
    // Atirador longe no prédio desmoronado: trava o avanço além do beco
    // e só o rifle do Palito alcança daqui (a pistola da Jay, não).
    makeEnemy(8, 2140, 2, true),
  ];
  s.enemies.forEach((e) => { e.entered = true; });
  s.objective = 'Jay: avance → entre coberturas · ↓ protege · Z atira · C troca p/ Palito (rifle longe, lento)';
}

// Cena automática do Dente: sai o controle do jogador. Marcas calculadas
// a partir de onde o trio está (sem teleporte): Dente à frente, Prata
// diante dele, Jay/Palito contidos atrás, vendo de longe (livro).
function setupDente(s: Fase3State): void {
  setAct(s, 'dente');
  s.checkpoint = 'dente';
  s.denteShotFired = false;
  s.grenade = null; s.bullets = [];
  s.dente.x = 2300; // depois da caçamba, corpo inteiro visível no duelo
  s.dente.feetY = GROUND_Y;
  s.dente.pose = 'stand';
  s.dente.face = -1;
  s.objective = '';
}

// Interlúdio do Kadu: mesmo galpão, mesma cobertura — mira firme.
// Três guardas restantes (três já estão na pilha onde ele vai sentar);
// trecho mais rápido e limpo que o tiroteio do trio, sem granada.
function setupKadu(s: Fase3State): void {
  setAct(s, 'kadu');
  s.checkpoint = 'kadu';
  s.hp = 100; s.kadu.mag = 6; s.kadu.reserve = Math.max(s.kadu.reserve ?? 0, 24);
  s.mag = 6; s.reserve = s.kadu.reserve;
  s.reloading = 0; s.grenade = null; s.invuln = 1;
  s.kaduDone = false; s.kaduSitT = 0; s.kaduSeatedT = 0;
  s.triggerHeld = true;
  s.kadu = actor('kadu', 272); // atrás do caixote (centro 305)
  s.kadu.pose = 'crouch'; s.kadu.face = 1;
  s.prisoners = makePrisoners();
  s.senhor = { ...actor('senhor', 1935), face: -1, pose: 'sit', hue: 220 };
  s.menina = { ...actor('menina', 2200), face: -1, pose: 'sit', scale: 0.78, hue: 320 };
  s.crianca = { ...actor('crianca', 2410), face: -1, pose: 'sit', scale: 0.6, hue: 55 };
  s.enemies = [
    makeEnemy(21, 880, 2),
    makeEnemy(22, 1250, 2),
    makeEnemy(23, 1620, 3),
  ];
  s.enemies.forEach((e) => { e.entered = true; e.timer += 0.8; });
  s.bullets = [];
  s.objective = 'Enquanto isso, no galpão… Kadu: limpe o galpão · ↓ cobertura · Z atira';
  s.camera.x = 60;
}

// Chegada: trio entra pelo portão e encontra o Kadu sentado nos corpos.
function setupChegada(s: Fase3State): void {
  setAct(s, 'chegada');
  s.enemies = []; s.bullets = []; s.grenade = null;
  s.kadu.x = 2050; s.kadu.pose = 'sit'; s.kadu.face = -1;
  s.prata = actor('prata', 1610); s.prata.face = 1;
  s.jay = actor('jay', 1520); s.jay.face = 1;
  s.palito = actor('palito', 1430); s.palito.face = 1;
  s.objective = '';
  s.camera.x = 1200;
}

// Libertação: Prata anda pelo galpão; Jay/Palito/Kadu ajudam ao fundo.
function setupLibertacao(s: Fase3State): void {
  // sob fade: o trio já se espalhou pelo núcleo de cativeiro (livro) e o
  // Prata começa a distribuição pela entrada do galpão, da esquerda p/ direita
  setAct(s, 'libertacao');
  s.liberStep = 0; s.interactT = 0; s.childLift = 0; s.freedCount = 0;
  s.prata = actor('prata', 260); s.prata.face = 1;
  s.jay = actor('jay', 1130); s.jay.face = 1; s.jay.pose = 'crouch';
  s.palito = actor('palito', 1630); s.palito.face = 1; s.palito.pose = 'crouch';
  s.kadu = actor('kadu', 1855); s.kadu.face = 1; s.kadu.pose = 'crouch';
  s.camera.x = 40;
  s.objective = 'Distribua comida ao primeiro grupo (→)';
}

// Atalho de teste: ?fase3=1&act=tiroteio|dente|kadu|libertacao
export function debugWarpFase3(s: Fase3State, act: string): void {
  if (act === 'negociacao') { setupNegociacao(s); return; }
  if (act === 'tiroteio') { setupTiroteio(s, true); return; }
  if (act === 'dente') {
    setupTiroteio(s, true);
    s.enemies = [];
    s.flashDone = true;
    s.prata.x = 1830; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.jay.x = 1620; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.palito.x = 1480; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 1350;
    setupDente(s);
    return;
  }
  if (act === 'kadu') { setupKadu(s); return; }
  if (act === 'chegada') { setupKadu(s); s.enemies = []; setupChegada(s); return; }
  if (act === 'libertacao') { setupKadu(s); s.enemies = []; setupLibertacao(s); }
}

// ── Update ─────────────────────────────────────────────────────────────────
export function activeActor(s: Fase3State): Actor {
  return s.activeHero === 'jay' ? s.jay : s.palito;
}

export function updateFase3(
  s: Fase3State, input: Fase3Input, dtRaw: number,
): { action: Fase3Action; events: Fase3Event[] } {
  const events: Fase3Event[] = [];
  const dt = Math.min(dtRaw, 0.05);
  s.time += dt;
  s.actT += dt;
  s.shake = Math.max(0, s.shake - dt * 26);
  s.invuln = Math.max(0, s.invuln - dt);
  for (const a of [s.prata, s.jay, s.palito, s.dente, s.capanga, s.kadu, ...s.enemies]) {
    a.muzzle = Math.max(0, a.muzzle - dt * 1000);
    a.flash = Math.max(0, a.flash - dt * 1000);
  }
  if (s.dialogue && s.time > s.dialogue.until) s.dialogue = null;

  // Fade do flashback: troca de ato só com a tela totalmente desbotada
  if (s.fadeDir === 1) {
    s.fade = Math.min(1, s.fade + dt * 1.4);
    if (s.fade >= 1 && s.fadeNext) {
      const next = s.fadeNext;
      s.fadeNext = null; s.fadeDir = -1;
      if (next === 'negociacao') setupNegociacao(s);
      else if (next === 'kadu') setupKadu(s);
      else if (next === 'chegada') setupChegada(s);
      else if (next === 'libertacao') setupLibertacao(s);
    }
  } else if (s.fadeDir === -1) {
    s.fade = Math.max(0, s.fade - dt * 1.1);
    if (s.fade <= 0) s.fadeDir = 0;
  }

  if (input.esc && s.act !== 'fim') return { action: 'menu', events };

  switch (s.act) {
    case 'abertura': updateAbertura(s, input, dt, events); break;
    case 'negociacao': updateNegociacao(s, input, dt, events); break;
    case 'tiroteio': updateTiroteio(s, input, dt, events); break;
    case 'flash': updateFlash(s, dt, events); break;
    case 'dente': updateDente(s, input, dt, events); break;
    case 'fuga': updateFuga(s, dt, events); break;
    case 'kadu': updateKadu(s, input, dt, events); break;
    case 'chegada': updateChegada(s, input, dt, events); break;
    case 'libertacao': updateLibertacao(s, input, dt, events); break;
    case 'fim':
      if (input.confirm) return { action: 'menu', events };
      if (input.reload) return { action: 'restart', events };
      break;
    case 'gameover':
      if (input.confirm || input.reload) {
        if (s.checkpoint === 'kadu') {
          setupKadu(s);
        } else if (s.checkpoint === 'dente') {
          s.hp = 100;
          setupDente(s); // cena automática de novo, do início
        } else {
          setupTiroteio(s, true);
        }
      }
      break;
  }

  updateBullets(s, dt, events);
  // partículas
  for (const p of s.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);

  // Câmera: segue quem importa no ato com o movimento normal (sem corte);
  // na troca Jay⇄Palito ela desliza até o novo ativo, nunca corta.
  const focus = s.act === 'abertura' ? 490
    : s.act === 'kadu' ? s.kadu.x
    : s.act === 'chegada' ? 1830
    : s.act === 'tiroteio' || s.act === 'flash' ? activeActor(s).x
    : s.act === 'dente' ? s.prata.x - 30
    : s.prata.x;
  const target = Math.max(0, Math.min(WORLD_MAX - CANVAS_W, focus - CANVAS_W * 0.40));
  const camStep = (target - s.camera.x) * Math.min(1, dt * 3.2);
  s.camera.x += Math.max(-1050 * dt, Math.min(1050 * dt, camStep));
  return { action: 'none', events };
}

// Abertura: linha do tempo nomeada (vinheta do livro, ~9s, pulável)
function updateAbertura(s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[]): void {
  const t = s.actT;
  // tiros inimigos cortando o ar (tracers sobre as coberturas)
  if (t > 0.4 && t < 7.6 && rng(s) < dt * 2.2) {
    events.push('enemyShot');
    fireBullet(s, 'enemy', 1150, GROUND_Y - 95, 400 + rng(s) * 200, GROUND_Y - 100);
  }
  beat(s, 'se-liga', 0.7, () => say(s, 'Jay', 'Se liga, Prata! Ninguém aqui vai te salvar de novo, não!', 3));
  beat(s, 'granada-vem', 3.4, () => {
    s.grenade = { x: 980, y: GROUND_Y - 110, tx: 575, t: 0, dur: 1.15, sx: 980, sy: GROUND_Y - 110 };
    events.push('grenade');
  });
  beat(s, 'pastel', 4.9, () => say(s, 'Palito', 'Alguém me lembra por que eu não virei vendedor de pastel?!', 3));
  beat(s, 'jay-mira', 6.2, () => { s.jay.pose = 'aim'; });
  beat(s, 'jay-atira', 6.75, () => {
    // Jay acerta o capacete do atirador no prédio desmoronado
    const m = muzzleOf(s.jay);
    s.jay.muzzle = 90;
    events.push('jayShot');
    fireBullet(s, 'jay', m.x, m.y, 1120, ROOF_Y - 98);
  });
  beat(s, 'eco', 7.5, () => {
    s.jay.pose = 'aimCrouch';
    s.palito.face = -1; // cobre a retaguarda
    say(s, 'Jay', 'Eco, cobre a retaguarda!', 2.4);
  });
  beat(s, 'desbota', 8.6, () => {
    say(s, '', 'O mundo desbotou… algumas horas antes.', 2.6);
    s.fadeDir = 1; s.fadeNext = 'negociacao';
  });
  updateGrenade(s, dt, events, false);
  if (input.confirm && t > 1 && s.fadeDir === 0) {
    s.fadeDir = 1; s.fadeNext = 'negociacao';
  }
}

// Negociação: andar livre até o trio, depois cena roteirizada
function updateNegociacao(s: Fase3State, input: Fase3Input, dtRaw: number, events: Fase3Event[]): void {
  const scripted = s.beatsFired.has('cena-inicio');
  const dt = dtRaw; // cena no tempo nominal; Espaço é tiro, não acelera
  if (!scripted) {
    const dir = (input.keys.right ? 1 : 0) - (input.keys.left ? 1 : 0);
    if (dir !== 0) {
      s.prata.face = dir as 1 | -1;
      s.prata.pose = 'run';
      s.prata.x = Math.max(WORLD_MIN, Math.min(405, s.prata.x + dir * 185 * dt));
      s.prata.anim += dt * 185 * 0.041; // pernas casadas com o chão
    } else if (s.prata.pose === 'run') s.prata.pose = 'stand';
    if (s.prata.x >= 400) {
      s.beatsFired.add('cena-inicio');
      s.actT = 0; // relógio da cena
      s.objective = '';
      say(s, 'Jay', 'Fica atrás de mim, Prata. E não fala nada.', 2.8);
    }
    return;
  }

  const t = s.actT;
  // trio anda até as marcas diante do Dente (fluido, a partir de onde estão)
  if (t < 3.4) {
    moveToward(s.jay, 700, 150, dt);
    moveToward(s.prata, 620, 150, dt);
    moveToward(s.palito, 500, 150, dt);
  }
  beat(s, 'marcas', 3.4, () => {
    s.jay.pose = 'stand'; s.jay.face = 1;
    s.prata.pose = 'stand'; s.prata.face = 1;
    s.palito.pose = 'stand'; s.palito.face = 1;
    say(s, 'Dente', 'Então é isso, moça Jay… Trouxe o combinado, foi?', 3.4);
  });
  beat(s, 'mochila', 5.2, () => {
    // Jay apresenta a mochila; capanga vem conferir
    moveToward(s.capanga, 890, 130, 0.016);
    say(s, 'Jay', 'Remédios. Como combinado. Solta o pessoal.', 3);
  });
  if (t >= 5.2 && t < 7) moveToward(s.capanga, 890, 130, dt);
  beat(s, 'confere', 7.0, () => { s.capanga.pose = 'crouch'; });
  beat(s, 'cigarro', 7.6, () => {
    say(s, 'Dente', 'Seu amigo novo aí tem cara de quem ainda pede desculpa antes de atirar…', 3.6);
  });
  beat(s, 'vencido', 11.2, () => {
    s.capanga.pose = 'stand'; s.capanga.face = 1; // franze a testa p/ o Dente
    say(s, 'Dente', 'Remédio vencido é que nem promessa de político… por dentro só tem veneno.', 3.8);
  });
  beat(s, 'estalo', 15.2, () => {
    s.dialogue = null;
    events.push('estalo');
  });
  beat(s, 'jay-saca', 15.65, () => { s.jay.pose = 'aim'; s.jay.face = 1; });
  beat(s, 'jay-mata-capanga', 16.05, () => {
    const m = muzzleOf(s.jay);
    s.jay.muzzle = 90;
    events.push('jayShot');
    // projétil viaja e só então o capanga cai (ordem causal)
    fireBullet(s, 'jay', m.x, m.y, s.capanga.x, s.capanga.feetY - 86, -2);
  });
  beat(s, 'tudo-desaba', 16.9, () => {
    say(s, 'Palito', 'MERDA! Cobertura, cobertura!', 2.2);
    s.dente.face = 1; // Dente recua para trás do muro
  });
  if (t >= 16.9 && t < 19.5) moveToward(s.dente, 1260, 235, dt);
  // trio corre para as coberturas; inimigos tomam posição à direita
  if (t >= 17.1) {
    moveToward(s.jay, 565, 285, dt);
    moveToward(s.prata, 355, 265, dt);
    moveToward(s.palito, 280, 285, dt);
  }
  beat(s, 'posicoes', 19.0, () => {
    s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.pose = 'prone'; s.palito.face = 1;
    setupTiroteio(s);
    say(s, 'Jay', 'Prata, fica atrás de mim e não levanta! Palito, o rifle cobre longe!', 3.4);
  });
}

export function activeCovers(s: Fase3State): Cover[] {
  return s.act === 'kadu' || s.act === 'chegada' || s.act === 'libertacao' || s.act === 'fim'
    || (s.act === 'gameover' && s.checkpoint === 'kadu')
    ? GALPAO_COVERS : FASE3_COVERS;
}

export function inGalpao(s: Fase3State): boolean {
  return activeCovers(s) === GALPAO_COVERS;
}

// Cobertura entre o atirador e o herói (protege agachado)
export function coverProtects(s: Fase3State, fromX: number, who: Actor = s.prata): boolean {
  if (who.pose !== 'crouch' && who.pose !== 'aimCrouch' && who.pose !== 'prone') return false;
  return activeCovers(s).some((c) => {
    const cx = c.x + c.w / 2;
    const between = (cx - who.x) * (fromX - who.x) > 0;
    return between && Math.abs(cx - who.x) < 88;
  });
}

function damagePlayer(s: Fase3State, dmg: number, events: Fase3Event[], who: Actor = s.prata): void {
  if (s.invuln > 0 || s.act === 'gameover') return;
  s.hp -= dmg;
  who.flash = 160;
  s.invuln = 0.55;
  s.shake = Math.max(s.shake, 5);
  events.push('playerHit');
  if (s.hp <= 0) {
    s.hp = 0;
    who.pose = 'dead';
    setAct(s, 'gameover');
    events.push('death');
  }
}

// Perfis jogáveis: Jay ágil e precisa de perto; Palito lento, mas o
// rifle improvisado alcança MUITO mais longe (e atira deitado); Kadu
// firme e eficiente no galpão. O Prata NÃO é jogável no tiroteio.
const HERO_PROFILE = {
  jay:    { speed: 245, crouchSpeed: 95,  range: 560,  magSize: 6, reloadTime: 1.1, cooldown: 0.30 },
  palito: { speed: 150, crouchSpeed: 55,  range: 1280, magSize: 5, reloadTime: 2.2, cooldown: 0.90 },
  kadu:   { speed: 240, crouchSpeed: 95,  range: 640,  magSize: 6, reloadTime: 1.3, cooldown: 0.34 },
} as const;

function syncAmmoHud(s: Fase3State, p: Actor): void {
  s.mag = p.mag ?? 0;
  s.reserve = p.reserve ?? 0;
}

// Movimento + recarga + tiro do herói jogável (Jay/Palito no tiroteio,
// Kadu no galpão). Jay agachada não atira; Palito deitado atira o rifle.
function updateHeroCombat(
  s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[], p: Actor, maxX: number,
): void {
  const prof = HERO_PROFILE[p.kind as keyof typeof HERO_PROFILE];
  const crouching = input.keys.down;
  const dir = (input.keys.right ? 1 : 0) - (input.keys.left ? 1 : 0);
  p.mag = p.mag ?? prof.magSize;
  p.reserve = p.reserve ?? 24;

  // movimento (agachado/deitado anda devagar; em pé corre entre coberturas)
  if (dir !== 0) {
    p.face = dir as 1 | -1;
    p.x = Math.max(WORLD_MIN, Math.min(maxX, p.x + dir * (crouching ? prof.crouchSpeed : prof.speed) * dt));
    p.pose = crouching ? (p.kind === 'palito' ? 'prone' : 'crouch') : 'run';
    p.anim += dt * (crouching ? prof.crouchSpeed : prof.speed) * 0.041; // pernas casadas com o chão
  } else if (crouching) {
    p.pose = p.kind === 'palito' ? 'prone' : 'crouch';
  } else {
    p.pose = s.shotCooldown > 0.12 ? 'aim' : 'stand';
  }
  if (!crouching && dir === 0 && input.keys.up) p.pose = 'aim';

  // recarga (munição própria de cada herói)
  s.shotCooldown = Math.max(0, s.shotCooldown - dt);
  if (s.reloading > 0) {
    s.reloading -= dt;
    if (s.reloading <= 0) {
      const take = Math.min(prof.magSize - p.mag, p.reserve);
      p.mag += take; p.reserve -= take;
    }
  } else if (input.reload && p.mag < prof.magSize && p.reserve > 0) {
    s.reloading = prof.reloadTime;
    events.push('reload');
  }

  // atirar (Z ou Espaço; Jay/Kadu só em pé, Palito também deitado)
  const trigger = input.keys.z || input.keys.space;
  const canShootPose = !crouching || p.kind === 'palito';
  if (trigger && !s.triggerHeld && s.shotCooldown <= 0 && s.reloading <= 0) {
    if (!canShootPose) {
      say(s, '', 'Solte ↓ para levantar e atirar.', 1.4);
    } else if (p.mag <= 0) {
      events.push('empty');
      if (p.reserve > 0) { s.reloading = prof.reloadTime; events.push('reload'); }
      else {
        // sem softlock: carregador reserva de quem está ao lado
        p.reserve = 12;
        if (p.kind === 'jay') say(s, 'Palito', 'Jay! Carregador! Não desperdiça!', 2.4);
        else if (p.kind === 'palito') say(s, 'Jay', 'Eco! Munição! Faz valer o rifle!', 2.4);
        s.reloading = prof.reloadTime;
      }
    } else {
      playerShoot(s, events, p);
    }
  }
  s.triggerHeld = trigger;
  syncAmmoHud(s, p);
}

function updateTiroteio(s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[]): void {
  s.tiroteioT += dt;

  // Troca Jay ⇄ Palito a qualquer momento (C / botão TROCAR).
  // Quem sai fica protegido onde foi deixado e NÃO atira sozinho —
  // a troca tem que importar.
  if (input.swap) {
    const out = activeActor(s);
    out.pose = out.kind === 'palito' ? 'prone' : 'aimCrouch';
    out.face = 1;
    s.activeHero = s.activeHero === 'jay' ? 'palito' : 'jay';
    const inc = activeActor(s);
    inc.pose = input.keys.down ? (inc.kind === 'palito' ? 'prone' : 'crouch') : 'stand';
    s.reloading = 0;
    s.shotCooldown = Math.max(s.shotCooldown, 0.18);
    s.triggerHeld = true; // o toque da troca não vira tiro
    syncAmmoHud(s, inc);
    events.push('swap');
    s.objective = inc.kind === 'jay'
      ? 'Jay: avance → entre coberturas · ↓ protege · Z atira · C troca p/ Palito (rifle longe, lento)'
      : 'Palito: rifle longe e lento · ↓ deitado atira · C troca p/ Jay';
    say(s, inc.kind === 'jay' ? 'Jay' : 'Palito',
      inc.kind === 'jay' ? 'Comigo! Perto e rápido!' : 'Eco na mira… longe, mas certeiro.', 1.8);
  }
  const p = activeActor(s);
  const inactive = s.activeHero === 'jay' ? s.palito : s.jay;
  inactive.pose = inactive.kind === 'palito' ? 'prone' : 'aimCrouch';
  inactive.face = 1;

  // O atirador longe do prédio desmoronado trava o avanço do beco:
  // só o rifle do Palito alcança ele daqui.
  const farSniper = s.enemies.find((e) => e.id === 8 && e.phase !== 'dead');
  const maxX = farSniper ? 1520 : 2180;
  if (farSniper && p.x >= maxX - 4 && input.keys.right && s.tiroteioT > 2) {
    say(s, 'Jay', 'O do prédio trava o beco! Só o rifle do Palito alcança — troca (C)!', 2.4);
  }
  updateHeroCombat(s, input, dt, events, p, maxX);
  updatePrataFollow(s, dt);

  // flash da memória do Prata (pensamento dele atrás da cobertura):
  // pelo relógio ou se o trio estiver apanhando — sem mira do jogador.
  if (!s.flashDone && (s.tiroteioT > 20 || s.hp <= 55)) {
    s.flashDone = true;
    setAct(s, 'flash');
    events.push('flash');
    return;
  }

  updateEnemies(s, dt, events, p);

  // granada telegrafada obriga o herói ativo a trocar de cobertura
  s.grenadeTimer -= dt;
  if (s.grenadeTimer <= 0 && !s.grenade) {
    const thrower = s.enemies.find((e) => e.phase !== 'dead' && !e.roof && Math.abs(e.x - p.x) < 720);
    if (thrower) {
      s.grenade = {
        x: thrower.x, y: thrower.feetY - 100, tx: p.x, t: 0, dur: 1.55,
        sx: thrower.x, sy: thrower.feetY - 100,
      };
      s.grenadeTimer = 13;
      events.push('grenade');
      say(s, p.kind === 'palito' ? 'Jay' : 'Palito',
        p.kind === 'jay' ? 'GRANADA! Sai daí, Jay!' : 'GRANADA! Eco, se mexe!', 1.8);
    } else s.grenadeTimer = 3;
  }
  updateGrenade(s, dt, events, true);

  // retaguarda: um capanga tenta flanquear pela esquerda
  if (!s.rearSpawned && s.tiroteioT > 14) {
    s.rearSpawned = true;
    const rear = makeEnemy(9, 30, 2);
    rear.face = 1; rear.entered = true; rear.pose = 'run';
    s.enemies.push(rear);
    say(s, 'Palito', 'Retaguarda! Alguém vira pra trás!', 2.4);
  }
  // segunda leva quando dois caem
  const deadCount = s.enemies.filter((e) => e.phase === 'dead').length;
  if (!s.wave2Spawned && deadCount >= 2) {
    s.wave2Spawned = true;
    const a = makeEnemy(6, 1665, 3); a.entered = true;
    const b = makeEnemy(7, 2105, 3); b.entered = true;
    s.enemies.push(a, b);
    say(s, 'Jay', 'Mais dois vindo! Não levanta à toa!', 2.6);
  }

  // fim do tiroteio: avançar até o fim do beco (Prata junto) → Dente
  const alive = s.enemies.some((e) => e.phase !== 'dead');
  if (!alive && s.wave2Spawned) {
    s.objective = 'Beco limpo. Avance → até o fim, com o Prata atrás';
    if (p.x >= 1930 && s.prata.x >= p.x - 460) {
      setupDente(s);
      say(s, '', 'O tiroteio parou. Passos lentos do outro lado da parede…', 3);
    }
  }
}

// Prata companheiro: segue o herói ativo de cobertura em cobertura,
// agachado e tremendo, NUNCA atirando. Não cruza granada, não passa do
// ativo, espera protegido se o jogador disparar e alcança depois —
// sem teleporte e sem travar o avanço.
function updatePrataFollow(s: Fase3State, dt: number): void {
  const prata = s.prata;
  prata.face = 1;
  // cobertura alvo: a mais avançada atrás da linha de frente do trio
  // (ao trocar p/ quem ficou atrás, ele não recua atravessando o ativo)
  const limit = Math.max(s.jay.x, s.palito.x) - 130;
  let target = Math.min(limit, 355);
  for (const c of FASE3_COVERS) {
    const cx = c.x + c.w / 2;
    if (cx <= limit) target = cx;
  }
  target = Math.max(180, target);
  // granada caindo perto: não atravessa a zona da explosão
  if (s.grenade && Math.abs(prata.x - s.grenade.tx) < 150) {
    const away = prata.x < s.grenade.tx ? s.grenade.tx - 190 : s.grenade.tx + 190;
    target = Math.max(180, Math.min(limit, away));
  }
  const dist = Math.abs(target - prata.x);
  if (dist > 14) {
    // longe demais (jogador disparou): corre mais para alcançar,
    // mas sempre a pé, visível, sem teleporte
    const speed = dist > 620 ? 330 : 258;
    moveToward(prata, target, speed, dt);
  } else {
    prata.pose = 'crouch';
    prata.anim += dt * 26; // tremor de quem está se escondendo
  }
}

function playerShoot(s: Fase3State, events: Fase3Event[], p: Actor): void {
  const prof = HERO_PROFILE[p.kind as keyof typeof HERO_PROFILE];
  // alvo: inimigo vivo mais próximo dentro do alcance da arma
  const inRange = s.enemies.filter((e) => e.phase !== 'dead' && Math.abs(e.x - p.x) <= prof.range);
  if (inRange.length === 0) {
    const far = s.enemies.some((e) => e.phase !== 'dead' && Math.abs(e.x - p.x) <= 1500);
    if (far && p.kind === 'jay') {
      say(s, 'Jay', 'Longe demais pra minha pistola… troca pro Palito (C), o rifle alcança!', 2.4);
    } else {
      say(s, '', 'Nenhum alvo à vista — avance entre as coberturas (→).', 1.6);
    }
    return;
  }
  inRange.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
  const target = inRange[0];
  p.face = target.x >= p.x ? 1 : -1;
  if (p.pose !== 'prone') p.pose = 'aim';
  p.mag = (p.mag ?? prof.magSize) - 1;
  // estatísticas só de Jay+Palito (o Prata não atira no tiroteio;
  // o tiro dele no Dente é cena e não entra na conta)
  if (p.kind === 'jay' || p.kind === 'palito') s.shotsFired += 1;
  s.shotCooldown = prof.cooldown;
  p.muzzle = 90;
  events.push(p.kind === 'jay' ? 'jayShot' : 'shot');
  const m = muzzleOf(p);
  const chest = chestOf(target);
  // mira firme dos dois (Jay precisa de perto, Palito certeiro de longe);
  // alvo agachado longe às vezes escapa do primeiro tiro do rifle
  const dist = Math.abs(target.x - p.x);
  const missChance = p.kind === 'palito' && dist > 820 && target.phase === 'hide' ? 0.3 : 0;
  if (rng(s) < missChance) {
    fireBullet(s, p.kind as Bullet['from'], m.x, m.y, target.x - 46, target.feetY - 58, -1);
  } else {
    fireBullet(s, p.kind as Bullet['from'], m.x, m.y, chest.x, chest.y, target.id);
  }
  syncAmmoHud(s, p);
}

function updateEnemies(
  s: Fase3State, dt: number, events: Fase3Event[], target: Actor = s.prata,
): void {
  const vsKadu = target.kind === 'kadu'; // galpão: mais limpo/rápido, menos letal
  for (const e of s.enemies) {
    if (e.phase === 'dead') continue;
    // capanga da retaguarda avança até uma cobertura
    if (e.id === 9 && e.x < 120) {
      moveToward(e, 120, 150, dt);
      continue;
    }
    e.face = target.x >= e.x ? 1 : -1;
    if (Math.abs(e.x - target.x) > 700) { e.pose = 'crouch'; continue; } // fora de alcance/tela
    e.timer -= dt;
    if (e.phase === 'hide') {
      e.pose = 'crouch';
      if (e.timer <= 0) { e.phase = 'aim'; e.timer = 0.6; e.pose = 'aim'; }
    } else if (e.phase === 'aim') {
      e.pose = 'aim';
      if (e.timer <= 0) {
        e.phase = 'hide';
        e.timer = (vsKadu ? 1.9 : 1.4) + rng(s) * 1.0;
        e.muzzle = 90;
        events.push('enemyShot');
        const m = muzzleOf(e);
        const chest = chestOf(target);
        // decisão de acerto na chegada do projétil (cobertura pode salvar)
        const exposed = !coverProtects(s, e.x, target);
        const crouchedOpen = target.pose === 'crouch';
        const hitChance = !exposed ? 0 : crouchedOpen ? (vsKadu ? 0.15 : 0.25) : (vsKadu ? 0.34 : 0.48);
        const willHit = rng(s) < hitChance;
        if (willHit) {
          fireBullet(s, 'enemy', m.x, m.y, chest.x, chest.y, -1, true);
        } else {
          // bate na cobertura / parede perto do Prata
          const cover = activeCovers(s).reduce((best, c) =>
            Math.abs(c.x + c.w / 2 - target.x) < Math.abs(best.x + best.w / 2 - target.x) ? c : best);
          fireBullet(s, 'enemy', m.x, m.y, cover.x + cover.w / 2, GROUND_Y - cover.h + 8);
        }
      }
    }
  }
}

function updateGrenade(s: Fase3State, dt: number, events: Fase3Event[], hurt: boolean): void {
  const g = s.grenade;
  if (!g) return;
  g.t += dt;
  const k = Math.min(1, g.t / g.dur);
  g.x = g.sx + (g.tx - g.sx) * k;
  g.y = g.sy + (GROUND_Y - 6 - g.sy) * k - Math.sin(k * Math.PI) * 130;
  if (k >= 1) {
    s.grenade = null;
    s.shake = Math.max(s.shake, 9);
    events.push('explosion');
    dust(s, g.tx, GROUND_Y - 8, 26);
    dust(s, g.tx, GROUND_Y - 30, 14, '#6e6252');
    const hero = s.act === 'kadu' ? s.kadu : activeActor(s);
    if (hurt && Math.abs(hero.x - g.tx) < 95) {
      s.invuln = 0; // explosão ignora a invencibilidade curta de tiro
      damagePlayer(s, 26, events, hero);
      say(s, hero.kind === 'jay' ? 'Palito' : 'Jay', 'Eu falei pra sair daí!', 2);
    }
  }
}

// Flash do treino com o Kadu (túnel vazio, sépia): memória do Prata
// atrás da cobertura — o que ele lembra antes de precisar atirar.
function updateFlash(s: Fase3State, dt: number, events: Fase3Event[]): void {
  void dt; void events;
  beat(s, 'flash-1', 0.4, () => say(s, 'Kadu (memória)', 'Respira. Mira no peito, nunca na cabeça. Cê não é sniper.', 3.4));
  beat(s, 'flash-2', 3.6, () => say(s, 'Kadu (memória)', 'E nunca hesita. Se levantar arma, é pra usar. Se não usar, vai morrer.', 3.4));
  beat(s, 'flash-fim', 6.8, () => {
    setAct(s, 'tiroteio');
    s.objective = 'Jay/Palito atiram · Prata atrás · C troca · ↓ cobertura · Z atira';
    say(s, 'Prata', '(respira… fica atrás dela…)', 2.2);
  });
}

// Cena automática do Dente (decisão do Cris): sai o controle do
// jogador. Linha do tempo nomeada, ordem causal: Dente surge e provoca,
// Jay/Palito contidos atrás (ela vê de longe e não intervém, livro),
// Prata sai da cobertura, mira com a mão tremendo, respiro, hesitação,
// UM tiro seco — o único dele na fase — e o silêncio.
function updateDente(s: Fase3State, input: Fase3Input, dtRaw: number, events: Fase3Event[]): void {
  void input;
  const dt = dtRaw; // cena no tempo nominal; Espaço/Z não aceleram
  const t = s.actT;
  const prata = s.prata;
  const dente = s.dente;
  const prataMark = dente.x - 285;
  const jayMark = prataMark - 190;
  const palitoMark = prataMark - 320;

  // Jay e Palito vão até as marcas de contenção e ficam lá, vendo de
  // longe (livro). Sem relógio cortando: quem foi deixado atrás no
  // tiroteio (ex.: Palito deitado nos pneus a fase toda) alcança a
  // marca a pé, correndo mais se estiver longe — antes o corte em
  // 3,2s congelava o companheiro fora da tela e ele sumia da cena.
  const jayArrived = moveToward(s.jay, jayMark,
    Math.abs(jayMark - s.jay.x) > 620 ? 330 : 210, dt);
  if (jayArrived) { s.jay.pose = 'crouch'; s.jay.face = 1; } // contida, arma baixa
  const palitoArrived = moveToward(s.palito, palitoMark,
    Math.abs(palitoMark - s.palito.x) > 620 ? 330 : 190, dt);
  if (palitoArrived) { s.palito.pose = 'prone'; s.palito.face = 1; }
  // Dente avança lento como um espectro até a distância do duelo
  if (t >= 0.4 && t < 3.4) {
    const arrived = moveToward(dente, prataMark + 285, 92, dt);
    if (arrived) { dente.pose = 'stand'; dente.face = -1; }
  }
  // Prata: agachado tremendo → levanta → sai da cobertura → mira
  if (t < 4.6) {
    if (Math.abs(prata.x - (prataMark - 95)) > 16) moveToward(prata, prataMark - 95, 200, dt);
    else { prata.pose = 'crouch'; prata.face = 1; prata.anim += dt * 26; }
  } else if (t < 6.2) {
    prata.pose = 'stand'; prata.face = 1;
  } else if (t < 8.0) {
    moveToward(prata, prataMark, 118, dt);
  } else if (!s.denteShotFired) {
    prata.pose = 'aim'; prata.face = 1;
    prata.anim += dt * 30; // mão tremendo (desenho usa o anim)
  }

  beat(s, 'dente-chega', 0.8, () => say(s, 'Dente', 'Sabia… Sabia que era só pose, garoto.', 3.2));
  beat(s, 'dente-arma', 4.4, () => { dente.pose = 'aim'; dente.face = -1; });
  beat(s, 'dente-provoca', 5.2, () => {
    say(s, 'Dente', 'Você tem o cheiro da dúvida. Vai, então… me mostra que é igual a nós.', 4.0);
  });
  beat(s, 'prata-respira', 9.4, () => say(s, 'Prata', '(respira… mira no peito…)', 2.4));
  beat(s, 'prata-atira', 12.0, () => {
    // o único tiro do Prata na fase: projétil sai, acerta, Dente tomba
    s.denteShotFired = true;
    s.prataShots += 1;
    prata.pose = 'aim'; prata.face = 1; prata.muzzle = 110;
    events.push('shot');
    const m = muzzleOf(prata);
    fireBullet(s, 'prata', m.x, m.y, dente.x, dente.feetY - 86, -3);
    events.push('silence');
  });
  beat(s, 'dente-silencio', 12.7, () => {
    s.objective = '';
    setAct(s, 'fuga');
    s.silenceT = 0;
  });
}

// Fuga: silêncio de ~2s, depois o trio corre para o beco seguro
function updateFuga(s: Fase3State, dt: number, events: Fase3Event[]): void {
  s.silenceT += dt;
  if (s.silenceT < 2.1) {
    s.prata.pose = 'aim'; // arma ainda levantada, respirando
    s.jay.pose = 'stand'; s.jay.face = 1;
    s.palito.pose = 'stand'; s.palito.face = 1;
    return;
  }
  beat(s, 'fuga-corre', 2.1, () => say(s, 'Jay', 'Corre. Pro beco, agora.', 2.4));
  const doneP = moveToward(s.prata, 2435, 255, dt);
  moveToward(s.jay, 2385, 300, dt);
  moveToward(s.palito, 2335, 240, dt); // Palito é o mais lento, até fugindo
  if (doneP && s.actT > 4 && s.fadeDir === 0) {
    // corte p/ o plano em paralelo (sob fade, como o flashback)
    say(s, '', 'Enquanto isso, na antiga zona industrial nos arredores de Tamaré…', 3);
    s.fadeDir = 1; s.fadeNext = 'kadu';
  }
}

// Interlúdio do Kadu: cobertura igual, mira firme, sem granada e sem
// companheiros — ele limpa o galpão sozinho. Ao cair o último guarda,
// cena roteirizada: anda até a pilha de três corpos, senta sobre ela e
// limpa o sangue das mãos na calça, sem pressa (imagem do livro).
function updateKadu(s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[]): void {
  const k = s.kadu;
  if (!s.kaduDone) {
    updateHeroCombat(s, input, dt, events, k, 1960);
    updateEnemies(s, dt, events, k);
    const alive = s.enemies.some((e) => e.phase !== 'dead');
    if (!alive) {
      s.kaduDone = true;
      s.kaduSitT = 0;
      s.objective = '';
      say(s, 'Kadu', 'Limpo.', 2);
    }
    return;
  }
  // cena final do interlúdio (linha do tempo nomeada): anda até a
  // pilha de corpos (2050) e só senta NELA — o último guarda pode
  // cair de longe (alcance 640: de x=980 em diante) e o corte antigo
  // em 3,2s sentava o Kadu no meio do galpão, flutuando 42px acima
  // do chão (elevação do sprite sobre a pilha) e fora da pilha.
  s.kaduSitT += dt;
  if (k.pose !== 'sit') {
    const arrived = moveToward(k, 2050, 240, dt); // passo normal dele
    if (arrived) { k.pose = 'sit'; k.face = -1; s.kaduSeatedT = 0; }
  } else {
    s.kaduSeatedT += dt;
    if (s.kaduSeatedT >= 0.4 && !s.beatsFired.has('kadu-senta')) {
      s.beatsFired.add('kadu-senta');
      say(s, '', 'Kadu sentou sobre os três corpos. Limpou o sangue das mãos na calça, sem pressa.', 3.6);
    }
    if (s.kaduSeatedT >= 4.6 && s.fadeDir === 0) {
      s.fadeDir = 1; s.fadeNext = 'chegada';
    }
  }
  // pular a cena (com 1s de graça p/ o toque do último tiro não pular)
  if (input.confirm && s.kaduSitT > 1 && s.fadeDir === 0) {
    s.fadeDir = 1; s.fadeNext = 'chegada';
  }
}

// Chegada do trio: anda até o Kadu sentado e o diálogo do livro roda em
// balões, com respiro entre as falas.
function updateChegada(s: Fase3State, input: Fase3Input, dtRaw: number, events: Fase3Event[]): void {
  void events; void input;
  const dt = dtRaw; // cena no tempo nominal; Espaço não acelera
  const t = s.actT;
  if (t < 2.6) {
    moveToward(s.prata, 1880, 200, dt);
    moveToward(s.jay, 1790, 200, dt);
    moveToward(s.palito, 1700, 200, dt);
  }
  beat(s, 'chegada-marcas', 2.6, () => {
    s.prata.pose = 'stand'; s.prata.face = 1;
    s.jay.pose = 'stand'; s.jay.face = 1;
    s.palito.pose = 'stand'; s.palito.face = 1;
    say(s, 'Prata', 'Peraí, então quando você disse que tinha coisas pra resolver… era esse o plano? Já fazia parte ter um duplo ataque?', 4.2);
  });
  beat(s, 'chegada-sim', 7.0, () => say(s, 'Kadu', 'Sim.', 1.8));
  beat(s, 'chegada-nem-falaram', 9.0, () => {
    say(s, 'Prata', 'Então já fazia parte do plano aquele confronto? E vocês nem me falaram nada?', 3.8);
  });
  beat(s, 'chegada-jay', 13.0, () => say(s, 'Jay', 'Se a gente falasse, você não ia topar.', 3));
  beat(s, 'chegada-plano-b', 16.2, () => {
    say(s, 'Prata', 'E se só entregar os remédios e libertar o pessoal desse certo?', 3.4);
  });
  beat(s, 'chegada-palito', 19.8, () => {
    say(s, 'Palito', 'Daí seria o plano B dando certo primeiro.', 3.2);
  });
  beat(s, 'chegada-espalha', 23.2, () => {
    say(s, '', 'Os três se afastaram em direção ao núcleo de cativeiro. A libertação aconteceu rápido.', 3.4);
    if (s.fadeDir === 0) { s.fadeDir = 1; s.fadeNext = 'libertacao'; }
  });
}

// Libertação sem combate: Prata anda pelo galpão e cada grupo reage ao
// chegar perto — comida, água, rádios/instruções, o aperto de mão do
// senhor, o abraço da menina e, por último, a mão estendida à criança.
const LIBER_STEPS = [
  { x: 725, objective: 'Distribua comida ao primeiro grupo (→)' },
  { x: 1225, objective: 'Água para o segundo grupo (→)' },
  { x: 1725, objective: 'Rádios e pontos seguros ao terceiro grupo (→)' },
  { x: 1935, objective: 'O senhor quer falar com você (→)' },
  { x: 2200, objective: 'A menina está te olhando (→)' },
  { x: 2375, objective: 'A criança no canto não consegue levantar (→)' },
];

function updateLibertacao(s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[]): void {
  const p = s.prata;
  // companheiros ajudando ao fundo (posturas vivas, sem IA solta)
  s.jay.pose = 'crouch'; s.palito.pose = 'crouch'; s.kadu.pose = 'crouch';

  if (s.interactT > 0) {
    s.interactT -= dt;
    const step = s.liberStep - 1; // interação em curso
    if (step === 4) {
      // menina vem abraçar o Prata, sem dizer nada
      const arrived = moveToward(s.menina, p.x + 34, 150, dt);
      if (arrived) { s.menina.pose = 'stand'; s.menina.face = -1; }
    }
    if (step === 5) {
      // mão estendida: a criança levanta devagar, apoiada no Prata
      p.pose = 'reach'; p.face = 1;
      s.childLift = Math.min(1, s.childLift + dt / 2.6);
      s.crianca.lift = s.childLift;
      if (s.childLift >= 1) s.crianca.pose = 'stand';
    }
    if (s.interactT <= 0) {
      if (s.liberStep >= LIBER_STEPS.length) {
        setAct(s, 'fim');
        s.endStats = { shots: s.shotsFired, hits: s.hits };
        s.objective = '';
        events.push('finish');
      } else {
        s.objective = LIBER_STEPS[s.liberStep].objective;
        if (p.pose === 'reach') p.pose = 'stand';
      }
    }
    return;
  }

  const dir = (input.keys.right ? 1 : 0) - (input.keys.left ? 1 : 0);
  if (dir !== 0) {
    p.face = dir as 1 | -1;
    p.pose = 'run';
    p.x = Math.max(WORLD_MIN, Math.min(2445, p.x + dir * 210 * dt));
    p.anim += dt * 210 * 0.041; // pernas casadas com o chão
  } else if (p.pose === 'run') p.pose = 'stand';

  const step = LIBER_STEPS[s.liberStep];
  if (!step || Math.abs(p.x - step.x) > 78) return;

  // chegou perto: a interação acontece (ordem causal, com respiro)
  p.pose = 'stand';
  p.face = step.x >= p.x ? 1 : -1;
  s.liberStep += 1;
  s.objective = '';
  const idx = s.liberStep - 1;
  if (idx <= 2) {
    // grupo levanta, recebe e agradece
    const group = s.prisoners.slice(idx * 2, idx * 2 + 2);
    for (const pr of group) { pr.pose = 'stand'; pr.face = -1; }
    s.freedCount += group.length;
    s.interactT = 3.4;
    if (idx === 0) say(s, '', 'Comida distribuída. Muitos choraram. Agradeceram.', 3.2);
    if (idx === 1) say(s, '', 'Água. Gente bebendo como quem volta à vida.', 3.2);
    if (idx === 2) {
      events.push('estalo');
      say(s, '', 'Rádios com os canais dos fantasmas e os pontos seguros. As sementes estavam lançadas.', 3.4);
    }
  } else if (idx === 3) {
    s.senhor.pose = 'reach'; s.senhor.face = -1;
    p.pose = 'reach'; p.face = 1;
    s.freedCount += 1;
    s.interactT = 3.6;
    say(s, 'Senhor', 'Obrigado, meu filho. Obrigado.', 3.4);
  } else if (idx === 4) {
    s.freedCount += 1;
    s.interactT = 4.2;
    say(s, '', 'Uma menina o abraçou, sem dizer nada.', 3.6);
  } else {
    s.freedCount += 1;
    s.interactT = 5.2;
    say(s, '', 'As mesmas mãos que puxaram o gatilho… agora levantavam corpos famintos.', 4.6);
  }
}

function updateBullets(s: Fase3State, dt: number, events: Fase3Event[]): void {
  const done: Bullet[] = [];
  for (const b of s.bullets) {
    const dx = b.tx - b.x;
    const dy = b.ty - b.y;
    const dist = Math.hypot(dx, dy);
    const step = b.speed * dt;
    if (dist <= step) {
      b.x = b.tx; b.y = b.ty;
      done.push(b);
      resolveBullet(s, b, events);
    } else {
      b.x += (dx / dist) * step;
      b.y += (dy / dist) * step;
    }
  }
  s.bullets = s.bullets.filter((b) => !done.includes(b));
}

function resolveBullet(s: Fase3State, b: Bullet, events: Fase3Event[]): void {
  if (b.enemyId === -2) {
    // Jay mata o capanga na negociação: cai sem som, onde estava
    s.capanga.pose = 'dead';
    s.capanga.flash = 140;
    dust(s, s.capanga.x, GROUND_Y - 4, 6);
    return;
  }
  if (b.enemyId === -3) {
    // o tiro no Dente: tomba com o meio sorriso congelado
    s.dente.pose = 'dead';
    s.dente.flash = 160;
    dust(s, s.dente.x, GROUND_Y - 4, 8);
    return;
  }
  if (b.enemyId >= 0) {
    const e = s.enemies.find((en) => en.id === b.enemyId);
    if (e && e.phase !== 'dead') {
      e.hp -= 1;
      e.flash = 150;
      events.push('hit');
      if (b.from === 'jay' || b.from === 'palito') s.hits += 1;
      if (e.hp <= 0) {
        e.phase = 'dead';
        e.pose = 'dead';
        dust(s, e.x, e.feetY - 4, 8);
      } else if (e.phase === 'aim') {
        e.phase = 'hide'; // recua para a cobertura ao ser atingido
        e.timer = 1.6;
        e.pose = 'crouch';
      }
    }
    return;
  }
  if (b.hitPlayer) {
    damagePlayer(s, 10, events, s.act === 'kadu' ? s.kadu : activeActor(s));
    return;
  }
  // impacto em cobertura/parede: faísca de poeira
  dust(s, b.tx, b.ty, 4, '#c9b896');
}

// ── Render ─────────────────────────────────────────────────────────────────
// Mesma estética das fases 1/2: fundo sombrio de Bravuna, sprites reais
// do Prata/Jay nos tamanhos calibrados, coberturas pixel art da Fase 2,
// HUD/balão/cartões nos padrões existentes. Personagens novos derivados
// das folhas do guarda/Prata com recolor que preserva a pele.

export interface Fase3DrawAssets {
  prataIdle?: HTMLImageElement | null;
  prataRun?: HTMLImageElement | null;
  jayIdle?: HTMLImageElement | null;
  jayCrouch?: HTMLImageElement | null;
  jayRun?: HTMLImageElement | null;
  jayShoot?: HTMLImageElement | null;
  palitoIdle?: HTMLImageElement | null;
  palitoRun?: HTMLImageElement | null;
  palitoCrouch?: HTMLImageElement | null;
  palitoAim?: HTMLImageElement | null;
  palitoProne?: HTMLImageElement | null;
  palitoDown?: HTMLImageElement | null;
  kaduIdle?: HTMLImageElement | null;
  kaduRun?: HTMLImageElement | null;
  kaduCrouch?: HTMLImageElement | null;
  kaduAim?: HTMLImageElement | null;
  kaduSit?: HTMLImageElement | null;
  kaduDown?: HTMLImageElement | null;
  guardWalk?: HTMLImageElement | null;
  guardDown?: HTMLImageElement | null;
  manCoat?: HTMLImageElement | null;
  coverPneus?: HTMLImageElement | null;
  coverMureta?: HTMLImageElement | null;
  coverMuretaLarga?: HTMLImageElement | null;
  coverBloco?: HTMLImageElement | null;
}

type Img = HTMLImageElement | HTMLCanvasElement;

// Recolor derivado (mesma técnica do convidado online em render.ts):
// gira o matiz das roupas p/ `hue`, preserva pele e brancos. Cacheado.
const tintCache = new Map<string, Img>();
function tinted(img: HTMLImageElement | null | undefined, hue: number, lightMul = 1, satFloor = 0.5): Img | null {
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  const key = `${img.src}|${hue}|${lightMul}|${satFloor}`;
  const cached = tintCache.get(key);
  if (cached) return cached;
  if (typeof document === 'undefined') return img;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const cx = c.getContext('2d');
  if (!cx) return img;
  cx.drawImage(img, 0, 0);
  try {
    const data = cx.getImageData(0, 0, c.width, c.height);
    const px = data.data;
    const h = hue / 360;
    for (let i = 0; i < px.length; i += 4) {
      if (px[i + 3] < 8) continue;
      const r = px[i], g = px[i + 1], b = px[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const isSkin = r > 45 && r > g && g >= b && r - b > 18 && max < 250;
      if (isSkin) continue;
      const l = Math.min(1, ((max + min) / 510) * lightMul);
      if (l > 0.92) continue;
      const sat = Math.max(satFloor, max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255)));
      const chroma = (1 - Math.abs(2 * l - 1)) * sat;
      const x = chroma * (1 - Math.abs(((h * 6) % 2) - 1));
      const m = l - chroma / 2;
      const sector = Math.floor(h * 6) % 6;
      const rgb: [number, number, number][] = [
        [chroma, x, 0], [x, chroma, 0], [0, chroma, x],
        [0, x, chroma], [x, 0, chroma], [chroma, 0, x],
      ];
      const [rr, gg, bb] = rgb[sector];
      px[i] = Math.round((rr + m) * 255);
      px[i + 1] = Math.round((gg + m) * 255);
      px[i + 2] = Math.round((bb + m) * 255);
    }
    cx.putImageData(data, 0, 0);
  } catch {
    return img;
  }
  tintCache.set(key, c);
  return c;
}

function imgOk(img: HTMLImageElement | null | undefined): img is HTMLImageElement {
  return !!img && img.complete && img.naturalWidth > 0;
}

// Desenha um frame de folha ancorado nos pés, nos tamanhos calibrados do
// jogo (idle 131px, corrida 160px, guarda 142×118, tiro da Jay 190×158).
function drawFrame(
  ctx: CanvasRenderingContext2D, img: Img, sx: number, sw: number, sh: number,
  cx: number, feetY: number, dh: number, face: 1 | -1, sink = 0, flash = 0,
): void {
  const dw = Math.round(dh * (sw / sh));
  const destX = cx - dw / 2;
  const destY = feetY + 26 + sink - dh; // FOOT_OFFSET do drawPlayer/drawJay
  ctx.save();
  if (face < 0) {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }
  ctx.imageSmoothingEnabled = false;
  if (flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
  ctx.drawImage(img, sx, 0, sw, sh, destX, destY, dw, dh);
  ctx.restore();
  ctx.imageSmoothingEnabled = true;
}

// Clarão de disparo (mesmo desenho da Fase 2)
function drawMuzzleFlash3(ctx: CanvasRenderingContext2D, x: number, y: number, face: 1 | -1): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  ctx.fillStyle = 'rgba(255,200,90,0.35)';
  ctx.beginPath(); ctx.arc(6, 0, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(20, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6d0';
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(9, 0); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Fallback só enquanto o sprite carrega (silhueta escura no tamanho certo)
function drawSilhouette(ctx: CanvasRenderingContext2D, a: Actor, camX: number): void {
  const x = a.x - camX;
  ctx.fillStyle = 'rgba(24,22,28,0.95)';
  if (a.pose === 'dead' || a.pose === 'prone') {
    ctx.beginPath(); ctx.ellipse(x, a.feetY - 8, 62, 13, 0, 0, Math.PI * 2); ctx.fill();
    return;
  }
  const h = a.pose === 'crouch' || a.pose === 'aimCrouch' ? 92 : 122;
  ctx.beginPath(); ctx.roundRect(x - 24, a.feetY - h, 48, h, 10); ctx.fill();
  ctx.beginPath(); ctx.arc(x, a.feetY - h - 12, 15, 0, Math.PI * 2); ctx.fill();
}

function drawActor(
  ctx: CanvasRenderingContext2D, a: Actor, camX: number, assets: Fase3DrawAssets, act: Fase3Act,
): void {
  const tremble = a.kind === 'prata' && (a.pose === 'crouch' || a.pose === 'aim')
    && (act === 'tiroteio' || act === 'dente') ? Math.sin(a.anim * 2.1) * 1.6 : 0;
  const x = a.x - camX + tremble;
  const feet = a.feetY;
  const runFrame = Math.floor(a.anim * 0.75) % 4;

  // ── Caído: corpo inteiro onde morreu ──
  if (a.pose === 'dead') {
    if (a.kind === 'prata' || a.kind === 'jay') {
      const img = a.kind === 'prata' ? assets.prataIdle : assets.jayCrouch;
      if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
      ctx.save();
      ctx.translate(x, feet - 4);
      ctx.rotate(a.face > 0 ? -Math.PI / 2 : Math.PI / 2);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, 108, 135, -52, -131, 105, 131);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    if (a.kind === 'palito') {
      if (!imgOk(assets.palitoDown)) { drawSilhouette(ctx, a, camX); return; }
      // palito_down 520×316 exibido a 260×158, corpo no chão
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.palitoDown, 0, 0, 520, 316, x - 130, feet - 156, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    if (a.kind === 'kadu') {
      if (!imgOk(assets.kaduDown)) { drawSilhouette(ctx, a, camX); return; }
      // kadu_down 520x316 exibido a 260x158, corpo inteiro no chao
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.kaduDown, 0, 0, 520, 316, x - 130, feet - 156, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    const down = a.kind === 'dente' ? tinted(assets.guardDown, 275, 0.5, 0.22)
      : a.kind === 'capanga' ? tinted(assets.guardDown, 28, 0.78, 0.3)
      : imgOk(assets.guardDown) ? assets.guardDown : null;
    if (!down) { drawSilhouette(ctx, a, camX); return; }
    // guard_down frame 2 = caído (260×158, pés na base, como na Fase 2)
    ctx.save();
    if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    ctx.imageSmoothingEnabled = false;
    if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
    ctx.drawImage(down, 520, 0, 260, 158, x - 130, feet - 158, 260, 158);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    if (a.kind === 'dente') { // dente de ouro no meio sorriso congelado
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(x + a.face * 44, feet - 20, 5, 5);
    }
    return;
  }

  // ── Deitado com rifle (Palito, folha própria) ──
  if (a.pose === 'prone') {
    if (!imgOk(assets.palitoProne)) { drawSilhouette(ctx, a, camX); return; }
    // palito_prone 520×316 exibido a 260×158, corpo inteiro no chão,
    // cabeça erguida atrás da mira; clarão na ponta medida do cano.
    ctx.save();
    if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    ctx.imageSmoothingEnabled = false;
    if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
    ctx.drawImage(assets.palitoProne, 0, 0, 520, 316, x - 130, feet - 156, 260, 158);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    if (a.muzzle > 0) drawMuzzleFlash3(ctx, x + a.face * 88, feet - 30, a.face);
    return;
  }

  // ── Palito (folhas próprias, mesmo tamanho do Prata/Jay) ──
  if (a.kind === 'palito') {
    if (a.pose === 'run') {
      if (!imgOk(assets.palitoRun)) { drawSilhouette(ctx, a, camX); return; }
      // folha 4 quadros 212×316, rifle nas costas, exibida a 152px:
      // corpo inteiro casa com a corrida da Jay (topo/pés na mesma linha)
      drawFrame(ctx, assets.palitoRun, runFrame * 212, 212, 316, x, feet, 152, a.face, -5, a.flash);
      return;
    }
    if (a.pose === 'aim') {
      if (!imgOk(assets.palitoAim)) { drawSilhouette(ctx, a, camX); return; }
      // palito_aim 380×316 exibido a 190×158 a feet-158, igual à folha
      // de tiro da Jay: topo da cabeça e pés inteiros na mesma linha
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.palitoAim, 0, 0, 380, 316, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (a.muzzle > 0) drawMuzzleFlash3(ctx, x + a.face * 72, feet - 87, a.face);
      return;
    }
    // parado / agachado / aimCrouch / reach (216×270): ancorados pela
    // base desenhada real dos pés na mesma linha da corrida aprovada
    // (base ~feet+2). Idle a 127px: topo ~feet-111, mesma altura visual
    // da corrida (~112px), sem encolher nem afundar ao parar. Agachado
    // a 131px com a mesma âncora: base ~feet+2, topo ~feet-85.
    const crouching = a.pose === 'crouch' || a.pose === 'aimCrouch';
    const img = crouching ? assets.palitoCrouch : assets.palitoIdle;
    if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
    drawFrame(ctx, img, 0, 216, 270, x, feet, crouching ? 131 : 127, a.face, -12, a.flash);
    return;
  }

  // ── Prata (sprites reais) ──
  if (a.kind === 'prata') {
    if (a.pose === 'run') {
      const sheet = imgOk(assets.prataRun) ? assets.prataRun : null;
      if (!sheet) { drawSilhouette(ctx, a, camX); return; }
      drawFrame(ctx, sheet, runFrame * 106, 106, 158, x, feet, 160, a.face, 0, a.flash);
      return;
    }
    const idle = imgOk(assets.prataIdle) ? assets.prataIdle : null;
    if (!idle) { drawSilhouette(ctx, a, camX); return; }
    const crouch = a.pose === 'crouch' || a.pose === 'aimCrouch';
    drawFrame(ctx, idle, 0, 108, 135, x, feet, 131, a.face, crouch ? -6 : 0, a.flash);
    if (a.pose === 'aim' || a.pose === 'aimCrouch' || a.pose === 'reach') {
      // pistola na mão estendida (o sprite idle não tem arma);
      // 'reach' é a mão estendida sem arma (aperto de mão / criança)
      const gy = a.pose === 'reach' ? feet - 62 : feet - (crouch ? 72 : 84);
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(a.face, 1);
      // braço estendido até a pistola (o sprite idle não tem arma)
      ctx.strokeStyle = '#2a2c34';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, gy + 6);
      ctx.lineTo(30, gy + 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      if (a.pose !== 'reach') {
        ctx.fillStyle = '#191b20';
        ctx.fillRect(24, gy - 3, 28, 6);
        ctx.fillRect(26, gy + 2, 7, 13);
        ctx.fillStyle = '#2c2f36';
        ctx.fillRect(24, gy - 3, 28, 2);
      } else {
        ctx.fillStyle = '#c8956c'; // mão aberta
        ctx.beginPath(); ctx.arc(33, gy + 2, 6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (a.muzzle > 0) drawMuzzleFlash3(ctx, x + a.face * 54, gy, a.face);
    }
    return;
  }

  // ── Prisioneiros: derivados sem arma, roupas variadas ──
  if (a.kind === 'prisioneiro' || a.kind === 'senhor' || a.kind === 'menina' || a.kind === 'crianca') {
    const scale = a.scale ?? 1;
    const hue = a.hue ?? 210;
    const light = a.kind === 'senhor' ? 0.9 : 0.82;
    const sat = a.kind === 'senhor' ? 0.12 : 0.3;
    const isGirl = a.kind === 'menina';
    if (a.pose === 'run') {
      const sheet = tinted(isGirl ? assets.jayRun : assets.prataRun, hue, light, sat);
      if (!sheet) { drawSilhouette(ctx, a, camX); return; }
      drawFrame(ctx, sheet, runFrame * 106, 106, 158, x, feet, 160 * scale, a.face, 0, a.flash);
      return;
    }
    if (!isGirl && imgOk(assets.manCoat)) {
      // civil de verdade: ajoelhado no cativeiro, curvado ao levantar
      const coat = tinted(assets.manCoat, hue, 0.58, 0.22);
      if (coat) {
        const frame = a.pose === 'sit' ? 3 : 2;
        const dw = 320 * scale, dh = 158 * scale;
        const liftY = a.pose === 'sit' ? 26 * scale * (1 - (a.lift ?? 0)) : 0;
        ctx.save();
        if (a.face > 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
        ctx.imageSmoothingEnabled = false;
        if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
        ctx.drawImage(coat, frame * 320, 0, 320, 158, x - dw / 2, feet - dh + liftY, dw, dh);
        ctx.restore();
        ctx.imageSmoothingEnabled = true;
        if (a.pose === 'reach') {
          ctx.save();
          ctx.translate(x, 0);
          ctx.scale(a.face, 1);
          ctx.strokeStyle = '#4a4238';
          ctx.lineWidth = 9;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(6, feet - 58);
          ctx.lineTo(32, feet - 62);
          ctx.stroke();
          ctx.fillStyle = '#c8956c';
          ctx.beginPath(); ctx.arc(36, feet - 62, 6, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        return;
      }
    }
    const idle = tinted(isGirl ? assets.jayIdle : assets.prataIdle, hue, light, sat);
    if (!idle) { drawSilhouette(ctx, a, camX); return; }
    // sentado no chão do cativeiro: corpo mais baixo, pernas recolhidas
    const sink = a.pose === 'sit' ? 34 * scale * (1 - (a.lift ?? 0)) : 0;
    // criança levantando: sobe do sentado ao em pé com a mão do Prata
    drawFrame(ctx, idle, 0, 108, 135, x, feet, 131 * scale, a.face, sink, a.flash);
    if (a.pose === 'sit') {
      ctx.fillStyle = 'rgba(30,26,24,0.85)'; // pernas recolhidas no chão
      ctx.beginPath();
      ctx.ellipse(x + a.face * 16 * scale, feet - 6, 30 * scale, 9 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (a.pose === 'reach') {
      // braço estendido p/ o aperto de mão
      ctx.save();
      ctx.translate(x, 0);
      ctx.scale(a.face, 1);
      ctx.strokeStyle = '#3a3f4a';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, feet - 56);
      ctx.lineTo(32, feet - 60);
      ctx.stroke();
      ctx.fillStyle = '#c8956c';
      ctx.beginPath(); ctx.arc(36, feet - 60, 6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    return;
  }

  // ── Jay (sprites reais, incl. folha de tiro) ──
  if (a.kind === 'jay') {
    if (a.pose === 'aim' || a.pose === 'aimCrouch') {
      if (!imgOk(assets.jayShoot)) { drawSilhouette(ctx, a, camX); return; }
      const frame = a.muzzle > 40 ? 4 : 2; // mira alta / recuo alto
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.jayShoot, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (a.muzzle > 0) drawMuzzleFlash3(ctx, x + a.face * 56, feet - 98, a.face);
      return;
    }
    if (a.pose === 'run') {
      if (!imgOk(assets.jayRun)) { drawSilhouette(ctx, a, camX); return; }
      drawFrame(ctx, assets.jayRun, runFrame * 106, 106, 158, x, feet, 160, a.face, 0, a.flash);
      return;
    }
    const img = a.pose === 'crouch' ? assets.jayCrouch : assets.jayIdle;
    if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
    drawFrame(ctx, img, 0, 108, 135, x, feet, 131, a.face, 0, a.flash);
    return;
  }

  // ── Kadu (folhas próprias, mesmo tamanho do Prata/Jay/Palito) ──
  if (a.kind === 'kadu') {
    if (a.pose === 'run') {
      if (!imgOk(assets.kaduRun)) { drawSilhouette(ctx, a, camX); return; }
      // folha 4 quadros 212x316, pistola no coldre, exibida a 160px
      drawFrame(ctx, assets.kaduRun, runFrame * 212, 212, 316, x, feet, 160, a.face, 0, a.flash);
      return;
    }
    if (a.pose === 'aim') {
      if (!imgOk(assets.kaduAim)) { drawSilhouette(ctx, a, camX); return; }
      // kadu_aim 380x316 exibido a 190x158; clarão na ponta da pistola
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.kaduAim, 0, 0, 380, 316, x - 95, feet - 156, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (a.muzzle > 0) drawMuzzleFlash3(ctx, x + a.face * 52, feet - 92, a.face);
      return;
    }
    if (a.pose === 'sit') {
      if (!imgOk(assets.kaduSit)) { drawSilhouette(ctx, a, camX); return; }
      // kadu_sit 380x316 exibido a 190x158, elevado 42px: assenta sobre
      // a pilha de três corpos (botas na encosta, sem flutuar/afundar)
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.kaduSit, 0, 0, 380, 316, x - 95, feet - 156 - 42, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    // parado de braços cruzados/cigarro, agachado ou aimCrouch:
    // 216x270 exibidos a 131px, como o idle do Prata/Jay/Palito
    const img = a.pose === 'crouch' || a.pose === 'aimCrouch' ? assets.kaduCrouch : assets.kaduIdle;
    if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
    drawFrame(ctx, img, 0, 216, 270, x, feet, 131, a.face, 0, a.flash);
    return;
  }

  // ── Guarda derivado: inimigos, capanga, Dente ──
  const hue = a.kind === 'dente' ? 275 : a.kind === 'capanga' ? 28 : -1;
  const light = a.kind === 'dente' ? 0.5 : a.kind === 'capanga' ? 0.78 : 1;
  const sat = a.kind === 'dente' ? 0.22 : 0.3;
  const walk = hue < 0
    ? (imgOk(assets.guardWalk) ? assets.guardWalk : null)
    : tinted(assets.guardWalk, hue, light, sat);
  const down = hue < 0
    ? (imgOk(assets.guardDown) ? assets.guardDown : null)
    : tinted(assets.guardDown, hue, light, sat);
  if (!walk && !down) { drawSilhouette(ctx, a, camX); return; }

  if (a.kind === 'dente') {
    // Sobretudo escuro até o chão, atrás do corpo
    ctx.save();
    ctx.translate(x, feet);
    ctx.scale(a.face, 1);
    ctx.fillStyle = '#16131e';
    ctx.beginPath();
    ctx.moveTo(-36, -106); ctx.lineTo(28, -106); ctx.lineTo(46, 4); ctx.lineTo(-48, 4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(200,160,75,0.20)';
    ctx.stroke();
    ctx.restore();
  }

  if (a.pose === 'sit' && down) {
    // sentado sobre a pilha de corpos (frame ajoelhado, elevado)
    ctx.save();
    if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    ctx.imageSmoothingEnabled = false;
    if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
    ctx.drawImage(down, 0, 0, 260, 158, x - 130, feet - 158 - 42, 260, 158);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
  } else if ((a.pose === 'crouch' || a.pose === 'aimCrouch') && down) {
    // guard_down frame 0 = ajoelhado atrás da cobertura
    ctx.save();
    if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    ctx.imageSmoothingEnabled = false;
    if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
    ctx.drawImage(down, 0, 0, 260, 158, x - 130, feet - 158, 260, 158);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
  } else if (walk) {
    const frame = a.pose === 'run' ? Math.floor(a.anim * 0.75) % 8 : 2;
    // Guarda da Fase 2: frame 190×158 exibido a 142×118
    ctx.save();
    if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    ctx.imageSmoothingEnabled = false;
    if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
    ctx.drawImage(walk, frame * 190, 0, 190, 158, x - 71, feet - 118, 142, 118);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
  }

  if (a.kind === 'dente') {
    // Dente canino de ouro + cigarro aceso na negociação
    ctx.fillStyle = '#f2c94c';
    ctx.fillRect(x + a.face * 18 - 2, feet - 88, 5, 5);
    if (act === 'negociacao' && a.pose === 'stand') {
      const hx = x + a.face * 34;
      ctx.fillStyle = '#e8e2d4';
      ctx.fillRect(hx, feet - 68, a.face * 9, 3);
      ctx.fillStyle = '#e07b2a';
      ctx.fillRect(hx + a.face * 9 - 2, feet - 69, 4, 4);
      ctx.strokeStyle = 'rgba(220,215,200,0.35)';
      ctx.beginPath();
      ctx.moveTo(hx + a.face * 11, feet - 72);
      ctx.quadraticCurveTo(hx + a.face * 16, feet - 92, hx + a.face * 10, feet - 112);
      ctx.stroke();
    }
  }
  if (a.muzzle > 0) {
    const m = muzzleOf(a);
    drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face);
  }
}

// ── Cenário: Ruínas de Tamaré ao entardecer (cap. 5) ───────────────────────
// Pedido do Cris em 2026-12-18: cenário como descrito no livro e céu de
// entardecer NESTA fase (as fases 1/2 e o menu seguem no fundo sombrio
// original). O livro: "céu de chumbo" sobre o trecho estreito entre dois
// muros de concreto descascado; antigo setor HABITACIONAL tomado pelo
// mato, pela ferrugem e pelo silêncio dos fantasmas urbanos; estruturas
// caindo aos pedaços, concreto rachado contando histórias de famílias
// expulsas; beco fechado por paredes descascadas e destroços; prédio
// desmoronado do atirador; coluna rachada do Dente; caixote quebrado.
// Entardecer PESADO, não cartão-postal: âmbar sujo e contido no horizonte
// subindo para cinza-chumbo, muitos prédios/ruínas e o peso sombrio do
// jogo — só a luz é de fim de dia. Holofotes de busca da noite saíram.

// Determinístico por identidade (prédio/janela), estável com a câmera.
function rand3(i: number, seed: number): number {
  const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// Rachadura em zigue-zague descendo de (x,y) por ~len px.
function crack3(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, seed: number, alpha = 0.4): void {
  ctx.strokeStyle = `rgba(16,12,10,${alpha})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  let cx = x;
  let cy = y;
  const steps = Math.max(3, Math.floor(len / 22));
  for (let i = 0; i < steps; i++) {
    cx += (rand3(seed + i, 71) - 0.5) * 16;
    cy += len / steps;
    ctx.lineTo(cx, cy);
    if (rand3(seed + i, 73) > 0.62) { // ramificação curta
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + (rand3(seed + i, 79) - 0.5) * 34, cy + 12 + rand3(seed + i, 83) * 16);
      ctx.moveTo(cx, cy);
    }
  }
  ctx.stroke();
}

// Mato subindo por uma rachadura/parede: caule torto + folhas escuras.
function vine3(ctx: CanvasRenderingContext2D, x: number, yBase: number, h: number, seed: number): void {
  ctx.strokeStyle = 'rgba(38,52,30,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, yBase);
  let cx = x;
  for (let i = 1; i <= 4; i++) {
    cx += (rand3(seed + i, 89) - 0.5) * 18;
    ctx.lineTo(cx, yBase - (h * i) / 4);
  }
  ctx.stroke();
  for (let i = 0; i < 15; i++) {
    const t = rand3(seed + i, 97);
    const lx = x + (rand3(seed + i, 101) - 0.5) * 18;
    const ly = yBase - h * t;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(66,82,44,0.85)' : 'rgba(46,60,36,0.85)';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 3.5 + rand3(seed + i, 103) * 4, 2.2 + rand3(seed + i, 107) * 2.4, t * 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Mancha de reboco descascado: polígono irregular mais claro que a parede,
// com a borda quebrada e o tijolo/concreto aparecendo dentro.
function peel3(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number): void {
  ctx.fillStyle = 'rgba(150,122,92,0.38)';
  ctx.beginPath();
  const pts = 8;
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2;
    const r = 0.65 + rand3(seed + i, 109) * 0.45;
    const px = x + Math.cos(a) * (w / 2) * r;
    const py = y + Math.sin(a) * (h / 2) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(116,78,56,0.4)'; // tijolo exposto
  ctx.fillRect(x - w * 0.22, y - h * 0.14, w * 0.44, h * 0.28);
  ctx.strokeStyle = 'rgba(60,44,34,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.22, y);
  ctx.lineTo(x + w * 0.22, y);
  ctx.stroke();
}

// Escorrido de ferrugem descendo de um ponto (janela/varanda/cano).
function rust3(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, w = 7): void {
  const g = ctx.createLinearGradient(0, y, 0, y + len);
  g.addColorStop(0, 'rgba(148,80,40,0.34)');
  g.addColorStop(1, 'rgba(150,78,36,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, y, w, len);
  ctx.fillStyle = 'rgba(122,62,32,0.38)';
  ctx.fillRect(x - 1.5, y, 3, len * 0.55);
}

function drawBackdrop3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  // Céu como na imagem aprovada pelo Cris (cena do Dente, 2026-12-18):
  // degradê cinza-chumbo/azulado no topo descendo para âmbar/laranja
  // sujo no horizonte, sol baixo atrás dos prédios e NUVENS achatadas,
  // escuras, em camadas ovais sobrepostas com a borda inferior pegando
  // a luz do entardecer. Só nesta fase.
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#363b47');
  g.addColorStop(0.28, '#4c4147');
  g.addColorStop(0.5, '#6e4c3e');
  g.addColorStop(0.68, '#9c6038');
  g.addColorStop(0.82, '#b06c3a');
  g.addColorStop(1, '#6e4028');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Sol baixo, parcialmente atrás dos prédios (parallax bem lento).
  const sunX = CANVAS_W * 0.66 - (s.camera.x * 0.03) % 90;
  const sunY = GROUND_Y - 196;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 170);
  halo.addColorStop(0, 'rgba(255,190,116,0.45)');
  halo.addColorStop(0.35, 'rgba(236,144,74,0.17)');
  halo.addColorStop(1, 'rgba(232,128,64,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 170, sunY - 170, 340, 340);
  ctx.fillStyle = 'rgba(248,202,146,0.95)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 21, 0, Math.PI * 2);
  ctx.fill();

  // Nuvens achatadas em camadas ovais sobrepostas (elipses largas
  // cinza-escuras, núcleo mais escuro, borda inferior iluminada),
  // espalhadas pelo céu em parallax lento com volta (wrap).
  const cloud = (cx: number, cy: number, w: number, h: number) => {
    const layers: Array<[number, number, number, string]> = [
      [0, 0, 1, 'rgba(74,62,64,0.55)'],
      [0, -h * 0.1, 0.82, 'rgba(56,48,52,0.62)'],
      [0, -h * 0.2, 0.6, 'rgba(40,34,38,0.68)'],
    ];
    for (const [dx, dy, k, color] of layers) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + dy, (w / 2) * k, (h / 2) * (0.55 + 0.45 * k), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // borda inferior pegando o âmbar do horizonte
    ctx.fillStyle = 'rgba(222,138,78,0.34)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.3, w * 0.36, h * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,168,102,0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.42, w * 0.26, h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const cloudRow = (par: number, items: Array<[number, number, number, number]>) => {
    const span = 1500;
    const off = (s.camera.x * par) % span;
    for (const [x, y, w, h] of items) {
      for (const rep of [-span, 0, span]) {
        const cx = x - off + rep;
        if (cx + w / 2 > -20 && cx - w / 2 < CANVAS_W + 20) cloud(cx, y, w, h);
      }
    }
  };
  cloudRow(0.02, [
    [140, 26, 430, 52], [620, 16, 360, 44], [1060, 34, 470, 56], [1420, 20, 340, 42],
  ]);
  cloudRow(0.045, [
    [330, 82, 380, 46], [860, 68, 330, 40], [1290, 92, 420, 50], [60, 104, 300, 38],
  ]);
  cloudRow(0.07, [
    [180, 150, 340, 40], [720, 138, 390, 44], [1180, 162, 320, 38],
  ]);

  // Blocos habitacionais abandonados em parallax: janelas vazias/quebradas,
  // varandas, ar-condicionado esquecido, roupa que ninguém recolheu,
  // mato e ferrugem. Muitos prédios — o peso sombrio fica, a luz é que muda.
  const layer = (
    par: number, baseY: number, minH: number, maxH: number,
    color: string, seed: number, detail: boolean,
  ) => {
    const widths: number[] = [];
    let total = 0;
    for (let i = 0; i < 18; i++) { const w = 90 + rand3(i, seed) * 130; widths.push(w); total += w; }
    let x = -((s.camera.x * par) % total);
    for (let rep = 0; rep < 2; rep++) {
      for (let i = 0; i < 18; i++) {
        const w = widths[i];
        const h = minH + rand3(i, seed + 1) * (maxH - minH);
        const id = i + seed * 100;
        if (x + w > -4 && x < CANVAS_W + 4) {
          ctx.fillStyle = color;
          ctx.fillRect(x, baseY - h, w - 4, h);
          // topo quebrado da ruína + caixa d'água / antena torta
          if (rand3(i, seed + 5) > 0.4) ctx.fillRect(x + w * 0.52, baseY - h - 15, w * 0.32, 15);
          if (rand3(i, seed + 6) > 0.55) {
            ctx.fillRect(x + w * 0.16, baseY - h - 20, 30, 20); // caixa d'água
            ctx.fillRect(x + w * 0.16 + 3, baseY - h - 26, 24, 6);
          }
          if (rand3(i, seed + 7) > 0.6) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + w * 0.78, baseY - h);
            ctx.lineTo(x + w * 0.78 + 7, baseY - h - 40);
            ctx.moveTo(x + w * 0.78 - 8, baseY - h - 30);
            ctx.lineTo(x + w * 0.78 + 16, baseY - h - 34);
            ctx.stroke();
          }
          // fileiras de janelas de moradia: vazias, quebradas, tapadas
          for (let row = 0; baseY - h + 16 + row * 30 < baseY - 18; row++) {
            const wy = baseY - h + 16 + row * 30;
            for (let col = 0; x + 12 + col * 26 < x + w - 18; col++) {
              const wx = x + 12 + col * 26;
              const wid = id * 37 + row * 11 + col;
              const r = rand3(wid, seed + 4);
              if (r < 0.18) continue; // parede cega / janela sumida
              ctx.fillStyle = 'rgba(12,10,12,0.92)'; // vão vazio, sem vidro
              ctx.fillRect(wx, wy, 13, 17);
              if (detail) {
                ctx.strokeStyle = 'rgba(150,124,96,0.35)'; // caixilho gasto
                ctx.lineWidth = 1;
                ctx.strokeRect(wx + 0.5, wy + 0.5, 12, 16);
                if (r > 0.9) { // tábuas pregadas
                  ctx.strokeStyle = 'rgba(96,72,50,0.8)';
                  ctx.beginPath();
                  ctx.moveTo(wx - 1, wy + 3); ctx.lineTo(wx + 14, wy + 7);
                  ctx.moveTo(wx - 1, wy + 12); ctx.lineTo(wx + 14, wy + 9);
                  ctx.stroke();
                } else if (r > 0.8) { // caco de vidro pegando o entardecer
                  ctx.fillStyle = 'rgba(255,166,92,0.4)';
                  ctx.beginPath();
                  ctx.moveTo(wx + 1, wy + 16);
                  ctx.lineTo(wx + 8, wy + 5);
                  ctx.lineTo(wx + 12, wy + 16);
                  ctx.closePath();
                  ctx.fill();
                }
                if (rand3(wid, seed + 8) > 0.72) rust3(ctx, wx + 6, wy + 17, 18 + rand3(wid, seed + 9) * 24, 4);
              }
            }
            // varanda de um apartamento por andar (camada da frente)
            if (detail && rand3(id + row, seed + 10) > 0.45) {
              const bx = x + 14 + rand3(id + row, seed + 11) * Math.max(10, w - 84);
              ctx.fillStyle = 'rgba(40,33,29,0.95)';
              ctx.fillRect(bx, wy + 19, 52, 5); // laje
              ctx.strokeStyle = 'rgba(20,17,16,0.9)';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(bx, wy + 19); ctx.lineTo(bx, wy + 4);
              ctx.moveTo(bx + 52, wy + 19); ctx.lineTo(bx + 52, wy + 4);
              ctx.moveTo(bx, wy + 4); ctx.lineTo(bx + 52, wy + 4);
              for (let k = 1; k < 6; k++) {
                ctx.moveTo(bx + k * 8.6, wy + 19);
                ctx.lineTo(bx + k * 8.6, wy + 4);
              }
              ctx.stroke();
              if (rand3(id + row, seed + 12) > 0.6) { // roupa esquecida no varal
                ctx.strokeStyle = 'rgba(30,26,24,0.8)';
                ctx.beginPath();
                ctx.moveTo(bx + 4, wy - 2); ctx.lineTo(bx + 48, wy - 2);
                ctx.stroke();
                ctx.fillStyle = 'rgba(122,96,84,0.75)';
                ctx.fillRect(bx + 10, wy - 2, 12, 15);
                ctx.fillStyle = 'rgba(84,92,104,0.7)';
                ctx.fillRect(bx + 28, wy - 2, 10, 12);
              }
              rust3(ctx, bx + 8, wy + 24, 26, 6);
            }
          }
          if (detail) {
            // reboco descascado + rachadura + mato na base do bloco
            if (rand3(id, seed + 13) > 0.35) {
              peel3(ctx, x + w * (0.25 + rand3(id, seed + 14) * 0.5), baseY - h * (0.35 + rand3(id, seed + 15) * 0.4), 44, 34, id);
            }
            if (rand3(id, seed + 16) > 0.4) crack3(ctx, x + w * rand3(id, seed + 17), baseY - h + 6, h * 0.55, id, 0.45);
            if (rand3(id, seed + 18) > 0.3) vine3(ctx, x + 8 + rand3(id, seed + 19) * (w - 20), baseY, 60 + rand3(id, seed + 20) * 90, id);
          }
        }
        x += w;
      }
    }
  };
  layer(0.15, GROUND_Y + 6, 150, 320, 'rgba(116,88,72,0.9)', 31, false);
  layer(0.42, GROUND_Y + 10, 80, 205, 'rgba(74,60,50,0.97)', 47, true);
}

function drawCover(ctx: CanvasRenderingContext2D, c: Cover, camX: number, assets: Fase3DrawAssets): void {
  const cx = c.x - camX;
  if (cx + c.w < -30 || cx > CANVAS_W + 30) return;
  // sombra longa do entardecer no chão (como na Fase 2, mais quente)
  ctx.fillStyle = 'rgba(24,12,8,0.5)';
  ctx.beginPath();
  ctx.ellipse(cx + c.w / 2 + 16, GROUND_Y + 4, c.w / 2 + 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = c.kind === 'pneus' ? assets.coverPneus
    : c.kind === 'mureta' ? assets.coverMureta
    : c.kind === 'muretaLarga' ? assets.coverMuretaLarga
    : c.kind === 'bloco' ? assets.coverBloco
    : null;
  if (imgOk(img)) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, cx, GROUND_Y - c.h + 2, c.w, c.h);
    ctx.imageSmoothingEnabled = true;
    return;
  }
  if (c.kind === 'caixote') {
    // caixotes de madeira empilhados, luz quente no topo
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(cx, GROUND_Y - c.h, c.w, c.h);
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(cx, GROUND_Y - c.h, c.w, 6);
    ctx.strokeStyle = 'rgba(28,20,14,0.8)';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx + 2, GROUND_Y - c.h + 2, c.w - 4, c.h - 4);
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y - c.h / 2); ctx.lineTo(cx + c.w, GROUND_Y - c.h / 2);
    ctx.moveTo(cx + c.w / 2, GROUND_Y - c.h); ctx.lineTo(cx + c.w / 2, GROUND_Y);
    ctx.moveTo(cx + 4, GROUND_Y - 4); ctx.lineTo(cx + c.w / 2 - 4, GROUND_Y - c.h / 2 - 4);
    ctx.moveTo(cx + c.w - 4, GROUND_Y - 4); ctx.lineTo(cx + c.w / 2 + 4, GROUND_Y - c.h / 2 - 4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40,28,18,0.55)';
    ctx.lineWidth = 1.4;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(cx + 6, GROUND_Y - c.h + k * (c.h / 4));
      ctx.lineTo(cx + c.w - 6, GROUND_Y - c.h + k * (c.h / 4));
      ctx.stroke();
    }
    rust3(ctx, cx + c.w - 16, GROUND_Y - c.h + 8, c.h - 16, 7);
  } else if (c.kind === 'barris') {
    // três barris industriais enferrujados
    for (let k = 0; k < 3; k++) {
      const bx = cx + 6 + k * 42;
      const bh = c.h - (k === 1 ? 0 : 10);
      ctx.fillStyle = k === 1 ? '#5c4a34' : '#4e4030';
      ctx.beginPath(); ctx.roundRect(bx, GROUND_Y - bh, 40, bh, 6); ctx.fill();
      ctx.fillStyle = '#96683e';
      ctx.beginPath(); ctx.ellipse(bx + 20, GROUND_Y - bh + 3, 20, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(24,17,12,0.75)';
      ctx.lineWidth = 2.4;
      for (const ry of [0.28, 0.55, 0.82]) {
        ctx.beginPath();
        ctx.moveTo(bx + 1, GROUND_Y - bh * ry);
        ctx.lineTo(bx + 39, GROUND_Y - bh * ry);
        ctx.stroke();
      }
      rust3(ctx, bx + 12, GROUND_Y - bh + 12, bh - 22, 8);
      ctx.fillStyle = 'rgba(255,170,100,0.16)';
      ctx.fillRect(bx + 4, GROUND_Y - bh + 6, 7, bh - 14);
    }
  } else if (c.kind === 'maquina') {
    // máquina industrial abandonada: carcaça, painel, cano e volante
    ctx.fillStyle = '#42382e';
    ctx.beginPath(); ctx.roundRect(cx, GROUND_Y - c.h, c.w, c.h, 8); ctx.fill();
    ctx.fillStyle = '#7a5a3c';
    ctx.fillRect(cx + 4, GROUND_Y - c.h, c.w - 8, 6);
    ctx.fillStyle = '#2e2620';
    ctx.beginPath(); ctx.roundRect(cx + 14, GROUND_Y - c.h + 16, 62, 44, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(150,124,96,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx + 15, GROUND_Y - c.h + 17, 60, 42);
    for (let k = 0; k < 3; k++) { // botões/luzes mortas do painel
      ctx.fillStyle = ['#6e3a30', '#5c5a34', '#3a4a5c'][k];
      ctx.beginPath(); ctx.arc(cx + 28 + k * 18, GROUND_Y - c.h + 30, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(20,15,12,0.8)';
    ctx.beginPath();
    ctx.moveTo(cx + 22, GROUND_Y - c.h + 48); ctx.lineTo(cx + 68, GROUND_Y - c.h + 48);
    ctx.stroke();
    // volante enferrujado
    ctx.strokeStyle = '#6e4a2e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx + c.w - 38, GROUND_Y - 40, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + c.w - 62, GROUND_Y - 40); ctx.lineTo(cx + c.w - 14, GROUND_Y - 40);
    ctx.moveTo(cx + c.w - 38, GROUND_Y - 64); ctx.lineTo(cx + c.w - 38, GROUND_Y - 16);
    ctx.stroke();
    // cano subindo da carcaça
    ctx.fillStyle = '#4a3a2c';
    ctx.fillRect(cx + c.w - 58, GROUND_Y - c.h - 34, 16, 36);
    ctx.fillStyle = '#96683e';
    ctx.fillRect(cx + c.w - 58, GROUND_Y - c.h - 34, 16, 4);
    rust3(ctx, cx + 30, GROUND_Y - c.h + 62, 26, 10);
    rust3(ctx, cx + c.w - 50, GROUND_Y - c.h + 4, c.h - 12, 8);
    vine3(ctx, cx + 8, GROUND_Y, c.h * 0.6, c.x + 31);
  } else if (c.kind === 'mureta' || c.kind === 'muretaLarga') {
    // mureta QUEBRADA das ruínas: topo irregular em degraus, concreto
    // descascado, tijolo exposto, vergalhão e mato na base — no lugar
    // das coberturas reaproveitadas da Fase 2 (mesma hitbox).
    const top = GROUND_Y - c.h;
    const steps = 6;
    const prof: number[] = [];
    for (let k = 0; k <= steps; k++) {
      const edge = k === 0 || k === steps;
      prof.push(top + (edge ? rand3(c.x + k, 211) * 8 : 8 + rand3(c.x + k, 223) * Math.min(30, c.h * 0.3)));
    }
    ctx.fillStyle = '#635343';
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y);
    for (let k = 0; k <= steps; k++) ctx.lineTo(cx + (c.w * k) / steps, prof[k]);
    ctx.lineTo(cx + c.w, GROUND_Y);
    ctx.closePath(); ctx.fill();
    // base cheia encostada no chão (pés de quem agacha atrás não vazam)
    ctx.fillRect(cx, GROUND_Y - 20, c.w, 20);
    // aresta do topo quebrado pegando o sol baixo
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let k = 0; k <= steps; k++) {
      const px = cx + (c.w * k) / steps;
      if (k === 0) ctx.moveTo(px, prof[k] + 2); else ctx.lineTo(px, prof[k] + 2);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,170,100,0.10)';
    ctx.fillRect(cx, top + 16, c.w, 10);
    // fiadas de tijolo expostas onde o reboco caiu
    for (const [bx, by, bw] of [[0.16, 0.42, 0.34], [0.58, 0.66, 0.3]] as const) {
      const x0 = cx + c.w * bx, y0 = top + c.h * by, w0 = c.w * bw;
      ctx.fillStyle = '#6e4a38';
      ctx.fillRect(x0, y0, w0, 22);
      ctx.strokeStyle = 'rgba(28,20,16,0.65)';
      ctx.lineWidth = 1.4;
      for (let r = 1; r < 3; r++) {
        ctx.beginPath(); ctx.moveTo(x0, y0 + r * 7.3); ctx.lineTo(x0 + w0, y0 + r * 7.3); ctx.stroke();
      }
      for (let vx = x0 + 12; vx < x0 + w0; vx += 16) {
        ctx.beginPath(); ctx.moveTo(vx, y0); ctx.lineTo(vx, y0 + 22); ctx.stroke();
      }
    }
    peel3(ctx, cx + c.w * 0.78, top + c.h * 0.34, 40, 28, c.x + 7);
    crack3(ctx, cx + c.w * 0.34, top + 16, c.h - 30, c.x + 11, 0.6);
    crack3(ctx, cx + c.w * 0.82, top + 12, c.h * 0.55, c.x + 15, 0.5);
    rust3(ctx, cx + c.w * 0.52, top + 20, c.h - 34, 8);
    // vergalhões tortos saindo do topo quebrado
    ctx.strokeStyle = 'rgba(96,54,34,0.95)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx + c.w * 0.3, prof[2] + 4);
    ctx.quadraticCurveTo(cx + c.w * 0.27, prof[2] - 14, cx + c.w * 0.36, prof[2] - 18);
    ctx.moveTo(cx + c.w * 0.68, prof[4] + 4);
    ctx.quadraticCurveTo(cx + c.w * 0.72, prof[4] - 12, cx + c.w * 0.8, prof[4] - 10);
    ctx.stroke();
    // pedaços caídos encostados na base + mato
    ctx.fillStyle = '#5d4e40';
    ctx.beginPath();
    ctx.moveTo(cx + 4, GROUND_Y); ctx.lineTo(cx + 22, GROUND_Y - 14); ctx.lineTo(cx + 44, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + c.w - 48, GROUND_Y); ctx.lineTo(cx + c.w - 26, GROUND_Y - 11); ctx.lineTo(cx + c.w - 4, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4a38';
    ctx.fillRect(cx + c.w * 0.44, GROUND_Y - 9, 20, 8);
    vine3(ctx, cx + 10, GROUND_Y, c.h * 0.62, c.x + 21);
    vine3(ctx, cx + c.w - 12, GROUND_Y, c.h * 0.45, c.x + 27);
  } else if (c.kind === 'bloco') {
    // BLOCO/pedaço de laje de concreto caído das ruínas: placa grossa
    // inclinada, face lateral escura, rachaduras, entulho na base.
    const top = GROUND_Y - c.h;
    ctx.fillStyle = '#6a5847';
    ctx.beginPath();
    ctx.moveTo(cx + 14, top + 10);
    ctx.lineTo(cx + c.w - 26, top);
    ctx.lineTo(cx + c.w - 6, GROUND_Y);
    ctx.lineTo(cx, GROUND_Y);
    ctx.closePath(); ctx.fill();
    // espessura da laje no topo, pegando o entardecer
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.moveTo(cx + 14, top + 10);
    ctx.lineTo(cx + c.w - 26, top);
    ctx.lineTo(cx + c.w - 12, top + 14);
    ctx.lineTo(cx + 26, top + 24);
    ctx.closePath(); ctx.fill();
    // lateral direita em sombra
    ctx.fillStyle = '#3f352c';
    ctx.beginPath();
    ctx.moveTo(cx + c.w - 26, top);
    ctx.lineTo(cx + c.w - 12, top + 14);
    ctx.lineTo(cx + c.w - 6, GROUND_Y);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(cx, GROUND_Y - 18, c.w - 6, 18); // base cheia no chão
    ctx.fillStyle = 'rgba(255,170,100,0.12)';
    ctx.beginPath();
    ctx.moveTo(cx + 18, top + 26); ctx.lineTo(cx + c.w - 30, top + 16);
    ctx.lineTo(cx + c.w - 24, top + 40); ctx.lineTo(cx + 24, top + 50);
    ctx.closePath(); ctx.fill();
    peel3(ctx, cx + c.w * 0.42, top + c.h * 0.52, 46, 34, c.x + 3);
    crack3(ctx, cx + c.w * 0.3, top + 22, c.h - 40, c.x + 9, 0.65);
    crack3(ctx, cx + c.w * 0.66, top + 18, c.h * 0.6, c.x + 13, 0.5);
    // agregados/pedrinhas expostos no concreto quebrado
    ctx.fillStyle = 'rgba(190,164,134,0.5)';
    for (let k = 0; k < 14; k++) {
      const px = cx + 14 + rand3(c.x + k, 307) * (c.w - 44);
      const py = top + 30 + rand3(c.x + k, 311) * (c.h - 48);
      ctx.fillRect(px, py, 3.4, 2.6);
    }
    rust3(ctx, cx + c.w * 0.74, top + 26, c.h - 44, 8);
    // vergalhão dobrado saindo da laje
    ctx.strokeStyle = 'rgba(96,54,34,0.95)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + c.w * 0.52, top + 12);
    ctx.quadraticCurveTo(cx + c.w * 0.5, top - 16, cx + c.w * 0.62, top - 20);
    ctx.moveTo(cx + c.w * 0.24, top + 18);
    ctx.quadraticCurveTo(cx + c.w * 0.18, top - 8, cx + c.w * 0.26, top - 14);
    ctx.stroke();
    // entulho e tijolo encostados na base + mato
    ctx.fillStyle = '#5d4e40';
    ctx.beginPath();
    ctx.moveTo(cx + 2, GROUND_Y); ctx.lineTo(cx + 26, GROUND_Y - 16); ctx.lineTo(cx + 52, GROUND_Y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4a38';
    ctx.fillRect(cx + c.w - 46, GROUND_Y - 10, 24, 9);
    ctx.fillRect(cx + c.w * 0.4, GROUND_Y - 8, 18, 7);
    vine3(ctx, cx + c.w - 16, GROUND_Y, c.h * 0.55, c.x + 25);
    vine3(ctx, cx + 12, GROUND_Y, c.h * 0.4, c.x + 29);
  } else if (c.kind === 'muro') {
    // muro de concreto DESCASCADO do beco, luz quente do fim do dia no topo
    ctx.fillStyle = '#50443a';
    ctx.fillRect(cx, GROUND_Y - c.h, c.w, c.h);
    ctx.fillStyle = '#7a5a3c'; // topo pegando o sol baixo
    ctx.fillRect(cx, GROUND_Y - c.h, c.w, 6);
    ctx.fillStyle = 'rgba(255,170,100,0.14)';
    ctx.fillRect(cx, GROUND_Y - c.h + 6, c.w, 12);
    peel3(ctx, cx + c.w * 0.3, GROUND_Y - c.h * 0.55, 52, 36, c.x);
    peel3(ctx, cx + c.w * 0.74, GROUND_Y - c.h * 0.32, 38, 26, c.x + 5);
    ctx.strokeStyle = 'rgba(20,15,12,0.55)';
    ctx.lineWidth = 1;
    for (let fx = cx + 30; fx < cx + c.w; fx += 38) {
      ctx.beginPath(); ctx.moveTo(fx, GROUND_Y - c.h + 8); ctx.lineTo(fx, GROUND_Y); ctx.stroke();
    }
    crack3(ctx, cx + 24, GROUND_Y - c.h + 8, c.h - 16, c.x + 9, 0.6);
    crack3(ctx, cx + c.w - 30, GROUND_Y - c.h + 6, c.h * 0.6, c.x + 13, 0.5);
    rust3(ctx, cx + c.w - 18, GROUND_Y - c.h + 10, c.h - 18, 9);
    vine3(ctx, cx + 12, GROUND_Y, c.h * 0.8, c.x + 17);
    vine3(ctx, cx + c.w - 8, GROUND_Y, c.h * 0.55, c.x + 19);
    // pichação apagada de quem morava aqui
    ctx.strokeStyle = 'rgba(168,140,110,0.28)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx + c.w * 0.42, GROUND_Y - 22);
    ctx.quadraticCurveTo(cx + c.w * 0.52, GROUND_Y - 38, cx + c.w * 0.6, GROUND_Y - 24);
    ctx.quadraticCurveTo(cx + c.w * 0.66, GROUND_Y - 14, cx + c.w * 0.72, GROUND_Y - 26);
    ctx.stroke();
  } else {
    // pilha de destroços: concreto quebrado, tijolo, vergalhão, poeira
    ctx.fillStyle = '#4d4137';
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y);
    ctx.lineTo(cx + 26, GROUND_Y - c.h);
    ctx.lineTo(cx + c.w - 30, GROUND_Y - c.h + 10);
    ctx.lineTo(cx + c.w, GROUND_Y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#54463a'; // face pegando o entardecer
    ctx.beginPath();
    ctx.moveTo(cx + 26, GROUND_Y - c.h);
    ctx.lineTo(cx + c.w - 30, GROUND_Y - c.h + 10);
    ctx.lineTo(cx + c.w - 44, GROUND_Y - c.h + 24);
    ctx.lineTo(cx + 40, GROUND_Y - c.h + 16);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6e4a38'; // pedaços de tijolo
    ctx.fillRect(cx + 34, GROUND_Y - c.h + 18, 30, 11);
    ctx.fillRect(cx + c.w - 64, GROUND_Y - 24, 26, 9);
    ctx.fillRect(cx + 58, GROUND_Y - 16, 20, 8);
    ctx.strokeStyle = 'rgba(24,18,14,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + 60, GROUND_Y - c.h + 6);
    ctx.lineTo(cx + 86, GROUND_Y - 16);
    ctx.moveTo(cx + c.w - 52, GROUND_Y - c.h + 14);
    ctx.lineTo(cx + c.w - 70, GROUND_Y - 20);
    ctx.stroke();
    // vergalhões tortos saindo do concreto
    ctx.strokeStyle = 'rgba(90,52,34,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx + 44, GROUND_Y - c.h + 12);
    ctx.quadraticCurveTo(cx + 38, GROUND_Y - c.h - 12, cx + 52, GROUND_Y - c.h - 16);
    ctx.moveTo(cx + c.w - 40, GROUND_Y - c.h + 18);
    ctx.quadraticCurveTo(cx + c.w - 30, GROUND_Y - c.h - 4, cx + c.w - 20, GROUND_Y - c.h - 2);
    ctx.stroke();
    vine3(ctx, cx + c.w * 0.55, GROUND_Y, c.h * 0.7, c.x + 23);
  }
}

// Parede de fundo do beco: resto de bloco habitacional atrás dos atores —
// janela vazia, reboco descascado, rachadura, mato e ferrugem.
function drawRuinWall3(ctx: CanvasRenderingContext2D, x: number, w: number, h: number, seed: number): void {
  ctx.fillStyle = '#4a3e34';
  ctx.fillRect(x, GROUND_Y - h, w, h);
  ctx.fillStyle = '#6e5138'; // topo quebrado pegando o sol
  ctx.fillRect(x, GROUND_Y - h, w, 5);
  // dentes do topo desmoronado
  ctx.fillStyle = '#4a3e34';
  for (let i = 0; i < 5; i++) {
    const nx = x + rand3(seed + i, 113) * (w - 40);
    ctx.fillRect(nx, GROUND_Y - h - 2, 26 + rand3(seed + i, 127) * 30, 8 + rand3(seed + i, 131) * 12);
  }
  // janelas vazias da moradia antiga
  for (let col = 0; x + 26 + col * 74 < x + w - 30; col++) {
    const wx = x + 26 + col * 74;
    const wy = GROUND_Y - h + 26;
    if (h < 120 && col % 2 === 1) continue;
    ctx.fillStyle = 'rgba(14,11,12,0.95)';
    ctx.fillRect(wx, wy, 34, 48);
    ctx.strokeStyle = 'rgba(158,130,100,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx + 1, wy + 1, 32, 46);
    ctx.beginPath();
    ctx.moveTo(wx + 17, wy); ctx.lineTo(wx + 17, wy + 48);
    ctx.moveTo(wx, wy + 24); ctx.lineTo(wx + 34, wy + 24);
    ctx.stroke();
    if (rand3(seed + col, 137) > 0.55) { // cortina esquecida, desbotada
      ctx.fillStyle = 'rgba(140,116,96,0.55)';
      ctx.beginPath();
      ctx.moveTo(wx + 2, wy + 2);
      ctx.lineTo(wx + 16, wy + 2);
      ctx.lineTo(wx + 12, wy + 34);
      ctx.lineTo(wx + 3, wy + 30);
      ctx.closePath();
      ctx.fill();
    }
    rust3(ctx, wx + 17, wy + 48, 30, 8);
  }
  peel3(ctx, x + w * 0.22, GROUND_Y - h * 0.42, 64, 44, seed + 3);
  peel3(ctx, x + w * 0.78, GROUND_Y - h * 0.6, 48, 34, seed + 7);
  crack3(ctx, x + w * 0.45, GROUND_Y - h + 4, h * 0.8, seed + 11, 0.55);
  crack3(ctx, x + w * 0.88, GROUND_Y - h + 4, h * 0.55, seed + 13, 0.45);
  vine3(ctx, x + 14, GROUND_Y, h * 0.85, seed + 17);
  vine3(ctx, x + w - 20, GROUND_Y, h * 0.6, seed + 19);
  // pichação apagada
  ctx.strokeStyle = 'rgba(176,148,116,0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, GROUND_Y - 34);
  ctx.quadraticCurveTo(x + w * 0.42, GROUND_Y - 58, x + w * 0.52, GROUND_Y - 36);
  ctx.quadraticCurveTo(x + w * 0.6, GROUND_Y - 22, x + w * 0.68, GROUND_Y - 40);
  ctx.stroke();
}

// ── Galpão industrial (segunda metade) ─────────────────────────────────────
// Antiga zona industrial nos arredores de Tamaré: estrutura enferrujada,
// luz do entardecer entrando pelas telhas quebradas e janelões altos,
// poeira no ar, baias de cativeiro com grades/colchões/pertences.
function drawGalpao(ctx: CanvasRenderingContext2D, s: Fase3State, assets: Fase3DrawAssets): void {
  const camX = s.camera.x;
  // parede de fundo: chapas corrugadas escuras, quentes do fim do dia
  const wg = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  wg.addColorStop(0, '#241d1a');
  wg.addColorStop(0.55, '#3a2f28');
  wg.addColorStop(1, '#46382c');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, CANVAS_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(12,9,8,0.5)';
  ctx.lineWidth = 2;
  for (let x = 18 - (camX % 36); x < CANVAS_W; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,170,100,0.06)';
  for (let x = 24 - (camX % 36); x < CANVAS_W; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
  }
  // ferrugem escorrendo das chapas + manchas de umidade
  for (let i = 0; i < 22; i++) {
    const gx = ((i * 211) % 2600) - camX;
    if (gx < -30 || gx > CANVAS_W + 30) continue;
    rust3(ctx, gx, 40 + (i % 5) * 34, 90 + (i % 7) * 26, 9);
  }

  // janelões altos quebrados com o entardecer + feixes de luz e poeira
  for (const wx0 of [360, 980, 1600, 2220]) {
    const wx = wx0 - camX;
    if (wx + 300 < -40 || wx > CANVAS_W + 40) continue;
    const wy = 34, ww = 280, wh = 118;
    const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, '#7a5a44');
    sky.addColorStop(0.6, '#c07a3e');
    sky.addColorStop(1, '#e09a52');
    ctx.fillStyle = sky;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = 'rgba(52,40,34,0.85)'; // telhados/ruínas lá fora
    ctx.fillRect(wx, wy + wh - 34, 90, 34);
    ctx.fillRect(wx + 120, wy + wh - 22, 70, 22);
    ctx.fillRect(wx + 215, wy + wh - 42, 65, 42);
    // caixilhos e vidros quebrados
    ctx.strokeStyle = 'rgba(24,18,15,0.95)';
    ctx.lineWidth = 5;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.lineWidth = 3;
    for (let k = 1; k < 5; k++) {
      ctx.beginPath(); ctx.moveTo(wx + k * (ww / 5), wy); ctx.lineTo(wx + k * (ww / 5), wy + wh); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,210,160,0.35)'; // cacos pegando o sol
    ctx.beginPath();
    ctx.moveTo(wx + 8, wy + wh - 6); ctx.lineTo(wx + 40, wy + wh - 40); ctx.lineTo(wx + 52, wy + wh - 6);
    ctx.closePath(); ctx.fill();
    // feixe de luz diagonal até o chão
    const beam = ctx.createLinearGradient(wx, wy, wx + 190, GROUND_Y);
    beam.addColorStop(0, 'rgba(255,178,102,0.20)');
    beam.addColorStop(1, 'rgba(255,178,102,0.02)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(wx + 18, wy + wh);
    ctx.lineTo(wx + ww - 30, wy + wh);
    ctx.lineTo(wx + ww + 130, GROUND_Y);
    ctx.lineTo(wx + 150, GROUND_Y);
    ctx.closePath(); ctx.fill();
  }
  // poeira suspensa nos feixes
  for (let i = 0; i < 46; i++) {
    const px = ((i * 137 + Math.sin(s.time * 0.4 + i) * 9) % 2600) - camX;
    if (px < 0 || px > CANVAS_W) continue;
    const py = 70 + ((i * 61) % 300) + Math.sin(s.time * 0.6 + i * 1.7) * 6;
    ctx.fillStyle = 'rgba(255,205,150,0.4)';
    ctx.fillRect(px, py, 2, 2);
  }

  // tesouras do telhado + luminárias apagadas penduradas
  ctx.strokeStyle = 'rgba(16,12,10,0.95)';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(CANVAS_W, 26); ctx.stroke();
  ctx.lineWidth = 4;
  for (let x = -((camX) % 420); x < CANVAS_W + 420; x += 420) {
    ctx.beginPath();
    ctx.moveTo(x, 26); ctx.lineTo(x + 210, 74); ctx.lineTo(x + 420, 26);
    ctx.moveTo(x + 210, 74); ctx.lineTo(x + 210, 26);
    ctx.stroke();
    // luminária industrial apagada
    ctx.strokeStyle = 'rgba(16,12,10,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 210, 74); ctx.lineTo(x + 210, 104); ctx.stroke();
    ctx.fillStyle = '#2c2622';
    ctx.beginPath();
    ctx.moveTo(x + 192, 122); ctx.lineTo(x + 228, 122); ctx.lineTo(x + 218, 104); ctx.lineTo(x + 202, 104);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(16,12,10,0.95)';
    ctx.lineWidth = 4;
  }
  // pilares de aço enferrujado
  for (let px0 = 120; px0 < 2600; px0 += 620) {
    const px = px0 - camX;
    if (px < -60 || px > CANVAS_W + 60) continue;
    ctx.fillStyle = '#33291f';
    ctx.fillRect(px, 26, 30, GROUND_Y - 26);
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(px, 26, 7, GROUND_Y - 26);
    rust3(ctx, px + 20, 90, 190, 10);
    ctx.fillStyle = '#241c15';
    ctx.fillRect(px - 6, GROUND_Y - 26, 42, 26);
  }

  // baias do cativeiro: grade atrás dos prisioneiros, colchões e pertences
  for (const bay of [{ x: 610, w: 270 }, { x: 1110, w: 270 }, { x: 1610, w: 270 }, { x: 1870, w: 620 }]) {
    const bx = bay.x - camX;
    if (bx + bay.w < -30 || bx > CANVAS_W + 30) continue;
    const top = GROUND_Y - 178;
    ctx.fillStyle = 'rgba(18,14,12,0.55)';
    ctx.fillRect(bx, top, bay.w, 178);
    ctx.strokeStyle = 'rgba(96,84,70,0.75)';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(bx, top, bay.w, 178);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(110,96,80,0.5)';
    for (let gx = bx + 16; gx < bx + bay.w; gx += 16) {
      ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, GROUND_Y); ctx.stroke();
    }
    for (let gy = top + 22; gy < GROUND_Y; gy += 22) {
      ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + bay.w, gy); ctx.stroke();
    }
    // colchões finos, cobertores e trouxas de pertences no chão da baia
    for (let k = 0; k < 3; k++) {
      const mx = bx + 18 + k * (bay.w / 3);
      ctx.fillStyle = k % 2 ? '#4c4238' : '#54463a';
      ctx.beginPath(); ctx.roundRect(mx, GROUND_Y - 13, 74, 13, 4); ctx.fill();
      ctx.fillStyle = ['#5e4a3a', '#44505c', '#5c4450'][k % 3];
      ctx.beginPath(); ctx.roundRect(mx + 6, GROUND_Y - 19, 40, 9, 4); ctx.fill();
    }
    ctx.fillStyle = '#3d342a'; // balde
    ctx.fillRect(bx + bay.w - 34, GROUND_Y - 24, 22, 24);
    ctx.fillStyle = 'rgba(255,180,110,0.25)';
    ctx.fillRect(bx + bay.w - 34, GROUND_Y - 24, 22, 3);
  }

  // chão de concreto rachado, manchas de óleo e poça pegando o sol
  const fg = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
  fg.addColorStop(0, '#43332a');
  fg.addColorStop(0.3, '#35281f');
  fg.addColorStop(1, '#211812');
  ctx.fillStyle = fg;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = '#a06c3e';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 3);
  ctx.strokeStyle = 'rgba(16,11,9,0.6)';
  ctx.lineWidth = 1.4;
  for (let x = 40 - (camX % 180); x < CANVAS_W; x += 180) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 4); ctx.lineTo(x - 26, CANVAS_H); ctx.stroke();
  }
  for (let i = 0; i < 18; i++) {
    const gx = ((i * 293) % 2600) - camX;
    if (gx < -60 || gx > CANVAS_W + 60) continue;
    ctx.fillStyle = 'rgba(14,10,10,0.5)';
    ctx.beginPath();
    ctx.ellipse(gx, GROUND_Y + 26 + (i % 4) * 13, 44, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const puddleX = 1330 - camX;
  if (puddleX > -160 && puddleX < CANVAS_W + 160) {
    ctx.fillStyle = 'rgba(232,150,80,0.4)';
    ctx.beginPath();
    ctx.ellipse(puddleX, GROUND_Y + 30, 96, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,205,150,0.5)';
    ctx.beginPath();
    ctx.ellipse(puddleX - 22, GROUND_Y + 28, 40, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const c of GALPAO_COVERS) drawCover(ctx, c, camX, assets);

  // pilha de três corpos onde o Kadu senta (os que ele já derrubou)
  const pileX = 2050 - camX;
  if (pileX > -220 && pileX < CANVAS_W + 220) {
    const down = tinted(assets.guardDown, 220, 0.5, 0.12);
    ctx.fillStyle = 'rgba(20,10,8,0.55)';
    ctx.beginPath();
    ctx.ellipse(pileX + 10, GROUND_Y + 5, 140, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    if (down) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(down, 520, 0, 260, 158, pileX - 138, GROUND_Y - 158, 260, 158);
      ctx.save();
      ctx.translate(pileX, 0); ctx.scale(-1, 1); ctx.translate(-pileX, 0);
      ctx.drawImage(down, 520, 0, 260, 158, pileX - 122, GROUND_Y - 158 - 24, 260, 158);
      ctx.restore();
      ctx.drawImage(down, 520, 0, 260, 158, pileX - 130, GROUND_Y - 158 - 46, 260, 158);
      ctx.imageSmoothingEnabled = true;
    }
  }

  // portão de entrada à esquerda (por onde o trio chega / Prata começa)
  const gateX = 96 - camX;
  if (gateX > -180 && gateX < CANVAS_W + 60) {
    ctx.fillStyle = 'rgba(240,170,100,0.28)';
    ctx.fillRect(gateX, GROUND_Y - 196, 120, 196);
    ctx.strokeStyle = 'rgba(20,15,12,0.95)';
    ctx.lineWidth = 6;
    ctx.strokeRect(gateX, GROUND_Y - 196, 120, 196);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gateX + 60, GROUND_Y - 196); ctx.lineTo(gateX + 60, GROUND_Y);
    ctx.stroke();
  }
}

function drawWorld3(ctx: CanvasRenderingContext2D, s: Fase3State, assets: Fase3DrawAssets): void {
  const camX = s.camera.x;
  drawBackdrop3(ctx, s);

  // Paredes do beco entre os blocos (fundo imediato, atrás dos atores)
  for (const seg of [
    { x: 90, w: 340, h: 168 }, { x: 560, w: 300, h: 128 },
    { x: 1180, w: 360, h: 158 }, { x: 1920, w: 380, h: 142 },
  ]) {
    const sx = seg.x - camX;
    if (sx + seg.w > -20 && sx < CANVAS_W + 20) drawRuinWall3(ctx, sx, seg.w, seg.h, seg.x);
  }

  // Coluna rachada onde o Dente espera (negociação)
  const colX = 1060 - camX;
  ctx.fillStyle = '#52463c';
  ctx.fillRect(colX, GROUND_Y - 230, 40, 230);
  ctx.fillStyle = '#57493a';
  ctx.fillRect(colX, GROUND_Y - 230, 9, 230); // face pegando o entardecer
  ctx.fillStyle = '#463c32';
  ctx.fillRect(colX - 8, GROUND_Y - 246, 56, 16);
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(colX - 8, GROUND_Y - 246, 56, 4);
  peel3(ctx, colX + 20, GROUND_Y - 150, 30, 44, 1060);
  crack3(ctx, colX + 14, GROUND_Y - 224, 200, 1063, 0.65);
  crack3(ctx, colX + 30, GROUND_Y - 180, 130, 1067, 0.5);
  rust3(ctx, colX + 34, GROUND_Y - 246, 90, 7);
  vine3(ctx, colX + 4, GROUND_Y, 150, 1071);
  // vergalhão saindo do topo quebrado da coluna
  ctx.strokeStyle = 'rgba(96,56,36,0.95)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(colX + 12, GROUND_Y - 246);
  ctx.quadraticCurveTo(colX + 8, GROUND_Y - 272, colX + 22, GROUND_Y - 278);
  ctx.moveTo(colX + 28, GROUND_Y - 246);
  ctx.quadraticCurveTo(colX + 34, GROUND_Y - 266, colX + 44, GROUND_Y - 264);
  ctx.stroke();

  // Prédio desmoronado do atirador do telhado (bloco habitacional)
  const roofX = 1660 - camX;
  ctx.fillStyle = '#4d4137';
  ctx.fillRect(roofX, ROOF_Y, 230, GROUND_Y - ROOF_Y);
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(roofX - 6, ROOF_Y - 8, 242, 5); // laje quebrada no sol
  ctx.fillStyle = '#463c32';
  ctx.fillRect(roofX - 6, ROOF_Y - 3, 242, 7);
  // canto desmoronado da laje
  ctx.fillStyle = '#4d4137';
  ctx.beginPath();
  ctx.moveTo(roofX + 176, ROOF_Y - 8);
  ctx.lineTo(roofX + 236, ROOF_Y - 8);
  ctx.lineTo(roofX + 236, ROOF_Y + 26);
  ctx.lineTo(roofX + 206, ROOF_Y + 12);
  ctx.lineTo(roofX + 188, ROOF_Y + 22);
  ctx.closePath();
  ctx.fill();
  for (const win of [{ x: 28, y: 30 }, { x: 118, y: 30 }, { x: 73, y: 90 }]) {
    ctx.fillStyle = 'rgba(14,11,12,0.95)';
    ctx.fillRect(roofX + win.x, ROOF_Y + win.y, 36, 46);
    ctx.strokeStyle = 'rgba(158,130,100,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(roofX + win.x + 1, ROOF_Y + win.y + 1, 34, 44);
    rust3(ctx, roofX + win.x + 18, ROOF_Y + win.y + 46, 26, 8);
  }
  peel3(ctx, roofX + 180, ROOF_Y + 96, 52, 40, 1660);
  crack3(ctx, roofX + 60, ROOF_Y + 4, 128, 1663, 0.6);
  vine3(ctx, roofX + 12, GROUND_Y, 132, 1667);
  vine3(ctx, roofX + 216, GROUND_Y, 96, 1671);

  // Muros das pontas + boca do beco seguro (concreto descascado)
  ctx.fillStyle = '#4d4137';
  ctx.fillRect(20 - camX, GROUND_Y - 210, 48, 210);
  ctx.fillRect(2380 - camX, GROUND_Y - 190, 64, 190);
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(20 - camX, GROUND_Y - 210, 48, 5);
  ctx.fillRect(2380 - camX, GROUND_Y - 190, 64, 5);
  peel3(ctx, 44 - camX, GROUND_Y - 130, 36, 52, 20);
  peel3(ctx, 2412 - camX, GROUND_Y - 140, 42, 44, 2380);
  crack3(ctx, 36 - camX, GROUND_Y - 204, 170, 23, 0.6);
  crack3(ctx, 2396 - camX, GROUND_Y - 184, 150, 2383, 0.6);
  vine3(ctx, 26 - camX, GROUND_Y, 160, 29);
  vine3(ctx, 2436 - camX, GROUND_Y, 130, 2387);
  ctx.fillStyle = '#14100e'; // boca escura do beco seguro
  ctx.fillRect(2398 - camX, GROUND_Y - 110, 38, 110);
  ctx.strokeStyle = 'rgba(158,130,100,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(2399 - camX, GROUND_Y - 109, 36, 108);

  // Chão de terra/poeira das ruínas, quente do fim do dia
  const gg = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
  gg.addColorStop(0, '#4c3826');
  gg.addColorStop(0.25, '#3c2c20');
  gg.addColorStop(1, '#281c14');
  ctx.fillStyle = gg;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = '#96683e'; // linha do chão pegando o sol baixo
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 3);
  ctx.fillStyle = 'rgba(255,170,100,0.1)';
  ctx.fillRect(0, GROUND_Y + 3, CANVAS_W, 9);
  ctx.strokeStyle = 'rgba(20,14,10,0.55)';
  ctx.lineWidth = 1.2;
  for (let cx = 26 - (camX % 64); cx < CANVAS_W; cx += 64) {
    ctx.beginPath();
    ctx.moveTo(cx, GROUND_Y + 8);
    ctx.lineTo(cx + 16, GROUND_Y + 18);
    ctx.lineTo(cx + 10, GROUND_Y + 30);
    ctx.stroke();
  }
  // Destroços, poeira e mato no chão (determinísticos, presos ao mundo)
  for (let i = 0; i < 56; i++) {
    const gx = ((i * 173) % 2600) - camX;
    if (gx < -40 || gx > CANVAS_W + 40) continue;
    if (i % 3 === 0) {
      // tufo de mato seco/verde entre as pedras
      ctx.strokeStyle = i % 6 === 0 ? 'rgba(96,104,58,0.9)' : 'rgba(62,80,44,0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let b = -2; b <= 2; b++) {
        ctx.moveTo(gx + b * 3, GROUND_Y + 2);
        ctx.quadraticCurveTo(gx + b * 5, GROUND_Y - 8 - (i % 5), gx + b * 7, GROUND_Y - 13 - ((i + b) % 6));
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = i % 3 === 1 ? 'rgba(88,70,54,0.9)' : 'rgba(64,52,42,0.95)';
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 3);
      ctx.lineTo(gx + 8 + (i % 7), GROUND_Y - 4 - (i % 5));
      ctx.lineTo(gx + 20 + (i % 9), GROUND_Y + 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(140,108,76,0.2)'; // mancha de poeira
    ctx.beginPath();
    ctx.ellipse(gx + 34, GROUND_Y + 18 + (i % 34), 13, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const c of FASE3_COVERS) drawCover(ctx, c, camX, assets);

  // Mochila de remédios no chão (negociação)
  if (s.act === 'negociacao' && s.actT > 5) {
    const bx = 848 - camX;
    ctx.fillStyle = '#2e3a2c';
    ctx.beginPath(); ctx.roundRect(bx, GROUND_Y - 30, 38, 30, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(200,180,140,0.6)';
    ctx.stroke();
    ctx.fillStyle = '#d8d2c4';
    ctx.fillRect(bx + 14, GROUND_Y - 23, 11, 4);
    ctx.fillStyle = '#b03a30';
    ctx.fillRect(bx + 17.5, GROUND_Y - 26, 4, 11);
  }
}

export function drawFase3(ctx: CanvasRenderingContext2D, s: Fase3State, assets: Fase3DrawAssets = {}): void {
  const camX = s.camera.x;
  ctx.save();
  if (s.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  }
  if (inGalpao(s)) drawGalpao(ctx, s, assets); else drawWorld3(ctx, s, assets);

  // Granada: marcador telegrafado + arco
  if (s.grenade) {
    const g = s.grenade;
    const pulse = 0.45 + Math.sin(s.time * 14) * 0.3;
    ctx.fillStyle = `rgba(220,60,40,${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(g.tx - camX, GROUND_Y - 3, 92, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c2f26';
    ctx.beginPath(); ctx.arc(g.x - camX, g.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c33';
    ctx.fillRect(g.x - camX - 2, g.y - 9, 4, 4);
  }

  // Atores (Dente/capanga só nos atos deles; prisioneiros no galpão)
  const galpao = inGalpao(s);
  const showDente = !galpao && s.act !== 'abertura' && s.dente.x < 2350;
  if (s.act === 'negociacao' || s.act === 'tiroteio') drawActor(ctx, s.capanga, camX, assets, s.act);
  if (galpao) {
    for (const pr of s.prisoners) drawActor(ctx, pr, camX, assets, s.act);
    drawActor(ctx, s.senhor, camX, assets, s.act);
    drawActor(ctx, s.menina, camX, assets, s.act);
    drawActor(ctx, s.crianca, camX, assets, s.act);
  }
  for (const e of s.enemies) drawActor(ctx, e, camX, assets, s.act);
  if (showDente) drawActor(ctx, s.dente, camX, assets, s.act);
  if (s.act === 'kadu') {
    if (!(s.invuln > 0.15 && Math.floor(s.time * 14) % 2 === 0)) {
      drawActor(ctx, s.kadu, camX, assets, s.act);
    }
  } else if (galpao) {
    drawActor(ctx, s.palito, camX, assets, s.act);
    drawActor(ctx, s.jay, camX, assets, s.act);
    drawActor(ctx, s.kadu, camX, assets, s.act);
    drawActor(ctx, s.prata, camX, assets, s.act);
  } else {
    drawActor(ctx, s.prata, camX, assets, s.act);
    const blink = s.invuln > 0.15 && Math.floor(s.time * 14) % 2 === 0;
    if (!(blink && s.activeHero === 'palito')) drawActor(ctx, s.palito, camX, assets, s.act);
    if (!(blink && s.activeHero === 'jay')) drawActor(ctx, s.jay, camX, assets, s.act);
  }

  // Cobertura em primeiro plano sobre quem está agachado atrás dela
  // (pernas somem atrás do objeto, como nas coberturas frontais da Fase 2)
  const frontCovers = new Set<Cover>();
  const frontActors = s.act === 'kadu' ? [s.kadu, ...s.enemies]
    : galpao ? [s.prata, s.jay, s.kadu]
    : [s.prata, s.jay, s.palito, ...s.enemies];
  for (const a of frontActors) {
    if (a.pose !== 'crouch' && a.pose !== 'aimCrouch' && a.pose !== 'prone') continue;
    const cover = activeCovers(s).find((c) => Math.abs(c.x + c.w / 2 - a.x) < 95);
    if (cover) frontCovers.add(cover);
  }
  for (const c of frontCovers) drawCover(ctx, c, camX, assets);
  // clarão de disparo por cima da cobertura (feedback do tiro deitado/agachado)
  for (const a of frontActors) {
    if (a.muzzle <= 0) continue;
    const mx = a.x - camX + a.face * (a.pose === 'prone' ? 88 : a.kind === 'palito' ? 72 : 56);
    const my = a.feetY - (a.pose === 'prone' ? 30 : a.kind === 'jay' ? 98 : a.kind === 'palito' ? 84 : 84);
    drawMuzzleFlash3(ctx, mx, my, a.face);
  }

  // Projéteis (mesmo desenho da Fase 1: rastro + brilho + núcleo laranja)
  for (const b of s.bullets) {
    const dx = b.tx - b.x;
    const dy = b.ty - b.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / dist;
    const uy = dy / dist;
    const sx = b.x - camX;
    ctx.strokeStyle = 'rgba(255,106,0,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx - ux * 18, b.y - uy * 18);
    ctx.lineTo(sx, b.y);
    ctx.stroke();
    const grd = ctx.createRadialGradient(sx, b.y, 0, sx, b.y, 8);
    grd.addColorStop(0, 'rgba(255,100,0,0.55)');
    grd.addColorStop(1, 'rgba(255,100,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(sx, b.y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff6600';
    ctx.beginPath(); ctx.arc(sx, b.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffcc88';
    ctx.beginPath(); ctx.arc(sx, b.y, 2, 0, Math.PI * 2); ctx.fill();
  }

  // Partículas de poeira
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(0.7, p.life));
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - camX, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Mira: Jay/Palito/Kadu firmes (retícula parada, no alcance da arma);
  // na cena do Dente, a mira do Prata treme e firma conforme ele respira.
  const heroAim = (s.act === 'tiroteio' && (activeActor(s).pose === 'aim' || activeActor(s).pose === 'prone'))
    || (s.act === 'kadu' && s.kadu.pose === 'aim');
  if (heroAim || (s.act === 'dente' && s.prata.pose === 'aim' && !s.denteShotFired)) {
    const hero = s.act === 'kadu' ? s.kadu : s.act === 'dente' ? s.prata : activeActor(s);
    const range = s.act === 'dente' ? 285
      : Math.min(300, HERO_PROFILE[hero.kind as keyof typeof HERO_PROFILE].range * 0.42);
    const tx = (s.act === 'dente' ? s.dente.x : hero.x + hero.face * range) - camX;
    const ty = s.act === 'dente' ? s.dente.feetY - 86 : hero.feetY - 84;
    const amp = s.act === 'dente' ? Math.max(2, 15 - Math.max(0, s.actT - 8) * 3.2) : 0;
    const ox = Math.sin(s.time * 31) * amp;
    const oy = Math.cos(s.time * 27) * amp;
    ctx.strokeStyle = 'rgba(240,230,210,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tx + ox, ty + oy, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx + ox - 19, ty + oy); ctx.lineTo(tx + ox - 6, ty + oy);
    ctx.moveTo(tx + ox + 6, ty + oy); ctx.lineTo(tx + ox + 19, ty + oy);
    ctx.moveTo(tx + ox, ty + oy - 19); ctx.lineTo(tx + ox, ty + oy - 6);
    ctx.moveTo(tx + ox, ty + oy + 6); ctx.lineTo(tx + ox, ty + oy + 19);
    ctx.stroke();
    ctx.lineWidth = 1;
  }

  drawHUD3(ctx, s);
  drawDialogue3(ctx, s);

  // Título da abertura (cartão navy/dourado do jogo)
  if (s.act === 'abertura' && s.actT < 3.2) {
    ctx.fillStyle = 'rgba(4,6,14,0.72)';
    ctx.fillRect(0, 46, CANVAS_W, 78);
    ctx.strokeStyle = 'rgba(200,160,75,0.55)';
    ctx.beginPath(); ctx.moveTo(0, 46.5); ctx.lineTo(CANVAS_W, 46.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 123.5); ctx.lineTo(CANVAS_W, 123.5); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232,200,122,0.95)';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('CAPÍTULO 5 — O PESO DO GATILHO', CANVAS_W / 2, 82);
    ctx.font = '11px monospace';
    ctx.fillStyle = 'rgba(220,210,190,0.75)';
    ctx.fillText('Tamaré · entardecer · Espaço pula a abertura', CANVAS_W / 2, 106);
    ctx.textAlign = 'left';
  }

  // Flash do Kadu: túnel vazio em sépia escura sobre a cena congelada
  if (s.act === 'flash') {
    ctx.fillStyle = 'rgba(16,12,8,0.92)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.strokeStyle = 'rgba(150,110,60,0.40)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const inset = i * 46;
      ctx.strokeRect(60 + inset, 40 + inset * 0.55, CANVAS_W - 120 - inset * 2, CANVAS_H - 110 - inset);
    }
    ctx.lineWidth = 1;
    const kadu: Actor = { ...s.kadu, x: CANVAS_W * 0.62, feetY: GROUND_Y - 26, face: -1, pose: 'aim' };
    const prataFlash: Actor = { ...s.prata, x: CANVAS_W * 0.36, feetY: GROUND_Y - 26, face: 1, pose: 'aim' };
    drawActor(ctx, kadu, 0, assets, s.act);
    drawActor(ctx, prataFlash, 0, assets, s.act);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232,200,122,0.9)';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('— memória: o túnel de treino —', CANVAS_W / 2, 66);
    ctx.textAlign = 'left';
    drawDialogue3(ctx, s);
  }

  // Desbotamento do flashback
  if (s.fade > 0) {
    ctx.fillStyle = `rgba(214,208,192,${(s.fade * 0.94).toFixed(2)})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  if (s.act === 'fim' || s.act === 'gameover') drawEndPanel(ctx, s);
}

function drawHUD3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  if (s.act === 'abertura' || s.act === 'flash' || s.act === 'chegada' || s.act === 'libertacao'
    || s.act === 'dente' || s.act === 'fuga' || s.act === 'negociacao') {
    // sem painel de combate; só o objetivo no rodapé
    if (s.objective) {
      ctx.font = 'bold 11px monospace';
      const ow = ctx.measureText(t(s.objective)).width + 24;
      ctx.fillStyle = 'rgba(10,9,14,0.72)';
      ctx.beginPath(); ctx.roundRect(10, CANVAS_H - 34, ow, 24, 6); ctx.fill();
      ctx.fillStyle = 'rgba(240,230,210,0.92)';
      ctx.fillText(t(s.objective), 22, CANVAS_H - 18);
    }
    return;
  }
  // Painel HP/munição — mesma linguagem do HUD das fases 1/2
  const PX = 10, PY = 10, PW = 252, PH = 78;
  const grad = ctx.createLinearGradient(0, PY, 0, PY + PH);
  grad.addColorStop(0, 'rgba(24,20,28,0.90)');
  grad.addColorStop(1, 'rgba(10,9,14,0.90)');
  ctx.beginPath(); ctx.roundRect(PX, PY, PW, PH, 8);
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.45)'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(PX + 8, PY + 1.5); ctx.lineTo(PX + PW - 8, PY + 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();

  const segments = (y: number, total: number, filled: number, top: string, bottom: string, border: string) => {
    for (let i = 0; i < total; i++) {
      const x = PX + 74 + i * 35;
      ctx.beginPath(); ctx.roundRect(x, y, 30, 13, 3);
      if (i < filled) {
        const g = ctx.createLinearGradient(0, y, 0, y + 13);
        g.addColorStop(0, top); g.addColorStop(1, bottom);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = border; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, 27, 5, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();
      }
    }
  };
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.75)';
  ctx.fillText('HP', PX + 14, PY + 21);
  ctx.fillText('MUNIÇÃO', PX + 14, PY + 41);
  segments(PY + 11, 5, Math.ceil(Math.max(0, s.hp) / 20), '#ff6a55', '#a80f1d', 'rgba(255,130,115,0.55)');
  segments(PY + 31, 5, Math.min(5, s.mag), '#5ee9ff', '#0d74b8', 'rgba(110,225,255,0.55)');
  ctx.beginPath();
  ctx.moveTo(PX + 14, PY + 54); ctx.lineTo(PX + PW - 14, PY + 54);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.stroke();
  ctx.font = '10px monospace';
  ctx.fillStyle = 'rgba(220,210,190,0.8)';
  const ammo = s.reloading > 0 ? 'recarregando…' : `${s.mag} / ${s.reserve} balas`;
  const heroName = s.act === 'kadu' ? 'KADU' : s.activeHero === 'jay' ? 'JAY' : 'PALITO';
  const swapHint = s.act === 'tiroteio'
    ? ` · C ⇄ ${s.activeHero === 'jay' ? 'PALITO' : 'JAY'}` : '';
  ctx.fillText(`${heroName} · ${ammo}${swapHint}`, PX + 14, PY + 69);

  // Objetivo atual (rodapé, discreto — como na Fase 2)
  if (s.objective) {
    ctx.font = 'bold 11px monospace';
    const ow = ctx.measureText(t(s.objective)).width + 24;
    ctx.fillStyle = 'rgba(10,9,14,0.72)';
    ctx.beginPath(); ctx.roundRect(10, CANVAS_H - 34, ow, 24, 6); ctx.fill();
    ctx.fillStyle = 'rgba(240,230,210,0.92)';
    ctx.fillText(t(s.objective), 22, CANVAS_H - 18);
  }
}

// Balão de fala acima da cabeça de quem fala (mesmo desenho da Fase 2)
function drawDialogue3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  if (!s.dialogue) return;
  const { who, text } = s.dialogue;
  const speaker = who.startsWith('Jay') ? s.jay
    : who.startsWith('Palito') ? s.palito
    : who.startsWith('Dente') ? s.dente
    : who.startsWith('Senhor') ? s.senhor
    : who.startsWith('Kadu') ? (inGalpao(s) ? s.kadu : null)
    : s.prata;
  ctx.font = 'bold 12px monospace';
  const lines = wrapText(ctx, t(text), 400);
  const w = Math.min(CANVAS_W - 40, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30);
  const h = 18 + lines.length * 17;

  if (!speaker) {
    // Narração/memória: pílula discreta no rodapé, sem balão
    const bx = CANVAS_W / 2 - w / 2;
    const by = CANVAS_H - h - 44;
    ctx.fillStyle = 'rgba(10,13,24,0.88)';
    ctx.beginPath(); ctx.roundRect(bx, by, w, h, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(200,160,75,0.55)'; ctx.stroke();
    ctx.fillStyle = '#f0e6d2';
    ctx.textAlign = 'center';
    lines.forEach((ln, i) => ctx.fillText(ln, CANVAS_W / 2, by + 22 + i * 17));
    ctx.textAlign = 'left';
    return;
  }

  const sx = speaker.x - s.camera.x;
  let bx = sx - w / 2;
  bx = Math.max(10, Math.min(CANVAS_W - w - 10, bx));
  const by = Math.max(96, speaker.feetY - 178 - h);
  ctx.fillStyle = 'rgba(10,13,24,0.92)';
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.75)'; ctx.stroke();
  ctx.beginPath();
  const tailX = Math.max(bx + 14, Math.min(bx + w - 14, sx));
  ctx.moveTo(tailX - 6, by + h);
  ctx.lineTo(tailX + 6, by + h);
  ctx.lineTo(tailX, by + h + 10);
  ctx.closePath();
  ctx.fillStyle = 'rgba(10,13,24,0.92)';
  ctx.fill();
  ctx.fillStyle = '#f0e6d2';
  ctx.textAlign = 'center';
  lines.forEach((ln, i) => ctx.fillText(ln, bx + w / 2, by + 22 + i * 17));
  ctx.textAlign = 'left';
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

// Cartão navy + moldura dourada + olho vermelho (mesmo da Fase 2)
function drawCard3(ctx: CanvasRenderingContext2D, w: number, h: number): { x: number; y: number } {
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

function drawCardTitle3(ctx: CanvasRenderingContext2D, title: string, y: number): void {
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
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx - 165, y + 14); ctx.lineTo(cx + 165, y + 14); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.textAlign = 'left';
}

function drawGlassButton(ctx: CanvasRenderingContext2D, label: string, cx: number, y: number, focused: boolean): void {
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

function drawEndPanel(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  const { y } = drawCard3(ctx, 500, 360);
  const cx = CANVAS_W / 2;
  if (s.act === 'fim') {
    drawCardTitle3(ctx, 'O PESO DO GATILHO', y + 74);
    ctx.textAlign = 'center';
    ctx.font = '13px monospace';
    ctx.fillStyle = 'rgba(230,235,245,0.92)';
    ctx.fillText('O mesmo dedo que matou… agora libertava.', cx, y + 118);
    ctx.fillText('Os prisioneiros de Tamaré estão livres.', cx, y + 142);
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#f0e6d2';
    ctx.fillText(`${t('TIROS JAY+PALITO')}  ${s.endStats.shots}   ·   ${t('ACERTOS')}  ${s.endStats.hits}`, cx, y + 178);
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`LIBERTADOS  ${s.freedCount}`, cx, y + 204);
    ctx.textAlign = 'left';
    drawGlassButton(ctx, 'MENU INICIAL  (Enter)', cx, y + 252, true);
    drawGlassButton(ctx, 'JOGAR DE NOVO  (R)', cx, y + 304, false);
  } else {
    drawCardTitle3(ctx, s.checkpoint === 'kadu' ? 'O KADU CAIU'
      : s.activeHero === 'jay' ? 'A JAY CAIU' : 'O PALITO CAIU', y + 74);
    ctx.textAlign = 'center';
    ctx.font = '13px monospace';
    ctx.fillStyle = 'rgba(230,235,245,0.92)';
    ctx.fillText(s.checkpoint === 'kadu'
      ? 'O galpão ainda não está limpo. De novo, Kadu.'
      : s.checkpoint === 'dente'
        ? 'A cena roda de novo, do início.'
        : 'Cobertura protege: ↓ agacha, levanta só pra atirar.', cx, y + 122);
    if (s.checkpoint === 'tiroteio') ctx.fillText('C troca Jay ⇄ Palito (rifle longe, lento).', cx, y + 146);
    ctx.textAlign = 'left';
    drawGlassButton(ctx, 'TENTAR DE NOVO  (Espaço)', cx, y + 216, true);
    drawGlassButton(ctx, 'MENU INICIAL  (Esc)', cx, y + 268, false);
  }
}
