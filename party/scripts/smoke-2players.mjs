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
 * finish dos dois e resultado. Também testa sala cheia (3º jogador),
 * o matchmaking (POST /matchmake: mesma config cai na mesma sala,
 * 3º jogador ganha sala diferente, config diferente cria a própria,
 * caixa do código não muda a sala, heartbeat e exclude), o navegador
 * de salas (GET /rooms: pública aparece na lista com anfitrião e
 * config, privada não aparece, entrar pelo card larga o countdown,
 * sala cheia e sala de anfitrião que saiu somem da lista) e as
 * correções dos bugs do teste de 2 abas: /matchmake 'create' não
 * pré-registra sala fantasma, heartbeat recria registro perdido,
 * quem entra recebe o apelido do criador no joined, e saída no meio
 * da corrida (DNF + fechar o socket, o que o ESC faz) dá W.O. ao outro.
 * Da rodada seguinte: o vencedor por W.O. nunca é marcado DNF
 * (dnfSlots não contém o winnerSlot) e o perdedor por DNF aparece em
 * dnfSlots; o servidor devolve o código da sala em minúsculas no
 * joined (o cliente exibe em maiúsculas — ver Game.tsx/multiplayer.ts).
 * Desta rodada: sala some da lista ao fim por W.O.; heartbeat com fase
 * 'finished' não recria (e remove) o registro; heartbeat 'waiting'
 * recria o de sala genuinamente esperando; reconnect pós-W.O. recebe
 * 'joined' com phase 'finished' + lastResult; entre rounds a sala não
 * volta para a lista. Tombstone: sala esvaziada (socket do vencedor
 * cai depois do W.O.) guarda fase/resultado/config e o mesmo playerId
 * reanexa — join de estranho dá room-not-found sem apagar o registro,
 * criador novo recomeça do zero; reconnect na espera reanexa e a sala
 * volta para a lista. Botões do menu (canvas), erro preservado e retry
 * do join pela lista, e a restauração do painel no reanexo só são
 * verificáveis no navegador — não estão aqui.
 * Cliques do mouse no menu, tooltip de debug e deslocamento visual do
 * rival na largada só são verificáveis no navegador — não estão aqui.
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

// POST /matchmake do lobby da partida rápida.
async function matchmake(config, extra = {}) {
  const res = await fetch(`http://${HOST}:${PORT}/matchmake`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ config, ...extra }),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ...data };
}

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
  check('código da sala vem minúsculo no joined (o cliente exibe em maiúsculas)', joined1.room === ROOM.toLowerCase(), `room=${joined1.room}`);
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
  check('quem entra também recebe o código minúsculo no joined', joined2.room === ROOM.toLowerCase(), `room=${joined2.room}`);
  check('quem entra recebe o apelido do criador no joined', joined2.opponent?.nickname === 'Alice', JSON.stringify(joined2.opponent));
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

  // 11. Partida rápida (matchmaking): dois com a mesma config caem na
  // mesma sala; o 3º ganha sala diferente; config diferente, sala própria.
  // O lobby persiste entre execuções do smoke (storage do DO), então uma
  // sala devolvida pode ser um registro obsoleto (criador que nunca
  // conectou): o helper entra como o cliente do jogo — se o join falhar
  // (sala vazia/cheia), tenta o matchmaking de novo com exclude.
  const MM_CONFIG_A = { rounds: 2, droneEnabled: false, checkpointsEnabled: true };
  const MM_CONFIG_B = { rounds: 1, droneEnabled: true, checkpointsEnabled: true };
  async function matchmakeJoin(config, label, playerId) {
    const exclude = [];
    for (let attempt = 0; attempt < 5; attempt++) {
      const mm = await matchmake(config, { exclude });
      const client = await connect(mm.room, label);
      // Sala do matchmaking é pública por definição (o lobby criou ela
      // como pública): o join avisa a visibilidade, senão o padrão
      // 'private' do servidor apagaria o registro do lobby.
      send(client, { type: 'join', nickname: label, playerId, mode: mm.mode, ...(mm.mode === 'create' ? { config, visibility: 'public' } : {}) });
      const first = await waitFor(client, (m) => m.type === 'joined' || m.type === 'error');
      if (first.type === 'joined') {
        // O registro no lobby só existe depois do room-event do join
        // (o /matchmake não pré-registra mais): espera ele chegar
        // antes de outro jogador pedir matchmaking ou lista.
        await sleep(1000);
        return { client, joined: first, mm };
      }
      client.ws.close();
      exclude.push(mm.room);
    }
    throw new Error(`${label} não conseguiu entrar via matchmaking`);
  }
  const p5 = await matchmakeJoin(MM_CONFIG_A, 'Eva', 'smoke-p5');
  check('matchmaking 1º jogador entra numa sala (slot 1)', p5.joined.slot === 1, `slot=${p5.joined.slot} room=${p5.mm.room} mode=${p5.mm.mode}`);
  check('criador da sala do matchmaking recebe a config', JSON.stringify(p5.joined.config) === JSON.stringify(MM_CONFIG_A), JSON.stringify(p5.joined.config));
  send(p5.client, { type: 'ready' });
  const p6 = await matchmakeJoin(MM_CONFIG_A, 'Fabio', 'smoke-p6');
  check('matchmaking 2º jogador (mesma config) cai na mesma sala', p6.mm.room === p5.mm.room, `room=${p6.mm.room}`);
  check('2º jogador entra (slot 2) e herda a config do criador', p6.joined.slot === 2 && JSON.stringify(p6.joined.config) === JSON.stringify(MM_CONFIG_A), JSON.stringify(p6.joined.config));
  send(p6.client, { type: 'ready' });
  const cdMm = await waitFor(p5.client, (m) => m.type === 'countdown');
  check('sala do matchmaking larga o countdown', typeof cdMm.startsAt === 'number', `startsAt=${cdMm.startsAt}`);

  // 12. 3º jogador (mesma config) ganha sala diferente — a cheia saiu da lista.
  const p7 = await matchmakeJoin(MM_CONFIG_A, 'Iara', 'smoke-p7');
  check('3º jogador ganha sala diferente (cheia saiu da lista)', p7.mm.room !== p5.mm.room, `room=${p7.mm.room}`);

  // 13. Config diferente não cai na sala do 1º — cria a própria.
  const p8 = await matchmakeJoin(MM_CONFIG_B, 'Joao', 'smoke-p8');
  check('config diferente cria sala própria', p8.mm.room !== p5.mm.room && p8.mm.room !== p7.mm.room, `room=${p8.mm.room}`);

  // 14. Caixa do código não muda a sala: entrar na sala cheia pela URL
  // em MAIÚSCULAS e em minúsculas cai no mesmo DO (room-full nos dois).
  const pUpper = await connect(p5.mm.room.toUpperCase(), 'P-UPPER');
  send(pUpper, { type: 'join', nickname: 'Guto', playerId: 'smoke-pupper', mode: 'join' });
  const fullUpper = await waitFor(pUpper, (m) => m.type === 'error');
  check('join com código em MAIÚSCULAS acha a mesma sala (room-full)', fullUpper.code === 'room-full', `code=${fullUpper.code}`);
  pUpper.ws.close();
  const pLower = await connect(p5.mm.room.toLowerCase(), 'P-LOWER');
  send(pLower, { type: 'join', nickname: 'Hugo', playerId: 'smoke-plower', mode: 'join' });
  const fullLower = await waitFor(pLower, (m) => m.type === 'error');
  check('join com código em minúsculas acha a mesma sala (room-full)', fullLower.code === 'room-full', `code=${fullLower.code}`);
  pLower.ws.close();

  // 15. Heartbeat do criador esperando renova o registro da sala.
  const hb = await matchmake(MM_CONFIG_A, { heartbeatRoom: p7.mm.room });
  check('heartbeat renova a sala esperando', hb.status === 200 && hb.room === p7.mm.room && hb.mode === 'create', JSON.stringify(hb));

  // 16. Criador que sai da sala esperando: a sala some da lista — o
  // próximo matchmaking cria outra, em vez de devolver a sala vazia.
  // (Prova direta: entrar na sala esvaziada dá room-not-found.)
  const emptiedRoom = p7.mm.room;
  p7.client.ws.close();
  await sleep(1000); // dá tempo do room-event da saída chegar ao lobby
  const ghost2 = await connect(emptiedRoom, 'GHOST2');
  send(ghost2, { type: 'join', nickname: 'Fantasma2', playerId: 'smoke-ghost2', mode: 'join' });
  const gone = await waitFor(ghost2, (m) => m.type === 'error');
  check('sala esvaziada não existe mais', gone.code === 'room-not-found', `code=${gone.code}`);
  ghost2.ws.close();
  const mm5 = await matchmake(MM_CONFIG_A);
  check('sala esvaziada some da lista do matchmaking', mm5.status === 200 && mm5.room !== emptiedRoom, JSON.stringify(mm5));

  // 17. Exclude: salas que falharam são puladas no próximo matchmaking.
  const mm6 = await matchmake(MM_CONFIG_A, { exclude: [mm5.room] });
  check('exclude pula a sala que falhou', mm6.status === 200 && mm6.room !== mm5.room, JSON.stringify(mm6));

  // 18. Navegador de salas (GET /rooms): sala pública aparece na lista
  // com anfitrião e config; privada não aparece; entrar pelo card
  // (código da lista) larga o countdown; sala cheia some da lista.
  async function listRooms() {
    const res = await fetch(`http://${HOST}:${PORT}/rooms`);
    const data = await res.json().catch(() => ({}));
    return { status: res.status, rooms: Array.isArray(data.rooms) ? data.rooms : [] };
  }
  const BROWSER_CONFIG = { rounds: 3, droneEnabled: true, checkpointsEnabled: false };
  const PUB_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pPub = await connect(PUB_ROOM, 'P-PUB');
  send(pPub, { type: 'join', nickname: 'Nina', playerId: 'smoke-ppub', mode: 'create', config: BROWSER_CONFIG, visibility: 'public' });
  const joinedPub = await waitFor(pPub, (m) => m.type === 'joined');
  check('criar sala pública recebe joined', joinedPub.slot === 1, `slot=${joinedPub.slot}`);
  await sleep(1000); // dá tempo do room-event chegar ao lobby
  const list1 = await listRooms();
  const listedPub = list1.rooms.find((r) => r.room === PUB_ROOM.toLowerCase());
  check(
    'sala pública aparece na lista com anfitrião e config',
    list1.status === 200 && !!listedPub && listedPub.hostNickname === 'Nina' && JSON.stringify(listedPub.config) === JSON.stringify(BROWSER_CONFIG),
    JSON.stringify(listedPub ?? list1.rooms.map((r) => r.room)),
  );

  // 19. Sala privada NÃO aparece na lista (mesmo esperando). O cliente
  // manda visibility 'private' explícita ao criar com código.
  const PRIV_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pPriv = await connect(PRIV_ROOM, 'P-PRIV');
  send(pPriv, { type: 'join', nickname: 'Otto', playerId: 'smoke-ppriv', mode: 'create', config: BROWSER_CONFIG, visibility: 'private' });
  const joinedPriv = await waitFor(pPriv, (m) => m.type === 'joined');
  check('criar sala privada recebe joined', joinedPriv.slot === 1, `slot=${joinedPriv.slot}`);
  await sleep(1000);
  const list2 = await listRooms();
  check(
    'sala privada não aparece na lista',
    !list2.rooms.some((r) => r.room === PRIV_ROOM.toLowerCase()) && list2.rooms.some((r) => r.room === PUB_ROOM.toLowerCase()),
    list2.rooms.map((r) => r.room).join(','),
  );
  pPriv.ws.close();

  // 20. Entrar pela lista (código interno do card) com countdown — e a
  // sala some da lista quando enche.
  const pJoin = await connect(PUB_ROOM, 'P-JOIN');
  send(pJoin, { type: 'join', nickname: 'Paulo', playerId: 'smoke-pjoin', mode: 'join' });
  const joinedJoin = await waitFor(pJoin, (m) => m.type === 'joined');
  check('entrar pela lista recebe joined slot 2 com a config', joinedJoin.slot === 2 && JSON.stringify(joinedJoin.config) === JSON.stringify(BROWSER_CONFIG), JSON.stringify(joinedJoin.config));
  send(pPub, { type: 'ready' });
  send(pJoin, { type: 'ready' });
  const cdPub = await waitFor(pPub, (m) => m.type === 'countdown');
  check('sala da lista larga o countdown', typeof cdPub.startsAt === 'number', `startsAt=${cdPub.startsAt}`);
  await sleep(1000);
  const list3 = await listRooms();
  check('sala cheia some da lista', !list3.rooms.some((r) => r.room === PUB_ROOM.toLowerCase()), list3.rooms.map((r) => r.room).join(','));
  pPub.ws.close();
  pJoin.ws.close();

  // 21. Anfitrião que sai da sala pública esperando: ela some da lista.
  const PUB2_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pPub2 = await connect(PUB2_ROOM, 'P-PUB2');
  send(pPub2, { type: 'join', nickname: 'Rita', playerId: 'smoke-ppub2', mode: 'create', config: BROWSER_CONFIG, visibility: 'public' });
  await waitFor(pPub2, (m) => m.type === 'joined');
  await sleep(1000);
  const list4 = await listRooms();
  check('2ª sala pública aparece na lista', list4.rooms.some((r) => r.room === PUB2_ROOM.toLowerCase()), list4.rooms.map((r) => r.room).join(','));
  pPub2.ws.close();
  await sleep(1000); // dá tempo do room-event da saída chegar ao lobby
  const list5 = await listRooms();
  check('anfitrião que saiu: sala some da lista', !list5.rooms.some((r) => r.room === PUB2_ROOM.toLowerCase()), list5.rooms.map((r) => r.room).join(','));

  p1.ws.close();
  p2.ws.close();
  p5.client.ws.close();
  p6.client.ws.close();
  p8.client.ws.close();

  // 22. Bug 1 — /matchmake 'create' NÃO pré-registra a sala no lobby:
  // sem ninguém conectado, a sala não pode aparecer na lista (antes
  // ela aparecia como fantasma "Sala de Oponente" por até 10 min).
  // Exclui as salas já listadas para garantir um código novo mesmo com
  // registros de execuções anteriores do smoke.
  const GHOST_CONFIG = { rounds: 3, droneEnabled: false, checkpointsEnabled: false };
  const listBefore = await listRooms();
  const mmGhost = await matchmake(GHOST_CONFIG, { exclude: listBefore.rooms.map((r) => r.room) });
  check('matchmake create devolve sala sem pré-registrar', mmGhost.status === 200 && mmGhost.mode === 'create', JSON.stringify(mmGhost));
  const listGhost1 = await listRooms();
  check(
    'sala do matchmake sem jogador NÃO aparece na lista',
    !listGhost1.rooms.some((r) => r.room === mmGhost.room),
    listGhost1.rooms.map((r) => r.room).join(','),
  );

  // 23. Bug 1 — heartbeat recria o registro perdido: o criador está
  // vivo e esperando, então a sala passa a aparecer na lista com o
  // apelido do heartbeat. (O registro fica no lobby local até o TTL;
  // a config é única neste smoke, então não atrapalha outras seções.)
  const hbGhost = await matchmake(GHOST_CONFIG, { heartbeatRoom: mmGhost.room, nickname: 'Vera' });
  check('heartbeat recria o registro da sala esperando', hbGhost.status === 200 && hbGhost.room === mmGhost.room && hbGhost.mode === 'create', JSON.stringify(hbGhost));
  const listGhost2 = await listRooms();
  const listedGhost = listGhost2.rooms.find((r) => r.room === mmGhost.room);
  check(
    'sala recriada pelo heartbeat aparece na lista com anfitrião',
    !!listedGhost && listedGhost.hostNickname === 'Vera' && JSON.stringify(listedGhost.config) === JSON.stringify(GHOST_CONFIG),
    JSON.stringify(listedGhost ?? listGhost2.rooms.map((r) => r.room)),
  );

  // 24. Bug 4 — sair no meio da corrida online (o que o ESC faz): o
  // cliente manda finish com dnf e fecha o socket; o outro recebe W.O.
  const WO_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pWo1 = await connect(WO_ROOM, 'P-WO1');
  send(pWo1, { type: 'join', nickname: 'Sara', playerId: 'smoke-pwo1', mode: 'create', config: ROOM_CONFIG, visibility: 'private' });
  await waitFor(pWo1, (m) => m.type === 'joined');
  const pWo2 = await connect(WO_ROOM, 'P-WO2');
  send(pWo2, { type: 'join', nickname: 'Tomas', playerId: 'smoke-pwo2', mode: 'join' });
  await waitFor(pWo2, (m) => m.type === 'joined');
  send(pWo1, { type: 'ready' });
  send(pWo2, { type: 'ready' });
  const cdWo = await waitFor(pWo1, (m) => m.type === 'countdown');
  await sleep(Math.max(0, cdWo.startsAt - Date.now()) + 200); // fase racing
  send(pWo1, { type: 'finish', timeMs: null, dnf: true }); // o que o ESC manda
  pWo1.ws.close(); // e fecha o socket
  const woRes = await waitFor(pWo2, (m) => m.type === 'round-result');
  check('saída no meio da corrida dá W.O. ao outro', woRes.reason === 'walkover' && woRes.winnerSlot === 2, JSON.stringify(woRes));
  pWo2.ws.close();

  // 25. Item 2 — resultado do W.O.: o vencedor NUNCA é marcado DNF
  // (o modal mostrava "desistiu" nas duas linhas porque o tempo do
  // vencedor também é null). O perdedor por DNF aparece em dnfSlots
  // quando o round termina por 'finish'.
  check(
    'W.O.: vencedor não está em dnfSlots',
    Array.isArray(woRes.dnfSlots) && !woRes.dnfSlots.includes(woRes.winnerSlot),
    `dnfSlots=${JSON.stringify(woRes.dnfSlots)} winnerSlot=${woRes.winnerSlot}`,
  );
  const DNF_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pDnf1 = await connect(DNF_ROOM, 'P-DNF1');
  send(pDnf1, { type: 'join', nickname: 'Uma', playerId: 'smoke-pdnf1', mode: 'create', config: ROOM_CONFIG, visibility: 'private' });
  await waitFor(pDnf1, (m) => m.type === 'joined');
  const pDnf2 = await connect(DNF_ROOM, 'P-DNF2');
  send(pDnf2, { type: 'join', nickname: 'Vic', playerId: 'smoke-pdnf2', mode: 'join' });
  await waitFor(pDnf2, (m) => m.type === 'joined');
  send(pDnf1, { type: 'ready' });
  send(pDnf2, { type: 'ready' });
  const cdDnf = await waitFor(pDnf1, (m) => m.type === 'countdown');
  await sleep(Math.max(0, cdDnf.startsAt - Date.now()) + 200); // fase racing
  send(pDnf1, { type: 'finish', timeMs: null, dnf: true }); // P1 desiste (vidas zeradas)
  send(pDnf2, { type: 'finish', timeMs: 55000 });
  const dnfRes = await waitFor(pDnf2, (m) => m.type === 'round-result');
  check(
    'finish com DNF: só o desistente está em dnfSlots',
    dnfRes.reason === 'finish' && dnfRes.winnerSlot === 2 && dnfRes.times[1] === null && dnfRes.times[2] === 55000
      && Array.isArray(dnfRes.dnfSlots) && dnfRes.dnfSlots.includes(1) && !dnfRes.dnfSlots.includes(2),
    JSON.stringify(dnfRes),
  );
  pDnf1.ws.close();
  pDnf2.ws.close();

  // 27. Bug 2 — sala some da lista ao fim da partida por W.O., e o
  // heartbeat com fase 'finished' NÃO recria ela (nem renova): o
  // fantasma do teste era a sala continuando listada depois do W.O.
  // (o heartbeat do criador re-registrava ela). Sala pública, Melhor
  // de 2, W.O. no round 1.
  const WO2_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pWo2a = await connect(WO2_ROOM, 'P-WO2A');
  send(pWo2a, { type: 'join', nickname: 'Wanda', playerId: 'smoke-pwo2a', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  await waitFor(pWo2a, (m) => m.type === 'joined');
  await sleep(1000); // room-event registra a sala pública na lista
  const listWo0 = await listRooms();
  check('sala pública do W.O. aparece na lista antes da largada', listWo0.rooms.some((r) => r.room === WO2_ROOM.toLowerCase()), listWo0.rooms.map((r) => r.room).join(','));
  const pWo2b = await connect(WO2_ROOM, 'P-WO2B');
  send(pWo2b, { type: 'join', nickname: 'Xande', playerId: 'smoke-pwo2b', mode: 'join' });
  await waitFor(pWo2b, (m) => m.type === 'joined');
  send(pWo2a, { type: 'ready' });
  send(pWo2b, { type: 'ready' });
  const cdWo2 = await waitFor(pWo2a, (m) => m.type === 'countdown');
  await sleep(Math.max(0, cdWo2.startsAt - Date.now()) + 200); // fase racing
  send(pWo2b, { type: 'finish', timeMs: null, dnf: true }); // o que o ESC manda
  pWo2b.ws.close();
  const wo2Res = await waitFor(pWo2a, (m) => m.type === 'round-result');
  check('W.O. da sala pública decidido', wo2Res.reason === 'walkover' && wo2Res.winnerSlot === 1, JSON.stringify(wo2Res));
  await sleep(1000); // dá tempo do room-event do fim chegar ao lobby
  const listWo1 = await listRooms();
  check(
    'sala some da lista ao fim da partida por W.O.',
    !listWo1.rooms.some((r) => r.room === WO2_ROOM.toLowerCase()),
    listWo1.rooms.map((r) => r.room).join(','),
  );
  // Heartbeat com fase 'finished' (ex.: cliente na espera de revanche
  // ou depois do fim) não pode recriar a sala na lista.
  const hbFin = await matchmake(ROOM_CONFIG, { heartbeatRoom: WO2_ROOM, phase: 'finished', nickname: 'Wanda' });
  check('heartbeat com fase finished responde 200 sem recriar', hbFin.status === 200, JSON.stringify(hbFin));
  await sleep(300);
  const listWo2 = await listRooms();
  check(
    'heartbeat finished não recria a sala na lista',
    !listWo2.rooms.some((r) => r.room === WO2_ROOM.toLowerCase()),
    listWo2.rooms.map((r) => r.room).join(','),
  );

  // 28. Bug 2 (guarda) — heartbeat 'finished' REMOVE o registro de uma
  // sala que ainda está listado, e heartbeat 'waiting' recria o de uma
  // sala genuinamente esperando (o caso do room-event perdido).
  const WAIT_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pWait = await connect(WAIT_ROOM, 'P-WAIT');
  send(pWait, { type: 'join', nickname: 'Yara', playerId: 'smoke-pwait', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  await waitFor(pWait, (m) => m.type === 'joined');
  await sleep(1000);
  const listWait0 = await listRooms();
  check('sala esperando aparece na lista', listWait0.rooms.some((r) => r.room === WAIT_ROOM.toLowerCase()), listWait0.rooms.map((r) => r.room).join(','));
  await matchmake(ROOM_CONFIG, { heartbeatRoom: WAIT_ROOM, phase: 'finished', nickname: 'Yara' });
  await sleep(300);
  const listWait1 = await listRooms();
  check(
    'heartbeat finished remove a sala da lista',
    !listWait1.rooms.some((r) => r.room === WAIT_ROOM.toLowerCase()),
    listWait1.rooms.map((r) => r.room).join(','),
  );
  await matchmake(ROOM_CONFIG, { heartbeatRoom: WAIT_ROOM, phase: 'waiting', nickname: 'Yara' });
  await sleep(300);
  const listWait2 = await listRooms();
  const listedWait = listWait2.rooms.find((r) => r.room === WAIT_ROOM.toLowerCase());
  check(
    'heartbeat waiting recria a sala esperando na lista',
    !!listedWait && listedWait.hostNickname === 'Yara',
    JSON.stringify(listedWait ?? listWait2.rooms.map((r) => r.room)),
  );
  pWait.ws.close();

  // 29. Bug 4 (servidor) — reconnect depois do W.O.: o vencedor reanexa
  // com o mesmo playerId e recebe 'joined' com phase 'finished' e o
  // lastResult do W.O. (é com isso que o cliente restaura o painel de
  // resultado, em vez de fingir uma largada que nunca vem).
  const pWo2a2 = await connect(WO2_ROOM, 'P-WO2A2');
  send(pWo2a2, { type: 'join', nickname: 'Wanda', playerId: 'smoke-pwo2a', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  const rejoined = await waitFor(pWo2a2, (m) => m.type === 'joined');
  check(
    'reconnect pós-W.O. recebe joined com phase finished + lastResult',
    rejoined.phase === 'finished' && rejoined.lastResult?.reason === 'walkover' && rejoined.lastResult?.winnerSlot === 1,
    JSON.stringify({ phase: rejoined.phase, lastResult: rejoined.lastResult }),
  );
  pWo2a2.ws.close();
  pWo2a.ws.close();

  // 30. Bug 2 (servidor) — entre rounds a sala NÃO volta para a lista:
  // round 1 termina por finish (série Melhor de 2 não acabou), a sala
  // está em 'finished' esperando revanche — não é sala livre.
  const RR_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pRr1 = await connect(RR_ROOM, 'P-RR1');
  send(pRr1, { type: 'join', nickname: 'Zeca', playerId: 'smoke-prr1', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  await waitFor(pRr1, (m) => m.type === 'joined');
  const pRr2 = await connect(RR_ROOM, 'P-RR2');
  send(pRr2, { type: 'join', nickname: 'Bia', playerId: 'smoke-prr2', mode: 'join' });
  await waitFor(pRr2, (m) => m.type === 'joined');
  send(pRr1, { type: 'ready' });
  send(pRr2, { type: 'ready' });
  const cdRr = await waitFor(pRr1, (m) => m.type === 'countdown');
  await sleep(Math.max(0, cdRr.startsAt - Date.now()) + 200); // fase racing
  send(pRr1, { type: 'finish', timeMs: 60000 });
  send(pRr2, { type: 'finish', timeMs: 65000 });
  const resRr1 = await waitFor(pRr1, (m) => m.type === 'round-result');
  check('round 1 entre rounds tem resultado (P1 vence)', resRr1.winnerSlot === 1 && resRr1.reason === 'finish', JSON.stringify(resRr1));
  await sleep(1000); // dá tempo do room-event do fim chegar ao lobby
  const listRr1 = await listRooms();
  check(
    'sala entre rounds NÃO volta para a lista',
    !listRr1.rooms.some((r) => r.room === RR_ROOM.toLowerCase()),
    listRr1.rooms.map((r) => r.room).join(','),
  );
  send(pRr1, { type: 'rematch' });
  send(pRr2, { type: 'rematch' });
  const cdRr2 = await waitFor(pRr1, (m) => m.type === 'countdown' && m.rematch === true, 8000);
  check('revanche entre rounds larga o round 2', cdRr2.rematch === true, `startsAt=${cdRr2.startsAt}`);
  await sleep(1000);
  const listRr2 = await listRooms();
  check(
    'sala no round 2 continua fora da lista',
    !listRr2.rooms.some((r) => r.room === RR_ROOM.toLowerCase()),
    listRr2.rooms.map((r) => r.room).join(','),
  );
  pRr1.ws.close();
  pRr2.ws.close();

  // 31. Tombstone — sala esvaziada depois do W.O. NÃO vira sala nova em
  // 'waiting' no reconnect: o vencedor fecha o socket (queda de rede
  // ~1 min depois do W.O.), a sala esvazia e o estado é guardado; ao
  // voltar com o mesmo playerId ele reanexa à mesma vaga/fase/resultado
  // e config — em vez de cair numa sala nova vazia que trocava o painel
  // de resultado por uma espera que nunca vem e re-listava a sala.
  const TOMB_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pT1 = await connect(TOMB_ROOM, 'P-T1');
  send(pT1, { type: 'join', nickname: 'Celia', playerId: 'smoke-pt1', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  await waitFor(pT1, (m) => m.type === 'joined');
  const pT2 = await connect(TOMB_ROOM, 'P-T2');
  send(pT2, { type: 'join', nickname: 'Dino', playerId: 'smoke-pt2', mode: 'join' });
  await waitFor(pT2, (m) => m.type === 'joined');
  send(pT1, { type: 'ready' });
  send(pT2, { type: 'ready' });
  const cdT = await waitFor(pT1, (m) => m.type === 'countdown');
  await sleep(Math.max(0, cdT.startsAt - Date.now()) + 200); // fase racing
  send(pT2, { type: 'finish', timeMs: null, dnf: true }); // o que o ESC manda
  pT2.ws.close();
  const tRes = await waitFor(pT1, (m) => m.type === 'round-result');
  check('W.O. da sala tombstone decidido', tRes.reason === 'walkover' && tRes.winnerSlot === 1, JSON.stringify(tRes));
  await sleep(1000); // dá tempo do room-event do fim chegar ao lobby
  const listT0 = await listRooms();
  check('sala tombstone fora da lista após o W.O.', !listT0.rooms.some((r) => r.room === TOMB_ROOM.toLowerCase()), listT0.rooms.map((r) => r.room).join(','));
  pT1.ws.close(); // a sala esvazia (queda do vencedor depois do W.O.)
  await sleep(500);
  // Join de estranho numa sala vazia com registro guardado: room-not-found
  // e o registro NÃO é apagado (a dona ainda pode voltar).
  const pTx = await connect(TOMB_ROOM, 'P-TX');
  send(pTx, { type: 'join', nickname: 'Fabi', playerId: 'smoke-ptx', mode: 'join' });
  const errTx = await waitFor(pTx, (m) => m.type === 'error');
  check('join de estranho na sala vazia dá room-not-found', errTx.code === 'room-not-found', JSON.stringify(errTx));
  pTx.ws.close();
  // A dona volta com o mesmo playerId: reanexa à sala original.
  const pT1b = await connect(TOMB_ROOM, 'P-T1B');
  send(pT1b, { type: 'join', nickname: 'Celia', playerId: 'smoke-pt1', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  const reT = await waitFor(pT1b, (m) => m.type === 'joined');
  check(
    'reconnect pós-W.O. com sala vazia reanexa (finished + lastResult)',
    reT.phase === 'finished' && reT.lastResult?.reason === 'walkover' && reT.lastResult?.winnerSlot === 1 && reT.slot === 1 && reT.opponent === null,
    JSON.stringify({ phase: reT.phase, slot: reT.slot, opponent: reT.opponent, lastResult: reT.lastResult }),
  );
  check(
    'reanexo mantém a config da sala (não a padrão)',
    JSON.stringify(reT.config) === JSON.stringify(ROOM_CONFIG),
    JSON.stringify(reT.config),
  );
  await sleep(1000);
  const listT1 = await listRooms();
  check('sala reanexada em finished continua fora da lista', !listT1.rooms.some((r) => r.room === TOMB_ROOM.toLowerCase()), listT1.rooms.map((r) => r.room).join(','));
  // Criador NOVO (outro playerId) no mesmo código recomeça do zero.
  pT1b.ws.close();
  await sleep(500);
  const pT1c = await connect(TOMB_ROOM, 'P-T1C');
  send(pT1c, { type: 'join', nickname: 'Eva', playerId: 'smoke-pt1c', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  const freshT = await waitFor(pT1c, (m) => m.type === 'joined');
  check(
    'criador novo no código recomeça sala nova em waiting',
    freshT.phase === 'waiting' && freshT.slot === 1 && freshT.lastResult === null,
    JSON.stringify({ phase: freshT.phase, slot: freshT.slot, lastResult: freshT.lastResult }),
  );
  pT1c.ws.close();

  // 32. Tombstone na espera — criador que cai na espera reanexa à mesma
  // sala/config, e a sala volta para a lista (ele está esperando de novo).
  const WAIT2_ROOM = Array.from({ length: 4 }, () =>
    'ABCDEFGHJKMNPQRSTUVWXYZ'[Math.floor(Math.random() * 23)],
  ).join('');
  const pW1 = await connect(WAIT2_ROOM, 'P-W1');
  send(pW1, { type: 'join', nickname: 'Gabi', playerId: 'smoke-pw1', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  await waitFor(pW1, (m) => m.type === 'joined');
  await sleep(1000);
  const listW0 = await listRooms();
  check('sala esperando (tombstone) aparece na lista', listW0.rooms.some((r) => r.room === WAIT2_ROOM.toLowerCase()), listW0.rooms.map((r) => r.room).join(','));
  pW1.ws.close(); // criador cai na espera — sala esvazia
  await sleep(1000);
  const listW1 = await listRooms();
  check('sala esvaziada na espera some da lista', !listW1.rooms.some((r) => r.room === WAIT2_ROOM.toLowerCase()), listW1.rooms.map((r) => r.room).join(','));
  const pW1b = await connect(WAIT2_ROOM, 'P-W1B');
  send(pW1b, { type: 'join', nickname: 'Gabi', playerId: 'smoke-pw1', mode: 'create', config: ROOM_CONFIG, visibility: 'public' });
  const reW = await waitFor(pW1b, (m) => m.type === 'joined');
  check(
    'reconnect na espera reanexa à mesma sala/config',
    reW.phase === 'waiting' && reW.slot === 1 && JSON.stringify(reW.config) === JSON.stringify(ROOM_CONFIG),
    JSON.stringify({ phase: reW.phase, slot: reW.slot, config: reW.config }),
  );
  await sleep(1000);
  const listW2 = await listRooms();
  const listedW = listW2.rooms.find((r) => r.room === WAIT2_ROOM.toLowerCase());
  check(
    'sala reanexada na espera volta para a lista',
    !!listedW && listedW.hostNickname === 'Gabi',
    JSON.stringify(listedW ?? listW2.rooms.map((r) => r.room)),
  );
  pW1b.ws.close();

  console.log(failures === 0 ? '\nSMOKE OK — todos os testes passaram.' : `\nSMOKE FALHOU — ${failures} falha(s).`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(`FAIL  smoke abortado: ${err.message}`);
  process.exit(1);
});
