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

Cliente → servidor:

| Mensagem | Quando |
| --- | --- |
| `join { nickname, playerId, mode: 'create' \| 'join' }` | ao entrar na sala |
| `ready` | logo após o join (fase 1: pronto automático) |
| `snapshot { x, y, vx, vy, facingRight, onGround, state, health, checkpointX, t }` | ~15 Hz, só durante a corrida |
| `finish { timeMs \| null, dnf? }` | ao cruzar a chegada (ou desistência por tempo) |
| `rematch` | botão Revanche no fim da corrida |

Servidor → clientes: `hello`, `joined { slot, opponent, phase, startsAt }`,
`opponent-joined`, `countdown { startsAt }`, `snapshot` (do oponente),
`opponent-finished`, `round-result { winnerSlot, times, reason }`,
`opponent-left`, `error { room-full, room-not-found, room-exists }`.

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
