// ── Fase 3 (protótipo) — O PESO DO GATILHO ────────────────────────────────
// Base: capítulo 5 de "O Preço da Ordem". Desenho aprovado por Cris em
// 2026-12-18. Escopo deste protótipo: abertura no tiroteio → negociação em
// Tamaré → tiroteio de cobertura → confronto com o Dente. O interlúdio
// jogável do Kadu e a libertação dos prisioneiros vêm depois.
//
// Arquitetura igual à da fase 2: estado, update e render PRÓPRIOS, sem
// importar Game.tsx/render.ts/physics.ts. O Game.tsx só entra nos pontos
// mínimos (atalho ?fase3=1, ramo de update/render, sons por evento).
// Lógica pura testável com tsx/node, sem navegador.
//
// Regras do Cris aplicadas: cenas com linha do tempo nomeada, poses
// dedicadas, clarão de disparo, respiro/diálogo entre batidas, ordem causal
// (fala/mira antes do tiro, projétil sai da arma e acerta antes da reação),
// animações fluidas sem teleporte nem corte de câmera (reposicionamento só
// sob fade completo do flashback), personagens novos no mesmo tamanho do
// Prata/Jay (50px em pé, pés na linha do chão, opacos).

import type { Keys } from './types';
import { CANVAS_H, CANVAS_W, GROUND_Y } from './constants';

export type Fase3Act =
  | 'abertura'      // vinheta roteirizada no meio do tiroteio
  | 'negociacao'    // andar até o trio + cena da troca com o Dente
  | 'tiroteio'      // cobertura jogável
  | 'flash'         // flash do treino com o Kadu (sobre o tiroteio)
  | 'dente'         // confronto: segurar o gatilho
  | 'fuga'          // silêncio + corrida para o beco
  | 'fim'           // tela de fim do protótipo
  | 'gameover';

export type Fase3Event =
  | 'shot' | 'enemyShot' | 'jayShot' | 'hit' | 'playerHit' | 'grenade'
  | 'explosion' | 'estalo' | 'silence' | 'flash' | 'reload' | 'empty'
  | 'death' | 'finish';

export interface Fase3Input {
  keys: Keys;
  confirm: boolean; // Espaço/Enter (borda)
  esc: boolean;     // Esc (borda)
  reload: boolean;  // R (borda)
}

export type Fase3Action = 'none' | 'menu' | 'restart';

type Pose = 'stand' | 'crouch' | 'prone' | 'run' | 'aim' | 'aimCrouch' | 'dead' | 'fall';
type Kind = 'prata' | 'jay' | 'palito' | 'dente' | 'capanga' | 'inimigo' | 'kadu';

interface Actor {
  kind: Kind;
  x: number;
  feetY: number;
  face: 1 | -1;
  pose: Pose;
  anim: number;
  muzzle: number; // ms restantes do clarão
  flash: number;  // ms restantes do flash de dano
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
  from: 'prata' | 'jay' | 'palito' | 'enemy' | 'dente';
  enemyId: number; // alvo (tiros do trio) ou -1
  hitPlayer: boolean;
}

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }

interface Cover { x: number; w: number; h: number; kind: 'caixote' | 'muro' | 'destrocos' }

export const FASE3_COVERS: Cover[] = [
  { x: 300, w: 64, h: 40, kind: 'caixote' },
  { x: 500, w: 70, h: 46, kind: 'muro' },
  { x: 720, w: 60, h: 38, kind: 'destrocos' },
  { x: 940, w: 70, h: 46, kind: 'muro' },
  { x: 1160, w: 64, h: 40, kind: 'caixote' },
  { x: 1380, w: 70, h: 46, kind: 'muro' },
  { x: 1600, w: 60, h: 38, kind: 'destrocos' },
  { x: 1820, w: 70, h: 46, kind: 'muro' },
  { x: 2040, w: 64, h: 40, kind: 'caixote' },
];

const WORLD_MIN = 90;
const WORLD_MAX = 2520;
const ROOF_Y = GROUND_Y - 148;

function actor(kind: Kind, x: number, feetY = GROUND_Y): Actor {
  return { kind, x, feetY, face: 1, pose: 'stand', anim: 0, muzzle: 0, flash: 0 };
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
  mag: number;
  reserve: number;
  reloading: number;     // segundos restantes
  shotCooldown: number;
  shotsFired: number;
  tremor: number;        // amplitude px da mira (antes/depois do flash)
  flashDone: boolean;
  tiroteioT: number;
  grenade: { x: number; y: number; tx: number; t: number; dur: number; sx: number; sy: number } | null;
  grenadeTimer: number;
  jayTimer: number;
  jayKills: number;
  palitoTimer: number;
  rearSpawned: boolean;
  wave2Spawned: boolean;
  invuln: number;
  dialogue: { who: string; text: string; until: number } | null;
  objective: string;
  beatsFired: Set<string>;
  // confronto com o Dente
  denteRound: number;
  pressure: number;      // 0..1 segurar o gatilho
  triggerHeld: boolean;
  deadline: number;      // segundos até o Dente atirar
  denteIntro: boolean;
  denteGrace: number; // respiro apos a intro antes da pressao contar
  silenceT: number;
  checkpoint: 'tiroteio' | 'dente';
  rngState: number;
  endStats: { shots: number; hits: number };
  hits: number;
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

export function createFase3State(skipAbertura = false): Fase3State {
  const s: Fase3State = {
    act: 'abertura', actT: 0, time: 0,
    camera: { x: 120 }, shake: 0,
    fade: 0, fadeDir: 0, fadeNext: null,
    prata: actor('prata', 468), jay: actor('jay', 402), palito: actor('palito', 252),
    dente: actor('dente', 980), capanga: actor('capanga', 905), kadu: actor('kadu', 0),
    enemies: [], bullets: [], particles: [],
    hp: 100, mag: 6, reserve: 36, reloading: 0, shotCooldown: 0,
    shotsFired: 0, tremor: 26, flashDone: false, tiroteioT: 0,
    grenade: null, grenadeTimer: 10,
    jayTimer: 3.5, jayKills: 0, palitoTimer: 2, rearSpawned: false, wave2Spawned: false,
    invuln: 0, dialogue: null, objective: '', beatsFired: new Set(),
    denteRound: 0, pressure: 0, triggerHeld: false, deadline: 7, denteIntro: true, denteGrace: 0,
    silenceT: 0, checkpoint: 'tiroteio', rngState: 1234567,
    endStats: { shots: 0, hits: 0 }, hits: 0,
  };
  s.prata.pose = 'aimCrouch'; s.prata.face = 1;
  s.jay.pose = 'aimCrouch'; s.jay.face = 1;
  s.palito.pose = 'prone'; s.palito.face = 1;
  s.dente.face = -1; s.capanga.face = -1;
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
  const h = a.pose === 'prone' ? 12 : a.pose === 'crouch' || a.pose === 'aimCrouch' ? 30 : 38;
  return { x: a.x + a.face * 24, y: a.feetY - h };
}
function chestOf(a: Actor): { x: number; y: number } {
  const h = a.pose === 'prone' ? 10 : a.pose === 'crouch' || a.pose === 'aimCrouch' ? 24 : 34;
  return { x: a.x, y: a.feetY - h };
}

// Anda/correr fluido até um x (sem teleporte); retorna true se chegou.
function moveToward(a: Actor, tx: number, speed: number, dt: number): boolean {
  const dx = tx - a.x;
  if (Math.abs(dx) < 3) { a.x = tx; return true; }
  a.face = dx > 0 ? 1 : -1;
  a.pose = 'run';
  a.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  a.anim += dt * speed * 0.09;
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
  s.prata = actor('prata', 180); s.prata.face = 1;
  s.jay = actor('jay', 575); s.jay.face = -1;
  s.palito = actor('palito', 505); s.palito.face = -1;
  s.dente = actor('dente', 990); s.dente.face = -1;
  s.capanga = actor('capanga', 910); s.capanga.face = -1;
  s.enemies = []; s.bullets = []; s.grenade = null;
  s.objective = 'Ruínas de Tamaré — algumas horas antes. Vá até a Jay e o Palito (← →)';
  s.camera.x = 60;
}

function setupTiroteio(s: Fase3State, fromCheckpoint = false): void {
  setAct(s, 'tiroteio');
  s.checkpoint = 'tiroteio';
  s.hp = 100; s.mag = 6; s.reserve = Math.max(s.reserve, 30);
  s.reloading = 0; s.grenade = null; s.grenadeTimer = 10;
  s.tiroteioT = 0; s.jayKills = 0; s.jayTimer = 4; s.palitoTimer = 2;
  s.rearSpawned = false; s.wave2Spawned = false; s.invuln = 1;
  s.triggerHeld = true; // Espaço segurado da cena não vira tiro
  if (fromCheckpoint) {
    s.prata.x = 468; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.jay.x = 402; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.palito.x = 252; s.palito.pose = 'prone'; s.palito.face = 1;
    s.dente.x = 2400; // fora de cena até o confronto
    s.camera.x = 180;
  }
  s.enemies = [
    makeEnemy(1, 1210, 3),
    makeEnemy(2, 1445, 3),
    makeEnemy(3, 1760, 2, true),
    makeEnemy(4, 1885, 3),
  ];
  s.enemies.forEach((e) => { e.entered = true; });
  s.objective = 'Avance → entre coberturas · ↓ protege · Z atira em pé · R recarrega';
}

function setupDente(s: Fase3State): void {
  setAct(s, 'dente');
  s.checkpoint = 'dente';
  s.denteRound = 0; s.pressure = 0; s.triggerHeld = false;
  s.deadline = 7; s.denteIntro = true; s.denteGrace = 0;
  s.grenade = null; s.bullets = [];
  s.objective = '';
}

// Atalho de teste: ?fase3=1&act=tiroteio|dente
export function debugWarpFase3(s: Fase3State, act: string): void {
  if (act === 'negociacao') { setupNegociacao(s); return; }
  if (act === 'tiroteio') { setupTiroteio(s, true); return; }
  if (act === 'dente') {
    setupTiroteio(s, true);
    s.enemies = [];
    s.flashDone = true; s.tremor = 6;
    s.prata.x = 1700; s.prata.pose = 'aim'; s.prata.face = 1;
    s.jay.x = 1500; s.jay.pose = 'aimCrouch';
    s.palito.x = 1400; s.palito.pose = 'prone';
    s.dente.x = 2050; s.dente.pose = 'stand'; s.dente.face = -1;
    s.camera.x = 1350;
    setupDente(s);
  }
}

// ── Update ─────────────────────────────────────────────────────────────────
export function updateFase3(
  s: Fase3State, input: Fase3Input, dtRaw: number,
): { action: Fase3Action; events: Fase3Event[] } {
  const events: Fase3Event[] = [];
  const dt = Math.min(dtRaw, 0.05);
  s.time += dt;
  s.actT += dt;
  s.shake = Math.max(0, s.shake - dt * 26);
  s.invuln = Math.max(0, s.invuln - dt);
  for (const a of [s.prata, s.jay, s.palito, s.dente, s.capanga, ...s.enemies]) {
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
    case 'fim':
      if (input.confirm) return { action: 'menu', events };
      if (input.reload) return { action: 'restart', events };
      break;
    case 'gameover':
      if (input.confirm || input.reload) {
        if (s.checkpoint === 'dente') {
          s.hp = 60; s.prata.pose = 'aim'; s.dente.pose = 'aim'; s.dente.face = -1;
          setupDente(s);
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

  // Câmera: segue o Prata com o movimento normal (sem corte)
  const focus = s.act === 'abertura' ? 430 : s.prata.x;
  const target = Math.max(0, Math.min(WORLD_MAX - CANVAS_W, focus - CANVAS_W * 0.38));
  s.camera.x += (target - s.camera.x) * Math.min(1, dt * 3.2);
  return { action: 'none', events };
}

// Abertura: linha do tempo nomeada (vinheta do livro, ~9s, pulável)
function updateAbertura(s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[]): void {
  const t = s.actT;
  // tiros inimigos cortando o ar (tracers sobre as coberturas)
  if (t > 0.4 && t < 7.6 && rng(s) < dt * 2.2) {
    events.push('enemyShot');
    fireBullet(s, 'enemy', 1150, GROUND_Y - 40, 380 + rng(s) * 160, GROUND_Y - 46);
  }
  beat(s, 'se-liga', 0.7, () => say(s, 'Jay', 'Se liga, Prata! Ninguém aqui vai te salvar de novo, não!', 3));
  beat(s, 'granada-vem', 3.4, () => {
    s.grenade = { x: 980, y: GROUND_Y - 60, tx: 505, t: 0, dur: 1.15, sx: 980, sy: GROUND_Y - 60 };
    events.push('grenade');
  });
  beat(s, 'pastel', 4.9, () => say(s, 'Palito', 'Alguém me lembra por que eu não virei vendedor de pastel?!', 3));
  beat(s, 'jay-mira', 6.2, () => { s.jay.pose = 'aim'; });
  beat(s, 'jay-atira', 6.75, () => {
    // Jay acerta o capacete do atirador no prédio desmoronado
    const m = muzzleOf(s.jay);
    s.jay.muzzle = 90;
    events.push('jayShot');
    fireBullet(s, 'jay', m.x, m.y, 1120, ROOF_Y - 44);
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
  // segurar Espaço adianta a cena (sem pular batidas)
  const dt = scripted && input.keys.space ? dtRaw * 2.4 : dtRaw;
  if (scripted && input.keys.space) s.actT += dtRaw * 1.4; // adianta as batidas junto
  if (!scripted) {
    const dir = (input.keys.right ? 1 : 0) - (input.keys.left ? 1 : 0);
    if (dir !== 0) {
      s.prata.face = dir as 1 | -1;
      s.prata.pose = 'run';
      s.prata.x = Math.max(WORLD_MIN, Math.min(470, s.prata.x + dir * 185 * dt));
      s.prata.anim += dt * 16;
    } else if (s.prata.pose === 'run') s.prata.pose = 'stand';
    if (s.prata.x >= 465) {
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
    moveToward(s.jay, 755, 150, dt);
    moveToward(s.prata, 688, 150, dt);
    moveToward(s.palito, 618, 150, dt);
  }
  beat(s, 'marcas', 3.4, () => {
    s.jay.pose = 'stand'; s.jay.face = 1;
    s.prata.pose = 'stand'; s.prata.face = 1;
    s.palito.pose = 'stand'; s.palito.face = 1;
    say(s, 'Dente', 'Então é isso, moça Jay… Trouxe o combinado, foi?', 3.4);
  });
  beat(s, 'mochila', 5.2, () => {
    // Jay apresenta a mochila; capanga vem conferir
    moveToward(s.capanga, 838, 130, 0.016);
    say(s, 'Jay', 'Remédios. Como combinado. Solta o pessoal.', 3);
  });
  if (t >= 5.2 && t < 7) moveToward(s.capanga, 838, 130, dt);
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
    fireBullet(s, 'jay', m.x, m.y, s.capanga.x, s.capanga.feetY - 44, -2);
  });
  beat(s, 'tudo-desaba', 16.9, () => {
    say(s, 'Palito', 'MERDA! Cobertura, cobertura!', 2.2);
    s.dente.face = 1; // Dente recua para trás do muro
  });
  if (t >= 16.9 && t < 19.5) moveToward(s.dente, 1260, 235, dt);
  // trio corre para as coberturas; inimigos tomam posição à direita
  if (t >= 17.1) {
    moveToward(s.prata, 468, 265, dt);
    moveToward(s.jay, 402, 265, dt);
    moveToward(s.palito, 252, 265, dt);
  }
  beat(s, 'posicoes', 18.6, () => {
    s.prata.pose = 'crouch'; s.prata.face = 1;
    s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.palito.pose = 'prone'; s.palito.face = 1;
    setupTiroteio(s);
    say(s, 'Jay', 'Prata! Atira de volta — em pé só pra atirar!', 3);
  });
}

// Cobertura entre o atirador e o Prata (protege agachado)
export function coverProtects(s: Fase3State, fromX: number): boolean {
  if (s.prata.pose !== 'crouch' && s.prata.pose !== 'aimCrouch') return false;
  return FASE3_COVERS.some((c) => {
    const cx = c.x + c.w / 2;
    const between = (cx - s.prata.x) * (fromX - s.prata.x) > 0;
    return between && Math.abs(cx - s.prata.x) < 78;
  });
}

function damagePlayer(s: Fase3State, dmg: number, events: Fase3Event[]): void {
  if (s.invuln > 0 || s.act === 'gameover') return;
  s.hp -= dmg;
  s.prata.flash = 160;
  s.invuln = 0.55;
  s.shake = Math.max(s.shake, 5);
  events.push('playerHit');
  if (s.hp <= 0) {
    s.hp = 0;
    s.prata.pose = 'dead';
    setAct(s, 'gameover');
    events.push('death');
  }
}

function updateTiroteio(s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[]): void {
  s.tiroteioT += dt;
  const p = s.prata;
  const crouching = input.keys.down;
  const dir = (input.keys.right ? 1 : 0) - (input.keys.left ? 1 : 0);

  // movimento (agachado anda devagar; em pé corre entre coberturas)
  if (dir !== 0) {
    p.face = dir as 1 | -1;
    p.x = Math.max(WORLD_MIN, Math.min(2180, p.x + dir * (crouching ? 95 : 240) * dt));
    p.pose = crouching ? 'crouch' : 'run';
    p.anim += dt * (crouching ? 8 : 17);
  } else {
    p.pose = crouching ? 'crouch' : (s.shotCooldown > 0.12 ? 'aim' : 'stand');
  }
  if (!crouching && dir === 0 && input.keys.up) p.pose = 'aim';

  // recarga
  s.shotCooldown = Math.max(0, s.shotCooldown - dt);
  if (s.reloading > 0) {
    s.reloading -= dt;
    if (s.reloading <= 0) {
      const take = Math.min(6 - s.mag, s.reserve);
      s.mag += take; s.reserve -= take;
    }
  } else if (input.reload && s.mag < 6 && s.reserve > 0) {
    s.reloading = 1.3;
    events.push('reload');
  }

  // atirar (Z ou Espaço, só em pé — agachado está protegido, não atira)
  const trigger = input.keys.z || input.keys.space;
  if (trigger && !s.triggerHeld && s.shotCooldown <= 0 && s.reloading <= 0) {
    if (crouching) {
      say(s, '', 'Solte ↓ para levantar e atirar.', 1.4);
    } else if (s.mag <= 0) {
      events.push('empty');
      if (s.reserve > 0) { s.reloading = 1.3; events.push('reload'); }
      else {
        // sem softlock: Jay joga um carregador
        s.reserve = 12;
        say(s, 'Jay', 'Prata! Carregador! Não desperdiça!', 2.4);
        s.reloading = 1.3;
      }
    } else {
      playerShoot(s, events);
    }
  }
  s.triggerHeld = trigger;

  // flash do Kadu: depois de atirar algumas vezes, ou pelo relógio, ou ferido
  if (!s.flashDone && (s.shotsFired >= 4 || s.tiroteioT > 22 || s.hp <= 55)) {
    s.flashDone = true;
    setAct(s, 'flash');
    events.push('flash');
    return;
  }

  updateEnemies(s, dt, events);
  updateCompanions(s, dt, events);

  // granada telegrafada obriga a trocar de cobertura
  s.grenadeTimer -= dt;
  if (s.grenadeTimer <= 0 && !s.grenade) {
    const thrower = s.enemies.find((e) => e.phase !== 'dead' && !e.roof && Math.abs(e.x - p.x) < 720);
    if (thrower) {
      s.grenade = {
        x: thrower.x, y: thrower.feetY - 44, tx: p.x, t: 0, dur: 1.55,
        sx: thrower.x, sy: thrower.feetY - 44,
      };
      s.grenadeTimer = 13;
      events.push('grenade');
      say(s, 'Palito', 'GRANADA! Sai daí, Prata!', 1.8);
    } else s.grenadeTimer = 3;
  }
  updateGrenade(s, dt, events, true);

  // retaguarda: um capanga tenta flanquear pela esquerda (Palito cobre)
  if (!s.rearSpawned && s.tiroteioT > 14) {
    s.rearSpawned = true;
    const rear = makeEnemy(9, 105, 2);
    rear.face = 1; rear.entered = true; rear.pose = 'run';
    s.enemies.push(rear);
    say(s, 'Palito', 'Retaguarda! Deixa comigo, Eco cobre!', 2.4);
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

  // fim do tiroteio → Dente surge do outro lado da parede
  const alive = s.enemies.some((e) => e.phase !== 'dead');
  if (!alive && s.wave2Spawned) {
    s.dente.x = Math.min(2320, p.x + 430);
    s.dente.feetY = GROUND_Y;
    s.dente.pose = 'stand';
    s.dente.face = -1;
    p.pose = 'aim'; p.face = 1;
    setupDente(s);
    say(s, '', 'O tiroteio parou. Passos lentos do outro lado da parede…', 3);
  }
}

function playerShoot(s: Fase3State, events: Fase3Event[]): void {
  const p = s.prata;
  // alvo: inimigo vivo mais próximo à frente (ou o mais próximo, virando)
  const alive = s.enemies.filter((e) => e.phase !== 'dead' && Math.abs(e.x - p.x) < 640);
  if (alive.length === 0) { say(s, '', 'Nenhum alvo à vista — avance entre as coberturas (→).', 1.6); return; }
  alive.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
  const target = alive[0];
  p.face = target.x >= p.x ? 1 : -1;
  p.pose = 'aim';
  s.mag -= 1;
  s.shotsFired += 1;
  s.endStats.shots += 1;
  s.shotCooldown = 0.34;
  p.muzzle = 90;
  events.push('shot');
  const m = muzzleOf(p);
  const chest = chestOf(target);
  // tremor da mira: antes do flash erra muito; depois, quase sempre acerta
  const offY = (rng(s) * 2 - 1) * s.tremor;
  const offX = (rng(s) * 2 - 1) * s.tremor * 0.7;
  const hits = Math.abs(offY) < 17 && Math.abs(offX) < 15;
  if (hits) {
    fireBullet(s, 'prata', m.x, m.y, chest.x + offX * 0.4, chest.y + offY * 0.4, target.id);
  } else {
    // tiro tremido bate na parede/destroço perto do alvo
    fireBullet(s, 'prata', m.x, m.y, chest.x + offX * 2.2, chest.y + offY * 1.6, -1);
    if (!s.flashDone && s.shotsFired === 2) {
      say(s, 'Prata', '(a mão não para de tremer…)', 2);
    }
  }
}

function updateEnemies(s: Fase3State, dt: number, events: Fase3Event[]): void {
  for (const e of s.enemies) {
    if (e.phase === 'dead') continue;
    // capanga da retaguarda avança até uma cobertura
    if (e.id === 9 && e.x < 255) {
      moveToward(e, 255, 150, dt);
      continue;
    }
    e.face = s.prata.x >= e.x ? 1 : -1;
    if (Math.abs(e.x - s.prata.x) > 700) { e.pose = 'crouch'; continue; } // fora de alcance/tela
    e.timer -= dt;
    if (e.phase === 'hide') {
      e.pose = 'crouch';
      if (e.timer <= 0) { e.phase = 'aim'; e.timer = 0.6; e.pose = 'aim'; }
    } else if (e.phase === 'aim') {
      e.pose = 'aim';
      if (e.timer <= 0) {
        e.phase = 'hide';
        e.timer = 1.4 + rng(s) * 1.0;
        e.muzzle = 90;
        events.push('enemyShot');
        const m = muzzleOf(e);
        const chest = chestOf(s.prata);
        // decisão de acerto na chegada do projétil (cobertura pode salvar)
        const exposed = !coverProtects(s, e.x);
        const crouchedOpen = s.prata.pose === 'crouch';
        const hitChance = !exposed ? 0 : crouchedOpen ? 0.3 : 0.55;
        const willHit = rng(s) < hitChance;
        if (willHit) {
          fireBullet(s, 'enemy', m.x, m.y, chest.x, chest.y, -1, true);
        } else {
          // bate na cobertura / parede perto do Prata
          const cover = FASE3_COVERS.reduce((best, c) =>
            Math.abs(c.x + c.w / 2 - s.prata.x) < Math.abs(best.x + best.w / 2 - s.prata.x) ? c : best);
          fireBullet(s, 'enemy', m.x, m.y, cover.x + cover.w / 2, GROUND_Y - cover.h + 8);
        }
      }
    }
  }
}

function updateCompanions(s: Fase3State, dt: number, events: Fase3Event[]): void {
  // Jay flanqueia com precisão, mas não resolve a fase sozinha:
  // fere devagar e derruba no máximo dois; depois só suprime.
  s.jayTimer -= dt;
  if (s.jayTimer <= 0) {
    s.jayTimer = 4.0;
    const targets = s.enemies.filter((e) => e.phase !== 'dead' && e.id !== 9 && e.phase === 'aim' && Math.abs(e.x - s.jay.x) < 720);
    const anyAlive = s.enemies.filter((e) => e.phase !== 'dead' && e.id !== 9 && Math.abs(e.x - s.jay.x) < 720);
    const target = targets[0] ?? anyAlive[0];
    if (target) {
      s.jay.pose = 'aim'; s.jay.face = 1; s.jay.muzzle = 90;
      events.push('jayShot');
      const m = muzzleOf(s.jay);
      const chest = chestOf(target);
      const lethalAllowed = s.jayKills < 2 || target.hp > 1;
      if (lethalAllowed) {
        fireBullet(s, 'jay', m.x, m.y, chest.x, chest.y, target.id);
      } else {
        fireBullet(s, 'jay', m.x, m.y, target.x - 26, GROUND_Y - 34); // supressão na cobertura
      }
      s.jay.pose = 'aimCrouch';
    }
  }
  // Palito deitado cobre a retaguarda (o flanqueador é dele)
  const rear = s.enemies.find((e) => e.id === 9 && e.phase !== 'dead');
  s.palito.face = rear ? -1 : 1;
  s.palitoTimer -= dt;
  if (rear && s.palitoTimer <= 0) {
    s.palitoTimer = 2.6;
    s.palito.muzzle = 90;
    events.push('jayShot');
    const m = muzzleOf(s.palito);
    const chest = chestOf(rear);
    fireBullet(s, 'palito', m.x, m.y, chest.x, chest.y, rear.id);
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
    if (hurt && Math.abs(s.prata.x - g.tx) < 95) {
      s.invuln = 0; // explosão ignora a invencibilidade curta de tiro
      damagePlayer(s, 26, events);
      say(s, 'Jay', 'Eu falei pra sair daí!', 2);
    }
  }
}

// Flash do treino com o Kadu (túnel vazio, sépia) — mira estabiliza depois
function updateFlash(s: Fase3State, dt: number, events: Fase3Event[]): void {
  void dt; void events;
  beat(s, 'flash-1', 0.4, () => say(s, 'Kadu (memória)', 'Respira. Mira no peito, nunca na cabeça. Cê não é sniper.', 3.4));
  beat(s, 'flash-2', 3.6, () => say(s, 'Kadu (memória)', 'E nunca hesita. Se levantar arma, é pra usar.', 3));
  beat(s, 'flash-fim', 6.4, () => {
    s.tremor = 6;
    setAct(s, 'tiroteio');
    s.objective = 'A mão firmou. ↓ cobertura · Z atira · R recarrega';
    say(s, 'Prata', '(respira… mira no peito…)', 2.2);
  });
}

// Confronto com o Dente: tempo desacelera, segurar o gatilho até o fim
function updateDente(s: Fase3State, input: Fase3Input, dtRaw: number, events: Fase3Event[]): void {
  const dt = dtRaw * 0.55; // câmera lenta do momento
  const p = s.prata;
  const d = s.dente;

  if (s.denteIntro) {
    // Dente avança lento como um espectro até a distância do duelo
    const mark = Math.min(2280, p.x + 285);
    const arrived = moveToward(d, mark, 95, dtRaw);
    p.pose = 'aim'; p.face = 1;
    if (arrived) d.pose = 'aim';
    beat(s, 'dente-chega', 0.6, () => say(s, 'Dente', 'Sabia… Sabia que era só pose, garoto.', 3.2));
    beat(s, 'dente-provoca', 3.6, () => {
      d.pose = 'aim'; d.face = -1;
      say(s, 'Dente', 'Você tem o cheiro da dúvida. Vai, então… me mostra que é igual a nós.', 3.8);
    });
    beat(s, 'dente-comeca', 7.2, () => {
      s.denteIntro = false;
      s.denteGrace = 1.2;
      s.deadline = 7;
      s.pressure = 0;
      s.objective = '';
    });
    // segurar adianta a intro sem pular as falas de uma vez
    if (input.keys.space || input.keys.z) s.actT += dtRaw * 1.6;
    return;
  }

  p.pose = 'aim'; p.face = 1;
  d.pose = 'aim'; d.face = -1;
  const trigger = input.keys.z || input.keys.space;
  if (s.denteGrace > 0) {
    s.denteGrace -= dtRaw;
    s.triggerHeld = trigger;
    return; // respiro: prazo e pressao so comecam depois
  }
  s.deadline -= dtRaw;

  if (trigger) {
    s.pressure = Math.min(1, s.pressure + dt / 0.85); // ~1,55s reais segurando
    if (s.pressure >= 1) {
      // tiro certo: projétil sai, acerta o peito, Dente tomba, silêncio
      p.muzzle = 110;
      events.push('shot');
      const m = muzzleOf(p);
      fireBullet(s, 'prata', m.x, m.y, d.x, d.feetY - 34, -3);
      s.pressure = 0;
      s.objective = '';
      setAct(s, 'fuga');
      s.silenceT = 0;
      events.push('silence');
      return;
    }
  } else if (s.triggerHeld && s.pressure > 0.04) {
    // soltou cedo: tiro tremido na parede, ele ri, pressão maior
    p.muzzle = 90;
    events.push('shot');
    const m = muzzleOf(p);
    fireBullet(s, 'prata', m.x, m.y, d.x + 46, d.feetY - 62);
    dust(s, d.x + 46, d.feetY - 62, 8);
    s.pressure = 0;
    s.denteRound += 1;
    s.deadline = Math.max(3.6, 6 - s.denteRound * 1.1);
    say(s, 'Dente', s.denteRound === 1
      ? 'HA! Viu? A mão treme, garoto. De novo — se tiver coragem.'
      : 'Continua tremendo… o próximo é meu.', 3);
  }
  s.triggerHeld = trigger;

  if (s.deadline <= 0) {
    // demorou demais: o Dente atira primeiro
    d.muzzle = 110;
    events.push('enemyShot');
    const m = muzzleOf(d);
    const chest = chestOf(p);
    fireBullet(s, 'dente', m.x, m.y, chest.x, chest.y, -1, true);
    s.pressure = 0;
    s.denteRound += 1;
    s.deadline = Math.max(3.6, 6.4 - s.denteRound);
    say(s, 'Dente', 'Hesitou. Eu avisei, garoto.', 2.8);
  }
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
  moveToward(s.jay, 2385, 285, dt);
  moveToward(s.palito, 2335, 285, dt);
  if (doneP && s.actT > 4) {
    setAct(s, 'fim');
    s.endStats = { shots: s.shotsFired, hits: s.hits };
    events.push('finish');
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
    s.hits += 1;
    dust(s, s.dente.x, GROUND_Y - 4, 8);
    return;
  }
  if (b.enemyId >= 0) {
    const e = s.enemies.find((en) => en.id === b.enemyId);
    if (e && e.phase !== 'dead') {
      e.hp -= 1;
      e.flash = 150;
      events.push('hit');
      if (b.from === 'prata') s.hits += 1;
      if (e.hp <= 0) {
        e.phase = 'dead';
        e.pose = 'dead';
        if (b.from === 'jay') s.jayKills += 1;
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
    if (b.from === 'dente') {
      s.invuln = 0;
      damagePlayer(s, 30, events);
    } else {
      damagePlayer(s, 10, events);
    }
    return;
  }
  // impacto em cobertura/parede: faísca de poeira
  dust(s, b.tx, b.ty, 4, '#c9b896');
}

// ── Render ─────────────────────────────────────────────────────────────────
interface Palette { skin: string; hair: string; top: string; legs: string; shoes: string }
const PALETTES: Record<Kind, Palette> = {
  prata: { skin: '#c98d64', hair: '#2b2118', top: '#9aa3ad', legs: '#3a4152', shoes: '#1d1d22' },
  jay: { skin: '#7a4e33', hair: '#17120e', top: '#1c1c22', legs: '#2c4a7c', shoes: '#14100c' },
  palito: { skin: '#a9744f', hair: '#101010', top: '#4a6741', legs: '#5a4a38', shoes: '#22201c' },
  dente: { skin: '#b98a68', hair: '#241a12', top: '#23202a', legs: '#23202a', shoes: '#100e12' },
  capanga: { skin: '#9c7350', hair: '#1a140e', top: '#6e5136', legs: '#40382c', shoes: '#1c1814' },
  inimigo: { skin: '#a87c58', hair: '#20242a', top: '#4c5158', legs: '#33373d', shoes: '#17191c' },
  kadu: { skin: '#6e4630', hair: '#0e0c0a', top: '#4c5638', legs: '#39402c', shoes: '#14160f' },
};

// Personagem pixel art por código: 50px em pé (mesmo tamanho do Prata/Jay),
// pés na linha do chão, opaco, pose dedicada por ação.
function drawPerson(ctx: CanvasRenderingContext2D, a: Actor, camX: number, time: number): void {
  const pal = PALETTES[a.kind];
  const x = Math.round(a.x - camX);
  const feet = a.feetY;
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(a.face, 1);
  const px = (rx: number, ry: number, w: number, h: number, color: string) => {
    ctx.fillStyle = a.flash > 0 ? '#e8e2d4' : color;
    ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(w), Math.round(h));
  };

  if (a.pose === 'dead') {
    // corpo caído inteiro, onde morreu
    px(-26, -9, 44, 8, pal.top);
    px(16, -8, 16, 6, pal.legs);
    px(-38, -11, 11, 10, pal.skin);
    px(-38, -13, 11, 4, pal.hair);
    if (a.kind === 'dente') { px(-30, -6, 3, 3, '#e8b93c'); } // dente de ouro
    ctx.restore();
    return;
  }
  if (a.pose === 'prone') {
    // Palito deitado com o rifle improvisado
    px(-30, -13, 40, 9, pal.top);
    px(-44, -10, 16, 6, pal.legs);
    px(8, -17, 11, 11, pal.skin);
    px(8, -19, 11, 4, pal.hair);
    px(14, -12, 34, 3, '#2a2a2e'); // rifle
    px(44, -13, 4, 5, '#1c1c20');
    if (a.muzzle > 0) drawMuzzle(ctx, 50, -11);
    ctx.restore();
    return;
  }

  const crouch = a.pose === 'crouch' || a.pose === 'aimCrouch';
  const hipY = crouch ? -20 : -25;
  const shoulderY = crouch ? -33 : -40;
  const headY = crouch ? -42 : -50;
  const swing = a.pose === 'run' ? Math.sin(a.anim) * 9 : 0;
  const breathe = a.pose === 'stand' || a.pose === 'aim' ? Math.sin(time * 2.2 + a.x) * 0.7 : 0;

  // pernas
  if (a.kind === 'dente') {
    // sobretudo escuro até o chão + botas militares
    px(-9, shoulderY + 4, 19, -shoulderY - 2, pal.top);
    px(-10, -5, 9, 5, pal.shoes);
    px(3, -5, 9, 5, pal.shoes);
  } else if (crouch) {
    px(-9, hipY, 8, 12, pal.legs); px(-11, -8, 7, 8, pal.legs); px(-12, -3, 10, 3, pal.shoes);
    px(2, hipY, 8, 10, pal.legs); px(6, -10, 7, 10, pal.legs); px(6, -3, 10, 3, pal.shoes);
  } else if (a.pose === 'run') {
    px(-4 + swing, hipY, 7, 22, pal.legs);
    px(-4 - swing, hipY, 7, 22, pal.legs);
    px(-6 + swing * 1.25, -4, 11, 4, pal.shoes);
    px(-6 - swing * 1.25, -4, 11, 4, pal.shoes);
  } else {
    px(-8, hipY, 7, 22, pal.legs);
    px(2, hipY, 7, 22, pal.legs);
    px(-10, -4, 11, 4, pal.shoes);
    px(1, -4, 11, 4, pal.shoes);
  }
  // tronco
  px(-8, shoulderY + breathe, 17, hipY - shoulderY + 3, pal.top);
  if (a.kind === 'inimigo') px(-8, shoulderY + 5, 17, 4, '#8c2f28'); // faixa da facção
  if (a.kind === 'prata') px(-8, shoulderY + 3, 17, 3, '#c7ced6'); // jaqueta prateada
  // braços + arma
  const aiming = a.pose === 'aim' || a.pose === 'aimCrouch';
  if (aiming) {
    px(6, shoulderY + 4, 15, 5, pal.top);
    px(19, shoulderY + 4, 5, 5, pal.skin);
    px(22, shoulderY + 2, 13, 4, '#26262b'); // pistola
    if (a.muzzle > 0) drawMuzzle(ctx, 38, shoulderY + 4);
  } else if (a.pose === 'run') {
    px(4 - swing * 0.7, shoulderY + 4, 6, 15, pal.top);
    px(-9 + swing * 0.7, shoulderY + 4, 6, 15, pal.top);
  } else {
    px(7, shoulderY + 4, 6, 16, pal.top);
    px(-12, shoulderY + 4, 6, 16, pal.top);
    if (a.kind === 'dente') {
      // cigarro aceso na mão
      px(11, shoulderY + 19, 4, 2, '#e8e2d4');
      px(15, shoulderY + 19, 2, 2, '#e07b2a');
    }
  }
  // cabeça (contorno escuro p/ ler no fundo cinza)
  px(-8, headY - 1 + breathe, 17, 15, '#14100c');
  px(-7, headY + breathe, 15, 13, pal.skin);
  px(-7, headY + breathe, 15, 5, pal.hair);
  if (a.kind === 'jay') {
    px(-8, headY + 3, 17, 4, '#c0392b'); // faixa vermelha
    px(-10, headY + 4, 4, 26, pal.hair); // tranças
    px(7, headY + 4, 4, 23, pal.hair);
  }
  if (a.kind === 'palito') px(-7, headY - 2, 15, 4, '#31402c'); // boné
  if (a.kind === 'inimigo') px(-7, headY - 1, 15, 5, '#33373d'); // capacete
  if (a.kind === 'dente') {
    px(-5, headY + 10, 13, 4, pal.hair); // barba rala
    px(3, headY + 9, 4, 4, '#f2c94c'); // dente canino de ouro
  }
  // olho (direção do olhar = direção da arma)
  px(4, headY + 6 + breathe, 2, 2, '#14100c');
  ctx.restore();
}

function drawMuzzle(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 13, y - 4); ctx.lineTo(x + 9, y); ctx.lineTo(x + 14, y + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(x, y - 2, 7, 4);
}

function drawBackground(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  const camX = s.camera.x;
  // céu de chumbo
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#565d66');
  sky.addColorStop(0.55, '#7a7d78');
  sky.addColorStop(1, '#8d8574');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = 'rgba(232,226,200,0.35)';
  ctx.beginPath(); ctx.arc(CANVAS_W * 0.8, 62, 20, 0, Math.PI * 2); ctx.fill();

  // prédios desmoronados (parallax, determinístico por índice)
  for (let layer = 0; layer < 2; layer++) {
    const par = layer === 0 ? 0.35 : 0.6;
    const base = layer === 0 ? '#4b4f55' : '#5d5a52';
    for (let i = 0; i < 14; i++) {
      const bx = i * 230 - (camX * par) % 230 - 60;
      const bh = 150 + ((i * 67 + layer * 41) % 130);
      ctx.fillStyle = base;
      ctx.fillRect(bx, GROUND_Y - bh, 150, bh);
      // topo quebrado
      ctx.fillRect(bx + 96, GROUND_Y - bh - 18, 40, 18);
      ctx.fillStyle = 'rgba(20,20,24,0.75)';
      for (let wy = 0; wy < 4; wy++) {
        for (let wx = 0; wx < 3; wx++) {
          if ((i + wy * 3 + wx + layer) % 3 !== 0) {
            ctx.fillRect(bx + 16 + wx * 44, GROUND_Y - bh + 22 + wy * 42, 24, 28);
          }
        }
      }
    }
  }

  // coluna rachada onde o Dente espera (negociação)
  const colX = 1035 - camX;
  ctx.fillStyle = '#6f6a5e';
  ctx.fillRect(colX, GROUND_Y - 210, 34, 210);
  ctx.fillStyle = '#5b564c';
  ctx.fillRect(colX + 6, GROUND_Y - 180, 4, 90);
  ctx.fillRect(colX + 20, GROUND_Y - 120, 3, 70);
  ctx.fillRect(colX - 8, GROUND_Y - 224, 50, 14);

  // prédio do atirador do telhado
  const roofX = 1660 - camX;
  ctx.fillStyle = '#605c52';
  ctx.fillRect(roofX, ROOF_Y, 230, GROUND_Y - ROOF_Y);
  ctx.fillStyle = '#4e4a42';
  ctx.fillRect(roofX - 6, ROOF_Y - 8, 242, 10);
  ctx.fillStyle = 'rgba(20,20,24,0.8)';
  ctx.fillRect(roofX + 30, ROOF_Y + 34, 34, 44);
  ctx.fillRect(roofX + 120, ROOF_Y + 34, 34, 44);
  ctx.fillRect(roofX + 75, ROOF_Y + 92, 34, 56);

  // muros das pontas do beco
  ctx.fillStyle = '#655f53';
  ctx.fillRect(40 - camX, GROUND_Y - 190, 44, 190);
  ctx.fillRect(2380 - camX, GROUND_Y - 170, 60, 170);
  ctx.fillStyle = '#17181c';
  ctx.fillRect(2396 - camX, GROUND_Y - 96, 34, 96); // boca do beco seguro

  // chão de destroços + mato
  ctx.fillStyle = '#57503f';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = '#6a624d';
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 6);
  for (let i = 0; i < 40; i++) {
    const gx = ((i * 173) % 2600) - camX;
    if (gx < -30 || gx > CANVAS_W + 30) continue;
    ctx.fillStyle = i % 3 === 0 ? '#4d5c3a' : '#494233';
    ctx.fillRect(gx, GROUND_Y - 3 - (i % 4), 14, 4 + (i % 4));
    ctx.fillRect(gx + 30, GROUND_Y + 16 + (i % 30), 22, 5);
  }

  // coberturas (hitbox = desenho)
  for (const c of FASE3_COVERS) {
    const cx = c.x - camX;
    if (cx + c.w < -20 || cx > CANVAS_W + 20) continue;
    if (c.kind === 'caixote') {
      ctx.fillStyle = '#7a5c38';
      ctx.fillRect(cx, GROUND_Y - c.h, c.w, c.h);
      ctx.strokeStyle = '#543e24'; ctx.lineWidth = 3;
      ctx.strokeRect(cx + 2, GROUND_Y - c.h + 2, c.w - 4, c.h - 4);
      ctx.beginPath();
      ctx.moveTo(cx, GROUND_Y - c.h); ctx.lineTo(cx + c.w, GROUND_Y);
      ctx.moveTo(cx + c.w, GROUND_Y - c.h); ctx.lineTo(cx, GROUND_Y);
      ctx.stroke();
    } else if (c.kind === 'muro') {
      ctx.fillStyle = '#716b5e';
      ctx.fillRect(cx, GROUND_Y - c.h, c.w, c.h);
      ctx.fillStyle = '#5d584d';
      ctx.fillRect(cx, GROUND_Y - c.h, c.w, 7);
      ctx.fillRect(cx + 10, GROUND_Y - c.h + 16, 20, 5);
      ctx.fillRect(cx + 38, GROUND_Y - 18, 22, 5);
    } else {
      ctx.fillStyle = '#665f4f';
      ctx.beginPath();
      ctx.moveTo(cx, GROUND_Y);
      ctx.lineTo(cx + 14, GROUND_Y - c.h);
      ctx.lineTo(cx + c.w - 10, GROUND_Y - c.h + 8);
      ctx.lineTo(cx + c.w, GROUND_Y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7d7563';
      ctx.fillRect(cx + 18, GROUND_Y - c.h + 12, 18, 8);
    }
  }

  // mochila de remédios no chão (negociação)
  if (s.act === 'negociacao' && s.actT > 5) {
    const bx = 822 - camX;
    ctx.fillStyle = '#37503f';
    ctx.fillRect(bx, GROUND_Y - 22, 30, 22);
    ctx.fillStyle = '#e8e2d4';
    ctx.fillRect(bx + 11, GROUND_Y - 18, 8, 3);
    ctx.fillRect(bx + 13, GROUND_Y - 20, 3, 8);
  }
}

export function drawFase3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  const camX = s.camera.x;
  drawBackground(ctx, s);

  // granada: marcador telegrafado + arco
  if (s.grenade) {
    const g = s.grenade;
    const pulse = 0.55 + Math.sin(s.time * 14) * 0.35;
    ctx.fillStyle = `rgba(220,60,40,${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(g.tx - camX, GROUND_Y - 3, 92, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c2f26';
    ctx.beginPath(); ctx.arc(g.x - camX, g.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c33';
    ctx.fillRect(g.x - camX - 2, g.y - 9, 4, 4);
  }

  // atores (Dente/capanga só aparecem nos atos deles)
  const showDente = s.act !== 'abertura' && s.dente.x < 2350;
  if (s.act === 'negociacao' || s.capanga.pose === 'dead') {
    if (s.act === 'negociacao' || s.act === 'tiroteio') drawPerson(ctx, s.capanga, camX, s.time);
  }
  for (const e of s.enemies) drawPerson(ctx, e, camX, s.time);
  if (showDente) drawPerson(ctx, s.dente, camX, s.time);
  drawPerson(ctx, s.palito, camX, s.time);
  drawPerson(ctx, s.jay, camX, s.time);
  // Prata piscando na invencibilidade curta
  if (!(s.invuln > 0.15 && Math.floor(s.time * 14) % 2 === 0)) {
    drawPerson(ctx, s.prata, camX, s.time);
  }

  // projéteis com rastro nascendo na boca da arma
  for (const b of s.bullets) {
    const dx = b.tx - b.x;
    const dy = b.ty - b.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / dist;
    const uy = dy / dist;
    ctx.strokeStyle = b.from === 'enemy' || b.from === 'dente' ? '#ffb08a' : '#ffe9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(b.x - camX - ux * 16, b.y - uy * 16);
    ctx.lineTo(b.x - camX, b.y);
    ctx.stroke();
    ctx.fillStyle = '#fff6d8';
    ctx.fillRect(b.x - camX - 2, b.y - 1, 4, 3);
  }

  // partículas de poeira
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(0.85, p.life));
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - camX, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // mira tremendo (tiroteio em pé / confronto)
  if ((s.act === 'tiroteio' && s.prata.pose === 'aim') || (s.act === 'dente' && !s.denteIntro)) {
    const tx = (s.act === 'dente' ? s.dente.x : s.prata.x + s.prata.face * 190) - camX;
    const ty = s.act === 'dente' ? s.dente.feetY - 34 : s.prata.feetY - 36;
    const amp = s.act === 'dente' ? 16 * (1 - s.pressure) + 2 : s.tremor * 0.55;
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
  }

  drawHUD3(ctx, s);

  // título da abertura
  if (s.act === 'abertura' && s.actT < 3.2) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,12,18,0.55)';
    ctx.fillRect(0, 52, CANVAS_W, 64);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'bold 25px monospace';
    ctx.fillText('CAPÍTULO 5 — O PESO DO GATILHO', CANVAS_W / 2, 84);
    ctx.font = '13px monospace';
    ctx.fillStyle = '#c9bfa5';
    ctx.fillText('protótipo · Espaço pula a abertura', CANVAS_W / 2, 106);
    ctx.textAlign = 'left';
  }

  // flash do Kadu: túnel vazio em sépia sobre a cena congelada
  if (s.act === 'flash') {
    ctx.fillStyle = 'rgba(38,30,20,0.88)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.strokeStyle = 'rgba(214,190,140,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const inset = i * 46;
      ctx.strokeRect(60 + inset, 40 + inset * 0.55, CANVAS_W - 120 - inset * 2, CANVAS_H - 110 - inset);
    }
    const kadu: Actor = { ...s.kadu, x: CANVAS_W * 0.62, feetY: GROUND_Y - 30, face: -1, pose: 'aim' };
    const prataFlash: Actor = { ...s.prata, x: CANVAS_W * 0.36, feetY: GROUND_Y - 30, face: 1, pose: 'aim' };
    drawPerson(ctx, kadu, 0, s.time);
    drawPerson(ctx, prataFlash, 0, s.time);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e6d3a3';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('— memória: o túnel de treino —', CANVAS_W / 2, 66);
    ctx.textAlign = 'left';
  }

  // desbotamento do flashback
  if (s.fade > 0) {
    ctx.fillStyle = `rgba(214,208,192,${(s.fade * 0.94).toFixed(2)})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  // barra de pressão do gatilho
  if (s.act === 'dente' && !s.denteIntro) {
    const bw = 320;
    const bx = CANVAS_W / 2 - bw / 2;
    ctx.fillStyle = 'rgba(10,12,18,0.8)';
    ctx.fillRect(bx - 8, CANVAS_H - 168, bw + 16, 44);
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(bx, CANVAS_H - 150, bw, 12);
    ctx.fillStyle = s.pressure > 0.8 ? '#e8b93c' : '#c9d2dc';
    ctx.fillRect(bx, CANVAS_H - 150, bw * s.pressure, 12);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SEGURE Z / ESPAÇO — não solte antes do fim', CANVAS_W / 2, CANVAS_H - 156);
    ctx.textAlign = 'left';
  }

  if (s.act === 'fim' || s.act === 'gameover') drawEndPanel(ctx, s);
}

function drawHUD3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  if (s.act === 'abertura') return;
  // HP + munição
  ctx.fillStyle = 'rgba(10,13,24,0.85)';
  ctx.beginPath(); ctx.roundRect(10, 10, 238, 58, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.6)'; ctx.stroke();
  ctx.fillStyle = '#f0e6d2';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('PRATA', 22, 30);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(22, 38, 150, 10);
  ctx.fillStyle = s.hp > 35 ? '#7fb069' : '#d9534f';
  ctx.fillRect(22, 38, 150 * Math.max(0, s.hp) / 100, 10);
  ctx.fillStyle = '#f0e6d2';
  ctx.font = 'bold 13px monospace';
  const ammo = s.reloading > 0 ? 'recarregando…' : `${s.mag} / ${s.reserve}`;
  ctx.fillText(ammo, 182, 48);

  if (s.objective) {
    ctx.font = 'bold 13px monospace';
    const w = ctx.measureText(s.objective).width + 28;
    ctx.fillStyle = 'rgba(10,13,24,0.78)';
    ctx.beginPath(); ctx.roundRect(CANVAS_W / 2 - w / 2, 76, w, 30, 8); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.textAlign = 'center';
    ctx.fillText(s.objective, CANVAS_W / 2, 96);
    ctx.textAlign = 'left';
  }

  // diálogo
  if (s.dialogue) {
    const { who, text } = s.dialogue;
    ctx.font = 'bold 14px monospace';
    const lines = wrapText(ctx, text, CANVAS_W - 180);
    const bh = 30 + lines.length * 19;
    const by = CANVAS_H - bh - 14;
    ctx.fillStyle = 'rgba(10,13,24,0.92)';
    ctx.beginPath(); ctx.roundRect(56, by, CANVAS_W - 112, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(200,160,75,0.75)'; ctx.stroke();
    if (who) {
      ctx.fillStyle = '#e8b93c';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(who.toUpperCase(), 76, by + 20);
    }
    ctx.fillStyle = '#f4ecd9';
    ctx.font = 'bold 14px monospace';
    lines.forEach((ln, i) => ctx.fillText(ln, 76, by + 40 + i * 19));
  }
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

function drawEndPanel(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  ctx.fillStyle = 'rgba(8,10,16,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const pw = 520;
  const ph = 230;
  const px0 = CANVAS_W / 2 - pw / 2;
  const py0 = CANVAS_H / 2 - ph / 2;
  ctx.fillStyle = 'rgba(13,17,30,0.97)';
  ctx.beginPath(); ctx.roundRect(px0, py0, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(200,160,75,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.textAlign = 'center';
  if (s.act === 'fim') {
    ctx.fillStyle = '#e8dcc0';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('FIM DO PROTÓTIPO', CANVAS_W / 2, py0 + 56);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#c9bfa5';
    ctx.fillText('O trio escapou para o beco seguro.', CANVAS_W / 2, py0 + 90);
    ctx.fillText('A seguir: Kadu no galpão e a libertação dos prisioneiros.', CANVAS_W / 2, py0 + 114);
    ctx.fillText(`Tiros do Prata: ${s.endStats.shots} · acertos: ${s.endStats.hits}`, CANVAS_W / 2, py0 + 146);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ENTER / ESPAÇO — menu · R — jogar de novo', CANVAS_W / 2, py0 + 190);
  } else {
    ctx.fillStyle = '#e08a7a';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('O PRATA CAIU', CANVAS_W / 2, py0 + 66);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#c9bfa5';
    ctx.fillText(s.checkpoint === 'dente'
      ? 'Hesitar também mata. Tenta de novo, do confronto.'
      : 'A cobertura é sua amiga: agacha, respira, levanta só pra atirar.', CANVAS_W / 2, py0 + 104);
    ctx.fillStyle = '#f0e6d2';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ESPAÇO / R — tentar de novo', CANVAS_W / 2, py0 + 170);
  }
  ctx.textAlign = 'left';
}
