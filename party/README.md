# Salas de corrida 1v1 ao vivo — `preco-da-ordem-rooms`

Worker Cloudflare (Durable Objects via PartyServer) das salas de corrida
online de **O Preço da Ordem**. O jogo continua hospedado na Vercel; só a
sala vive aqui: largada sincronizada, retransmissão de snapshots e
arbitragem do resultado.

> Não é o PartyKit hospedado antigo (encerrou em out/2026). É PartyServer
> na conta Cloudflare de quem deployar, com `wrangler`.

## Protocolo

Espelho de `party/src/protocol.ts` — o cliente
(`artifacts/pursuit-game/src/game/multiplayer.ts`) duplica estes tipos.
Sala = 1 Durable Object por código de 4 letras, máx. 2 jogadores.
O código é normalizado para minúsculas ao conectar e ao rotear: "GUTK"
e "gutk" caem na mesma sala (a exibição continua em maiúsculas).

Cliente → servidor:

| Mensagem | Quando |
| --- | --- |
| `join { nickname, playerId, mode: 'create' \| 'join', config?, visibility? }` | ao entrar na sala (quem cria manda a config e a visibilidade) |
| `ready` | logo após o join (fase 1: pronto automático) |
| `snapshot { x, y, vx, vy, facingRight, onGround, state, health, checkpointX, t }` | ~15 Hz, só durante a corrida |
| `finish { timeMs \| null, dnf? }` | ao cruzar a chegada (ou desistência por tempo) |
| `rematch` | botão Revanche no fim da corrida |

Servidor → clientes: `hello`, `joined { slot, opponent, phase, startsAt }`,
`opponent-joined`, `countdown { startsAt }`, `snapshot` (do oponente),
`opponent-finished`, `round-result { winnerSlot, times, reason, dnfSlots }`,
`opponent-left`, `error { room-full, room-not-found, room-exists }`.
`dnfSlots` lista quem realmente desistiu (DNF): o vencedor por W.O.
nunca está lá — o modal de resultado mostra "desistiu" só para quem
está em `dnfSlots` (ou, no W.O., para o perdedor); o vencedor sem tempo
mostra "—".
Reconexão: o cliente reenvia `join` com o mesmo `playerId` e o servidor
reanexa a vaga, devolvendo `joined` com a fase atual (`phase`) e, se o
round já foi decidido, o `lastResult`. O cliente restaura a UI pela
fase — 'waiting' volta para a espera, 'finished' restaura o resultado
(sem recontar a série), 'countdown' larga a contagem com o `startsAt`
do servidor, 'racing' não toca em nada. Sem isso, um reconnect depois
do W.O. fingia uma largada que nunca vem.
Sala esvaziada (tombstone): quando o último jogador sai, o estado NÃO
é apagado na hora — fase, resultado, config e os jogadores que saíram
ficam guardados por 10 min. Quem volta com o mesmo `playerId` reanexa
à mesma vaga/fase/resultado (sem isso, depois do W.O. o vencedor
reconectava numa sala nova em 'waiting' e o cliente trocava o painel
de resultado por uma espera que nunca vem, com o heartbeat
re-listando a sala). Um `join` de outro jogador numa sala vazia dá
`room-not-found` sem apagar o registro; um criador novo (outro
`playerId`) recomeça a sala do zero. Passados 10 min vazia, o registro
expira. O cliente também tem uma guarda: um `joined` em 'waiting'
chegando numa sessão que já saiu da espera (corrida em andamento ou
resultado já processado) é sala resetada — o socket é fechado e o
painel atual é mantido.

### Navegador de salas — lista pública

`GET /rooms` → `{ rooms: [{ room, hostNickname, config, createdAt }] }`
(salas públicas esperando jogador, mais antigas primeiro; o `room` é o
código interno, para o join — a UI nunca mostra ele).

O criador escolhe a visibilidade ao criar: **pública** vai para a lista
(a espera não mostra código) e **privada** só entra com o código
(comportamento de antes; nunca aparece na lista). O `join` de quem cria
manda `visibility: 'public' | 'private'` junto com a config; sem ela, a
sala é privada. A sala avisa o lobby com a visibilidade e o apelido do
anfitrião (POST /room-event); a lista só mostra salas realmente
esperando (anfitrião conectado e heartbeat recente) — sala que encheu
ou cujo anfitrião saiu some na hora; entradas com mais de 10 min
expiram sozinhas.

### Partida rápida (matchmaking) — sem código

`POST /matchmake { config, exclude?, heartbeatRoom?, nickname?, phase? }` → `{ room, mode: 'create' | 'join', config }`.
O lobby (Durable Object `Lobby`, 1 singleton) guarda só as salas
PÚBLICAS com 1 jogador esperando, com a config de cada uma. O jogador
cai na sala livre mais antiga com a MESMA config (Melhor de N, drone,
checkpoints); se não houver, o lobby devolve um código novo — SEM
registrar: a sala só entra no lobby quando o criador realmente
conectar nela (o room-event do join registra), senão ela apareceria
na lista como fantasma sem ninguém dentro. A sala avisa o lobby
(POST /room-event) quando enche, sai da espera ou esvazia; entradas
com mais de 10 min expiram sozinhas; o criador esperando renova o
registro com `heartbeatRoom` a cada ~45 s (e o heartbeat recria o
registro se ele se perdeu, com a config e o apelido do request).
O heartbeat manda `phase: 'waiting'` junto: o lobby só (re)cria o
registro quando a fase é 'waiting' — com outra fase (ex.: 'finished'
na espera de revanche entre rounds, ou depois do fim), o registro é
removido, se existir. Sem a guarda, o heartbeat do criador
re-registrava a sala na lista depois do fim da partida (fantasma que
ninguém consegue entrar). O cliente também não dispara heartbeat na
espera de revanche. Se a sala devolvida falhar (cheia / não
encontrada), o cliente tenta o matchmaking de novo com a sala em
`exclude`. A UI nova usa o navegador de salas (`GET /rooms`); o
/matchmake fica para o heartbeat e compatibilidade. O fluxo por código
continua existindo como opção no painel do jogo. Quem entra recebe o
apelido do criador no `joined` (`opponent`), então a barra superior
mostra `vs <apelido>` dos dois lados. O join pela lista tenta de novo
uma vez sozinho se falhar por transitório (sala cheia / não encontrada
não repetem); se falhar de novo, o erro aparece na lista (a atualização
da lista não apaga mais o erro).

Regras do servidor: largada quando os 2 estão prontos (`startsAt` =
agora + 4 s); vencedor = menor `timeMs` quando os dois terminam;
vitória por W.O. se um desconectar durante a corrida; se o oponente já
terminou e eu não terminar em 90 s, meu cliente manda `finish` com `dnf`.

## Rodar local (sem conta Cloudflare)

```sh
cd party
npm install
npm run dev        # wrangler dev --local na porta 8787
```

O jogo em dev (`pnpm --filter @workspace/pursuit-game run dev`) usa
`VITE_MULTIPLAYER_HOST=localhost:8787` por padrão em `DEV` — sem
variável, já aponta para o Worker local.

Teste de protocolo com 2 clientes (sem navegador):

```sh
cd party
node scripts/smoke-2players.mjs
```

## Deploy (precisa de conta Cloudflare)

```sh
cd party
npx wrangler login
npm run deploy     # publica em https://preco-da-ordem-rooms.<subdominio>.workers.dev
```

### Publicar pelo bundle (upload via API, sem `wrangler login`)

O `src/server.ts` importa `cloudflare:workers` (classe `Lobby`); o
bundle precisa deixar esse import externo — e **não** usar
`--platform=neutral`, que ignora o `main` do `partyserver` e quebra a
resolução do pacote:

```sh
cd party
npx esbuild src/server.ts --bundle --format=esm \
  --external:cloudflare:workers --minify --outfile=worker.mjs
```

O upload (script da API) precisa enviar o `worker.mjs` **e** as
migrações de Durable Objects declaradas no `wrangler.jsonc`
(`RaceRoom` v1 + `Lobby` v2); sem a v2 o binding `env.Lobby` não
existe e o matchmaking falha.

Depois, no projeto `game-maker` da Vercel, definir a variável de ambiente:

```text
VITE_MULTIPLAYER_HOST=preco-da-ordem-rooms.<subdominio>.workers.dev
```

Sem ela, o jogo em produção mostra “servidor online ainda não
configurado” ao abrir o lobby e não tenta conectar. O host é só o
domínio, sem `https://` e sem barra no fim.

## Custos

Plano gratuito da Cloudflare (Workers + Durable Objects) cobre o uso
inicial: 100 mil requisições/dia e 400 mil ms de Durable Object/mês.
O plano pago do Workers começa em US$ 5/mês.
