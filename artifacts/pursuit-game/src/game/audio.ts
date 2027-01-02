let _ctx: AudioContext | null = null;

function ac(): AudioContext {
  if (!_ctx) _ctx = new AudioContext();
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

function noise(duration: number): AudioBuffer {
  const a = ac();
  const n = Math.ceil(a.sampleRate * duration);
  const buf = a.createBuffer(1, n, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function gain(node: AudioNode, vol: number, attack: number, decay: number, now: number): GainNode {
  const g = ac().createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + attack + decay);
  node.connect(g);
  g.connect(ac().destination);
  return g;
}

export function initAudio() {
  try { ac(); preloadWeaponSounds(); } catch (_) { /* ignore */ }
}

// Tenta retomar o contexto (autoplay): retorna true se está rodando.
export function resumeAudio(): boolean {
  try {
    const a = ac();
    if (a.state === 'suspended') void a.resume();
    return a.state === 'running';
  } catch (_) { return false; }
}

// ── Sons de armas aprovados (Cris, 2026-12-24) ──────────────────────────────
// Pistola D; bomba da ponte só com explosão, sem assobio de queda.
// O laser2 fica exclusivamente no drone. Créditos/licenças em
// /sounds/weapon-sounds-credits.txt (escopeta/fuzil: Vincent Sevedge, CC BY 3.0).
export type WeaponSound =
  | 'pistol' | 'pistolReload' | 'shotgun' | 'shotgunPump'
  | 'smg' | 'smgReload' | 'sniper' | 'sniperReload' | 'rifle'
  | 'knifeThrow' | 'knifeBody' | 'grenadeExplosion' | 'bombExplosion'
  | 'dryClick' | 'drone' | 'fase4DroneLaser' | 'enemyPain' | 'dentePain' | 'denteFall'
  | 'weaponPickup' | 'pistolAmmoPickup' | 'palitoAmmoBoxPickup'
  | 'medkitPickup' | 'knifePickup' | 'medicinePackagePickup';

const WEAPON_SOUND_URLS: Record<WeaponSound, string> = {
  pistol: '/sounds/weapon-pistol-d-v1.mp3',
  pistolReload: '/sounds/weapon-pistol-reload-v1.mp3',
  shotgun: '/sounds/weapon-shotgun-v1.mp3',
  shotgunPump: '/sounds/weapon-shotgun-pump-v1.mp3',
  smg: '/sounds/weapon-smg-v1.mp3',
  smgReload: '/sounds/weapon-smg-reload-v1.mp3',
  sniper: '/sounds/weapon-sniper-v1.mp3',
  sniperReload: '/sounds/weapon-sniper-reload-v1.mp3',
  rifle: '/sounds/weapon-rifle-v1.mp3',
  knifeThrow: '/sounds/weapon-knife-throw-v2.mp3',
  knifeBody: '/sounds/weapon-knife-body-v1.mp3',
  grenadeExplosion: '/sounds/weapon-grenade-explosion-v1.mp3',
  bombExplosion: '/sounds/weapon-bomb-explosion-v1.mp3',
  dryClick: '/sounds/weapon-dry-click-v1.mp3',
  drone: '/sounds/laser2.mp3',
  fase4DroneLaser: '/sounds/fase4-drone-laser-v1.mp3',
  enemyPain: '/sounds/enemy-pain-1-v1.mp3',
  dentePain: '/sounds/dente-pain-4-v1.mp3',
  denteFall: '/sounds/dente-fall-1-v1.mp3',
  weaponPickup: '/sounds/pickup-weapon-generic-v1.mp3',
  pistolAmmoPickup: '/sounds/pickup-pistol-ammo-v1.mp3',
  palitoAmmoBoxPickup: '/sounds/pickup-palito-ammo-box-v1.mp3',
  medkitPickup: '/sounds/pickup-medkit-v1.mp3',
  knifePickup: '/sounds/pickup-knife-v1.mp3',
  medicinePackagePickup: '/sounds/pickup-medicine-package-v1.mp3',
};

const _weaponBufs = new Map<WeaponSound, AudioBuffer>();
const _weaponLoading = new Map<WeaponSound, Promise<AudioBuffer | null>>();
let _weaponBus: GainNode | null = null;
const _longWeaponSources = new Set<AudioBufferSourceNode>();

function weaponBus(): GainNode {
  if (!_weaponBus) {
    const a = ac();
    const comp = a.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 8;
    comp.attack.value = 0.002;
    comp.release.value = 0.16;
    comp.connect(a.destination);
    _weaponBus = a.createGain();
    _weaponBus.gain.value = 0.92;
    _weaponBus.connect(comp);
  }
  return _weaponBus;
}

function ensureWeaponBuf(kind: WeaponSound): Promise<AudioBuffer | null> {
  const ready = _weaponBufs.get(kind);
  if (ready) return Promise.resolve(ready);
  const loading = _weaponLoading.get(kind);
  if (loading) return loading;
  const promise = (async () => {
    try {
      const res = await fetch(WEAPON_SOUND_URLS[kind]);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await ac().decodeAudioData(await res.arrayBuffer());
      _weaponBufs.set(kind, buf);
      return buf;
    } catch (_) {
      return null;
    } finally {
      _weaponLoading.delete(kind);
    }
  })();
  _weaponLoading.set(kind, promise);
  return promise;
}

export function preloadWeaponSounds(): void {
  try {
    ac();
    (Object.keys(WEAPON_SOUND_URLS) as WeaponSound[]).forEach(kind => {
      void ensureWeaponBuf(kind);
    });
  } catch (_) { /* ignore */ }
}

export interface WeaponSoundOptions {
  rate?: number;
  delay?: number;
  lowpass?: number;
  offset?: number;
  duration?: number;
  long?: boolean; // recarga/pump: pode ser cortado em pausa/troca/morte
}

export function playWeaponSound(
  kind: WeaponSound,
  vol = 0.55,
  opts: WeaponSoundOptions = {},
): void {
  if (vol <= 0) return;
  const play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      const a = ac();
      const startAt = a.currentTime + Math.max(0, opts.delay ?? 0);
      const g = a.createGain();
      const duration = opts.duration;
      g.gain.setValueAtTime(vol, startAt);
      if (duration !== undefined) {
        // Fatia da rajada da submetralhadora: fade curto p/ não clicar
        // nem embolar a cauda de uma bala na próxima (cadência de 0,09s).
        const fade = Math.min(0.045, duration * 0.35);
        g.gain.setValueAtTime(vol, startAt + Math.max(0, duration - fade));
        g.gain.linearRampToValueAtTime(0.0001, startAt + duration);
      }
      let tail: AudioNode = g;
      if (opts.lowpass) {
        const flt = a.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = opts.lowpass;
        g.connect(flt);
        tail = flt;
      }
      tail.connect(weaponBus());
      const src = a.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = opts.rate ?? 1;
      src.connect(g);
      if (opts.long) {
        _longWeaponSources.add(src);
        src.onended = () => { _longWeaponSources.delete(src); };
      }
      if (duration !== undefined) src.start(startAt, opts.offset ?? 0, duration);
      else if (opts.offset) src.start(startAt, opts.offset);
      else src.start(startAt);
    } catch (_) { /* ignore */ }
  };
  const ready = _weaponBufs.get(kind);
  if (ready) play(ready);
  else void ensureWeaponBuf(kind).then(play);
}

// Corta recarga/pump em curso ou agendado (pausa, troca de herói,
// morte/respawn, pegar outra arma). Tiros curtos já disparados terminam.
export function stopLongWeaponSounds(): void {
  _longWeaponSources.forEach(src => {
    try { src.stop(); } catch (_) { /* já terminou */ }
  });
  _longWeaponSources.clear();
}

export function playPistolShot(vol = 0.62, enemy = false): void {
  playWeaponSound('pistol', vol, enemy ? { rate: 0.92, lowpass: 5200 } : undefined);
}
export function playPistolReload(vol = 0.5): void {
  playWeaponSound('pistolReload', vol, { long: true });
}
export function playShotgunShot(vol = 0.8, enemy = false): void {
  const opts: WeaponSoundOptions = enemy ? { rate: 0.94, lowpass: 4200 } : {};
  playWeaponSound('shotgun', vol, opts);
  // Pump no ciclo tiro+pump (Jay: 0,85s; capanga: mesmo gesto).
  playWeaponSound('shotgunPump', vol * 0.42, { ...opts, delay: 0.30, long: true });
}
export function playSmgShot(vol = 0.42, enemy = false): void {
  // O arquivo aprovado é a rajada pronta; cada bala do jogo toca uma
  // fatia de um tiro dela, na cadência real de 0,09s dos dois lados.
  playWeaponSound('smg', vol, {
    offset: 0.018,
    duration: 0.16,
    ...(enemy ? { rate: 0.94, lowpass: 4600 } : {}),
  });
}
export function playSmgReload(vol = 0.42): void {
  playWeaponSound('smgReload', vol, { long: true });
}
export function playSniperShot(vol = 0.78, enemy = false): void {
  playWeaponSound('sniper', vol, enemy ? { rate: 0.94, lowpass: 3000 } : undefined);
}
export function playSniperReload(vol = 0.48): void {
  playWeaponSound('sniperReload', vol, { long: true });
}
export function playRifleShot(vol = 0.62): void {
  playWeaponSound('rifle', vol, { rate: 0.97, lowpass: 5600 });
}
export function playKnifeThrow(vol = 0.42): void {
  // Lançamento 1 seco/curto escolhido pelo Cris (2026-12-24).
  playWeaponSound('knifeThrow', vol);
}
export function playKnifeBodyHit(vol = 0.34): void {
  // Cravar no corpo 2 seco (Aris621, CC BY 4.0; crédito guardado
  // em CREDITOS-PENDENTES.md e weapon-sounds-credits.txt).
  playWeaponSound('knifeBody', vol);
}

// Dor 1 dos capangas: no máximo 2 vozes soando e respiro de 180ms
// entre inícios, p/ rajada/explosão não virar coro nem estourar o mix.
const _enemyPainStarts: number[] = [];
let _enemyPainVariant = 0;
export function playEnemyPain(vol = 0.18): void {
  try {
    // Sem buffer pronto, carrega p/ próxima e pula esta: enfileirar
    // vozes atrasadas faria várias soarem juntas quando carregasse.
    if (!_weaponBufs.has('enemyPain')) {
      void ensureWeaponBuf('enemyPain');
      return;
    }
    const now = ac().currentTime;
    while (_enemyPainStarts.length && now - _enemyPainStarts[0] > 0.36) {
      _enemyPainStarts.shift();
    }
    if (_enemyPainStarts.length >= 2) return;
    if (_enemyPainStarts.length
      && now - _enemyPainStarts[_enemyPainStarts.length - 1] < 0.18) return;
    _enemyPainStarts.push(now);
    const rates = [0.97, 1, 1.03];
    playWeaponSound('enemyPain', vol, {
      rate: rates[_enemyPainVariant++ % rates.length],
    });
  } catch (_) { /* ignore */ }
}
export function playDentePain(vol = 0.26): void {
  playWeaponSound('dentePain', vol);
}
export function playDenteFall(vol = 0.30): void {
  // O evento nasce quando o corpo assenta, depois do grito inteiro
  // e da paralizada do impacto: baque sem atraso artificial.
  playWeaponSound('denteFall', vol);
}

// Laser cinematográfico do drone na Fase 4 (Mixkit #1287 — Cinematic laser gun thunder):
// começa no lock-on (carga ~0.50s) e explode exatamente na hora do raio elétrico!
let _fase4DroneLaserSrc: AudioBufferSourceNode | null = null;
export function stopFase4DroneLaser(): void {
  if (_fase4DroneLaserSrc) {
    try { _fase4DroneLaserSrc.stop(); } catch (_) { /* já terminou */ }
    _fase4DroneLaserSrc = null;
  }
}
export function playFase4DroneLaser(vol = 0.62): void {
  if (vol <= 0) return;
  const play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      stopFase4DroneLaser();
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(vol, a.currentTime);
      g.connect(weaponBus());
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      _fase4DroneLaserSrc = src;
      src.onended = () => {
        if (_fase4DroneLaserSrc === src) _fase4DroneLaserSrc = null;
      };
      src.start(a.currentTime);
    } catch (_) { /* ignore */ }
  };
  const ready = _weaponBufs.get('fase4DroneLaser');
  if (ready) play(ready);
  else void ensureWeaponBuf('fase4DroneLaser').then(play);
}

// Whoosh direcional rápido para o giro orbital de 180° da câmera na Fase 4
export function playCameraOrbitWhoosh(vol = 0.34): void {
  try {
    const a = ac();
    const now = a.currentTime;
    const dur = 0.68;
    const src = a.createBufferSource();
    src.buffer = noise(dur);
    const flt = a.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.setValueAtTime(2.6, now);
    flt.frequency.setValueAtTime(220, now);
    flt.frequency.exponentialRampToValueAtTime(1450, now + dur * 0.46);
    flt.frequency.exponentialRampToValueAtTime(240, now + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + dur * 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(a.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  } catch (_) { /* ignore */ }
}
export function playWeaponPickup(vol = 0.23): void {
  // Único p/ 12, submetralhadora, troca e soma direta: confirmação
  // com brilho discreto, ~8dB abaixo do tiro da Jay.
  playWeaponSound('weaponPickup', vol);
}
export function playPistolAmmoPickup(vol = 0.18): void {
  playWeaponSound('pistolAmmoPickup', vol);
}
export function playPalitoAmmoBoxPickup(vol = 0.20): void {
  playWeaponSound('palitoAmmoBoxPickup', vol);
}
export function playMedkitPickup(vol = 0.16): void {
  playWeaponSound('medkitPickup', vol);
}
export function playKnifePickup(vol = 0.18): void {
  playWeaponSound('knifePickup', vol);
}
export function playMedicinePackagePickup(vol = 0.16): void {
  playWeaponSound('medicinePackagePickup', vol);
}
export function playGrenadeExplosion(vol = 0.78): void {
  playWeaponSound('grenadeExplosion', vol);
}
export function playBombExplosion(vol = 0.86): void {
  // Só a explosão: nenhum som da bomba caindo (Cris, 2026-12-24).
  playWeaponSound('bombExplosion', vol);
}
export function playDryClick(vol = 0.5): void {
  playWeaponSound('dryClick', vol);
}
export function playDroneShot(vol = 0.55): void {
  playWeaponSound('drone', vol);
}


export function playHit(vol = 0.85) {
  try {
    const a = ac();
    const now = a.currentTime;

    const src = a.createBufferSource();
    src.buffer = noise(0.3);
    const flt = a.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 700;
    src.connect(flt);
    gain(flt, vol, 0.003, 0.22, now);
    src.start(now);
    src.stop(now + 0.3);

    const osc = a.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.22);
    gain(osc, vol * 0.35, 0.003, 0.2, now);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch (_) { /* ignore */ }
}

export function playJump(vol = 0.28) {
  try {
    const a = ac();
    const now = a.currentTime;
    const osc = a.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(370, now + 0.13);
    gain(osc, vol, 0.003, 0.13, now);
    osc.start(now);
    osc.stop(now + 0.17);
  } catch (_) { /* ignore */ }
}

export function playDoubleJump(vol = 0.26) {
  try {
    const a = ac();
    const now = a.currentTime;
    const osc = a.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.13);
    gain(osc, vol, 0.003, 0.12, now);
    osc.start(now);
    osc.stop(now + 0.16);
  } catch (_) { /* ignore */ }
}

export function playLand(vol = 0.32) {
  try {
    const a = ac();
    const now = a.currentTime;

    const osc = a.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.09);
    gain(osc, vol, 0.002, 0.09, now);
    osc.start(now);
    osc.stop(now + 0.12);

    const src = a.createBufferSource();
    src.buffer = noise(0.07);
    gain(src, vol * 0.4, 0.001, 0.06, now);
    src.start(now);
    src.stop(now + 0.07);
  } catch (_) { /* ignore */ }
}

export function playDeath(vol = 0.7) {
  try {
    const a = ac();
    const now = a.currentTime;

    const osc = a.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.65);
    gain(osc, vol, 0.005, 0.62, now);
    osc.start(now);
    osc.stop(now + 0.72);

    const src = a.createBufferSource();
    src.buffer = noise(0.5);
    const flt = a.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 350;
    src.connect(flt);
    gain(flt, vol * 0.45, 0.005, 0.45, now);
    src.start(now);
    src.stop(now + 0.5);
  } catch (_) { /* ignore */ }
}

export function playCheckpoint(vol = 0.45) {
  try {
    const a = ac();
    const now = a.currentTime;
    [523, 659, 784, 1047].forEach((f, i) => {
      const osc = a.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t = now + i * 0.095;
      gain(osc, vol, 0.01, 0.24, t);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  } catch (_) { /* ignore */ }
}

// ── Grito de NPC atingido ─────────────────────────────────────────────────────
export function playNpcScream(vol = 0.18) {
  try {
    const a = ac();
    const now = a.currentTime;

    // Componente de "ah!" — sweep rápido descendente
    const osc = a.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.18);
    gain(osc, vol, 0.003, 0.17, now);
    osc.start(now);
    osc.stop(now + 0.22);

    // Segundo harmônico — dá "timbre" de voz
    const osc2 = a.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(1320, now);
    osc2.frequency.exponentialRampToValueAtTime(510, now + 0.15);
    gain(osc2, vol * 0.3, 0.003, 0.14, now);
    osc2.start(now);
    osc2.stop(now + 0.18);

    // Sopro/ar — realismo
    const src = a.createBufferSource();
    src.buffer = noise(0.2);
    const flt = a.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 1800;
    flt.Q.value = 3;
    src.connect(flt);
    gain(flt, vol * 0.18, 0.005, 0.18, now);
    src.start(now);
    src.stop(now + 0.22);
  } catch (_) { /* ignore */ }
}

// ── Rugido/latido do cachorro ─────────────────────────────────────────────────
export function playDogGrowl(vol = 0.75) {
  try {
    const a = ac();
    const now = a.currentTime;

    // Corpo do rugido — baixo pulsado
    const osc = a.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.32);
    gain(osc, vol, 0.005, 0.30, now);
    osc.start(now);
    osc.stop(now + 0.38);

    // Ruído com filtro bandpass — textura rouca de cachorro
    const src = a.createBufferSource();
    src.buffer = noise(0.38);
    const flt = a.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 320;
    flt.Q.value = 1.8;
    src.connect(flt);
    gain(flt, vol * 0.55, 0.005, 0.32, now);
    src.start(now);
    src.stop(now + 0.38);

    // Click inicial de "focinho fechando" — snap do latido
    const osc3 = a.createOscillator();
    osc3.type = 'square';
    osc3.frequency.setValueAtTime(180, now);
    osc3.frequency.exponentialRampToValueAtTime(60, now + 0.05);
    gain(osc3, vol * 0.4, 0.001, 0.045, now);
    osc3.start(now);
    osc3.stop(now + 0.06);
  } catch (_) { /* ignore */ }
}

export function playDogBite(vol = 0.6) {
  try {
    const a = ac();
    const now = a.currentTime;
    const src = a.createBufferSource();
    src.buffer = noise(0.22);
    const flt = a.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 350;
    flt.Q.value = 2.5;
    src.connect(flt);
    gain(flt, vol, 0.003, 0.18, now);
    src.start(now);
    src.stop(now + 0.22);
  } catch (_) { /* ignore */ }
}

export function playVictory(vol = 0.5) {
  try {
    const a = ac();
    const now = a.currentTime;
    const notes = [523, 659, 784, 784, 1047];
    const times = [0, 0.13, 0.26, 0.32, 0.45];
    notes.forEach((f, i) => {
      const osc = a.createOscillator();
      osc.type = 'square';
      osc.frequency.value = f;
      const t = now + times[i];
      gain(osc, vol * 0.5, 0.01, 0.18, t);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  } catch (_) { /* ignore */ }
}

// ── Som de acerto no treino ("plim!") ────────────────────────────────────────
export function playPlim(vol = 0.55) {
  try {
    const a = ac();
    const now = a.currentTime;
    // Ping principal: sino agudo com leve glide descendente
    const o1 = a.createOscillator();
    o1.type = 'sine';
    o1.frequency.setValueAtTime(1760, now);
    o1.frequency.exponentialRampToValueAtTime(1320, now + 0.12);
    gain(o1, vol, 0.001, 0.20, now);
    o1.start(now);
    o1.stop(now + 0.25);
    // Harmônico: brilho metálico
    const o2 = a.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = 3520;
    gain(o2, vol * 0.32, 0.001, 0.09, now + 0.01);
    o2.start(now + 0.01);
    o2.stop(now + 0.13);
  } catch (_) { /* ignore */ }
}

// ── Som de brilho (acerto de obstáculo na sala de treino) ─────────────────────
const BRILHO_URL = '/sounds/brilho.mp3';
let _brilhoBuf: AudioBuffer | null = null;
let _brilhoLoading = false;

async function _ensureBrilhoBuf(): Promise<AudioBuffer | null> {
  if (_brilhoBuf) return _brilhoBuf;
  if (_brilhoLoading) {
    return new Promise(resolve => {
      const check = setInterval(() => {
        if (_brilhoBuf || !_brilhoLoading) { clearInterval(check); resolve(_brilhoBuf); }
      }, 50);
    });
  }
  _brilhoLoading = true;
  try {
    const res = await fetch(BRILHO_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _brilhoBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _brilhoBuf;
  } catch (_) { return null; } finally { _brilhoLoading = false; }
}

export function preloadBrilho(): void { _ensureBrilhoBuf(); }

export function playBrilho(vol = 0.75): void {
  const _play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(vol, a.currentTime);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start();
    } catch (_) { /* ignore */ }
  };
  if (_brilhoBuf) { _play(_brilhoBuf); return; }
  _ensureBrilhoBuf().then(_play);
}

// ── Som de caixa acertada pelo drone ─────────────────────────────────────────
const BOX_HIT_URL = '/sounds/box_hit.mp3';
let _boxHitBuf: AudioBuffer | null = null;
let _boxHitLoading = false;

async function _ensureBoxHitBuf(): Promise<AudioBuffer | null> {
  if (_boxHitBuf) return _boxHitBuf;
  if (_boxHitLoading) {
    return new Promise(resolve => {
      const check = setInterval(() => {
        if (_boxHitBuf || !_boxHitLoading) { clearInterval(check); resolve(_boxHitBuf); }
      }, 50);
    });
  }
  _boxHitLoading = true;
  try {
    const res = await fetch(BOX_HIT_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _boxHitBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _boxHitBuf;
  } catch (_) { return null; } finally { _boxHitLoading = false; }
}

export function preloadBoxHit(): void { _ensureBoxHitBuf(); }

export function playBoxHit(vol = 0.7): void {
  const _play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(vol, a.currentTime);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start();
    } catch (_) { /* ignore */ }
  };
  if (_boxHitBuf) { _play(_boxHitBuf); return; }
  _ensureBoxHitBuf().then(_play);
}

// ── Som de latão acertado pelo drone ─────────────────────────────────────────
const LATAO_HIT_URL = '/sounds/latao_hit.mp3';
let _lataoHitBuf: AudioBuffer | null = null;
let _lataoHitLoading = false;

async function _ensureLataoHitBuf(): Promise<AudioBuffer | null> {
  if (_lataoHitBuf) return _lataoHitBuf;
  if (_lataoHitLoading) {
    return new Promise(resolve => {
      const check = setInterval(() => {
        if (_lataoHitBuf || !_lataoHitLoading) { clearInterval(check); resolve(_lataoHitBuf); }
      }, 50);
    });
  }
  _lataoHitLoading = true;
  try {
    const res = await fetch(LATAO_HIT_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _lataoHitBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _lataoHitBuf;
  } catch (_) { return null; } finally { _lataoHitLoading = false; }
}

export function preloadMetalHit(): void { _ensureLataoHitBuf(); }

export function playMetalHit(vol = 0.7): void {
  if (vol <= 0) return;
  const _play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(vol, a.currentTime);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start();
    } catch (_) { /* ignore */ }
  };
  if (_lataoHitBuf) { _play(_lataoHitBuf); return; }
  _ensureLataoHitBuf().then(_play);
}

// ── Som de carro/carcaça acertado pelo drone ─────────────────────────────────
const CAR_HIT_URL = '/sounds/car_hit.mp3';
let _carHitBuf: AudioBuffer | null = null;
let _carHitLoading = false;

async function _ensureCarHitBuf(): Promise<AudioBuffer | null> {
  if (_carHitBuf) return _carHitBuf;
  if (_carHitLoading) {
    return new Promise(resolve => {
      const check = setInterval(() => {
        if (_carHitBuf || !_carHitLoading) { clearInterval(check); resolve(_carHitBuf); }
      }, 50);
    });
  }
  _carHitLoading = true;
  try {
    const res = await fetch(CAR_HIT_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _carHitBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _carHitBuf;
  } catch (_) { return null; } finally { _carHitLoading = false; }
}

export function preloadCarHit(): void { _ensureCarHitBuf(); }

export function playCarHit(vol = 0.7): void {
  if (vol <= 0) return;
  const _play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(vol, a.currentTime);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start();
    } catch (_) { /* ignore */ }
  };
  if (_carHitBuf) { _play(_carHitBuf); return; }
  _ensureCarHitBuf().then(_play);
}

// ── Som de pneu acertado pelo drone ──────────────────────────────────────────
const TIRE_HIT_URL = '/sounds/pneu_hit.mp3';
let _tireHitBuf: AudioBuffer | null = null;
let _tireHitLoading = false;

async function _ensureTireHitBuf(): Promise<AudioBuffer | null> {
  if (_tireHitBuf) return _tireHitBuf;
  if (_tireHitLoading) {
    // aguarda o carregamento em andamento
    return new Promise(resolve => {
      const check = setInterval(() => {
        if (_tireHitBuf || !_tireHitLoading) { clearInterval(check); resolve(_tireHitBuf); }
      }, 50);
    });
  }
  _tireHitLoading = true;
  try {
    const res = await fetch(TIRE_HIT_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _tireHitBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _tireHitBuf;
  } catch (_) { return null; } finally { _tireHitLoading = false; }
}

export function preloadTireHit(): void { _ensureTireHitBuf(); }

export function playTireHit(vol = 0.7): void {
  const _play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(vol, a.currentTime);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start();
    } catch (_) { /* ignore */ }
  };
  if (_tireHitBuf) { _play(_tireHitBuf); return; }
  // buffer ainda carregando — aguarda e toca assim que estiver pronto
  _ensureTireHitBuf().then(_play);
}

// ── Sistema de Música: Chiptune 16-bit Hip Hop  OU  MP3 Original ─────────────

const BEAT_VOL = 0.40;
const BEAT_MP3_URL = '/music/beat_original.mp3';
export const PIXEL_PURSUIT_URL = '/music/pixel_pursuit.mp3';
export const INTROPORTGAME_URL = '/music/introportgame.mp3';
export const FASE2_URL = '/music/pixel_in_the_dark_fase2_v2.mp3'; // Fase 2: "Pixel in the Dark 1" versão maior, 2min22s (Cris, 2026-12-27)
export const BATTLEGROUND_URL = '/music/battleground_fase3.mp3'; // Fase 3 (Cris, 2026-12-25)
export const DENTE_TENSION_URL = '/music/dente_pixel_in_the_dark.mp3'; // duelo com o Dente: "Pixel in the Dark" (Cris, 2026-12-27)

// ── Volume de música (barra do editor) + abaixamento durante a pausa ────────
const _MUSIC_VOL_KEY = 'pursuit_music_volume';
const DUCK_FACTOR = 0.16; // fração do volume normal usada quando o jogo está pausado

let _musicVolume: number = (() => {
  try {
    const saved = localStorage.getItem(_MUSIC_VOL_KEY);
    const n = saved !== null ? parseFloat(saved) : 1;
    return isNaN(n) ? 1 : Math.min(1, Math.max(0, n));
  } catch (_) { return 1; }
})();
let _musicDucked = false;
let _musicBus: GainNode | null = null;

function musicBus(): GainNode {
  if (!_musicBus) {
    const a = ac();
    _musicBus = a.createGain();
    _musicBus.gain.value = _musicDucked ? _musicVolume * DUCK_FACTOR : _musicVolume;
    _musicBus.connect(a.destination);
  }
  return _musicBus;
}

function _applyMusicBusGain(rampSec: number) {
  const g = musicBus();
  const a = ac();
  const target = _musicDucked ? _musicVolume * DUCK_FACTOR : _musicVolume;
  g.gain.cancelScheduledValues(a.currentTime);
  g.gain.setValueAtTime(g.gain.value, a.currentTime);
  g.gain.linearRampToValueAtTime(target, a.currentTime + rampSec);
}

// Volume de 0 a 1, escolhido na barra do editor — persiste entre sessões.
// localStorage é usado como cache instantâneo (por navegador); a fonte da
// verdade "de verdade" é o arquivo /public/game-settings.json no servidor,
// que acompanha o git e vale em qualquer ambiente/clone do projeto.
export function getMusicVolume(): number { return _musicVolume; }

let _saveSettingsTimer: ReturnType<typeof setTimeout> | null = null;
function _persistGameSettingsToServer(partial: Record<string, unknown>) {
  if (_saveSettingsTimer !== null) clearTimeout(_saveSettingsTimer);
  _saveSettingsTimer = setTimeout(() => {
    _saveSettingsTimer = null;
    fetch('/__editor/save-game-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(partial),
    }).catch(() => { /* offline/best-effort — localStorage já guarda o valor localmente */ });
  }, 400);
}

export function setMusicVolume(v: number) {
  _musicVolume = Math.min(1, Math.max(0, v));
  try { localStorage.setItem(_MUSIC_VOL_KEY, String(_musicVolume)); } catch (_) { /* ignore */ }
  _applyMusicBusGain(0.05);
  _persistGameSettingsToServer({ musicVolume: _musicVolume });
}

// Volumes por categoria de SFX (caixas, pneus, NPCs, cachorro) escolhidos nas
// barras do editor — mesma lógica de persistência da música: localStorage
// como cache instantâneo + game-settings.json no servidor como fonte da
// verdade que acompanha o git e vale em qualquer ambiente/clone.
export function persistSfxCategoryVolumes(volumes: Record<string, number>) {
  _persistGameSettingsToServer({ sfxVolumes: volumes });
}

// Volumes individuais por NPC (bystander), indexados pela posição fixa no
// array inicial — mesma lógica de persistência acima.
export function persistNpcVolumes(volumes: Record<number, number>) {
  _persistGameSettingsToServer({ npcVolumes: volumes });
}

// Busca as configurações salvas no servidor (game-settings.json) e aplica.
// Deve ser chamado uma vez ao montar o jogo. Mantém o valor de localStorage
// (ou o padrão) caso o servidor não tenha nada salvo ainda ou falhe.
// Retorna os volumes de SFX por categoria (se houver) para quem chamou aplicar.
export async function loadGameSettingsFromServer(): Promise<{ sfxVolumes?: Record<string, number>; npcVolumes?: Record<string, number> }> {
  try {
    const res = await fetch('/__editor/game-settings');
    if (!res.ok) return {};
    const data = await res.json() as { musicVolume?: number; sfxVolumes?: Record<string, number>; npcVolumes?: Record<string, number> };
    if (typeof data.musicVolume === 'number' && !isNaN(data.musicVolume)) {
      _musicVolume = Math.min(1, Math.max(0, data.musicVolume));
      try { localStorage.setItem(_MUSIC_VOL_KEY, String(_musicVolume)); } catch (_) { /* ignore */ }
      _applyMusicBusGain(0.05);
    }
    const result: { sfxVolumes?: Record<string, number>; npcVolumes?: Record<string, number> } = {};
    if (data.sfxVolumes && typeof data.sfxVolumes === 'object') {
      for (const [cat, val] of Object.entries(data.sfxVolumes)) {
        if (typeof val === 'number' && !isNaN(val)) {
          try { localStorage.setItem(`pursuit_sfx_vol_${cat}`, String(val)); } catch (_) { /* ignore */ }
        }
      }
      result.sfxVolumes = data.sfxVolumes;
    }
    if (data.npcVolumes && typeof data.npcVolumes === 'object') {
      result.npcVolumes = data.npcVolumes;
    }
    return result;
  } catch (_) { /* offline/best-effort — mantém valor local */ return {}; }
}

// Abaixa (ou restaura) a música quando o jogo entra/sai do menu de pausa
export function duckMusic(active: boolean) {
  if (_musicDucked === active) return;
  _musicDucked = active;
  _applyMusicBusGain(0.25);
}

// Tipo activo — alterado pelo painel de opções, persistido em localStorage
const _MUSIC_KEY = 'pursuit_music_type';
const _saved = localStorage.getItem(_MUSIC_KEY);
export type MusicType = 'chiptune' | 'mp3' | 'pixel' | 'intro' | 'fase2' | 'battleground' | 'dente';
let _musicType: MusicType = _saved === 'chiptune' ? 'chiptune' : 'mp3';
export function setMusicType(t: MusicType) {
  _musicType = t;
  try { localStorage.setItem(_MUSIC_KEY, t); } catch (_) {}
}
export function getMusicType(): MusicType { return _musicType; }

// ── MP3 (Kevin MacLeod "Aggressor", Pixel Pursuit, Introportgame) ───────────
const _mp3Bufs = new Map<string, AudioBuffer>();
const _mp3Loading = new Map<string, Promise<AudioBuffer | null>>();
let _mp3Node: AudioBufferSourceNode | null = null;
let _mp3Gain: GainNode | null = null;
let _mp3BaseGain = BEAT_VOL * 0.75;
let _musicLevelFactor = 1;
let _mp3FadeInUntil = 0; // crossfade em curso: duck não encurta o fade-in
const _fadingMp3 = new Set<{ node: AudioBufferSourceNode; gain: GainNode }>();
// Duck leve por contexto (voz falando / cena do Dente) sobre o
// ganho-base da faixa; o volume das opções e o duck forte da
// pausa seguem no musicBus, sem um sistema apagar o outro.
export function setMusicLevelFactor(f: number) {
  const next = Math.min(1, Math.max(0, f));
  if (Math.abs(next - _musicLevelFactor) < 0.001) return;
  _musicLevelFactor = next;
  if (!_mp3Gain) return;
  try {
    const a = ac();
    _mp3Gain.gain.cancelScheduledValues(a.currentTime);
    _mp3Gain.gain.setValueAtTime(_mp3Gain.gain.value, a.currentTime);
    // Durante um crossfade, o alvo novo só é alcançado no fim do
    // fade-in programado — sem isto o duck por voz/cena (chamado a
    // cada quadro) cancelava a rampa e a faixa nova entrava seca.
    const rampEnd = Math.max(a.currentTime + 0.25, _mp3FadeInUntil);
    _mp3Gain.gain.linearRampToValueAtTime(_mp3BaseGain * _musicLevelFactor, rampEnd);
  } catch (_) { /* ignore */ }
}

async function _ensureMP3(url: string = BEAT_MP3_URL): Promise<AudioBuffer | null> {
  const hit = _mp3Bufs.get(url);
  if (hit) return hit;
  const pending = _mp3Loading.get(url);
  if (pending) return pending;
  const promise = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const buf = await ac().decodeAudioData(await res.arrayBuffer());
      _mp3Bufs.set(url, buf);
      return buf;
    } catch (_) { return null; } finally { _mp3Loading.delete(url); }
  })();
  _mp3Loading.set(url, promise);
  return promise;
}

let _mp3Gen = 0;
async function _startMP3(url: string = BEAT_MP3_URL, volFactor = 0.75, fadeInSec = 0) {
  const gen = ++_mp3Gen;
  const buf = await _ensureMP3(url);
  // Se outra música foi pedida/parada enquanto esta carregava, desiste:
  // sem isto a intro terminava de carregar já na gameplay e tocava
  // misturada com a música da fase.
  if (!buf || !_beatOn || gen !== _mp3Gen) return;
  const a = ac();
  const g = a.createGain();
  _mp3BaseGain = BEAT_VOL * volFactor;
  if (fadeInSec > 0) {
    // Surge do silêncio até o nível da cena (crossfade do duelo).
    g.gain.setValueAtTime(0.0001, a.currentTime);
    _mp3FadeInUntil = a.currentTime + fadeInSec;
    g.gain.linearRampToValueAtTime(_mp3BaseGain * _musicLevelFactor, _mp3FadeInUntil);
  } else {
    _mp3FadeInUntil = 0;
    g.gain.value = _mp3BaseGain * _musicLevelFactor;
  }
  g.connect(musicBus());
  const src = a.createBufferSource();
  src.buffer = buf; src.loop = true; src.connect(g); src.start();
  _mp3Gain = g; _mp3Node = src;
}

function _stopMP3() {
  _mp3Gen++;
  _mp3FadeInUntil = 0;
  try {
    const a = ac();
    if (_mp3Gain) {
      _mp3Gain.gain.cancelScheduledValues(a.currentTime);
      _mp3Gain.gain.setValueAtTime(_mp3Gain.gain.value, a.currentTime);
      _mp3Gain.gain.linearRampToValueAtTime(0.0001, a.currentTime + 0.4);
    }
    const node = _mp3Node;
    if (node) setTimeout(() => { try { node.stop(); } catch (_) {} }, 450);
    // Faixa antiga de um crossfade ainda saindo: o silêncio/menu
    // também a encerra, sem vazar por cima da próxima tela.
    for (const fading of _fadingMp3) {
      try {
        fading.gain.gain.cancelScheduledValues(a.currentTime);
        fading.gain.gain.setValueAtTime(fading.gain.gain.value, a.currentTime);
        fading.gain.gain.linearRampToValueAtTime(0.0001, a.currentTime + 0.4);
        const old = fading.node;
        setTimeout(() => { try { old.stop(); } catch (_) {} }, 450);
      } catch (_) { /* ignore */ }
    }
    _fadingMp3.clear();
  } catch (_) {} finally { _mp3Node = null; _mp3Gain = null; }
}

// ── Chiptune Hip Hop (92 BPM, 4 compassos = 64 steps, Lá menor) ──────────────
const G2=98.00, A2=110.00, C3=130.81, D3=146.83, E3=164.81, F3=174.61, G3=196.00;
const A3=220.00, B3=246.94, C4=261.63, D4=293.66, E4=329.63, G4=392.00;
const A4=440.00, B4=493.88, C5=523.25;

const CT_BPM  = 92;
const CT_STEP = (60 / CT_BPM) / 4;  // ~0.163s por 16th note
const CT_BARS = 64;                  // 4 compassos

// ─── Sequências Hip Hop (64 steps = 4 compassos, Lá menor) ──────────────────
const SEQ_BASS: number[] = [
  // Compasso 1 — groove Am
  A2,0,A2,0, 0,0,A2,0, G2,0,0,0, A2,0,0,0,
  // Compasso 2 — Am > G
  A2,0,0,0, D3,0,0,0, E3,0,D3,0, A2,0,0,0,
  // Compasso 3 — mais movimento
  A2,0,A2,0, C3,0,A2,0, G2,0,0,0, E3,0,D3,0,
  // Compasso 4 — resolução F-E-Am
  C3,0,0,0, G2,0,0,G2, A2,0,0,0, E3,0,A2,0,
];
const SEQ_LEAD: number[] = [
  // Compasso 1 — entra no beat 2
  0,0,0,0, E4,0,0,0, A4,0,B4,0, A4,0,0,0,
  // Compasso 2
  0,0,0,0, D4,0,E4,0, 0,0,C4,0, D4,0,0,0,
  // Compasso 3 — mais denso
  E4,0,0,0, A4,0,B4,0, A4,0,G4,0, E4,0,D4,0,
  // Compasso 4 — frase de resolução
  E4,0,C4,0, A3,0,B3,0, C4,0,D4,0, E4,0,0,0,
];
const SEQ_ARP: number[] = [
  // Compasso 1: stab Am no beat 1 e 3
  A3,C4,E4,0, 0,0,0,0, A3,C4,E4,0, 0,0,0,0,
  // Compasso 2: G e Em
  G3,B3,D4,0, 0,0,0,0, G3,B3,0,0, D4,0,0,0,
  // Compasso 3: Am com cor sus4
  A3,C4,E4,0, 0,0,C4,E4, A3,0,0,0, 0,0,0,0,
  // Compasso 4: Fmaj — E7 — cadência
  F3,A3,C4,0, 0,0,0,0, E3,G3,B3,0, 0,0,E4,0,
];
// 1 = toca, 0 = silêncio
const SEQ_KICK: number[] = [
  1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,0,0,  // c1: boom-bap (1, 2+, 3)
  1,0,0,0, 0,0,0,0, 1,0,0,1, 0,0,0,0,  // c2: (1, 3, 3+)
  1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,0,0,  // c3: igual c1
  1,0,0,0, 0,0,0,0, 1,0,0,0, 0,1,0,0,  // c4: + ghost kick
];
const SEQ_SNARE: number[] = [
  0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0,  // c1
  0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0,  // c2
  0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0,  // c3
  0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,1,0,  // c4: clap extra no 4+
];
const SEQ_HIHAT: number[] = [
  // c1-c2: colcheias simples
  0,1,0,1, 0,1,0,1, 0,1,0,1, 0,1,0,1,
  0,1,0,1, 0,1,0,1, 0,1,0,1, 0,1,0,1,
  // c3: variação 16 avos
  1,0,1,1, 0,1,0,1, 1,1,0,1, 0,1,0,1,
  // c4: mais denso
  0,1,0,1, 1,0,1,0, 0,1,0,1, 0,1,1,0,
];

// Buffers de ruído pré-gerados para não criar GC a cada passo
let _noiseShort: AudioBuffer | null = null;
let _noiseLong:  AudioBuffer | null = null;

function _getNoiseShort(): AudioBuffer {
  if (_noiseShort) return _noiseShort;
  const a = ac();
  const n = Math.ceil(a.sampleRate * 0.06);
  const buf = a.createBuffer(1, n, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  _noiseShort = buf;
  return buf;
}
function _getNoiseLong(): AudioBuffer {
  if (_noiseLong) return _noiseLong;
  const a = ac();
  const n = Math.ceil(a.sampleRate * 0.14);
  const buf = a.createBuffer(1, n, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  _noiseLong = buf;
  return buf;
}

let _ctOn       = false;
let _ctTimer: ReturnType<typeof setInterval> | null = null;
let _ctStep     = 0;
let _ctNextTime = 0;
const LOOKAHEAD = 0.14; // schedula 140ms à frente
const INTERVAL  = 55;   // checa a cada 55ms

function _scheduleStep(t: number, s: number) {
  try {
    const a = ac();
    const v = BEAT_VOL;

    // ── BASS 808 (sine, sustain longo estilo hip hop) ────────
    const bf = SEQ_BASS[s];
    if (bf) {
      const osc = a.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(bf * 1.04, t);
      osc.frequency.exponentialRampToValueAtTime(bf, t + 0.04);
      const g = a.createGain();
      g.gain.setValueAtTime(v * 0.70, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + CT_STEP * 3.2);
      osc.connect(g); g.connect(musicBus());
      osc.start(t); osc.stop(t + CT_STEP * 3.5);
    }

    // ── LEAD (square) ────────────────────────────────────────
    const lf = SEQ_LEAD[s];
    if (lf) {
      const osc = a.createOscillator();
      osc.type = 'square';
      osc.frequency.value = lf;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v * 0.22, t + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, t + CT_STEP * 3.6);
      osc.connect(g); g.connect(musicBus());
      osc.start(t); osc.stop(t + CT_STEP * 4);
    }

    // ── ARP (sawtooth curto) ─────────────────────────────────
    const af = SEQ_ARP[s];
    if (af) {
      const osc = a.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = af;
      const flt = a.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = af * 1.5;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v * 0.13, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + CT_STEP * 0.82);
      osc.connect(flt); flt.connect(g); g.connect(musicBus());
      osc.start(t); osc.stop(t + CT_STEP * 0.88);
    }

    // ── KICK (sine descendente) ──────────────────────────────
    if (SEQ_KICK[s]) {
      const osc = a.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(155, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.09);
      const g = a.createGain();
      g.gain.setValueAtTime(v * 1.1, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.10);
      osc.connect(g); g.connect(musicBus());
      osc.start(t); osc.stop(t + 0.11);
    }

    // ── CLAP hip hop (dois bursts de ruído em rápida sucessão) ─
    if (SEQ_SNARE[s]) {
      [0, 0.012].forEach(offset => {
        const src = a.createBufferSource();
        src.buffer = _getNoiseLong();
        const flt = a.createBiquadFilter();
        flt.type = 'bandpass';
        flt.frequency.value = 1800;
        flt.Q.value = 0.6;
        const g = a.createGain();
        g.gain.setValueAtTime(v * 0.62, t + offset);
        g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.09);
        src.connect(flt); flt.connect(g); g.connect(musicBus());
        src.start(t + offset); src.stop(t + offset + 0.10);
      });
    }

    // ── HI-HAT (ruído bandpass curto) ────────────────────────
    if (SEQ_HIHAT[s]) {
      const src = a.createBufferSource();
      src.buffer = _getNoiseShort();
      const flt = a.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.value = 9000;
      flt.Q.value = 0.7;
      const g = a.createGain();
      g.gain.setValueAtTime(v * 0.18, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
      src.connect(flt); flt.connect(g); g.connect(musicBus());
      src.start(t); src.stop(t + 0.055);
    }
  } catch (_) { /* ignore */ }
}

function _ctLoop() {
  try {
    const a = ac();
    while (_ctNextTime < a.currentTime + LOOKAHEAD) {
      _scheduleStep(_ctNextTime, _ctStep % CT_BARS);
      _ctStep++;
      _ctNextTime += CT_STEP;
    }
  } catch (_) { /* ignore */ }
}

// ── Gritos reais de NPC (MP3 gerado por IA) ─────────────────────────────────
const _SCREAM_URLS = [
  '/sounds/scream_female.mp3',
  '/sounds/scream_male.mp3',
  '/sounds/scream_crowd.mp3',
];
const _screamBufs: (AudioBuffer | null)[] = [null, null, null];
let _screamLoading = false;

async function _ensureScreamBufs(): Promise<void> {
  if (_screamLoading) return;
  _screamLoading = true;
  try {
    await Promise.all(_SCREAM_URLS.map(async (url, i) => {
      if (_screamBufs[i]) return;
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        _screamBufs[i] = await ac().decodeAudioData(await res.arrayBuffer());
      } catch (_) { /* ignore */ }
    }));
  } finally { _screamLoading = false; }
}

// Pré-carrega os MP3 de grito sem bloquear
export function preloadScreams(): void {
  _ensureScreamBufs();
}

let _lastScreamIdx = -1;

export function playRealScream(vol = 0.28): void {
  // Escolhe um índice diferente do último para variar
  const available = _screamBufs.map((b, i) => b ? i : -1).filter(i => i >= 0);
  if (available.length === 0) return;
  let idx = available[Math.floor(Math.random() * available.length)];
  if (available.length > 1 && idx === _lastScreamIdx) {
    idx = available[(available.indexOf(idx) + 1) % available.length];
  }
  _lastScreamIdx = idx;
  const buf = _screamBufs[idx];
  if (!buf) return;
  try {
    const a = ac();
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.linearRampToValueAtTime(vol, a.currentTime + 0.08);
    g.gain.setValueAtTime(vol, a.currentTime + buf.duration - 0.15);
    g.gain.linearRampToValueAtTime(0.0001, a.currentTime + buf.duration);
    g.connect(a.destination);
    const src = a.createBufferSource();
    src.buffer = buf;
    src.connect(g);
    src.start();
  } catch (_) { /* ignore */ }
}

// ── Passada do Horácio — reutiliza o buffer do NPC de touca (spriteId 1) ─────
// Toca apenas o ataque inicial do grito, criando um grunt/bufido de corrida.
// O buffer já é pré-carregado via preloadBystanderScreams(), sem fetch extra.
// Respiração correndo (Cris, 2026-12-27): mesmo padrão do Prata na
// Fase 1 p/ Jay e Palito nas Fases 2/3. A Jay usa o próprio ofego do
// Prata com pitch +52% (~7 semitons, duração preservada) em arquivo
// próprio (breath_jay_v1.mp3) — variante B aprovada por ele em prévia;
// a tentativa anterior com a voz da figurante mulher soava grito.
// Palito usa a MESMA respiração do Prata (decisão dele), só o
// intervalo do passo dele é maior (780ms, no Game.tsx).
function _playBreath(getBuf: () => Promise<AudioBuffer | null>, vol: number, rate: number, offset: number): void {
  (async () => {
    const buf = await getBuf();
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      const attack  = 0.02;
      const hold    = 0.45;  // deixa a voz do touca claramente audível
      const release = 0.20;
      const total   = attack + hold + release;
      g.gain.setValueAtTime(0.0001, a.currentTime);
      g.gain.linearRampToValueAtTime(vol, a.currentTime + attack);
      g.gain.setValueAtTime(vol, a.currentTime + attack + hold);
      g.gain.linearRampToValueAtTime(0.0001, a.currentTime + total);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate;
      src.connect(g);
      src.start(0, offset);
      setTimeout(() => { try { src.stop(); } catch (_) {} }, (total + 0.05) * 1000);
    } catch (_) { /* ignore */ }
  })();
}

export function playPlayerStep(vol = 0.38): void {
  _playBreath(() => _ensureBystanderScreamBuf(1), vol, 1, 0);
}

export function playJayBreath(vol = 0.26): void {
  _playBreath(_ensureJayBreathBuf, vol, 1, 0);
}

export function playPalitoBreath(vol = 0.3): void {
  _playBreath(() => _ensureBystanderScreamBuf(1), vol, 1, 0);
}

// Ofego da Jay: recorte de 0,67s do scream_touca com pitch +52%
// (rubberband, duração preservada), sem envelope — o envelope é o
// mesmo do _playBreath, aplicado na reprodução.
let _jayBreathBuf: AudioBuffer | null = null;
let _jayBreathLoading = false;

async function _ensureJayBreathBuf(): Promise<AudioBuffer | null> {
  if (_jayBreathBuf) return _jayBreathBuf;
  if (_jayBreathLoading) return null;
  _jayBreathLoading = true;
  try {
    const res = await fetch('/sounds/breath_jay_v1.mp3');
    if (!res.ok) return null;
    _jayBreathBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _jayBreathBuf;
  } catch (_) { return null; } finally { _jayBreathLoading = false; }
}

// ── Passos correndo (Cris, 2026-12-28) ─────────────────────────────────────
// Ele enviou o próprio arquivo de corrida ("prefiro esse", no lugar das
// prévias sintetizadas) e os passos entram nas três fases, no mesmo
// padrão de condições/silêncios da respiração. O arquivo dele é um loop
// de 24,8s com pisadas a cada ~285ms; aqui ficam duas pisadas
// consecutivas recortadas dele (pé esquerdo/direito, 260ms, só fades de
// corte — timbre intacto), alternadas a cada chamada p/ não soar
// metralhadora. Ritmo/volumes por personagem ficam no Game.tsx.
const _FOOTSTEP_URLS = ['/sounds/footstep-run-a-v1.mp3', '/sounds/footstep-run-b-v1.mp3'] as const;
const _footstepBufs: (AudioBuffer | null)[] = [null, null];
let _footstepLoading = false;
let _footstepAlt = 0;

async function _ensureFootstepBufs(): Promise<void> {
  if (_footstepLoading || (_footstepBufs[0] && _footstepBufs[1])) return;
  _footstepLoading = true;
  try {
    await Promise.all(_FOOTSTEP_URLS.map(async (url, i) => {
      if (_footstepBufs[i]) return;
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        _footstepBufs[i] = await ac().decodeAudioData(await res.arrayBuffer());
      } catch (_) { /* ignore */ }
    }));
  } finally { _footstepLoading = false; }
}

export function preloadFootsteps(): void {
  _ensureFootstepBufs();
}

export function playFootstep(vol = 0.2): void {
  const idx = _footstepAlt;
  _footstepAlt = 1 - _footstepAlt;
  const buf = _footstepBufs[idx] ?? _footstepBufs[1 - idx];
  if (!buf) { _ensureFootstepBufs(); return; }
  try {
    const a = ac();
    const g = a.createGain();
    g.gain.value = vol;
    g.connect(a.destination);
    const src = a.createBufferSource();
    src.buffer = buf;
    src.connect(g);
    src.start();
  } catch (_) { /* ignore */ }
}

// ── Gritos individuais dos figurantes ao avistar o drone (MP3 por NPC) ──────
const _BYSTANDER_SCREAM_URLS: Record<1 | 2 | 3 | 4, string> = {
  1: '/sounds/scream_touca.mp3',
  2: '/sounds/scream_barbudo.mp3',
  3: '/sounds/scream_idoso.mp3',
  4: '/sounds/scream_mulher.mp3',
};
const _bystanderScreamBufs: Partial<Record<1 | 2 | 3 | 4, AudioBuffer>> = {};
const _bystanderScreamLoading: Partial<Record<1 | 2 | 3 | 4, boolean>> = {};

async function _ensureBystanderScreamBuf(spriteId: 1 | 2 | 3 | 4): Promise<AudioBuffer | null> {
  if (_bystanderScreamBufs[spriteId]) return _bystanderScreamBufs[spriteId]!;
  if (_bystanderScreamLoading[spriteId]) return null;
  _bystanderScreamLoading[spriteId] = true;
  try {
    const res = await fetch(_BYSTANDER_SCREAM_URLS[spriteId]);
    if (!res.ok) return null;
    const buf = await ac().decodeAudioData(await res.arrayBuffer());
    _bystanderScreamBufs[spriteId] = buf;
    return buf;
  } catch (_) { return null; } finally { _bystanderScreamLoading[spriteId] = false; }
}

// Pré-carrega os 4 gritos individuais sem bloquear
export function preloadBystanderScreams(): void {
  ([1, 2, 3, 4] as const).forEach(id => { _ensureBystanderScreamBuf(id); });
  _ensureJayBreathBuf();
}

// Toca o grito específico do figurante que avistou o drone
export function playBystanderScream(spriteId: 1 | 2 | 3 | 4, vol = 0.42): void {
  (async () => {
    const buf = await _ensureBystanderScreamBuf(spriteId);
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, a.currentTime);
      g.gain.linearRampToValueAtTime(vol, a.currentTime + 0.05);
      g.gain.setValueAtTime(vol, a.currentTime + buf.duration - 0.15);
      g.gain.linearRampToValueAtTime(0.0001, a.currentTime + buf.duration);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start();
    } catch (_) { /* ignore */ }
  })();
}

// ── Som de pânico da multidão (MP3 gerado por IA, realista) ─────────────────
const CROWD_SRC_URL = '/sounds/crowd_panic.mp3';
let _crowdBuf: AudioBuffer | null = null;
let _crowdNode: AudioBufferSourceNode | null = null;
let _crowdGain: GainNode | null = null;
let _crowdLoading = false;

async function _ensureCrowdBuf(): Promise<AudioBuffer | null> {
  if (_crowdBuf) return _crowdBuf;
  if (_crowdLoading) return null;
  _crowdLoading = true;
  try {
    const res = await fetch(CROWD_SRC_URL);
    if (!res.ok) return null;
    _crowdBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _crowdBuf;
  } catch (_) { return null; } finally { _crowdLoading = false; }
}

export async function playCrowdPanic(vol = 0.55): Promise<void> {
  if (_crowdNode) return; // já tocando
  const buf = await _ensureCrowdBuf();
  if (!buf) return;
  try {
    const a = ac();
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.linearRampToValueAtTime(vol, a.currentTime + 0.6); // fade-in suave
    g.connect(a.destination);
    const src = a.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(g);
    src.start();
    _crowdGain = g;
    _crowdNode = src;
  } catch (_) { /* ignore */ }
}

export function stopCrowdPanic(): void {
  try {
    if (_crowdGain) {
      const a = ac();
      _crowdGain.gain.setValueAtTime(_crowdGain.gain.value, a.currentTime);
      _crowdGain.gain.linearRampToValueAtTime(0.0001, a.currentTime + 1.2);
    }
    const node = _crowdNode;
    if (node) setTimeout(() => { try { node.stop(); } catch (_) {} }, 1300);
  } catch (_) {} finally { _crowdNode = null; _crowdGain = null; }
}

// ── Som ambiente do cachorro — MP3 real com fade por distância ───────────────
const DOG_MAX_HEAR = 750;  // px — começa a ouvir
const DOG_FULL_VOL = 160;  // px — volume máximo
const DOG_MAX_VOL  = 0.90;

let _dogAmbBuf: AudioBuffer | null = null;
let _dogAmbNode: AudioBufferSourceNode | null = null;
let _dogAmbGain: GainNode | null = null;
let _dogAmbLoading = false;
let _dogAmbUrl = '';

async function _ensureDogAmbBuf(): Promise<AudioBuffer | null> {
  if (_dogAmbBuf) return _dogAmbBuf;
  if (_dogAmbLoading) return null;
  _dogAmbLoading = true;
  try {
    const res = await fetch(_dogAmbUrl);
    if (!res.ok) return null;
    _dogAmbBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _dogAmbBuf;
  } catch { return null; } finally { _dogAmbLoading = false; }
}

export async function initDogAmbient(url: string): Promise<void> {
  if (_dogAmbNode) return; // já rodando
  _dogAmbUrl = url;
  const buf = await _ensureDogAmbBuf();
  if (!buf) return;
  try {
    const a = ac();
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.connect(a.destination);
    const src = a.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(g);
    src.start();
    _dogAmbGain = g;
    _dogAmbNode = src;
  } catch { /* ignore */ }
}

export function updateDogAmbient(distToPlayer: number): void {
  if (!_dogAmbGain) return;
  try {
    const a = ac();
    const t = Math.max(0, Math.min(1,
      (DOG_MAX_HEAR - distToPlayer) / (DOG_MAX_HEAR - DOG_FULL_VOL),
    ));
    const target = Math.max(0.0001, t * DOG_MAX_VOL);
    // Suaviza: ~150ms de ramp para não estourar ao mover rápido
    _dogAmbGain.gain.cancelScheduledValues(a.currentTime);
    _dogAmbGain.gain.setValueAtTime(_dogAmbGain.gain.value, a.currentTime);
    _dogAmbGain.gain.linearRampToValueAtTime(target, a.currentTime + 0.15);
  } catch { /* ignore */ }
}

export function stopDogAmbient(): void {
  try {
    if (_dogAmbGain) {
      const a = ac();
      _dogAmbGain.gain.cancelScheduledValues(a.currentTime);
      _dogAmbGain.gain.setValueAtTime(_dogAmbGain.gain.value, a.currentTime);
      _dogAmbGain.gain.linearRampToValueAtTime(0.0001, a.currentTime + 1.5);
    }
    const node = _dogAmbNode;
    if (node) setTimeout(() => { try { node.stop(); } catch { /* ignore */ } }, 1600);
  } catch { /* ignore */ } finally { _dogAmbNode = null; _dogAmbGain = null; }
}

// Silencia imediatamente sem destruir o nó — usar na pausa para poder retomar depois
export function silenceDogAmbient(): void {
  try {
    if (!_dogAmbGain) return;
    const a = ac();
    _dogAmbGain.gain.cancelScheduledValues(a.currentTime);
    _dogAmbGain.gain.setValueAtTime(_dogAmbGain.gain.value, a.currentTime);
    _dogAmbGain.gain.linearRampToValueAtTime(0.0001, a.currentTime + 0.04);
  } catch { /* ignore */ }
}

// ── Ambiente da Fase 2 (Cris escolheu as prévias em 2026-12-28) ─────
// Laser A: zap ao ligar, hum baixo só enquanto o feixe está aceso,
// zap ao desligar — um arquivo só, recortado da prévia aprovada
// (liga 0–0,25s · hum em loop 0,41–1,61s · desliga 2,13–2,33s).
// Drone patrulha A: hélices em loop posicional (volume/lado pela
// distância). Câmera B: sirene curta de dois tons, uma vez só no
// fechamento da detecção. Sintetizados aqui, sem licença externa.
// Volumes abaixo de respiração/passos p/ não cobrir a furtividade.
const F2_LASER_URL = '/sounds/fase2-laser-sensor-v1.mp3';
const F2_PATROL_URL = '/sounds/fase2-patrol-drone-v1.mp3';
const F2_ALARM_URL = '/sounds/fase2-camera-alarm-v1.mp3';
const F2_LASER_MAX = 0.2;    // hum RMS ~0,125 -> ~0,025 no pico de perto
const F2_LASER_FULL = 150;   // px: volume cheio até aqui
const F2_LASER_HEAR = 900;   // px: silêncio além daqui
const F2_PATROL_MAX = 0.16;  // hélices RMS ~0,29 -> ~0,047 de perto
const F2_PATROL_FULL = 200;
const F2_PATROL_HEAR = 1100;

const _f2Bufs = new Map<string, AudioBuffer>();
const _f2Loading = new Map<string, Promise<AudioBuffer | null>>();

function _ensureF2Buf(url: string): Promise<AudioBuffer | null> {
  const ready = _f2Bufs.get(url);
  if (ready) return Promise.resolve(ready);
  const loading = _f2Loading.get(url);
  if (loading) return loading;
  const promise = (async () => {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await ac().decodeAudioData(await res.arrayBuffer());
      _f2Bufs.set(url, buf);
      return buf;
    } catch { return null; } finally { _f2Loading.delete(url); }
  })();
  _f2Loading.set(url, promise);
  return promise;
}

export function preloadFase2Ambient(): void {
  try {
    ac();
    void _ensureF2Buf(F2_LASER_URL);
    void _ensureF2Buf(F2_PATROL_URL);
    void _ensureF2Buf(F2_ALARM_URL);
  } catch { /* ignore */ }
}

interface F2Loop {
  src: AudioBufferSourceNode;
  gain: GainNode;      // volume por distância (e liga/desliga do hum)
  pan: StereoPannerNode;
}
let _f2Laser: F2Loop | null = null;
let _f2LaserHum: GainNode | null = null; // hum aceso/apagado, dentro do loop
let _f2Patrol: F2Loop | null = null;

function _f2DistGain(dist: number, full: number, hear: number, max: number): number {
  const t = Math.max(0, Math.min(1, (hear - dist) / (hear - full)));
  return t * t * max; // curva suave: longe some, perto não estoura
}

function _f2Ramp(param: AudioParam, target: number, secs: number): void {
  const a = ac();
  param.cancelScheduledValues(a.currentTime);
  param.setValueAtTime(param.value, a.currentTime);
  param.linearRampToValueAtTime(Math.max(0.0001, target), a.currentTime + secs);
}

function _startF2Loop(url: string, loopStart: number, loopEnd: number): F2Loop | null {
  const buf = _f2Bufs.get(url);
  if (!buf) { void _ensureF2Buf(url); return null; }
  try {
    const a = ac();
    const gain = a.createGain();
    gain.gain.setValueAtTime(0.0001, a.currentTime);
    gain.connect(a.destination);
    const pan = a.createStereoPanner();
    pan.connect(gain);
    const src = a.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.loopStart = loopStart;
    src.loopEnd = loopEnd;
    src.connect(pan);
    src.start(0, loopStart);
    return { src, gain, pan };
  } catch { return null; }
}

export interface Fase2AmbientUpdate {
  enabled: boolean;      // jogando, sem cena automática/pausa/morte
  laserActive: boolean;
  laserDist: number;
  laserPan: number;
  laserEdge: 'on' | 'off' | null; // borda do sensor mais perto (zap)
  patrolActive: boolean;
  patrolDist: number;
  patrolPan: number;
}

export function updateFase2Ambient(u: Fase2AmbientUpdate): void {
  try {
    if (!_f2Laser) {
      _f2Laser = _startF2Loop(F2_LASER_URL, 0.41, 1.61);
      if (_f2Laser) {
        // Hum passa por um ganho próprio p/ acender/apagar sem mexer
        // no volume por distância (o zap usa o ganho de distância).
        const a = ac();
        _f2LaserHum = a.createGain();
        _f2LaserHum.gain.setValueAtTime(0.0001, a.currentTime);
        _f2Laser.src.disconnect();
        _f2Laser.src.connect(_f2LaserHum);
        _f2LaserHum.connect(_f2Laser.pan);
      }
    }
    if (!_f2Patrol) _f2Patrol = _startF2Loop(F2_PATROL_URL, 0, 1.05);
    if (_f2Laser && _f2LaserHum) {
      const distGain = u.enabled
        ? _f2DistGain(u.laserDist, F2_LASER_FULL, F2_LASER_HEAR, F2_LASER_MAX) : 0;
      _f2Ramp(_f2Laser.gain.gain, distGain, 0.12);
      _f2Ramp(_f2LaserHum.gain, u.enabled && u.laserActive ? 1 : 0, 0.03);
      _f2Ramp(_f2Laser.pan.pan, u.laserPan, 0.12);
      if (u.enabled && u.laserEdge && distGain > 0.004) {
        const buf = _f2Bufs.get(F2_LASER_URL);
        if (buf) {
          const a = ac();
          const zap = a.createBufferSource();
          zap.buffer = buf;
          zap.connect(_f2Laser.pan);
          if (u.laserEdge === 'on') zap.start(0, 0, 0.3);
          else zap.start(0, 2.13, 0.2);
        }
      }
    }
    if (_f2Patrol) {
      const g = u.enabled && u.patrolActive
        ? _f2DistGain(u.patrolDist, F2_PATROL_FULL, F2_PATROL_HEAR, F2_PATROL_MAX) : 0;
      _f2Ramp(_f2Patrol.gain.gain, g, 0.15);
      _f2Ramp(_f2Patrol.pan.pan, u.patrolPan, 0.15);
    }
  } catch { /* ignore */ }
}

export function stopFase2Ambient(): void {
  try {
    for (const loop of [_f2Laser, _f2Patrol]) {
      if (!loop) continue;
      _f2Ramp(loop.gain.gain, 0, 0.08);
      const src = loop.src;
      setTimeout(() => { try { src.stop(); } catch { /* ignore */ } }, 120);
    }
  } catch { /* ignore */ } finally {
    _f2Laser = null; _f2LaserHum = null; _f2Patrol = null;
  }
}

// Sirene da câmera (variante B aprovada): uma vez só quando a
// detecção fecha. Volume contido — é alerta, não cobre as vozes.
export function playFase2CameraAlarm(vol = 0.14): void {
  try {
    const buf = _f2Bufs.get(F2_ALARM_URL);
    if (!buf) { void _ensureF2Buf(F2_ALARM_URL); return; }
    const a = ac();
    const g = a.createGain();
    g.gain.setValueAtTime(vol, a.currentTime);
    g.connect(a.destination);
    const src = a.createBufferSource();
    src.buffer = buf;
    src.connect(g);
    src.start();
  } catch { /* ignore */ }
}

let _beatOn = false;

// preloadBeat: pré-carrega chiptune (noise bufs) e inicia fetch do MP3 em background
export async function preloadBeat(): Promise<void> {
  _getNoiseShort();
  _getNoiseLong();
  _ensureMP3(); // background — elimina latência ao trocar para MP3 depois
  _ensureMP3(INTROPORTGAME_URL);
  _ensureMP3(PIXEL_PURSUIT_URL);
  _ensureMP3(FASE2_URL); // fase 2 entra sem silêncio esperando fetch/decode
  _ensureMP3(BATTLEGROUND_URL); // idem Fase 3
  _ensureMP3(DENTE_TENSION_URL); // cena do Dente entra sem espera
}

function _musicTrack(t: MusicType): { url: string; volFactor: number } | null {
  switch (t) {
    case 'mp3': return { url: BEAT_MP3_URL, volFactor: 0.75 };
    case 'pixel': return { url: PIXEL_PURSUIT_URL, volFactor: 0.75 };
    // "Pixel in the Dark 1" a -15,3 LUFS: volFactor 0,9 deixa a
    // Fase 2 no mesmo nível efetivo da Battleground na Fase 3,
    // sem cobrir tiros, laser nem falas.
    case 'fase2': return { url: FASE2_URL, volFactor: 0.9 };
    // -15,1 LUFS medidos: ganho 0,36 deixa a faixa ~8dB abaixo
    // das vozes (-16 LUFS a 0,95), sem cobrir tiros/avisos.
    case 'battleground': return { url: BATTLEGROUND_URL, volFactor: 0.9 };
    // "Pixel in the Dark" a -14,3 LUFS: volFactor 1,0, um pouco
    // mais presente que a tensão anterior (Cris, 2026-12-27);
    // quem dosa a cena é o setMusicLevelFactor.
    case 'dente': return { url: DENTE_TENSION_URL, volFactor: 1.0 };
    case 'intro': return { url: INTROPORTGAME_URL, volFactor: 0.75 };
    default: return null; // chiptune não é MP3
  }
}

export async function startBeat() {
  if (_beatOn) return;
  _beatOn = true;
  const track = _musicTrack(_musicType);
  if (track) await _startMP3(track.url, track.volFactor);
  else _startChiptune();
}

// Crossfade entre faixas MP3 (duelo do Dente, Cris 2026-12-25):
// a música da fase abaixa em fade-out enquanto a tensa surge em
// fade-in por cima, sem corte seco nem buraco de silêncio. Sem
// faixa tocando (retry pós-silêncio), é só o fade-in da nova.
export async function crossfadeBeatTo(t: MusicType, fadeOutSec = 1.8, fadeInSec = 2.4) {
  const track = _musicTrack(t);
  if (!track) return;
  setMusicType(t);
  _beatOn = true;
  _ctOn = false;
  if (_ctTimer !== null) { clearInterval(_ctTimer); _ctTimer = null; }
  const oldNode = _mp3Node;
  const oldGain = _mp3Gain;
  _mp3Node = null;
  _mp3Gain = null;
  if (oldNode && oldGain) {
    const fading = { node: oldNode, gain: oldGain };
    _fadingMp3.add(fading);
    try {
      const a = ac();
      oldGain.gain.cancelScheduledValues(a.currentTime);
      oldGain.gain.setValueAtTime(oldGain.gain.value, a.currentTime);
      oldGain.gain.linearRampToValueAtTime(0.0001, a.currentTime + fadeOutSec);
    } catch (_) { /* ignore */ }
    setTimeout(() => {
      _fadingMp3.delete(fading);
      try { oldNode.stop(); } catch (_) { /* já parado */ }
    }, fadeOutSec * 1000 + 100);
  }
  await _startMP3(track.url, track.volFactor, fadeInSec);
}

// Inicia o MP3 forçadamente para o modo de teste real do editor.
// Não altera _musicType nem a preferência salva em localStorage —
// a escolha chiptune/mp3 do usuário é preservada para o jogo normal.
// Também ignora o guard _beatOn para evitar silêncio por estado obsoleto.
export async function startBeatMP3Forced() {
  // Para qualquer música em andamento e limpa o estado
  stopBeat();
  // Inicia MP3 diretamente, sem mudar _musicType
  _beatOn = true;
  await _startMP3();
}

function _startChiptune() {
  if (_ctOn) return;
  _ctOn = true;
  try {
    const a = ac();
    _ctStep = 0;
    _ctNextTime = a.currentTime + 0.05;
    _ctLoop();
    _ctTimer = setInterval(_ctLoop, INTERVAL);
  } catch (_) { /* ignore */ }
}

export function stopBeat() {
  _beatOn = false;
  _musicLevelFactor = 1; // duck de voz/cena não vaza p/ a próxima faixa
  // Para chiptune
  _ctOn = false;
  if (_ctTimer !== null) { clearInterval(_ctTimer); _ctTimer = null; }
  // Para MP3
  _stopMP3();
}

// ── Grito do Horácio ao cair no buraco ───────────────────────────────────────
const GRITO_BURACO_URL = '/sounds/grito_buraco.mp3';
let _gritoBuracoBuf: AudioBuffer | null = null;
let _gritoBuracoLoading = false;

async function _ensureGritoBuracoBuf(): Promise<AudioBuffer | null> {
  if (_gritoBuracoBuf) return _gritoBuracoBuf;
  if (_gritoBuracoLoading) {
    return new Promise(resolve => {
      const check = setInterval(() => {
        if (_gritoBuracoBuf || !_gritoBuracoLoading) { clearInterval(check); resolve(_gritoBuracoBuf); }
      }, 50);
    });
  }
  _gritoBuracoLoading = true;
  try {
    const res = await fetch(GRITO_BURACO_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    _gritoBuracoBuf = await ac().decodeAudioData(await res.arrayBuffer());
    return _gritoBuracoBuf;
  } catch (_) { return null; } finally { _gritoBuracoLoading = false; }
}

export function preloadGritoBuraco(): void { _ensureGritoBuracoBuf(); }

export function playGritoBuraco(vol = 0.85): void {
  const _play = (buf: AudioBuffer | null) => {
    if (!buf) return;
    try {
      const a = ac();
      const g = a.createGain();
      g.gain.setValueAtTime(vol, a.currentTime);
      g.connect(a.destination);
      const src = a.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start();
    } catch (_) { /* ignore */ }
  };
  if (_gritoBuracoBuf) { _play(_gritoBuracoBuf); return; }
  _ensureGritoBuracoBuf().then(_play);
}

// ── Fase 4 (Sem Volta): motor da moto + sirene sintetizados ────────────────
// Discretos de propósito, p/ o Cris ouvir e aprovar/ajustar depois —
// nenhum crédito novo pendente (síntese própria, sem arquivo externo).
let _engine: { osc: OscillatorNode; sub: OscillatorNode; gain: GainNode; filter: BiquadFilterNode } | null = null;
let _siren: { osc: OscillatorNode; gain: GainNode; timer: number; high: boolean } | null = null;

export function setFase4Engine(on: boolean, speedNorm = 0): void {
  try {
    const a = ac();
    if (on && !_engine) {
      const osc = a.createOscillator();
      osc.type = 'sawtooth';
      const sub = a.createOscillator();
      sub.type = 'square';
      const filter = a.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      filter.Q.value = 2.2;
      const g = a.createGain();
      g.gain.value = 0.0001;
      osc.connect(filter); sub.connect(filter);
      filter.connect(g); g.connect(a.destination);
      osc.start(); sub.start();
      _engine = { osc, sub, gain: g, filter };
    }
    if (_engine) {
      const now = a.currentTime;
      const freq = 52 + speedNorm * 118;
      _engine.osc.frequency.setTargetAtTime(freq, now, 0.09);
      _engine.sub.frequency.setTargetAtTime(freq / 2, now, 0.09);
      _engine.filter.frequency.setTargetAtTime(360 + speedNorm * 760, now, 0.12);
      _engine.gain.gain.setTargetAtTime(on ? 0.028 + speedNorm * 0.035 : 0.0001, now, 0.14);
      if (!on) {
        const dead = _engine;
        _engine = null;
        window.setTimeout(() => { try { dead.osc.stop(); dead.sub.stop(); } catch (_) { /* já parado */ } }, 600);
      }
    }
  } catch (_) { /* ignore */ }
}

export function setFase4Siren(on: boolean, level = 0.5): void {
  try {
    const a = ac();
    if (on && !_siren) {
      const osc = a.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 660;
      const g = a.createGain();
      g.gain.value = 0.0001;
      osc.connect(g); g.connect(a.destination);
      osc.start();
      const state = { osc, gain: g, timer: 0, high: false };
      state.timer = window.setInterval(() => {
        state.high = !state.high;
        try {
          osc.frequency.setTargetAtTime(state.high ? 960 : 660, ac().currentTime, 0.03);
        } catch (_) { /* ignore */ }
      }, 380);
      _siren = state;
    }
    if (_siren) {
      _siren.gain.gain.setTargetAtTime(on ? 0.012 + level * 0.02 : 0.0001, a.currentTime, 0.2);
      if (!on) {
        const dead = _siren;
        _siren = null;
        window.clearInterval(dead.timer);
        window.setTimeout(() => { try { dead.osc.stop(); } catch (_) { /* já parado */ } }, 700);
      }
    }
  } catch (_) { /* ignore */ }
}

export function playFase4Skid(vol = 0.3): void {
  try {
    const a = ac();
    const src = a.createBufferSource();
    src.buffer = noise(0.55);
    const filter = a.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, a.currentTime);
    filter.frequency.exponentialRampToValueAtTime(900, a.currentTime + 0.5);
    filter.Q.value = 6;
    src.connect(filter);
    gain(filter, vol, 0.03, 0.5, a.currentTime);
    src.start();
  } catch (_) { /* ignore */ }
}

export function playFase4Horn(vol = 0.34): void {
  try {
    const a = ac();
    for (const f of [392, 494]) {
      const osc = a.createOscillator();
      osc.type = 'square';
      osc.frequency.value = f;
      const filter = a.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1400;
      osc.connect(filter);
      gain(filter, vol * 0.5, 0.02, 0.42, a.currentTime);
      osc.start();
      osc.stop(a.currentTime + 0.5);
    }
  } catch (_) { /* ignore */ }
}
