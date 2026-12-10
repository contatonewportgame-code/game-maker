/**
 * Smoke test do protocolo 1v1 contra o Worker local.
 *
 * Uso (Worker já rodando em outro terminal):
 *   cd party && npm run dev        # wrangler dev --local, porta 8787
 *   node scripts/smoke-2players.mjs
 *
 * O script usa WebSocket puro (sem partysocket): conecta em
 * ws://localhost:8787/parties/race-room/<CÓDIGO> e reproduz o fluxo
 * do jogo — criar sala, entrar, ready dos dois, countdown, snapshots,
 * finish dos dois e resultado. Também testa sala cheia (3º jogador).
 *
 * HOST e PORT podem ser sobrescritos por env: SMOKE_HOST, SMOKE_PORT.
 */
const HOST = process.env.SMOKE_HOST ?? 'localhost';
const PORT = process.env.SMOKE_PORT ?? '8787';

const ROOM = Array.from({ length: 4 }, () =>
  'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
).join('');

let failures = 0;
function check(name, ok, extra = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ` — ${extra}` : ''}`);
  if (!ok) failures += 1;
}

function connect(room, label) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`ws://${HOST}:${PORT}/parties/race-room/${room}`);
    const client = { label, ws, messages: [], waiters: [] };
    ws.addEventListener('message', (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }
      client.messages.push(msg);
      for (const w of client.waiters) {
        if (!w.done && w.pred(msg)) { w.done = true; w.resolve(msg); }
      }
      client.waiters = client.waiters.filter((w) => !w.done);
    });
    ws.addEventListener('open', () => resolve(client));
    ws.addEventListener('error', (err) => reject(new Error(`${label} connect error: ${err.message ?? err}`)));
    setTimeout(() => reject(new Error(`${label} connect timeout`)), 5000);
  });
}

function waitFor(client, pred, timeoutMs = 8000) {
  const found = client.messages.find(pred);
  if (found) return Promise.resolve(found);
  return new Promise((resolve, reject) => {
    const waiter = { pred, resolve, done: false };
    client.waiters.push(waiter);
    setTimeout(() => {
      if (!waiter.done) {
        waiter.done = true;
        reject(new Error(`${client.label} timeout waiting for message (got: ${client.messages.map((m) => m.type).join(',') || 'none'})`));
      }
    }, timeoutMs);
  });
}

const send = (client, payload) => client.ws.send(JSON.stringify(payload));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log(`Sala de teste: ${ROOM} (host ${HOST}:${PORT})`);

  // 0. Health check HTTP do Worker.
  const health = await fetch(`http://${HOST}:${PORT}/healthz`);
  check('GET /healthz responde 200', health.ok, `status ${health.status}`);

  // 1. Jogador 1 cria a sala com a config do painel de corrida
  // (Melhor de 2, sem drone, com checkpoints).
  const ROOM_CONFIG = { rounds: 2, droneEnabled: false, checkpointsEnabled: true };
  const p1 = await connect(ROOM, 'P1');
  send(p1, { type: 'join', nickname: 'Alice', playerId: 'smoke-p1', mode: 'create', config: ROOM_CONFIG });
  const joined1 = await waitFor(p1, (m) => m.type === 'joined');
  check('P1 cria sala e recebe joined slot 1', joined1.slot === 1, `slot=${joined1.slot}`);
  check('criador recebe a config da sala no joined', JSON.stringify(joined1.config) === JSON.stringify(ROOM_CONFIG), JSON.stringify(joined1.config));
  send(p1, { type: 'ready' });

  // 2. Entrar numa sala inexistente com mode join deve dar room-not-found.
  const ghost = await connect('ZZZZ', 'GHOST');
  send(ghost, { type: 'join', nickname: 'Fantasma', playerId: 'smoke-ghost', mode: 'join' });
  const notFound = await waitFor(ghost, (m) => m.type === 'error');
  check('join em sala vazia dá room-not-found', notFound.code === 'room-not-found', `code=${notFound.code}`);
  ghost.ws.close();

  // 3. Jogador 2 entra na sala (sem mandar config) e recebe a do criador.
  const p2 = await connect(ROOM, 'P2');
  send(p2, { type: 'join', nickname: 'Bruno', playerId: 'smoke-p2', mode: 'join' });
  const joined2 = await waitFor(p2, (m) => m.type === 'joined');
  check('P2 entra e recebe joined slot 2', joined2.slot === 2, `slot=${joined2.slot}`);
  check('quem entra recebe a config do criador no joined', JSON.stringify(joined2.config) === JSON.stringify(ROOM_CONFIG), JSON.stringify(joined2.config));
  const oppJoined = await waitFor(p1, (m) => m.type === 'opponent-joined');
  check('P1 é avisado que o oponente entrou', oppJoined.nickname === 'Bruno', `nickname=${oppJoined.nickname}`);
  send(p2, { type: 'ready' });

  // 4. Sala cheia: 3º jogador recebe room-full.
  const p3 = await connect(ROOM, 'P3');
  send(p3, { type: 'join', nickname: 'Carla', playerId: 'smoke-p3', mode: 'join' });
  const full = await waitFor(p3, (m) => m.type === 'error');
  check('3º jogador recebe room-full', full.code === 'room-full', `code=${full.code}`);
  p3.ws.close();

  // 5. Countdown sincronizado quando os dois estão prontos.
  const cd1 = await waitFor(p1, (m) => m.type === 'countdown');
  const cd2 = await waitFor(p2, (m) => m.type === 'countdown');
  check('os dois recebem countdown', cd1.startsAt === cd2.startsAt, `startsAt=${cd1.startsAt}`);
  check('countdown é ~4s no futuro', cd1.startsAt - Date.now() > 2000 && cd1.startsAt - Date.now() <= 4000, `em ${cd1.startsAt - Date.now()}ms`);

  // 6. Snapshots: esperar a largada e trocar posições.
  await sleep(Math.max(0, cd1.startsAt - Date.now()) + 200);
  const snap = { x: 1000, y: 300, vx: 6, vy: 0, facingRight: true, onGround: true, state: 'run', health: 3, checkpointX: 0, t: 1234 };
  send(p1, { type: 'snapshot', snapshot: snap });
  const relayed = await waitFor(p2, (m) => m.type === 'snapshot' && m.slot === 1);
  check('snapshot do P1 chega ao P2', relayed.snapshot.x === 1000 && relayed.snapshot.t === 1234, `x=${relayed.snapshot.x}`);

  // 7. Finish dos dois: o menor tempo vence (round 1 da série Melhor de 2).
  send(p1, { type: 'finish', timeMs: 60000 });
  const oppFin = await waitFor(p2, (m) => m.type === 'opponent-finished');
  check('P2 é avisado que P1 terminou', oppFin.slot === 1 && oppFin.timeMs === 60000, `timeMs=${oppFin.timeMs}`);
  send(p2, { type: 'finish', timeMs: 65000 });
  const res1 = await waitFor(p1, (m) => m.type === 'round-result');
  const res2 = await waitFor(p2, (m) => m.type === 'round-result');
  check('os dois recebem round-result do round 1', res1.winnerSlot === 1 && res2.winnerSlot === 1, `winnerSlot=${res1.winnerSlot}`);
  check('tempos do resultado batem', res1.times[1] === 60000 && res1.times[2] === 65000, JSON.stringify(res1.times));

  // 8. Revanche (round 2 da série): os dois pedem rematch e um novo countdown chega.
  send(p1, { type: 'rematch' });
  send(p2, { type: 'rematch' });
  const cdRematch = await waitFor(p1, (m) => m.type === 'countdown' && m.rematch === true, 8000);
  check('revanche gera novo countdown', cdRematch.rematch === true, `startsAt=${cdRematch.startsAt}`);

  // 9. Round 2: P2 vence desta vez (série empatada em 1 a 1).
  await sleep(Math.max(0, cdRematch.startsAt - Date.now()) + 200);
  send(p1, { type: 'finish', timeMs: 61000 });
  send(p2, { type: 'finish', timeMs: 59000 });
  const resR2 = await waitFor(p1, (m) => m.type === 'round-result' && m.times[1] === 61000);
  check('round 2 tem resultado próprio (P2 vence)', resR2.winnerSlot === 2, `winnerSlot=${resR2.winnerSlot}`);
  send(p1, { type: 'rematch' });
  send(p2, { type: 'rematch' });
  const cdRematch2 = await waitFor(p1, (m) => m.type === 'countdown' && m.rematch === true && m.startsAt > cdRematch.startsAt, 8000);
  check('2ª revanche gera novo countdown (série continua)', cdRematch2.rematch === true, `startsAt=${cdRematch2.startsAt}`);

  // 10. Config inválida é normalizada para o padrão no create.
  const ROOM2 = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const p4 = await connect(ROOM2, 'P4');
  send(p4, { type: 'join', nickname: 'Dora', playerId: 'smoke-p4', mode: 'create', config: { rounds: 9, droneEnabled: 'yes', checkpointsEnabled: false } });
  const joined4 = await waitFor(p4, (m) => m.type === 'joined');
  check(
    'config inválida volta para o padrão',
    joined4.config.rounds === 1 && joined4.config.droneEnabled === true && joined4.config.checkpointsEnabled === false,
    JSON.stringify(joined4.config),
  );
  p4.ws.close();

  p1.ws.close();
  p2.ws.close();
  console.log(failures === 0 ? '\nSMOKE OK — todos os testes passaram.' : `\nSMOKE FALHOU — ${failures} falha(s).`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(`FAIL  smoke abortado: ${err.message}`);
  process.exit(1);
});
