// ── Fase 3 — O PESO DO GATILHO ─────────────────────────────────────────────
// Base: capítulo 5 de "O Preço da Ordem". Desenho aprovado por Cris em
// 2026-12-18; núcleo e cenário aprovados no mesmo dia ("aprovado").
// Fase simplificada (filosofia do Cris, 2026-12-19: o jogo pega só a
// parte que vira jogo; os detalhes ficam no livro): caixas de texto de
// contexto (a negociação, sem animá-la) → tiroteio de cobertura direto,
// controlando a JAY e alternando com o PALITO (rifle lento, atira
// deitado; C atira, X troca / botões ATIRAR e TROCAR), com o PRATA seguindo
// atrás sem atirar → cena automática do Prata matando o Dente (único
// tiro dele na fase, como no livro) → silêncio → fuga pelo beco →
// cartão final. Sem negociação animada, sem ato jogável do Kadu e sem
// a chegada ao galpão/libertação (decisão do Cris em 2026-12-19: isso
// fica só no livro). Em troca, o tiroteio é MAIOR: mundo de
// 21800px (4x os 8400px, pedido do Cris em 2026-12-21, +800 da
// ponte dobrada em 2026-12-23; reduzida em 9 trechos a pedido
// dele na mesma noite) em 15
// trechos, sem esticar as posições (checkpoints do grupo: início,
// entrada do ferro-velho do trecho 9, entrada da ponte do trecho
// 11 e duelo final — Cris, 2026-12-23):
// 1) coberturas iniciais; 2) ruínas — atirador no telhado,
// granada telegrafada; 3) flanco; 4) ruínas profundas; 5) só
// dois desprotegidos na laje das ruínas; 6–14) becos, granadas,
// flancos e trechos de TELHADO (escada de ferro p/ subir numa
// casa e ir pulando de telhado em telhado, com rota pelo chão
// embaixo); 15) último
// Palito SNIPER (Cris, 2026-12-21): 5 tiros de mira MANUAL (mouse
// no PC, cursor arrastável no celular, analógico direito no
// controle, ↑/↓ no teclado), cada tiro mata na hora; ao gastar o
// 5º troca sozinho p/ a Jay e recarrega enquanto ela joga — e ela
// só volta p/ ele depois de gastar os 12 tiros do pente dela.
// Quem não está ativo SEGUE atrás como companheiro de retaguarda
// (Jay E Palito iguais no automático, Cris 2026-12-21: um pouco
// mais distante, mirando p/ trás, vigiando o lado oposto), pela
// trilha do ativo: escada, vão de telhado e tudo — a troca nunca
// volta lá atrás. A retícula da Jay assenta no inimigo mais
// próximo na linha de mira (quem a bala acertaria primeiro), sem
// flutuar no vazio; o HUD mostra só o HP do ativo, como antes —
// os pontos mudam ao alternar (o HP segue individual por baixo).
// beco no CHÃO até encurralar o Dente (a cena é no chão, como
// aprovada). Capangas reagem ao avanço do herói (escondem,
// atiram logo ou recuam p/ a próxima cobertura, por arma).
// Capanga vivo no mesmo nível BLOQUEIA o corpo do herói ativo
// (Cris, 2026-12-21): não dá p/ atravessar correndo/rolando/pulando
// baixo — tentar rende facada de metade do HP e empurrão p/ trás;
// p/ passar por aquele ponto, tem que derrubar ele (telhado/rua em
// outro nível continua sendo rota legítima). Jay e Palito têm HP
// INDIVIDUAL, como a munição: trocar não cura nem transfere dano.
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
// CAPANGAS DO DENTE ganharam folhas próprias em 2026-12-19 (pedido do
// Cris: são bandidos, não os guardas da Fase 2) — balaclava VERMELHA
// surrada e braçadeira vermelha, corpo LARGO, roupa rasgada/
// remendada, em todos os inimigos (inclusive telhado e flanco; a
// variante magra foi rejeitada pelo Cris no mesmo dia). A ARMA varia
// entre eles no mesmo corpo largo: escopeta serrada, pistola gasta e
// submetralhadora improvisada, clarão na ponta de cada cano. O
// DENTE ganhou folhas próprias em 2026-12-21 (pedido do Cris: no
// estilo do livro, não mais a skin dos guardas da Fase 2) — magro
// como um espantalho, sobretudo escuro até perto do chão, botas
// militares, barba rala, olho caído, cigarro e o canino dourado no
// meio sorriso, fundo transparente de verdade. O PALITO
// ganhou folhas próprias em 2026-12-18 (pedido do Cris, conforme o
// livro: magro e esbugalhado, olhos que não param, mãos de graxa,
// alicate/fios no cinto, colete remendado, rifle improvisado) no
// mesmo pixel art e tamanho do Prata/Jay. Os sprites do KADU ficam
// no repositório para uso futuro, fora do fluxo da fase (a cena de
// lembrança do treino foi removida a pedido do Cris em 2026-12-19:
// aparecia do nada no meio do jogo e atrapalhava).
//
// Regras do Cris aplicadas: cenas com linha do tempo nomeada, poses
// dedicadas, clarão de disparo, respiro/diálogo entre batidas, ordem causal
// (fala/mira antes do tiro, projétil sai da arma e acerta antes da reação),
// animações fluidas sem teleporte nem corte de câmera (reposicionamento só
// em reposicionamentos de checkpoint), personagens no tamanho de exibição do
// Prata/Jay (~130-160px), pés na linha do chão, opacos.

import type { Keys } from './types';
import { t } from './lang';
import { CANVAS_H, CANVAS_W, GROUND_Y } from './constants';
import { capangaVoiceClip, heroVoiceClip } from './fase3-voices';

export type Fase3Act =
  | 'intro'         // caixas de texto de contexto (padrão da Fase 2)
  | 'tiroteio'      // cobertura jogável
  | 'dente'         // cena automática: o Prata mata o Dente (único tiro dele)
  | 'fuga'          // silêncio + corrida para o beco
  | 'fim'           // cartão de fim de fase
  | 'respawn'       // caiu mas restam vidas: volta ao checkpoint, SEM tela
  | 'gameover';     // só quando as 4 vidas acabam (Cris, 2026-12-23)

export type Fase3Event =
  | 'jayShot' | 'palitoShot' | 'prataShot'
  | 'enemyPistolShot' | 'enemyShotgunShot' | 'enemySmgShot' | 'enemySniperShot'
  | 'hit' | 'playerHit' | 'knife' | 'grenade' | 'explosion' | 'bombExplosion'
  | 'estalo' | 'silence' | 'jayReload' | 'palitoReload' | 'empty' | 'swap'
  | 'pistolAmmoPickup' | 'palitoAmmoBoxPickup' | 'medkitPickup' | 'weaponPickup'
  | 'enemyPain' | 'dentePain' | 'denteFall'
  | 'denteShot' | 'prataScream' | 'prataFall' | 'denteVoice0' | 'denteVoice1' | 'denteVoice2'
  | 'knifeThrow' | 'knifeHit' | 'knifeBodyHit' | 'knifePickup' | 'shotgunShot'
  | 'smgShot' | 'crateHit' | 'crateBreak' | 'carHit' | 'tireBreak'
  // fogo de cobertura da cena final, em volume de fundo
  | 'finalJayShot' | 'finalPalitoShot' | 'finalShotgunShot'
  | 'autoJayShot' | 'autoJayShotFar' | 'autoPalitoShot' | 'autoPalitoShotFar'
  | 'autoJayReload' | 'autoJayReloadFar' | 'autoPalitoReload' | 'autoPalitoReloadFar'
  | 'autoEmpty' | 'autoEmptyFar'
  | 'finalSmgShot' | 'finalJayReload' | 'finalPalitoReload'
  | 'death' | 'finish';

export interface Fase3Input {
  keys: Keys;
  confirm: boolean; // Espaço/Enter (borda)
  esc: boolean;     // Esc (borda)
  reload: boolean;  // R (borda)
  swap: boolean;    // X / botão TROCAR (borda): alterna Jay ⇄ Palito
  click?: { x: number; y: number } | null; // clique/toque (caixas da intro)
  // Mira manual do Palito (Cris, 2026-12-21): ponto em coordenadas
  // do canvas (mouse no PC / cursor arrastável no celular), clique
  // p/ atirar e analógico direito do controle movendo a mira.
  aimPoint?: { x: number; y: number } | null;
  aimFire?: boolean; // mouse segurado (nível, igual ao C): alternativa de disparo do Palito
  aimStick?: { x: number; y: number } | null; // analógico direito (-1..1)
  // Direcional próprio da mira no celular (Cris, 2026-12-21): fica
  // ACIMA do direcional de andar e só aparece com o Palito ativo.
  // Vetor -1..1; aimDirActive = dedo encostado nele agora.
  aimDir?: { x: number; y: number } | null;
  aimDirActive?: boolean;
  // Faca arremessável da Jay (Cris, 2026-12-22): borda do clique do
  // mouse / tecla F / botão FACA do celular / R2 do controle. A mira
  // reusa as fontes do Palito (mouse, direcional de mira do celular,
  // analógico direito) — sem mira ativa, sai na direção que ela
  // encara (↑+direção diagonal, ↑ p/ cima).
  knife?: boolean;
  // Mira da faca só com o mouse mexendo (Cris, 2026-12-22): a
  // retícula prateada nasce invisível, aparece quando o mouse se
  // mexe sobre o jogo e some após ~2,5s parado (fade de 0,3s).
  // mouseMoved = borda (mexeu desde o passo anterior); knifeClick
  // = clique do mouse com a Jay ativa, separado do F/FACA/R2:
  // clique com a retícula escondida só revela, não arremessa no
  // escuro. F/FACA/R2 seguem arremessando sem mouse.
  mouseMoved?: boolean;
  knifeClick?: boolean;
  // Vozes dos personagens (Cris, 2026-12-25): padrão ligado; desligado
  // mantém os balões e o ritmo original da cena, sem espera da fala.
  characterVoices?: boolean;
}

export type Fase3Action = 'none' | 'menu' | 'restart';

type Pose = 'stand' | 'crouch' | 'prone' | 'run' | 'aim' | 'aimCrouch' | 'dead' | 'fall' | 'knife'
  // Jay estilo Metal Slug (2026-12-19): mira manual, pulo e rolamento
  | 'runShoot' | 'aimUp' | 'aimDiag' | 'crouchShoot'
  | 'jump' | 'jumpShoot' | 'jumpUp' | 'jumpDown' | 'roll' | 'climb'
  | 'throwKnife' // Jay jogando a faca (folha da Fase 2, 4 quadros)
  | 'throwBomb' // capanga jogando granada (folha nova, 3 quadros)
  | 'aimDown'; // capanga de telhado mirando p/ BAIXO (folha nova, cano na diagonal do tiro)
type Kind = 'prata' | 'jay' | 'palito' | 'dente' | 'capanga' | 'inimigo';

interface Actor {
  kind: Kind;
  x: number;
  feetY: number;
  face: 1 | -1;
  pose: Pose;
  anim: number;
  muzzle: number; // ms restantes do clarão
  flash: number;  // ms restantes do flash de dano
  mag?: number;     // munição própria (Jay/Palito jogáveis)
  hp?: number;      // HP individual em BLOCOS inteiros (Jay/Palito; máx. 5)
  invulnT?: number; // invencibilidade curta individual após dano
  knockT?: number;  // empurrão (facada/granada) — segundos restantes
  knockDir?: 1 | -1;
  knockDur?: number;   // duração total do empurrão atual (p/ desacelerar)
  knockSpeed?: number; // px/s inicial do empurrão atual
  blinkT?: number;  // piscar de impacto da granada (s restantes; acompanha a invencibilidade)
  weapon?: 0 | 1 | 2; // capanga: 0 escopeta, 1 pistola, 2 submetralhadora (mesmo corpo largo)
  reserve?: number;
  reloadT?: number; // recarga própria (ativo ou cena final); s.reloading espelha só o ativo
  reloadAuto?: boolean; // recarga do automático: continua ao trocar (Cris, 2026-12-25)
  autoDryAnnounced?: boolean; // clique seco do automático: uma vez por esvaziamento
  // Jay Metal Slug: física vertical, mira e rolamento próprios
  vy?: number;
  aim?: 'front' | 'up' | 'diag' | 'down';
  rollT?: number;      // segundos restantes do giro atual
  rollDir?: 1 | -1;
  rollSpeed?: number;  // px/s atual do giro (desacelera ao soltar, como o Prata)
  crouchT?: number;    // tempo abaixada (abaixar estabelecido ≠ rolar)
  diag?: boolean;      // plantada mirando na diagonal
  prevDir?: number;
  prevDown?: boolean;
  prevSpace?: boolean;
  prevUp?: boolean;
  prevFireKey?: boolean; // Palito: borda do Espaço/C (escalada manual)
  climbSuppressFire?: boolean; // aperto que escalou não vira tiro ao pousar
  climbing?: boolean; // na escada dos telhados (↑ sobe, ↓ desce)
  crawling?: boolean; // Palito andando deitado se arrastando (folha do arrasto)
  crawlDist?: number; // px arrastados no sentido do corpo (quadro do ciclo)
  throwT?: number;    // Jay: segundos restantes da animação de jogar a faca
  shotgun?: number;   // Jay: balas na 12 pegada (0/ausente = pistola)
  shotgunT?: number;  // Jay: segundos restantes do ciclo tiro+pump da 12
  smg?: number;       // Jay: disparos (rajadas de 6) na metralhadora pegada
  smgT?: number;      // Jay: segundos restantes do ciclo do disparo (rajada+pausa)
  smgBurstLeft?: number; // Jay: balas restantes da rajada em curso
  smgBurstT?: number;    // Jay: tempo até a próxima bala da rajada
  smgBurstVx?: number; smgBurstVy?: number; // direção guardada no gatilho
  smgBurstLow?: boolean; smgBurstDiag?: boolean;
  smgBurstUp?: boolean; smgBurstAir?: boolean;
  smgBurstId?: number;   // Jay: id da rajada em curso (dano dividido 3+3)
  smgBurstIndex?: number; // Jay: próxima bala da rajada (0..5)
  smgBurstFinal?: boolean; // rajada da Jay no fogo de cobertura da cena final
  aimFrame?: number; // Prata na cena do Dente: quadro da folha de mira (0 saca … 5 abaixa)
  shootFrame?: number; // Dente atirando na falha da barra (0 baixa … 4 abaixa, aprovada 2026-12-22)
  denteHitFrame?: number; // Dente acertado no duelo (0 recuo, 1 dobra, 2 pose congelada)
  denteFallFrame?: number; // Dente caindo após o freeze (0 joelhos cedem … 5 estirado)
  settledT?: number; // s desde o corpo assentar no chão (cresce/afunda só aí)
  hitFrame?: number; // Prata atingido na falha da barra (0 aponta … 5 caído, aprovada 2026-12-22)
  // Escalada/pulo de automático sobre sólido do ferro-velho
  // (Cris, 2026-12-24): Prata pula com a folha das Fases 1/2,
  // Palito escala pesado com folha própria, Jay automática pula
  // com a folha dela — ninguém fica preso correndo no lugar.
  scrapClimb?: {
    t: number; dur: number; fromX: number; fromY: number;
    toX: number; toY: number; dir: 1 | -1; stages: number;
  };
}

interface Enemy extends Actor {
  id: number;
  hp: number;
  roof: boolean;
  phase: 'hide' | 'aim' | 'dead';
  timer: number;
  entered: boolean;
  // static: segura a cobertura · advance: avança de cobertura em
  // cobertura até advanceTo · flank: entra por trás e fecha distância
  role: 'static' | 'advance' | 'flank';
  advanceTo: number;
  // IA reativa (Cris, 2026-12-21): percebe o herói correndo na
  // direção dele e reage por arma — escopeta atira logo, pistola
  // recua p/ a próxima cobertura, submetralhadora se esconde.
  aiMode?: 'normal' | 'pending' | 'retreat';
  reactT?: number;   // atraso humano antes de reagir
  reactCd?: number;  // respiro entre reações (sem loop)
  retreatTo?: number;
  knifeT?: number;   // animação da facada em curso (segundos)
  knifeCd?: number;  // cooldown entre facadas
  knifeDir?: 1 | -1; // lado do golpe (p/ onde a lâmina aponta)
  aimAngle?: number; // ângulo do último tiro (clarão acompanha o tiro baixo)
  ammoDrop?: boolean; // morto de pistola: munição dele no chão p/ a Jay pegar
  shotgunDrop?: boolean; // morto de escopeta: a 12 piscando no chão p/ a Jay pegar com ↓
  smgDrop?: boolean;     // morto de submetralhadora: a arma piscando p/ a Jay pegar com ↓
  dropAmmo?: number;     // munição guardada na arma caída (sorteada na morte; não ressorteia)
  roofReactT?: number; // atraso humano da reação da laje sob mira de baixo
  roofBorn?: boolean;  // nasceu em telhado: drop de arma pegável é só dele (Cris, 2026-12-23)
  roofChase?: 'drop' | 'chase'; // passou dele sem matar: salta p/ a rua e persegue atirando
  chaseVx?: number;    // velocidade horizontal na queda da laje p/ a rua
  chaseAirShot?: boolean; // já atirou p/ baixo na queda p/ a rua
  roofJumpCd?: number; // respiro entre pulos laterais na laje
  roofVx?: number;     // velocidade horizontal durante o pulo lateral
  roofBaseY?: number;  // y da laje de onde pulou (pouso nela, nunca na rua)
  roofAirShot?: boolean; // já atirou p/ baixo neste pulo lateral
  sniper?: boolean;    // sniper inimigo da metade da fase (trecho 11)
  bridge?: boolean;    // capanga da ponte: IA agressiva própria (corre/abaixa/pula/bomba), sem sair do deck
  bridgeState?: 'wait' | 'run' | 'aim' | 'burst' | 'crouch' | 'land';
  bridgeT?: number;    // tempo restante do estado atual da IA da ponte
  bridgeTo?: number;   // destino da corrida no deck
  bridgeVx?: number;   // velocidade horizontal durante o pulo
  jumpCd?: number;     // respiro entre pulos de desvio
  airShotDone?: boolean; // já atirou neste pulo
  landT?: number;      // quadro de pouso agachado após o pulo
  recoilT?: number;    // sniper: segundos restantes do quadro de recuo
  burstLeft?: number;  // submetralhadora: tiros restantes da rajada em curso
  burstT?: number;     // submetralhadora: tempo até o próximo tiro da rajada
  scrap?: boolean;     // capanga do ferro-velho: espera o herói chegar e
                       // pula/atirando por cima da própria caixa, sem
                       // quebrar a proteção dele (Cris, 2026-12-24)
  scrapHomeY?: number; // nível de pouso do pulo sobre a caixa (chão ou topo)
  scrapAirShot?: boolean; // já atirou neste pulo sobre a caixa
  closeReactT?: number; // tempo encarando de perto antes do pulo p/ trás
  closeJumpCd?: number; // respiro entre pulos p/ trás por proximidade
  closeVx?: number;     // velocidade horizontal do pulo p/ trás
  closeBaseY?: number;  // nível de pouso do pulo p/ trás
  closeAirShot?: boolean;
  closeJumping?: boolean;
  closeBombCd?: number; // respiro da bomba deixada no pulo p/ trás (anti-spam)
  closeDiagBurst?: boolean; // rajada nasceu no pulo p/ trás: segue na diagonal p/ baixo
}

interface Bullet {
  x: number; y: number; tx: number; ty: number;
  speed: number;
  from: 'prata' | 'jay' | 'palito' | 'enemy' | 'dente';
  enemyId: number; // alvo (tiros do trio) ou -1
  hitPlayer: boolean;
  // tiro manual da Jay (Metal Slug): voa reto na direção mirada,
  // sem limite de alcance — colide com quem cruzar o caminho
  manual?: boolean;
  kill?: boolean; // tiro do rifle do Palito: mata na hora (Cris, 2026-12-21)
  shotgun?: boolean; // tiro da 12 da Jay: mata com 1 tiro só (Cris, 2026-12-22)
  companion?: boolean; // tiro automático/cena final: não conta como acerto do jogador
  rearAuto?: boolean; // retaguarda geral: só o alvo escolhido, com teto de alcance
  companionTargetId?: number;
  companionMaxDist?: number;
  companionTravel?: number;
  piercedCrateIds?: number[]; // rifle: cada caixa cruzada quebra uma vez só
  airShot?: boolean; // Jay atirou pulando: pode acertar capanga de telhado
  lowShot?: boolean; // Jay atirou ABAIXADA: é o tiro que acerta capanga abaixado
  diagShot?: boolean; // Jay atirou na DIAGONAL p/ cima: acerta capanga desprotegido no telhado
  upShot?: boolean;   // Jay atirou p/ CIMA: idem, mesmo colada embaixo da laje (Cris, 2026-12-22)
  oy?: number; // y da origem do tiro (nível de quem atirou)
  vx?: number; vy?: number;
  ox?: number; // x da origem (a cobertura de quem atira não bloqueia)
  // tiro inimigo certeiro: quem era o alvo e como ele estava no
  // disparo, p/ a chegada respeitar a reação dele (abaixar atrás da
  // cobertura, rolar, trocar de herói) sem mudar a probabilidade
  // decidida no disparo — e sem o dano cair em quem acabou de entrar
  hero?: 'jay' | 'palito';
  fromX?: number;    // x do atirador (lado de onde a cobertura protege)
  moveDir?: number;  // movimento do alvo no disparo (0 = parado)
  wasRoll?: boolean; // já rolando no disparo (chance menor já aplicada)
  wasAir?: boolean;  // já no ar no disparo (idem)
  wasLow?: boolean;  // alvo já abaixado/deitado no disparo: tiro veio baixo
  damage?: number;   // dano no herói em BLOCOS (comum 1; sniper 2; rajada 1)
  sniperShot?: boolean; // tiro do sniper inimigo (traçante legível)
  burst?: boolean;   // bala de rajada inimiga (1 bloco; invencibilidade
                     // padrão limita a rajada a 1 bloco no total)
  smgBurstId?: number;    // rajada da metralhadora da Jay (dano 3+3)
  smgIndex?: number;      // bala 0..5 da rajada dela (3+ atravessa o 1º corpo)
  smgPierceFx?: boolean;  // poeira do atravessar já mostrada
  crateId?: number;       // tiro inimigo que erra e bate neste caixa do ferro-velho
  tireId?: number;        // idem, na pilha de pneus da Fase 1 (desmonta)
  carHit?: boolean;       // tiro inimigo que bate no carro (faísca)
}

interface Particle { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number }

interface Cover {
  x: number; w: number; h: number;
  kind: 'pneus' | 'mureta' | 'muretaLarga' | 'bloco' | 'caixa' | 'caixaMadeira' | 'carro' | 'pneuFerro';
  y?: number; // nível dos pés da cobertura (telhado); padrão = chão
  crateId?: number;  // caixa de madeira destrutível do ferro-velho (trecho 9)
  tireId?: number;   // pilha de pneus da Fase 1 (trecho 9, desmonta no tiro)
  cracked?: boolean; // caixa já rachada (1 tiro de pistola p/ quebrar)
}
// Caixa de madeira destrutível do ferro-velho (trecho 9): é A MESMA
// caixa da Fase 1 (box 65×55 do editor, madeira marrom com X nas
// faces — Cris reprovou a arte nova em 2026-12-23: 'eu disse que é
// pra usar esse carro e essas caixas'). Quebra com TIROS dos dois
// lados (2 de pistola, 1 da 12, 1 do rifle do Palito; tiro de
// capanga também erode). Destruiu a de baixo, as de cima caem com
// gravidade e pousam SÓLIDAS, igual à Fase 1. Nem caixa nem carro
// dá pra passar por dentro (resolveScrapSolid).
export interface Fase3Crate {
  id: number; x: number; y: number; // y = base (pés) do caixa
  hp: number; vy: number; falling: boolean;
}
// Pilha de pneus DA FASE 1 (tireHideout 90×113 do editor, Cris
// 2026-12-23, corrigido no mesmo dia: 'meu tiro nao deve acertar
// os pneus. e os personagens devem passar por trás dele pois é
// esconderijo. como na primeira fase com o drone... o tiro dos
// inimigos que devem acertar o pneu e desfaze-lo'): esconderijo
// em PRIMEIRO PLANO sem colisão — passa por trás andando/rolando,
// abaixado atrás fica escondido/protegido, em pé exposto acima
// dela. Tiro do JOGADOR (Jay/Palito/faca) NÃO acerta os pneus:
// passa direto. Tiro INIMIGO acerta e DESMONTA igual ao drone na
// Fase 1 — 4 pneus soltos voam/rolam/quicam e assentam.
export interface Fase3TireStack { id: number; x: number; alive: boolean }
export interface Fase3FlyingTire {
  x: number; y: number; vx: number; vy: number; // px/quadro, como na Fase 1
  radius: number; angle: number; angularVel: number;
  bounces: number; life: number; // vida em quadros, como na Fase 1
}
export interface Fase3Platform { x: number; w: number; y: number; seg: number }
export interface Fase3Ladder { x: number; topY: number; seg: number }
// Separação pedida por Cris (2026-12-25): FALA é voz alta do
// personagem (balão junto dele, narrável depois); COMENTÁRIO é
// narração/contexto/pensamento (faixa neutra, fundo roxo, sem
// cauda, nunca narrado como fala); AVISO é sistema/tutorial.
export type Fase3TextKind = 'fala' | 'comentario' | 'aviso';
export type Fase3SegType = 'beco' | 'granada' | 'flanco' | 'telhado' | 'ponte' | 'final' | 'ferrovelho';
export interface Fase3Segment {
  seg: number; legacySeg: number; base: number; type: Fase3SegType; variant: number;
  objetivo: string; balao?: string; balaoQuem?: string; balaoTipo?: Fase3TextKind;
}

// Trechos 6–14 (mundo 4x, Cris 2026-12-21; reduzido de 24 p/ 15
// trechos em 2026-12-23 removendo repetições de laje e de chão): gerados
// por padrão autorado com variação determinística (ordem das
// coberturas, composição/arma dos capangas, desenho dos
// telhados), na mesma densidade dos trechos 1–5. `legacySeg`
// guarda a identidade antiga de cada trecho mantido p/ variante,
// IDs/armas e coberturas não mudarem só pela renumeração. O
// trecho 15 é o último beco aprovado,
// deslocado p/ o fim do mundo maior; a arena do Dente é no chão.
const SEG6_BASE = 6500;
const SEG_LEN = 1400;
const FINAL_OFF = 13400; // deslocamento do último beco (+800 da ponte; −12600 das reduções)
export const MIXED_AMMO_X = 7480 + FINAL_OFF; // caixa mista no caminho, antes do trigger do Dente (7760+FINAL_OFF)
// Pilar de escombro do Dente ainda mais p/ a direita (Cris,
// 2026-12-22: 'a pilastra pode ser ainda mais pra direita'): 8085 →
// 8165. Ele sai de trás dela, dá uns 3 passos e já fala as frases
// ANDANDO, caminhando bastante (lento) até perto do Prata — a
// aproximação inteira é ~420px. Enquadramento centrado no vão
// Palito↔pilar: trio e pilar seguem na tela (900px lógicos)
const DENTE_PILAR_X = 8165 + FINAL_OFF;

// Duelo dramático (Cris, 2026-12-24): vinheta radial forte só
// na hora do duelo/barra e no impacto — bordas a 40% de preto,
// centro legível. O tiro acerta, a cena CONGELA de verdade por
// 2s na folha do Dente acertado, com piscadas óbvias e o grito
// Dor 4 inteiro; só depois o corpo cai e o baque assenta.
export const DUEL_DARK_ALPHA = 0.40;
export const DENTE_IMPACT_FREEZE = 2.0;
// Voz do Dente via ElevenLabs (Lucas Samuel – Narrador Grave e
// Calmo, variante A aprovada por Cris em 2026-12-28), um clipe
// por balão. A 2ª fala tem ~5,44s de voz; a cena segura o
// Dente parado até ela terminar + respiro (hold de 5,5s).
export const DENTE_VOICE0_DURATION = 7.38; // fala nova (Cris, 2026-12-29): surpreso/amigos ocupados/pede desculpa
export const DENTE_VOICE0_HOLD = 7.6;
export const DENTE_VOICE1_DURATION = 3.17;
export const DENTE_VOICE2_DURATION = 5.44;
export const DENTE_VOICE2_HOLD = 5.5; // hold aprovado da cena (fala de 5,44s + respiro curto)
export const FINAL_JAY_SHOT_INTERVAL = 0.75;
export const FINAL_PALITO_SHOT_INTERVAL = 1.5;
export const DENTE_FALL_DURATION = 0.84; // 6 quadros × 0,14s até estirar no chão
export const DENTE_FALL_CONTACT = 0.70; // quadro 5: cabeça/corpo assentam, entra o baque
export const DENTE_FALL_SETTLE = 0.25; // corpo assentado legível antes da fuga
export function denteFallFrameAt(fallT: number): number {
  return Math.max(0, Math.min(5, Math.floor(Math.max(0, fallT) / 0.14)));
}
// Queda maior e assentada (Cris, 2026-12-24: 'quando dente tiver
// caindo no chão deixe ele um pouco maior. pois ele diminui de
// tamanho e mais afundado um pouco pra cabeça dele encostar no
// chão'). Medido no alfa das folhas: acertado em pé 112px de
// altura (y46–157); caído (quadro 5) só 96×30px — o corpo encolhe
// 14% ao deitar — e o fundo da cabeça/cabelo (y150, pontas y154)
// ficava 4–8px acima da linha do chão, só o tronco (y157)
// encostando: o 'flutuando' que ele viu, mesmo com o bbox em gap 0.
// Correção só no corpo já caído (ver denteFallTransform): queda
// inteira no tamanho aprovado e o corpo assentado a 1,15×
// (comprimento 96→110px, casando com os
// 112px em pé, sem gigante nem achatado) afundado 8px — fundo da
// cabeça em feet-1, pontas do cabelo em feet+3, tronco em feet+7,
// cabeça visivelmente encostada. Freeze, quadros, baque e fuga
// aprovados intactos; sem sombra/tapete novo.
export const DENTE_FALL_FINAL_SCALE = 1.15;
export const DENTE_FALL_FINAL_SINK = 8;
// Correção do Cris (2026-12-24): 'os dois ultimos sprites de
// dentes ja tem que ta do tamanho normal dele' — nada de crescer
// aos poucos por keyframe/rampa. Quadros 0–3 no tamanho aprovado;
// quadros 4 e 5 já nascem e permanecem na escala final constante
// de 1,15×, com o mesmo afundamento constante de 8px durante toda
// a exibição de cada um. O parâmetro settledT fica só por
// compatibilidade da chamada e não altera escala nem âncora.
export function denteFallTransform(
  frame: number, _settledT = Infinity,
): { scale: number; sink: number } {
  if (frame < 4) return { scale: 1, sink: 0 };
  return { scale: DENTE_FALL_FINAL_SCALE, sink: DENTE_FALL_FINAL_SINK };
}
// Mesmo tratamento p/ o Prata morrendo no duelo (Cris, 2026-12-24:
// 'o mesmo pra prata se ele morrer, que se ele perde e morre, ele
// fica flutuando'). Medido: quadro 5 caído 134×52px, mas só o
// capuz/mão (y155–156) encostavam — tronco e pernas terminavam em
// y142–146, 12–16px acima da linha do chão, corpo inteiro
// flutuando na diagonal. Os dois últimos quadros (4 e 5) já nascem
// e permanecem a 1,08× (quadro 5: 134→145px) e afundados 10px,
// constantes, sem rampa — tronco/pernas e cabeça/capuz encostados
// no chão. Folha, tempos, vidas/respawn e barra aprovados intactos.
export const PRATA_HIT_FINAL_SCALE = 1.08;
export const PRATA_HIT_FINAL_SINK = 10;
export function prataHitTransform(
  frame: number, _settledT = Infinity,
): { scale: number; sink: number } {
  if (frame < 4) return { scale: 1, sink: 0 };
  return { scale: PRATA_HIT_FINAL_SCALE, sink: PRATA_HIT_FINAL_SINK };
}
// dente_down.webp 520×316 exibido a 260×158: fundo da cabeça/
// cabelo medido em y=281 da folha. Âncora antiga feet-155 deixava
// a cabeça 14,5px acima do chão (print do Cris); feet-140,5 põe
// o fundo da cabeça exatamente em feet+0, sem editar a arte.
export const DENTE_DEAD_HEAD_BOTTOM = 281;
export const DENTE_DEAD_ANCHOR = DENTE_DEAD_HEAD_BOTTOM / 2;
export function denteDeadHeadGap(): number {
  return DENTE_DEAD_ANCHOR - DENTE_DEAD_HEAD_BOTTOM / 2;
}
export function duelDarkeningAlpha(s: Fase3State): number {
  return s.act === 'dente' && s.denteScene
    && (s.denteScene.phase === 'avanca' || s.denteScene.phase === 'tiro')
    ? DUEL_DARK_ALPHA : 0;
}
export function denteImpactFlashAlpha(s: Fase3State): number {
  const t = s.denteScene?.impactT ?? -1;
  if (s.act !== 'dente' || t < 0 || t >= DENTE_IMPACT_FREEZE) return 0;
  // três piscadas curtas dentro da paralizada, sem apagar a cena
  // quatro pulsos altos e legíveis durante o segundo congelado
  if (t < 0.16) return 0.78 * (1 - t / 0.16);
  if (t >= 0.24 && t < 0.40) return 0.62 * (1 - (t - 0.24) / 0.16);
  if (t >= 0.48 && t < 0.64) return 0.48 * (1 - (t - 0.48) / 0.16);
  if (t >= 0.72 && t < 0.88) return 0.34 * (1 - (t - 0.72) / 0.16);
  // a pose segue congelada até 2s; o flash não precisa durar tudo
  return 0;
}
const ROOF_SEGS = [7, 12]; // atalhos telhado1..2: os dois telhados 2+2 da fase de 15 trechos
// Ponte de madeira + torre da caixa d'água (rascunho do Cris em
// folha de caderno, 2026-12-23; v1 aprovada no mesmo dia e logo
// alterada a pedido dele: ponte 2x mais comprida com mais NPCs
// agressivos, torre maior, caixa menor em pixel art e o sniper
// ATRÁS da caixa): antes do sniper do meio da fase uma ponte de
// madeira sobre um vão, com 6 capangas agressivos nela e NENHUMA
// cobertura (parte crítica: atravessou, está exposto); depois da
// ponte, a torre alta da caixa d'água com escada na frente e o
// MESMO sniper do meio da fase escondido atrás da caixa,
// aparecendo p/ mirar/atirar. Chegar na ponte é o checkpoint do
// meio. O deck fica no nível do chão (vão visual embaixo, deck
// contínuo: ninguém cai sem volta) e o caminho passa pela base
// da torre, entre as pernas; a escada da frente virou escalável
// em 2026-12-25 p/ recolher a faca do topo (ver FASE3_LADDERS).
// A ponte dobrada
// empurra os trechos seguintes e o beco final +800px, sem mudar o
// conteúdo aprovado deles.
export const BRIDGE_X0 = 13700; // entrada da ponte (checkpoint)
// Kit de primeiros socorros (Cris, 2026-12-23): no chão logo
// ANTES do deck, junto aos pneus da entrada — chegando no
// checkpoint, antes de pisar na ponte sob fogo. Cruz vermelha
// como o da Fase 2; encostar enche Jay e Palito.
export const MEDKIT_X = BRIDGE_X0 - 25;
export const BRIDGE_X1 = 15300; // fim do deck (1600px de ponte, 2x a v1)
export const TOWER_CX = 15520;  // centro da torre/caixa
export const TOWER_TANK_X = 15415;
export const TOWER_TANK_W = 210; // caixa menor que a da v1 (260 de plataforma, sprite 232)
export const TOWER_TANK_H = 96;  // altura desenhada da caixa (v1: 134)
export const TOWER_TOP_Y = GROUND_Y - 360; // topo da caixa: torre de 360px (v1: 252)
// Sniper ATRÁS da caixa (Cris, 2026-12-23): escondido ajoelhado
// atrás dela (corpo inteiro coberto pelo sprite da caixa, que
// desenha na frente dele) e aparecendo deitado p/ mirar/atirar,
// com cabeça/rifle p/ fora da borda esquerda e acima do topo.
export const SNIPER_X = 15465;        // posição de mira (exposto)
export const SNIPER_HIDE_X = TOWER_CX; // posição escondido, atrás da caixa
export const SNIPER_AIM_Y = GROUND_Y - 346;  // pés deitado mirando (cabeça a 16px do topo da tela)
export const SNIPER_HIDE_Y = GROUND_Y - 264; // pés ajoelhado escondido (cabeça abaixo da tampa)
// Tampa da caixa é CÔNICA no sprite (torre_caixa 420×192 exibida
// 210×96, medido no alfa 2026-12-25): pico plano de ~26px no
// centro (y=TOWER_TOP_Y) descendo até a beirada a +19,5px nas
// pontas. TOWER_TOP_Y sozinho é só o pico — corpo/pé/faca
// assentam na superfície desenhada desta função, não no pico.
export function towerLidY(x: number): number {
  const lx = x - TOWER_TANK_X;
  return TOWER_TOP_Y + Math.min(19.5, Math.max(0, (Math.abs(lx - TOWER_TANK_W / 2) - 13) * 0.24));
}
// Topo caminhável da caixa (escada da torre): pés na inclinação
// da tampa perto do centro, corpo inteiro visível com a câmera
// vertical acompanhando (sem ela a cabeça saía da tela).
export const TOWER_WALK_Y = TOWER_TOP_Y + 8;
// Cadáver do sniper assentado no CENTRO da tampa: âncora do
// desenho é o fundo do tronco (y130 do quadro morto), então
// feetY = tronco encostado; cabeça (fundo y139) e botas (y140)
// encostam na inclinação dos dois lados. Medido no frame
// composto: tronco/cabeça a 0–3px da tampa (antes: 16–40px).
export const SNIPER_CORPSE_Y = TOWER_TOP_Y + 5;
export const FASE3_SEGMENTS: Fase3Segment[] = (() => {
  // [trecho novo, trecho antigo, tipo] — reduções aprovadas pelo
  // Cris em 2026-12-23: telhado protegido + rua só nos trechos
  // 7 e 12, ambos 2+2; no chão, beco com 3 só nos trechos 6 e
  // 14, granada com 3 só nos trechos 8 e 13 e 2 iniciais + 2
  // flanqueadores só nos trechos 3 e 15. O trecho 10 segue
  // substituído pela segunda metade do ferro-velho.
  const layout: Array<[number, number, Fase3SegType]> = [
    [6, 6, 'beco'], [7, 7, 'telhado'], [8, 8, 'granada'],
    [9, 9, 'ferrovelho'], [10, 10, 'ferrovelho'],
    [11, 13, 'ponte'], [12, 15, 'telhado'],
    [13, 20, 'granada'], [14, 22, 'beco'],
    [15, 24, 'final'],
  ];
  const objetivos: Record<Fase3SegType, string> = {
    beco: 'Beco das ruínas: avance de cobertura em cobertura',
    granada: 'Eles avançam e jogam granada: troque de cobertura!',
    flanco: 'Segure a frente — quem segue atrás vigia a retaguarda',
    telhado: 'Escada ↑ sobe · capanga no telhado desprotegido: tiro p/ cima/diagonal da Jay · protegido: Palito sniper (X) · siga pelo chão ou laje a laje',
    ponte: 'Ponte de madeira SEM cobertura: atravesse sob fogo — sniper na torre da caixa d\'água depois dela',
    ferrovelho: 'Carro e caixas são sólidos — pula por cima, coluna alta só quebra no tiro!',
    final: 'Último beco: segure a frente e olhe a retaguarda',
  };
  return layout.map(([seg, legacySeg, type]) => ({
    seg,
    legacySeg,
    // bases: a ponte (novo 11) é mais longa e desloca os seguintes
    // em +800; as reduções tiram 2800 antes dela e 9800 depois.
    base: seg === 15 ? 19900 : SEG6_BASE + (seg - 6) * SEG_LEN
      + (seg >= 12 ? 800 : 0),
    type,
    variant: (legacySeg * 7) % 4,
    objetivo: seg === 11
      ? 'Ponte sem cobertura e SNIPER na torre — derrube ele e o Palito pega a caixa na base'
      : objetivos[type],
    balao: legacySeg === 9 ? 'Agora o bicho vai pegar!'
      : legacySeg === 7 ? 'Escada, Jay! Cuidado com esses doidos!'
      : legacySeg === 24 ? 'Último beco. O Dente tá logo ali — retaguarda, Palito!'
      : type === 'flanco' ? 'Encurralando o Dente… mas olha a retaguarda, Jay!'
      : type === 'granada' ? 'Eles não param de vir! Prata, atrás de mim!'
      : undefined,
    balaoQuem: legacySeg === 7 || legacySeg === 9 || type === 'flanco' ? 'Palito' : 'Jay',
    balaoTipo: 'fala',
  }));
})();
export function segmentDef(seg: number): Fase3Segment | undefined {
  return FASE3_SEGMENTS.find((d) => d.seg === seg);
}

// Telhados jogáveis dos trechos de telhado: lajes de casas de
// Tamaré com vãos de 80px (pulo da Jay alcança ~193px correndo,
// o do Palito ~118px — vão justo pros dois) e desnível ≤40px.
// A rua embaixo segue jogável: cair não trava, há escada de volta.
export const FASE3_PLATFORMS: Fase3Platform[] = (() => {
  const layouts: Array<Array<[number, number, number]>> = [
    // [x local, largura, altura acima do chão]
    [[360, 420, 190], [860, 300, 205]],
    [[340, 300, 175], [720, 280, 215], [1080, 260, 185]],
    [[360, 520, 210], [960, 340, 180]],
    [[340, 260, 185], [680, 260, 225], [1020, 300, 195]],
  ];
  const out: Fase3Platform[] = [];
  for (const d of FASE3_SEGMENTS) {
    if (d.type !== 'telhado') continue;
    for (const [lx, w, h] of layouts[d.variant]) {
      out.push({ x: d.base + lx, w, y: GROUND_Y - h, seg: d.seg });
    }
  }
  // topo da caixa d'água da torre (trecho 11): caminhável pela
  // escada da frente (pegar a faca cravada lá em cima); o caminho
  // do grupo segue passando pela base, no chão
  out.push({ x: TOWER_TANK_X, w: TOWER_TANK_W, y: TOWER_WALK_Y, seg: 11 });
  return out;
})();
export const FASE3_LADDERS: Fase3Ladder[] = (() => {
  const out: Fase3Ladder[] = [];
  for (const d of FASE3_SEGMENTS) {
    if (d.type !== 'telhado') continue;
    const plats = FASE3_PLATFORMS.filter((p) => p.seg === d.seg);
    const first = plats[0];
    const last = plats[plats.length - 1];
    out.push({ x: first.x + 44, topY: first.y, seg: d.seg }); // sobe
    out.push({ x: last.x + last.w - 44, topY: last.y, seg: d.seg }); // desce
  }
  // Escada da torre da caixa d'água (Cris, 2026-12-25): a escada
  // desenhada na frente da estrutura/caixa (centro, x=TOWER_CX)
  // agora é escalável de verdade — subir p/ recolher a faca
  // cravada no topo/corpo do sniper e descer pelo mesmo caminho.
  // Mesma regra das escadas de telhado: ↑/↓ sozinho sobe/desce
  // (teclado, joystick do celular e controle escrevem as mesmas
  // teclas), ↑+direção perto dela é a diagonal plantada.
  out.push({ x: TOWER_CX, topY: TOWER_WALK_Y, seg: 11 });
  return out;
})();

// Coberturas de Tamaré: SÓ pixel art (Cris, 2026-12-21: 'os
// obstaculos do tipo vetor não precisa ter, só os estilo pixel
// arte') — pneus da Fase 2, muretas quebradas, mureta larga e bloco
// de concreto das ruínas. Os antigos muro/destroços/caixa d'água
// desenhados por código saíram: muro virou mureta larga, destroços
// viraram pneus e a caixa do telhado virou bloco de laje caída.
// ALTURA (Cris, 2026-12-21): cobertura é p/ se esconder ABAIXADO,
// não muro que o tiro não atravessa — bloco/mureta tinham topo a
// 92px e a bala da Jay em pé sai a 77–84px, então o bloco na frente
// do capanga consumia o tiro e sobrava pular por cima ou tomar
// facada. Agora TODAS têm topo desenhado a 72px: a bala de quem
// está em pé passa por cima e acerta quem está
// em pé atrás; abaixado atrás segue protegido (regra da fase, como
// já era nos pneus/mureta larga). `h` = topo desenhado acima do
// chão, hitbox casando com o desenho. O sprite entra no tamanho
// natural, só mais enterrado (ver drawCover), sem achatar a arte.
// Ferro-velho no trecho 9 (Cris, 2026-12-23): ele viu o padrão
// 2 na laje + 2 embaixo repetido nos trechos 7/9/11/15/17 e pediu
// trocar uma parte ANTES da ponte (a ponte já é o diferencial da
// segunda metade) por uma área tipo o ferro-velho da Fase 1, sem
// casas no fundo. A v1 (carro em perspectiva + caixa nova, tudo
// atravessável por trás) foi REPROVADA por ele no mesmo dia com
// prints da Fase 1/editor: 'eu disse que é pra usar esse carro e
// essas caixas. nem o carro nem as caixas da pra passar por
// dentro. e as caixas devem ser destruidas com tiros'. V2 literal:
// o carro abandonado enferrujado DA FASE 1 (sprite
// carro_abandonado_pixelart_1776652992846.webp, 474×474 no
// tamanho/escala em que aparece ao lado do Prata, uma vez só) e
// AS caixas de madeira DA FASE 1 (box 65×55, X nas faces), tudo
// SÓLIDO p/ Jay, Palito, Prata, automático e capangas: ilhas com
// vãos entre elas, pilha baixa em escada (degrau de 55px: sobe
// andando, Jay pula por cima), carro sobe pelo capô/teto como na
// Fase 1 e coluna de 3 (165px) NÃO pula nem sobe — só abre
// destruindo a tiro. Palito não pula (aprovado): a rota dele e a
// do Prata/automático é andando pelos degraus/capô e pela coluna
// destruída, sem teleporte. Trecho mantém 1400px/posição; céu
// aprovado intacto.
export const SCRAP_SEG = 9;
export const SCRAP_X0 = SEG6_BASE + (SCRAP_SEG - 6) * SEG_LEN; // 10700
// Arena 2x (Cris, 2026-12-23: 'pode aumentar essa arena 2x para
// ter mais caixote e acrescente os pneus tambem' + correção:
// 'nao falei pra aumentar a fase. ela deve continuar do mesmo
// tamanho. voce so vai substituir o que tinha pela frente por
// essa parte estendida'): 2800px ocupando os trechos 9+10, o
// flanco do 10 substituído, mundo do mesmo tamanho.
export const SCRAP_LEN = SEG_LEN * 2;
export const SCRAP_X1 = SCRAP_X0 + SCRAP_LEN;                 // 13500
export const CRATE_W = 65; // box da Fase 1 (editor: w:65 h:55)
export const CRATE_H = 55;
// carro da Fase 1: sprite 474×474 com a base em GY-283 e rotação
// de 1° (level.ts, x:16542) — aqui uma vez só, no começo do trecho
export const SCRAP_CAR_X = SCRAP_X0 + 130;
export const SCRAP_CAR_W = 474;
// ilhas de caixas (x local, nº empilhadas): escadas de degrau
// 55px (665/730 e 1115/1180), coluna de 3 isolada por um vão de
// 190px p/ o pulo da Jay não pousar nela vindo da escada, e
// caixas baixas fechando o trecho
// Pilhas MAIS ALTAS (Cris, 2026-12-24: 'é melhor que as caixas
// volte com pilhas mais altas... ouvi barulhos como se elas
// estivessem sendo quebradas. talvez os npcs que ja estavam a
// frente a quebraram mas, eles devem nos esperar chegar'): as
// escadas sobem p/ 2+3 (110/165px), as colunas p/ 4 (220px) e as
// caixas baixas p/ 2+2 — e chegam INTACTAS ao jogador, porque o
// capanga do ferro-velho espera o herói chegar e nunca quebra a
// própria proteção (pula e atira por cima; quem quebra é o
// jogador). Mesmas posições/arte da Fase 1, só a altura volta.
export const SCRAP_STACKS: Array<[number, number]> = [
  [665, 2], [730, 3],   // ilha 2: escada alta de caixas (submetralhadora no vão)
  [985, 4],             // ilha 3: coluna de 4 (escopeta atrás) — só no tiro
  [1115, 2], [1180, 3], // ilha 4: escada alta de caixas (pistola no vão)
  [1300, 2], [1365, 2], // ilha 5: caixas de 2 (submetralhadora em cima)
  // segunda metade da arena 2x: variação, não cópia da primeira
  [1700, 2], [1765, 3], // escada alta de caixas (submetralhadora no vão)
  [2320, 4],            // segunda coluna de 4 (pistola atrás) — só no tiro
  [2520, 2], [2585, 3], // escada final antes da última pilha de pneus
];
// Pilhas de pneus DA FASE 1 (tireHideout 90×113, topo a 104px):
// esconderijo em primeiro plano, sem colisão (passa por trás);
// abaixado atrás protegido, em pé exposto; tiro do jogador não
// acerta, tiro inimigo desmonta (4 pneus soltos, como o drone).
export const TIRE_W = 90;
export const TIRE_H = 113; // desenho; topo sólido a 104 (y = GY-104 no editor)
export const TIRE_TOP = 104;
export const SCRAP_TIRES: number[] = [1450, 1980, 2070, 2690];
function makeTires(): Fase3TireStack[] {
  return SCRAP_TIRES.map((lx, i) => ({ id: i, x: SCRAP_X0 + lx, alive: true }));
}
function makeCrates(): Fase3Crate[] {
  const out: Fase3Crate[] = [];
  let id = 0;
  for (const [lx, n] of SCRAP_STACKS) {
    for (let i = 0; i < n; i++) {
      out.push({
        id: id++, x: SCRAP_X0 + lx, y: GROUND_Y - i * CRATE_H,
        hp: 2, vy: 0, falling: false,
      });
    }
  }
  return out;
}

export const FASE3_COVERS: Cover[] = [
  { x: 280, w: 190, h: 72, kind: 'pneus' },
  { x: 480, w: 190, h: 72, kind: 'muretaLarga' },
  { x: 720, w: 120, h: 72, kind: 'mureta' },
  { x: 940, w: 190, h: 72, kind: 'pneus' },
  { x: 1160, w: 190, h: 72, kind: 'pneus' },
  { x: 1360, w: 190, h: 72, kind: 'muretaLarga' },
  { x: 1600, w: 120, h: 72, kind: 'bloco' },
  { x: 1820, w: 190, h: 72, kind: 'pneus' },
  { x: 2040, w: 190, h: 72, kind: 'muretaLarga' },
  // trecho 2 (ruínas) e trecho 3 (flanco): mesma linguagem de cobertura
  { x: 2260, w: 190, h: 72, kind: 'pneus' },
  { x: 2460, w: 190, h: 72, kind: 'muretaLarga' },
  { x: 2700, w: 120, h: 72, kind: 'mureta' },
  { x: 2920, w: 190, h: 72, kind: 'pneus' },
  { x: 3140, w: 190, h: 72, kind: 'pneus' },
  { x: 3360, w: 120, h: 72, kind: 'bloco' },
  { x: 3560, w: 190, h: 72, kind: 'muretaLarga' },
  // trechos 4–6 (fase dobrada, 2026-12-21): mesma linguagem e
  // espaçamento (~220px) das coberturas dos trechos 1–3, variando
  // a ordem dos tipos p/ não ser cópia colada
  { x: 3780, w: 190, h: 72, kind: 'pneus' },
  { x: 3980, w: 190, h: 72, kind: 'muretaLarga' },
  { x: 4220, w: 120, h: 72, kind: 'mureta' },
  { x: 4440, w: 190, h: 72, kind: 'pneus' },
  { x: 4660, w: 190, h: 72, kind: 'pneus' },
  { x: 4880, w: 120, h: 72, kind: 'bloco' },
  { x: 5100, w: 190, h: 72, kind: 'muretaLarga' },
  { x: 5300, w: 190, h: 72, kind: 'muretaLarga' },
  { x: 5540, w: 120, h: 72, kind: 'mureta' },
  { x: 5760, w: 190, h: 72, kind: 'pneus' },
  { x: 5980, w: 190, h: 72, kind: 'pneus' },
  { x: 6200, w: 120, h: 72, kind: 'bloco' },
  // trechos 6–14 + último beco entram gerados logo abaixo
  ...generatedCovers(),
];

// Coberturas dos trechos novos: chão a cada ~260px variando o tipo
// pixel art (sem cópia colada), bloco/mureta baixa nos telhados e o
// último beco igual ao aprovado, deslocado p/ o fim do mundo.
function generatedCovers(): Cover[] {
  const kinds: Array<Cover['kind']> = ['mureta', 'pneus', 'bloco', 'muretaLarga', 'pneus', 'bloco'];
  const dims: Record<string, { w: number; h: number }> = {
    pneus: { w: 190, h: 72 }, mureta: { w: 120, h: 72 },
    bloco: { w: 120, h: 72 }, muretaLarga: { w: 190, h: 72 },
  };
  const out: Cover[] = [];
  for (const d of FASE3_SEGMENTS) {
    if (d.seg === 15) continue;
    if (d.seg === SCRAP_SEG + 1) continue; // 2ª metade da arena: sem escombro genérico
    if (d.seg === SCRAP_SEG) {
      // ferro-velho: o carro da Fase 1 como cobertura indestrutível
      // (faísca) em dois retângulos — corpo (capô/portas/porta-malas,
      // topo a 78px) e cabine (topo a 116px, base no corpo); as
      // caixas são estado destrutível (s.crates via activeCovers)
      out.push({ x: SCRAP_CAR_X + 45, w: 409, h: 78, kind: 'carro' });
      out.push({ x: SCRAP_CAR_X + 151, w: 250, h: 38, kind: 'carro', y: GROUND_Y - 78 });
      continue;
    }
    if (d.seg === 11) {
      // ponte SEM cobertura (Cris, 2026-12-23): só os pneus da
      // entrada, antes do deck — na ponte e na base da torre não
      // há escombro nem pneu p/ se esconder, p/ nenhum dos lados
      out.push({ x: BRIDGE_X0 - 200, w: 190, h: 72, kind: 'pneus' }); // termina antes do deck
      continue;
    }
    for (let i = 0; i < 6; i++) {
      const kind = kinds[(i + d.variant + d.legacySeg) % kinds.length];
      const lx = 20 + i * 260;
      // não invade o trecho seguinte (a primeira cobertura dele já
      // está lá): sem empilhar cobertura sobre cobertura
      if (lx + dims[kind].w > SEG_LEN) continue;
      // não planta cobertura em cima da escada de subir/descer
      if (d.type === 'telhado' && FASE3_LADDERS.some((l) =>
        l.seg === d.seg && l.x > d.base + lx - 30 && l.x < d.base + lx + dims[kind].w + 30)) continue;
      out.push({ x: d.base + lx, ...dims[kind], kind });
    }
    if (d.type === 'telhado') {
      const plats = FASE3_PLATFORMS.filter((p) => p.seg === d.seg);
      plats.forEach((pl, i) => {
        // caixa d'água rachada de concreto numa laje (Cris,
        // 2026-12-21: substituir os blocos em cima das casas),
        // mureta baixa na outra: topo a 72px como a do chão
        if (i % 2 === 0) out.push({ x: pl.x + pl.w * 0.42, w: 150, h: 72, kind: 'caixa', y: pl.y });
        else out.push({ x: pl.x + pl.w * 0.36, w: 120, h: 72, kind: 'mureta', y: pl.y });
      });
    }
  }
  // último beco (trecho 15) = layout aprovado deslocado; arena
  // final LIMPA na marca do Prata (7580+25200), sem obstáculo na
  // frente dele, e o escombro de onde o Dente emerge à direita
  out.push(
    { x: 6420 + FINAL_OFF, w: 120, h: 72, kind: 'mureta' },
    { x: 6620 + FINAL_OFF, w: 190, h: 72, kind: 'muretaLarga' },
    { x: 6860 + FINAL_OFF, w: 190, h: 72, kind: 'pneus' },
    { x: 7080 + FINAL_OFF, w: 190, h: 72, kind: 'pneus' },
    { x: 7340 + FINAL_OFF, w: 120, h: 72, kind: 'mureta' },
    // sem cobertura no fim do beco: ali fica o PILAR de escombro
    // (Cris, 2026-12-22) atrás do qual o Dente espera escondido e
    // de onde sai andando — desenhado na frente dele em drawFase3,
    // sem hitbox de cobertura (arena da cena, não é esconderijo)
  );
  return out;
}

const WORLD_MIN = 90;
const WORLD_MAX = 21800; // mundo reduzido em 12600px (24→15 trechos)
const ROOF_Y = GROUND_Y - 148;
// Prédios desmoronados dos atiradores de telhado desprotegidos:
// só trechos 2 e 5 (redução aprovada em 2026-12-23; o do trecho
// 3 saiu junto com o capanga). Laje desenhada de bx-6 a bx+w-6,
// sem cobertura nenhuma — são os que pulam (ver roofJump). A do
// trecho 5 é mais larga p/ os DOIS desprotegidos pularem e
// pousarem sem sobreposição; a do trecho 2 fica como aprovada.
const EARLY_ROOFS = [
  { bx: 2180, w: 242 },
  { bx: 5860, w: 572 },
];

function actor(kind: Kind, x: number, feetY = GROUND_Y): Actor {
  return { kind, x, feetY, face: 1, pose: 'stand', anim: 0, muzzle: 0, flash: 0, mag: 6, reserve: 24 };
}

export interface Fase3VoiceCue {
  id: number; src: string; duration: number; volume: number; rate: number;
  channel: 'hero' | 'enemy';
}
export interface Fase3Dialogue {
  kind: Fase3TextKind; who: string; text: string; until: number;
  speakerId?: number; protectedOpening?: boolean; voice?: Fase3VoiceCue;
}
interface QueuedDialogue {
  kind: Fase3TextKind; who: string; text: string; dur: number;
  speakerId?: number; protectedOpening?: boolean; expiresAt: number;
}

export interface Fase3State {
  act: Fase3Act;
  actT: number;          // segundos no ato atual
  time: number;
  camera: { x: number; y: number }; // y = deslocamento vertical (só torre: olha p/ cima)
  shake: number;
  prata: Actor;
  jay: Actor;
  palito: Actor;
  dente: Actor;
  capanga: Actor;
  enemies: Enemy[];
  crates: Fase3Crate[]; // caixas destrutíveis do ferro-velho (trecho 9)
  tires: Fase3TireStack[]; // pilhas de pneus da Fase 1 no ferro-velho
  flyingTires: Fase3FlyingTire[]; // pneus soltos da pilha desmontada
  gameOverSel: number; // 0 reiniciar a fase · 1 menu principal
  goPrevUp: boolean; goPrevDown: boolean; // bordas da navegação do painel
  bullets: Bullet[];
  particles: Particle[];
  hp: number;
  activeHero: 'jay' | 'palito'; // quem o jogador controla no tiroteio
  mag: number; // espelho da munição do herói ativo (HUD)
  reserve: number;
  reloading: number;     // segundos restantes
  shotCooldown: number;
  shotsFired: number;
  tiroteioT: number;
  grenades: { x: number; y: number; tx: number; ty: number; t: number; dur: number; sx: number; sy: number; throwerId?: number; bomb?: boolean; dropped?: boolean }[]; // dropped = bomba deixada no chão (pavio), sem voo
  grenadeTimer: number;
  segment: number; // trecho atual do tiroteio (1–15)
  heroPrevX: number; heroVelX: number; // velocidade do herói ativo (IA reativa)
  flankWarned: boolean;  // balão de aviso do flanco já dado
  flankTimer: number;    // contagem entre o aviso e a entrada do flanco
  flankSpawned: boolean;
  invuln: number;
  dialogue: Fase3Dialogue | null;
  dialogueQueue: QueuedDialogue[];
  instruction: { text: string; until: number } | null; // balão extra de instrução (Cris, 2026-12-28)
  enemyDialogues: Fase3Dialogue[]; // gritos simultâneos, no máximo 2
  characterVoices: boolean;
  pendingVoiceCues: Fase3VoiceCue[];
  voiceCueSeq: number;
  voiceStopSeq: number; // Game para herói/capanga ao mudar (respawn/cena)
  openingSpeechShown: boolean; // fala do pastel: só no início real, nunca no respawn
  palitoGrenadeVoiceWarned: boolean; // voz do aviso de granada: 1x por entrada na fase
  swapLineBags: { jay: number[]; palito: number[] }; // sorteio sem reposição (5 frases cada)
  swapLineLast: { jay: number; palito: number };
  jayPickupVoiceHeard: { shotgun: boolean; smg: boolean }; // voz do Peguei... 1x por arma/entrada
  jayKnifeVoiceHeard: boolean; // 'Sem bala! Ainda tenho a faca' falado 1x por entrada
  mixedAmmoBoxAvailable: boolean; // caixa mista antes da cena do Dente
  objective: string;
  beatsFired: Set<string>;
  // cena automática do Dente (sem controle do jogador)
  triggerHeld: boolean;
  denteShotFired: boolean;
  // coreografia da cena final (2026-12-21): fases nomeadas e marcas
  // ancoradas onde o Prata já está — ele nunca toma a frente da Jay
  denteScene: {
    phase: 'retaguarda' | 'dente-surge' | 'provoca0' | 'provoca1' | 'provoca2' | 'avanca' | 'mira' | 'tiro' | 'falha';
    t: number;            // segundos na fase atual da cena
    prataMark: number; jayMark: number; palitoMark: number; denteMark: number;
    rearT: number;        // cadência dos tiros vindos da retaguarda
    jayShotT: number; palitoShotT: number; // cadência do fogo de cobertura
    aimT: number;         // tempo mirando (retícula treme e firma)
    // Barra de precisão do avanço (Cris, 2026-12-22): ponto
    // rolando pra lá e pra cá, zona-alvo no meio; apertar o
    // botão de atirar com o ponto no alvo acerta o Dente, fora
    // erra e ele mata o Prata, e não apertar até ele chegar
    // perto idem — morrendo consome 1 vida e volta ao duelo.
    barPos: number;       // ponto da barra, -1 (esquerda) … 1 (direita)
    barDir: 1 | -1;       // sentido do ponto
    barHalf: number;      // meia-largura da zona-alvo (fração da meia-barra)
    prevFire: boolean;    // botão de atirar no passo anterior (borda)
    failKind: 'miss' | 'timeout' | null; // como a barra falhou
    failShot: boolean;    // Dente já disparou na falha
    hitT: number;         // segundos desde o impacto no Prata (-1 = ainda não)
    impactT: number;      // segundos desde o tiro acertar o Dente (-1 = ainda não)
    fallSoundDone: boolean; // baque do corpo uma vez só, ao assentar
    prataFallSoundDone: boolean; // idem p/ o corpo do Prata na falha
    jayDryDone: boolean; palitoDryDone: boolean; // clique seco final: uma vez cada
  } | null;
  prataShots: number;    // tiros do Prata na fase (só o do Dente: deve ser 1)
  silenceT: number;
  checkpoint: string; // 'trecho<n>' (1–15) | 'dente' | 'dente-falha'
  // Vidas e checkpoints do grupo (Cris, 2026-12-23): 4 vidas
  // compartilhadas p/ a fase inteira. Morrer consome 1 e volta ao
  // último checkpoint alcançado — início da fase, entrada do
  // ferro-velho (trecho 9), entrada da ponte (trecho 11) ou cena
  // final do duelo com o Dente.
  // Tentativas no duelo = vidas com que o grupo chegou ali.
  // Zerou: game over e a fase recomeça do início com 4 vidas.
  lives: number;        // vidas restantes do grupo (começa 4)
  respawnPoint: 'inicio' | 'ferrovelho' | 'meio' | 'dente'; // último checkpoint
  checkpointNoticeT: number; // aviso discreto 'CHECKPOINT' (s restantes)
  introPage: number;     // página atual das caixas de contexto
  rngState: number;
  endStats: { shots: number; hits: number; time: number };
  hits: number;
  // Palito com cartuchos (Cris, 2026-12-22): 5 no rifle + 3
  // cartuchos de recarga (palito.reserve = cartuchos restantes,
  // 5 tiros cada = 20 no total da fase). Sem reposição no caminho
  // nem roubo de capanga: administrar até o fim. O ciclo 5/12 e a
  // troca automática ao zerar deixaram de existir — troca livre.
  companionWatchT?: number; // relógio do automático: 0,5s segue / 0,5s vigia
  companionJayMoving?: boolean; // histerese da Jay automática (passos/vigia sem frenesi)
  companionPalitoMoving?: boolean; // ciclo do Palito automático: passos / mira p/ trás
  companionPalitoCycleT?: number; // tempo na metade atual do ciclo do Palito
  aim: { x: number; y: number }; // mira do Palito (mundo)
  aimPrevPoint: { x: number; y: number } | null; // cursor na tela (p/ medir firmeza)
  aimSettle: number;     // tempo parado mirando (tremida firma)
  // Posse da mira (Cris, 2026-12-21): a mira manual (mouse mexido,
  // analógico direito, direcional de mira do celular) só manda
  // quando o jogador realmente mira. Sem mirar, o tiro sai p/ a
  // FRENTE dele (direção que está indo/virado) — nunca p/ a
  // retaguarda por causa de cursor parado atrás na tela.
  aimManual: boolean;    // mira manual assumida pelo jogador
  aimWalkT: number;      // andando sem mexer na mira: realinha p/ frente
  advanceDir: 1 | -1;    // sentido do avanço (retaguarda = oposto)
  ammoFloats: { x: number; y: number; t: number; label?: string; color?: string }[]; // '+8 balas' subindo na coleta; '-2 HP' do sniper
  ammoHintShown: boolean; // balão da primeira munição caída já dado
  // Faca arremessável da Jay (Cris, 2026-12-22): UMA só, alcance
  // médio (~460px, não vai ao fim da tela), mata na hora quem
  // estiver exposto na linha, cobertura bloqueia como o tiro dela.
  // Acertou: cravada no corpo brilhando igual ao drop de munição;
  // errou: cravada em chão/parede/laje brilhando igual. Só joga de
  // novo depois de recolher passando a Jay por cima (controlada ou
  // automática; Palito/Prata não recolhem). Avançar de trecho ou
  // renascer no checkpoint devolve a faca à mão — sem trava.
  knife: {
    state: 'ready' | 'flying' | 'falling' | 'stuck';
    x: number; y: number; vx: number; vy: number;
    angle: number; dist: number; // ângulo de giro / distância voada
    ox: number; oy: number;      // origem do arremesso (cobertura dela não bloqueia)
    enemyId: number;             // corpo onde cravou (-1 = superfície)
    arc?: boolean;
    straight?: boolean; // disparada reta pelo botão de tiro (sem munição)               // jogada p/ cima/diagonal: volta em parábola
    ignoreEnemy?: number;        // corpo ferido que a faca ignora caindo (não reacerta)
    silentSurfaceHit?: boolean;  // já soou no corpo; pouso seguinte não repete impacto
    aimDist?: number;            // distância mão→retícula no arremesso (ponto de força máxima)
    elev?: number;               // elevação inicial do arremesso (graus acima da horizontal)
    relX: number; relY: number;  // posição relativa ao corpo (acompanha a queda)
  };
  knifeAim: { x: number; y: number; show: boolean; alpha: number }; // retícula limitada ao alcance
  knifeMouseIdle: number; // s desde o último movimento do mouse (∞ = nunca mexeu)
  knifeThrowDir: { x: number; y: number; dist?: number } | null;    // direção guardada até soltar a faca
  knifeHintShown: boolean; // balão de ensino da faca já dado
  shotgunHintShown: boolean; // balão de ensino da 12 caída já dado
  smgHintShown: boolean;     // balão de ensino da metralhadora caída já dado
  // Arma que a Jay LARGOU ao trocar (Cris, 2026-12-22): com a 12
  // pegando a metralhadora, a 12 fica no chão onde ela está, com
  // as balas restantes, piscando com a plaquinha, pegável depois
  // com ↓ — e vice-versa. Guarda a munição exata, não ressorteia
  // nem soma sozinha; some ao avançar de trecho/respawn, como os
  // drops dos corpos. needRelease: só pega de novo depois de
  // soltar o ↓ (senão o ↓ segurado trocaria de volta na hora).
  jayWeaponDrops: {
    kind: 'shotgun' | 'smg'; x: number; feetY: number;
    ammo: number; face: 1 | -1; id: number; needRelease?: boolean;
  }[];
  sniperKilled: boolean; // sniper da torre derrubado NESTA tentativa (respawn na ponte restaura)
  sniperAmmoCollected?: boolean; // legado: caixa do sniper volta a cada morte dele (Cris, 2026-12-25)
  // caixa de munição do sniper morto (Cris, 2026-12-22): fica
  // piscando onde ele caiu, com mensagem que é munição p/ o
  // Palito; ele passando por cima pega e recarrega os 3
  // cartuchos de 5. Persiste no estado: respawn antes de coletar
  // mantém a caixa lá, depois de coletar não duplica.
  sniperAmmoBox: { x: number; y: number } | null;
  // Kit de primeiros socorros do checkpoint da ponte (Cris,
  // 2026-12-23): cruz vermelha no chão na entrada da ponte;
  // encostar com o ativo enche os blocos da Jay E do Palito.
  // Some ao usar; volta no respawn no meio (tentativa nova,
  // como os inimigos do trecho). Só neste checkpoint.
  medkitAvailable: boolean;
  // Rajadas da metralhadora da Jay em voo (dano dividido 3+3):
  // first = inimigo que tomou o 1 dano das 3 primeiras balas,
  // second = o de trás que tomou o 1 dano das 3 que atravessam.
  jaySmgBurstSeq: number;
  jaySmgBursts: Record<number, { first: number; second: number }>;
  sniperHintShown: boolean; // aviso da primeira mira do sniper já dado
  knifeFloat: { x: number; y: number; t: number } | null; // 'FACA ✓' na coleta
  companionShotT?: number; // cadência do tiro de retaguarda do companheiro
  companionHintShown?: boolean; // balão da primeira cobertura automática já dado
  checkpointAmmo?: { jayMag: number; jayReserve: number; palitoMag: number; palitoReserve: number };
  companionShelterT?: number; // tempo sem fogo perto do companheiro (abrigo)
  heroTrail: { x: number; y: number; climb: boolean }[]; // trilha do ativo p/ o companheiro
}

function rng(s: Fase3State): number {
  // mulberry32 — determinístico p/ simulação reproduzível
  s.rngState = (s.rngState + 0x6d2b79f5) | 0;
  let t = s.rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// Tabela de HP dos capangas (Cris, 2026-12-22): a Jay mata com 2
// tiros em todos — chão/finais eram 3 e viraram 2 p/ a fase longa
// ficar mais dinâmica; telhado/flanco já eram 2 e ficam 2 (não 1).
// Palito segue matando com 1.
function makeEnemy(
  id: number, x: number, hp: number, roof = false,
  role: Enemy['role'] = 'static', advanceTo = x, feetY?: number,
): Enemy {
  return {
    ...actor('inimigo', x, feetY ?? (roof ? ROOF_Y : GROUND_Y)),
    weapon: (id % 3) as 0 | 1 | 2, // alterna escopeta/pistola/submetralhadora
    face: roof ? -1 : (role === 'flank' ? 1 : -1), pose: 'crouch', id,
    hp: Math.min(hp, 2), roof, roofBorn: roof,
    phase: 'hide', timer: 1 + (id % 9) * 0.37, entered: true, role, advanceTo,
    aiMode: 'normal', reactT: 0, reactCd: 0, retreatTo: x,
    knifeT: 0, knifeCd: 0, knifeDir: -1,
  };
}

// Sniper inimigo da metade da fase (Cris, 2026-12-22): UM só, atrás
// da caixa d'água da torre do trecho 11 (depois da ponte de
// madeira; atrás da caixa a pedido do Cris em 2026-12-23), sprite próprio
// aprovado (balaclava vermelha, rifle longo com luneta — lê diferente
// do Palito de longe). Matando ele, cai a CAIXA DE MUNIÇÃO dele
// piscando onde ele caiu (Cris, 2026-12-22): o Palito passando
// por cima pega e recarrega os 3 cartuchos de 5 (volta a 5 no
// rifle + 3 cartuchos) — é a única reposição dele na fase. Justo e legível: ajoelhado vigiando, deita e MIRA por
// 1,1s com brilho da luneta + linha de mira antes de atirar; tiro
// de 2 de dano (Cris, 2026-12-23) e desviável — abaixar atrás de cobertura
// protege, rolar durante o aviso/voo desvia. Escondido atrás da
// caixa, tiro da Jay não acerta (a caixa é a cobertura dele):
// ele só fica exposto na janela de mira/recuo p/ a diagonal/cima
// da Jay, e o rifle do Palito atravessa a caixa como atravessa
// cobertura (regra aprovada). HP como os outros
// capangas: 2 tiros da Jay, 1 do Palito, faca como nos outros.
export const SNIPER_SEG = 11;
export const SNIPER_AIM_TIME = 1.1;   // aviso de mira antes do tiro
export const SNIPER_CYCLE = 1.5;      // vigia ajoelhado entre tiros
export const SNIPER_DAMAGE = 2; // Cris, 2026-12-23: 'o tiro do sniper inimigo deve tirar 2 de dano' = 2 BLOCOS
// HP EM BLOCOS INTEIROS (Cris, 2026-12-23): 'antes cada bloco era
// um dano e pronto, como nas outras fases; deve voltar a ser
// assim' — sem bloco fracionado nem número tipo 98/100 (o
// fracionamento da rodada anterior ele NÃO pediu). Jay e Palito
// têm 5 blocos cada, como o HUD sempre mostrou. Conversão das
// fontes de dano (antes, em pontos de 100 -> agora, em blocos):
// tiro comum de capanga 10 -> 1 bloco; rajada inimiga 4/bala ->
// 1 bloco por rajada (invencibilidade padrão de 0,55s cobre a
// rajada de ~0,45s); sniper 2 -> 2 blocos (o '2 de dano' dele);
// granada 26 -> 2 blocos; facada ao atravessar 50 (metade) ->
// 2 blocos; fôlego de trecho 70/100 -> 4 blocos (3,5 arredondado).
export const HERO_MAX_HP = 5;        // blocos de HP de Jay/Palito
export const HERO_SEGMENT_FLOOR = 4; // fôlego mínimo ao avançar de trecho
export const COMMON_BULLET_DAMAGE = 1; // tiro comum de capanga: 1 bloco
export const GRENADE_DAMAGE = 2;       // explosão: 2 blocos
export const GRENADE_BLAST_RADIUS = 95; // mesmo raio do dano e do marcador (rx≈92)
export const SNIPER_RANGE = 1180;

// Submetralhadora em RAJADA (Cris, 2026-12-22): 'os inimigos de
// sub metralhadores devem ter tiro de metralhadora, as balas
// devem sair sequenciais, talvez uma sequencia de 6 tiros
// juntos'. 6 balas a cada 0,09s (rajada de ~0,45s) com leve
// espalhamento e chance por bala menor que a do tiro único
// (0,28 exposto em pé contra 0,48). HP em blocos (2026-12-23):
// a rajada tira 1 bloco no total — a invencibilidade padrão de
// 0,55s após o acerto cobre o resto da sequência; atrás de cobertura a chance é 0 como
// sempre e rolando cai p/ 0,08/bala. Depois da rajada, pausa
// maior escondido (recarregando) antes de mirar de novo.
export const SMG_BURST_SHOTS = 6;
export const SMG_BURST_INTERVAL = 0.09;
export const SMG_BULLET_DAMAGE = 1; // 1 bloco (a rajada inteira fere uma vez: ver invencibilidade)
export const SMG_BURST_PAUSE = 1.9; // + rng*0.7 escondido após a rajada
function makeSniper(x: number, feetY: number): Enemy {
  const e = makeEnemy(139, x, 2, true, 'static', x, feetY);
  e.sniper = true;
  e.weapon = 2; // sem drop de pistola/12: a recompensa é a munição do Palito
  e.pose = 'crouch'; // ajoelhado vigiando (quadro 2 da folha aprovada)
  e.face = -1;
  e.phase = 'hide';
  e.timer = SNIPER_CYCLE;
  e.recoilT = 0;
  return e;
}
// Retângulo de acerto do inimigo: capanga comum 52px de largura;
// sniper reescalado p/ o tamanho do elenco (Cris, 2026-12-22:
// 'ta um gigante com um rifle girante... deve ficar do tamanho
// dos outros com o rifle menor') — folha v2 a 78%: deitado
// 122×50, ajoelhado 70×88 (altura de agachado), hitbox casando
// com o desenho novo.
// Sniper exposto = mirando ou no recuo, aparecendo atrás da caixa
// (cabeça/rifle p/ fora). Escondido ajoelhado, a caixa cobre o
// corpo inteiro: Jay não acerta nem a retícula assenta nele.
export function sniperExposed(e: Enemy): boolean {
  return !!e.sniper && e.phase !== 'dead'
    && (e.phase === 'aim' || (e.recoilT ?? 0) > 0);
}
export function enemyHitRect(e: Enemy): { x: number; y: number; w: number; h: number } {
  if (e.sniper) {
    // exposto deitado: só a parte que aparece atrás da caixa
    // (cabeça/tronco/rifle); escondido: corpo ajoelhado inteiro
    // (alvo do Palito, que atravessa a caixa)
    return e.pose === 'prone'
      ? { x: e.x - 72, y: e.feetY - 56, w: 122, h: 56 }
      : { x: e.x - 35, y: e.feetY - 88, w: 70, h: 88 };
  }
  const top = e.feetY - (e.pose === 'crouch' ? 88 : e.pose === 'aim' || e.pose === 'aimDown' ? 118 : 112);
  return { x: e.x - 26, y: top, w: 52, h: e.feetY - top };
}

// Munição FINITA da Jay (Cris, 2026-12-22): começa 12/24 (pente
// PADRÃO de 12 balas + 2 recargas próprias; recarga enche 12),
// sem reposição por trecho nem reserva de emergência — o resto
// ela pega dos capangas de PISTOLA mortos pelo caminho: +8 por
// corpo (Cris, 2026-12-23: 'agora que temos mais opções de
// armas, o pente que jay pega da pistola pelo caminho pode
// voltar a ser de 8 balas ao invez de 12' + esclarecimento
// 'por padrão jay tem 12 balas. 8 é o que ela pega pelo
// caminho' — pente=12, drop=+8). Brilho na pistola caída,
// coleta ao passar por cima, sempre, travando no teto de
// reserva 36 (não exige caber inteiro, senão ela passa por
// cima e não pega, parecendo bug); só com a reserva já em 36 o
// drop fica brilhando no chão p/ ela voltar depois de gastar.
export const JAY_AMMO_DROP = 5; // Cris, 2026-12-25: +5 (arma agora cai de qualquer capanga)
// DROP ALEATÓRIO (Cris, 2026-12-23): 'vamos mudar pra nem todo
// capanga deixar armas. faça um sistema random/aleatório que
// alguns deixam e outros não. pra não ficar tão fácil.' Sorteio
// por morte, sem padrão por posição: metade dos capangas de
// TELHADO de escopeta/submetralhadora deixa a arma pegável —
// capanga de chão nunca (Cris, 2026-12-23, item 1) — e a soma direta
// na mão da Jay segue o MESMO sorteio, senão o atalho furava o
// sistema); a munição do capanga de pistola cai em 65% — taxa
// maior que a da arma porque ela é a reposição da munição
// finita aprovada. Com o drop de volta a +8 (2026-12-23): a
// fase de 15 trechos tem 21 capangas de pistola em 56 capangas
// (~13,7 drops esperados = +109 balas potenciais se matar todos).
// Auditoria 2026-12-24: Jay sozinha perfeita (2 tiros/capanga)
// precisa de 10/21 drops (P insuficiente ~3,1%); com Palito,
// faca, 12/metralhadora dos telhados e companheiro de retaguarda
// a economia fecha folgada, sem softlock mesmo com zero drop.
// Teto de reserva 36 e respawn 12/12 seguem.
// A caixa de munição do sniper p/ o
// Palito segue GARANTIDA: é a reposição única dele, aprovada.
export const WEAPON_DROP_CHANCE = 0.5; // 12/metralhadora pegável ou soma na mão
export const AMMO_DROP_CHANCE = 0.65;  // pistola caída +5 (reposição da munição finita)
export const JAY_RESERVE_CAP = 36;

// Faca da Jay (Cris, 2026-12-22): alcance médio, voo girando com
// tempo de viagem (não hitscan), nasce na mão dela.
export const KNIFE_RANGE = 460;
const KNIFE_SPEED = 820; // px/s — ~0,56s até o limite do alcance
const KNIFE_THROW_TIME = 0.45; // animação inteira (4 quadros da Fase 2)
const KNIFE_RELEASE_AT = 0.25; // throwT restante em que a faca sai da mão
// Retícula da faca só com o mouse mexendo (Cris, 2026-12-22):
// visível por 2,2s após o último movimento e some num fade de
// 0,3s (total ~2,5s parado). Só a mira da faca com mouse: a
// retícula da pistola, a mira do Palito, celular e controle
// não mudam.
export const KNIFE_MOUSE_IDLE = 2.5;
const KNIFE_MOUSE_FADE = 0.3;
export function knifeMouseAlpha(idle: number): number {
  if (!Number.isFinite(idle) || idle >= KNIFE_MOUSE_IDLE) return 0;
  if (idle <= KNIFE_MOUSE_IDLE - KNIFE_MOUSE_FADE) return 1;
  return (KNIFE_MOUSE_IDLE - idle) / KNIFE_MOUSE_FADE;
}

export function createFase3State(skipIntro = false, characterVoices = true): Fase3State {
  const s: Fase3State = {
    act: 'intro', actT: 0, time: 0,
    camera: { x: 150, y: 0 }, shake: 0,
    prata: actor('prata', 565), jay: actor('jay', 445), palito: actor('palito', 280),
    dente: actor('dente', 980), capanga: { ...actor('capanga', 905), weapon: 0 as const },
    enemies: [], crates: makeCrates(), tires: makeTires(), flyingTires: [], gameOverSel: 0, goPrevUp: false, goPrevDown: false, bullets: [], particles: [],
    hp: HERO_MAX_HP, activeHero: 'jay', mag: 12, reserve: 24, reloading: 0, shotCooldown: 0,
    shotsFired: 0, tiroteioT: 0,
    grenades: [], grenadeTimer: 10,
    segment: 1, flankWarned: false, flankTimer: 0, flankSpawned: false,
    invuln: 0, dialogue: null, dialogueQueue: [], enemyDialogues: [], characterVoices: true, instruction: null,
    pendingVoiceCues: [], voiceCueSeq: 0, voiceStopSeq: 0, openingSpeechShown: false, palitoGrenadeVoiceWarned: false,
    swapLineBags: { jay: [], palito: [] }, swapLineLast: { jay: -1, palito: -1 },
    jayPickupVoiceHeard: { shotgun: false, smg: false }, jayKnifeVoiceHeard: false, mixedAmmoBoxAvailable: false,
    objective: '', beatsFired: new Set(),
    triggerHeld: false, denteShotFired: false, denteScene: null, prataShots: 0,
    silenceT: 0, checkpoint: 'trecho1', lives: 4, respawnPoint: 'inicio', checkpointNoticeT: 0,
    rngState: 1234567, heroPrevX: 445, heroVelX: 0,
    endStats: { shots: 0, hits: 0, time: 0 }, hits: 0,
    introPage: 0,
    aim: { x: 800, y: GROUND_Y - 86 }, aimPrevPoint: null, aimSettle: 0, aimManual: false, aimWalkT: 0, advanceDir: 1,
    ammoFloats: [], ammoHintShown: false,
    knife: {
      state: 'ready', x: 445, y: GROUND_Y - 92, vx: 0, vy: 0,
      angle: 0, dist: 0, ox: 445, oy: GROUND_Y - 92, enemyId: -1, relX: 0, relY: 0,
    },
    knifeAim: { x: 0, y: 0, show: false, alpha: 0 },
    knifeMouseIdle: Infinity,
    knifeThrowDir: null, knifeHintShown: false, knifeFloat: null, shotgunHintShown: false, smgHintShown: false, jayWeaponDrops: [],
    sniperKilled: false, sniperAmmoCollected: false, sniperHintShown: false, sniperAmmoBox: null,
    medkitAvailable: true, jaySmgBurstSeq: 0, jaySmgBursts: {},
    heroTrail: [],
  };
  s.dente.face = -1; s.capanga.face = -1;
  s.jay.mag = 12; s.jay.reserve = 24; s.jay.hp = HERO_MAX_HP; s.jay.invulnT = 0; s.jay.reloadT = 0; s.jay.shotgun = 0; s.jay.shotgunT = 0;
  s.jay.smg = 0; s.jay.smgT = 0; s.jay.smgBurstLeft = 0; s.jay.smgBurstT = 0;
  s.palito.mag = 5; s.palito.reserve = 3; // 3 cartuchos (Cris, 2026-12-22)
  s.palito.hp = HERO_MAX_HP; s.palito.invulnT = 0; s.palito.reloadT = 0;
  // nasce já montado no tiroteio (posições de cobertura); as caixas de
  // contexto rodam por cima e, ao terminar, o tiroteio começa direto
  s.characterVoices = characterVoices;
  setupTiroteio(s, true);
  snapshotCheckpointAmmo(s); // foto do início da fase
  if (!skipIntro) { setAct(s, 'intro'); s.introPage = 0; }
  else startOpeningSpeech(s);
  return s;
}

function clearDialogues(s: Fase3State, stopVoices = true): void {
  s.dialogue = null;
  s.dialogueQueue = [];
  s.enemyDialogues = [];
  s.pendingVoiceCues = [];
  if (stopVoices) s.voiceStopSeq += 1;
}

function startDialogue(
  s: Fase3State, who: string, text: string, dur: number,
  kind: Fase3TextKind, speakerId?: number, protectedOpening = false,
): void {
  // Aviso de granada do Palito (Cris, 2026-12-25): a VOZ toca só
  // na primeira vez da entrada na fase — repetir a cada bomba
  // fica mecânico. O balão escrito continua em toda ocorrência.
  // Respawn/checkpoint não rearma (mesmo estado); entrar de novo
  // na fase cria estado novo e rearma. Com vozes desligadas não
  // consome: ligar depois ainda ouve o primeiro aviso falado.
  const palitoGrenadeWarning = who === 'Palito' && text === 'GRANADA! Sai daí, Jay!';
  const jayPickupKind = who === 'Jay' && text.startsWith('Ele deixou a 12') ? 'shotgun'
    : who === 'Jay' && text.startsWith('Ele deixou a metralhadora') ? 'smg' : null;
  const jayKnifeLine = who === 'Jay'
    && text === 'Sem bala! Ainda tenho a faca — e a dos de pistola serve!';
  const clip = kind !== 'fala' || who === 'Dente'
      || (palitoGrenadeWarning && s.palitoGrenadeVoiceWarned)
      || (jayPickupKind !== null && s.jayPickupVoiceHeard[jayPickupKind])
      || (jayKnifeLine && s.jayKnifeVoiceHeard) ? undefined
    : who === 'Capanga' && speakerId !== undefined
      ? capangaVoiceClip(text, speakerId)
      : heroVoiceClip(who, text);
  const voices = s.characterVoices && !!clip;
  if (palitoGrenadeWarning && voices) s.palitoGrenadeVoiceWarned = true;
  if (jayPickupKind !== null && voices) s.jayPickupVoiceHeard[jayPickupKind] = true;
  if (jayKnifeLine && voices) s.jayKnifeVoiceHeard = true;
  const shownDur = voices ? Math.max(dur, clip.duration + 0.3) : dur;
  let voice: Fase3VoiceCue | undefined;
  if (voices && clip) {
    const enemy = who === 'Capanga'
      ? s.enemies.find((e) => e.id === speakerId) : undefined;
    const dist = enemy ? Math.abs(enemy.x - activeActor(s).x) : 0;
    voice = {
      id: ++s.voiceCueSeq, src: clip.src, duration: clip.duration,
      channel: who === 'Capanga' ? 'enemy' : 'hero',
      volume: who === 'Capanga'
        ? Math.max(0.30, Math.min(0.88, 0.88 - dist / 1400))
        : 0.95,
      rate: who === 'Capanga' && speakerId !== undefined
        ? 0.97 + (Math.abs(speakerId) % 3) * 0.03 : 1,
    };
    s.pendingVoiceCues.push(voice);
  }
  const dialogue: Fase3Dialogue = {
    kind, who, text, until: s.time + shownDur, speakerId, protectedOpening, voice,
  };
  if (who === 'Capanga') s.enemyDialogues.push(dialogue);
  else s.dialogue = dialogue;
}

function say(s: Fase3State, who: string, text: string, dur = 3.2,
  kind: Fase3TextKind = 'fala', speakerId?: number,
  protectedOpening = false): void {
  // Capanga tem canal próprio: até 2 gritos simultâneos, sem fila
  // atrasada virando eco e sem apagar a fala dos heróis.
  if (who === 'Capanga') {
    if (s.dialogue?.protectedOpening) return;
    if (s.enemyDialogues.length >= 2) return;
    if (s.enemyDialogues.some((d) => d.speakerId === speakerId)) return;
    startDialogue(s, who, text, dur, kind, speakerId, protectedOpening);
    return;
  }
  // Heróis/comentário/Dente: uma voz por vez. Fala nova espera na
  // fila (sem sobrepor nem cortar a atual); item velho expira p/
  // não virar eco fora de hora. Dente é dono da cena e entra direto.
  if (s.dialogue && who !== 'Dente' && !protectedOpening) {
    if (s.dialogue.who === who && s.dialogue.text === text) return;
    if (s.dialogueQueue.some((q) => q.who === who && q.text === text)) return;
    const urgent = text.startsWith('GRANADA!') || text.startsWith('BOMBA!');
    // Aviso urgente não espera a fila: com uma fala de troca na
    // tela, o "BOMBA!" só aparecia depois da explosão (pavio de
    // 1,8s). Ele fura a fila e entra na hora, exceto sobre a
    // abertura protegida (pastel) ou fala do Dente.
    if (urgent && !s.dialogue.protectedOpening && s.dialogue.who !== 'Dente') {
      startDialogue(s, who, text, dur, kind, speakerId, protectedOpening);
      return;
    }
    if (s.dialogueQueue.length >= 3) return;
    s.dialogueQueue.push({
      kind, who, text, dur, speakerId, protectedOpening,
      expiresAt: s.time + (urgent ? 2.2 : 7),
    });
    return;
  }
  startDialogue(s, who, text, dur, kind, speakerId, protectedOpening);
}

// Abertura do capítulo 5 no livro (Cris, 2026-12-25): Palito
// deitado com o rifle solta a fala do pastel logo que o tiroteio
// começa; a Jay responde em seguida com a ordem já aprovada.
// FALA narrável depois, balão junto de quem fala. Só no início
// real da fase (fim/pulo da abertura ou atalho ao trecho 1):
// respawn/checkpoint monta o trecho sem chamar isto.
export const PALITO_PASTEL_LINE = 'Alguém me lembra por que eu não virei vendedor de pastel?!';
export const PALITO_PASTEL_DURATION = 3.8;
export const OPENING_JAY_LINE = 'Prata, fica atrás de mim e não levanta! Palito, retaguarda!';
export const OPENING_JAY_DURATION = 3.4;
function startOpeningSpeech(s: Fase3State): void {
  if (s.openingSpeechShown) return;
  s.openingSpeechShown = true;
  s.dialogueQueue = [{
    kind: 'fala', who: 'Jay', text: OPENING_JAY_LINE,
    dur: OPENING_JAY_DURATION, protectedOpening: true,
    expiresAt: s.time + 30,
  }];
  say(s, 'Palito', PALITO_PASTEL_LINE, PALITO_PASTEL_DURATION, 'fala', undefined, true);
}
function comment(s: Fase3State, who: string, text: string, dur = 3.2): void {
  say(s, who, text, dur, 'comentario');
}

// Dica de comando NUNCA na boca do personagem (Cris, 2026-12-28):
// balão extra de instrução, canal próprio no topo, sem voz e sem
// esperar a fila de falas — aparece junto da fala que o motiva.
function instruct(s: Fase3State, text: string, dur = 3.6): void {
  s.instruction = { text, until: s.time + dur };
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
  extra?: Partial<Bullet>,
): void {
  s.bullets.push({ x: sx, y: sy, tx, ty, speed: 950, from, enemyId, hitPlayer, ...extra });
}

// Boca da arma de um ator (origem medida do clarão/projétil)
function muzzleOf(a: Actor): { x: number; y: number } {
  // Origem medida nos sprites de exibição: pistola do Prata/Jay ~52px à
  // frente e 92px acima dos pés; rifle deitado do Palito ~70px à frente.
  // Palito (folhas próprias, proporção adulta/caricatura do Prata/Jay):
  // ponta do cano medida nos sprites — deitado +88px/30px acima dos
  // pés; em pé mirando +72px/87px (cabeça ampliada p/ casar com a Jay).
  // folha v3 (Cris, 2026-12-23): rifle inclinado p/ baixo a 16°,
  // ponta do cano medida na folha nova (+92, 10 acima dos pés)
  if ((a as Enemy).sniper) return { x: a.x + a.face * 92, y: a.feetY - 10 };
  if (a.pose === 'prone') return { x: a.x + a.face * 88, y: a.feetY - 30 };
  if (a.kind === 'palito') {
    // automático abaixado atrás de cobertura: clarão na altura do
    // rifle agachado, legível (Cris, 2026-12-25)
    return a.pose === 'aimCrouch' || a.pose === 'crouch'
      ? { x: a.x + a.face * 62, y: a.feetY - 64 }
      : { x: a.x + a.face * 72, y: a.feetY - 87 };
  }
  // Jay Metal Slug: ponta do cano medida em cada folha nova, já com
  // as pernas encurtadas p/ casar com a Jay antiga (exibição 190×158,
  // pés na base) — corrida +51/77, cima +23/138, diagonal +43/127,
  // abaixada +58/65, pulo +65/90, pulo cima +38/131, pulo baixo +54/33
  // (folhas de pulo subidas 24px na arte c/ ponta da bota reconstruída:
  // o sprite cortava reto na borda inferior — Cris, 2026-12-19)
  if (a.kind === 'jay') {
    // com a 12 na mão (folhas aprovadas): cano mais longo que a
    // pistola em pé/abaixada; cima/diagonal/pulo seguem as folhas
    // aprovadas de sempre
    if ((a.shotgun ?? 0) > 0 && (a.pose === 'aim' || a.pose === 'aimCrouch'
      || a.pose === 'crouchShoot' || a.pose === 'runShoot' || a.pose === 'run'
      || a.pose === 'stand' || a.pose === 'crouch')) {
      const crouchM = a.pose === 'aimCrouch' || a.pose === 'crouchShoot' || a.pose === 'crouch';
      return { x: a.x + a.face * 62, y: a.feetY - (crouchM ? 68 : 92) };
    }
    // com a metralhadora na mão (folhas aprovadas 2026-12-22):
    // arma curta de 68px — boca medida na folha em pé (+52/95) e
    // abaixada (+58/72); cima/diagonal/pulo seguem as folhas de sempre
    if ((a.smg ?? 0) > 0 && (a.pose === 'aim' || a.pose === 'aimCrouch'
      || a.pose === 'crouchShoot' || a.pose === 'runShoot' || a.pose === 'run'
      || a.pose === 'stand' || a.pose === 'crouch')) {
      const crouchM = a.pose === 'aimCrouch' || a.pose === 'crouchShoot' || a.pose === 'crouch';
      return { x: a.x + a.face * (crouchM ? 58 : 52), y: a.feetY - (crouchM ? 72 : 95) };
    }
    const m = a.pose === 'aimUp' ? { dx: 23, dy: 138 }
      : a.pose === 'aimDiag' ? { dx: 43, dy: 127 }
      : a.pose === 'crouchShoot' ? { dx: 58, dy: 65 }
      : a.pose === 'jumpShoot' ? { dx: 65, dy: 90 }
      : a.pose === 'jumpUp' ? { dx: 38, dy: 131 }
      : a.pose === 'jumpDown' ? { dx: 54, dy: 33 }
      : a.pose === 'runShoot' ? { dx: 51, dy: 77 }
      : null;
    if (m) return { x: a.x + a.face * m.dx, y: a.feetY - m.dy };
  }
  // capangas (folhas próprias): ponta medida de cada cano na pose de
  // mira — escopeta +65/92, pistola +44/92, submetralhadora +62/90
  if (a.kind === 'inimigo' || a.kind === 'capanga') {
    // no pulo (folha nova da ponte) o cano fica um pouco mais
    // baixo/perto: ponta medida no quadro de subida/ápice
    // telhado atirando p/ baixo (folhas novas, cano girado 34°):
    // ponta medida na folha girada — mira escopeta +59/56, pistola
    // +41/68, submetralhadora +54/54; no pulo lateral +54/48,
    // +38/59, +49/47. A bala e o clarão nascem na ponta inclinada.
    const m = a.pose === 'aimDown'
      ? (a.weapon === 1 ? { dx: 41, dy: 68 }
        : a.weapon === 2 ? { dx: 54, dy: 54 }
        : { dx: 59, dy: 56 })
      : a.pose === 'jumpDown'
      ? (a.weapon === 1 ? { dx: 38, dy: 59 }
        : a.weapon === 2 ? { dx: 49, dy: 47 }
        : { dx: 54, dy: 48 })
      : a.pose === 'jump'
      ? (a.weapon === 1 ? { dx: 40, dy: 83 }
        : a.weapon === 2 ? { dx: 56, dy: 83 }
        : { dx: 59, dy: 83 })
      : a.weapon === 1 ? { dx: 44, dy: 92 }
      : a.weapon === 2 ? { dx: 62, dy: 90 }
      : { dx: 65, dy: 92 };
    return { x: a.x + a.face * m.dx, y: a.feetY - m.dy };
  }
  // Dente (folhas próprias): ponta da pistola medida na pose de mira
  // +54px/87px acima dos pés; agachado +30px/56px.
  if (a.kind === 'dente') {
    return a.pose === 'crouch' || a.pose === 'aimCrouch'
      ? { x: a.x + a.face * 30, y: a.feetY - 56 }
      : { x: a.x + a.face * 54, y: a.feetY - 87 };
  }
  // Prata apontando na cena do Dente (folha aprovada 2026-12-22):
  // ponta do cano medida no quadro de mira, com o tronco ancorado
  // na posição física (ver drawActor) — +48px/91px acima dos pés.
  if (a.kind === 'prata' && a.pose === 'aim') {
    return { x: a.x + a.face * 48, y: a.feetY - 91 };
  }
  // Prata em pé mirando: sprite ancorado 11px acima (pés na linha do
  // chão, ver drawActor) — a pistola sobe junto. Agachado segue 72.
  const h = a.pose === 'crouch' || a.pose === 'aimCrouch' ? 72
    : a.kind === 'prata' ? 95 : 84;
  return { x: a.x + a.face * 54, y: a.feetY - h };
}
function chestOf(a: Actor): { x: number; y: number } {
  const h = a.pose === 'prone' ? 22
    : a.pose === 'crouch' || a.pose === 'aimCrouch' || a.pose === 'crouchShoot' ? 68 : 86;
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
// Tiroteio em 6 trechos, com checkpoint no início de cada um. Os
// inimigos de cada trecho nascem fora da câmera (à frente, nas ruínas)
// e nunca na cara do jogador.
type Seg = number;
function spawnTrecho(s: Fase3State, seg: Seg): void {
  s.jayWeaponDrops = []; // arma largada some com os drops do trecho
  // atalho direto ao trecho 10 cai na segunda metade da arena do
  // ferro-velho (no fluxo normal o 9 avança direto p/ o 11)
  if (seg === SCRAP_SEG + 1) { spawnGenerated(s, SCRAP_SEG); return; }
  if (seg >= 6 && seg <= 14) { spawnGenerated(s, seg); return; }
  if (seg === 15) {
    // último beco aprovado, deslocado p/ o fim do mundo 4x
    s.enemies = [
      makeEnemy(241, 7355 + FINAL_OFF, 3, false, 'advance', 7035 + FINAL_OFF),
      makeEnemy(242, 7755 + FINAL_OFF, 3, false, 'advance', 7400 + FINAL_OFF),
    ];
    return;
  }
  if (seg === 1) {
    s.enemies = [
      makeEnemy(1, 1210, 3),
      makeEnemy(2, 1445, 3, false, 'advance', 1335),
    ];
  } else if (seg === 2) {
    s.enemies = [
      // atirador no telhado do prédio desmoronado: a Jay resolve
      // na diagonal de qualquer distância, ou passa sob fogo
      makeEnemy(8, 2280, 2, true),
      // capangas avançando de cobertura em cobertura
      makeEnemy(3, 2160, 3, false, 'advance', 1995),
      makeEnemy(4, 2385, 3, false, 'advance', 2215),
      // granadeiro: avança até o fundo das ruínas e joga de lá
      makeEnemy(5, 2545, 3, false, 'advance', 2355),
    ];
  } else if (seg === 3) {
    // só chão/flanco: o desprotegido da laje saiu na redução
    // aprovada (2026-12-23), junto com o prédio dele
    s.enemies = [
      makeEnemy(11, 3155, 3, false, 'advance', 2995), // nasce fora da câmera no avanço p/ o trecho
      makeEnemy(13, 3525, 3, false, 'advance', 3445),
    ];
  } else if (seg === 4) {
    // ruínas profundas: avanço de cobertura em cobertura + granadeiro
    // no fundo (sem telhado — a variação deste trecho é a pressão
    // terrestre com granada)
    s.enemies = [
      makeEnemy(16, 4895, 3, false, 'advance', 4615),
      makeEnemy(17, 5115, 3, false, 'advance', 4835),
      makeEnemy(18, 5335, 3, false, 'advance', 5055),
    ];
  } else if (seg === 5) {
    // só laje (redução aprovada em 2026-12-23): DOIS desprotegidos
    // na laje larga do prédio desmoronado, nenhum no chão. Nascem
    // espaçados p/ pularem/pousarem sem sobreposição quebrada.
    s.enemies = [
      makeEnemy(20, 5985, 2, true),
      makeEnemy(22, 6315, 2, true),
    ];
  }
}

// Inimigos dos trechos novos: nascem à frente, fora da câmera
// (≥700px do ponto de entrada), composição variando por tipo —
// telhado tem capanga nas lajes + rua embaixo; granada/flanco/beco
// avançam de cobertura em cobertura. Arma varia pelo id (a
// personalidade da IA vem da arma).
function spawnGenerated(s: Fase3State, seg: number): void {
  const d = segmentDef(seg)!;
  const B = d.base;
  if (seg === SNIPER_SEG) {
    // Ponte + torre (Cris, 2026-12-23): ponte dobrada (1600px)
    // com 6 capangas do Dente AGRESSIVOS nela (2 de cada arma
    // pelo id — pistola/submetralhadora/escopeta, HP 2 como os
    // outros, drops de sempre), sem cobertura p/ nenhum lado;
    // a IA deles é própria (correm, abaixam, pulam desviando,
    // atiram no ar e jogam mais bombas — ver updateBridgeEnemy)
    // e nunca saem do deck. O sniper do meio da fase atrás da
    // caixa d'água da torre maior, depois da ponte. Já derrubado,
    // não ressuscita (a caixa dele persiste).
    const list: Enemy[] = [];
    [280, 560, 840, 1120, 1400, 1560].forEach((off, i) => {
      const x = BRIDGE_X0 + off;
      const e = makeEnemy(d.legacySeg * 10 + i, x, 2, false, 'static', x);
      e.bridge = true;
      e.bridgeState = 'wait';
      e.bridgeT = 0.3 + i * 0.22; // não acordam todos no mesmo quadro
      e.jumpCd = 0;
      list.push(e);
    });
    if (!s.sniperKilled) list.push(makeSniper(SNIPER_HIDE_X, SNIPER_HIDE_Y));
    s.enemies = list;
    return;
  }
  if (seg === SCRAP_SEG) {
    // ferro-velho: 10 capangas (arena 2x), um por ilha, nos vãos
    // usando carro/caixas de cobertura sólida (agacha atrás
    // protegido, em pé exposto; pistola recua, escopeta atira logo,
    // submetralhadora se esconde). Sem laje: nenhum deixa arma
    // pegável (regra de origem telhado intacta); pistola deixa +8.
    const spots: Array<[number, 0 | 1 | 2, number]> = [
      [632, 1, GROUND_Y],        // vão atrás do carro
      [838, 2, GROUND_Y],        // vão entre a escada e a coluna
      [1082, 0, GROUND_Y],       // atrás da coluna de 3
      [1272, 1, GROUND_Y],       // vão atrás da segunda escada
      [1397, 2, GROUND_Y - 110], // em cima da pilha de 2
      // segunda metade (arena 2x): pneus e ilhas novas
      [1585, 1, GROUND_Y],       // atrás da pilha de pneus
      [1905, 2, GROUND_Y],       // vão depois da escada de caixas
      [2225, 0, GROUND_Y],       // depois das duas pilhas de pneus
      [2445, 1, GROUND_Y],       // atrás da segunda coluna de 3
      [2765, 2, GROUND_Y],       // fechando a arena, depois dos pneus
    ];
    s.enemies = spots.map(([lx, weapon, feetY], i) => {
      const e = makeEnemy(seg * 10 + i, B + lx, 2, false, 'static', B + lx, feetY);
      e.weapon = weapon;
      e.scrap = true; // espera chegar + pula por cima da caixa (2026-12-24)
      e.scrapHomeY = feetY;
      return e;
    });
    return;
  }
  const list: Enemy[] = [];
  let n = 0;
  const add = (x: number, hp: number, roof = false,
    role: Enemy['role'] = 'static', advanceTo = x, feetY?: number) => {
    list.push(makeEnemy(d.legacySeg * 10 + n, x, hp, roof, role, advanceTo, feetY));
    n++;
  };
  if (d.type === 'telhado') {
    const plats = FASE3_PLATFORMS.filter((p) => p.seg === seg);
    // capangas nos telhados (um por laje a partir da segunda — os
    // 3+2 tardios saíram na redução), atrás da cobertura da laje
    plats.forEach((pl, i) => {
      if (i === 0) return;
      add(pl.x + pl.w * 0.62, 2, true, 'static', pl.x + pl.w * 0.62, pl.y);
    });
    // rua embaixo segue disputada
    add(B + 1080, 3, false, 'advance', B + 920);
    add(B + 1300, 3, false, 'advance', B + 1160);
  } else if (d.type === 'granada') {
    add(B + 880, 3, false, 'advance', B + 720);
    add(B + 1120, 3, false, 'advance', B + 960);
    add(B + 1340, 3, false, 'advance', B + 1200);
  } else if (d.type === 'flanco') {
    add(B + 960, 3, false, 'advance', B + 800);
    add(B + 1260, 3, false, 'advance', B + 1100);
    // o flanco por trás entra depois do aviso (updateTiroteio)
  } else {
    add(B + 860, 3, false, 'static', B + 860);
    add(B + 1100, 3, false, 'advance', B + 940);
    add(B + 1340, 3, false, 'advance', B + 1200);
  }
  s.enemies = list;
}

const TRECHO_OBJETIVO: Record<number, string> = {
  1: 'Jay: ←→ anda atirando (C) · ↑ cima/diagonal · ↓ abaixa · Espaço pula · X Palito · capanga vivo bloqueia: facada −2 blocos',
  2: 'Ruínas: telhado — mire p/ cima/diagonal · granada: troque de cobertura!',
  3: 'Segure a frente — a retaguarda é vigiada por quem segue atrás',
  4: 'Ruínas profundas: eles avançam — granada, troque de cobertura!',
  5: 'Só laje: dois desprotegidos — mire p/ cima/diagonal ou passe sob fogo!',
};
function trechoObjetivo(seg: number): string {
  return TRECHO_OBJETIVO[seg] ?? segmentDef(seg)?.objetivo ?? '';
}

// Monta o trecho do zero (início da fase ou respawn no checkpoint):
// trio junto nas coberturas do trecho, inimigos restaurados.
function setupTrecho(s: Fase3State, seg: Seg): void {
  setAct(s, 'tiroteio');
  s.segment = seg;
  // checkpoint aqui é só o trecho montado; quem manda no respawn
  // é respawnPoint (início/ferro-velho/meio/duelo — Cris,
  // 2026-12-23), que o
  // setup NÃO apaga: renascer no meio não perde o checkpoint
  s.checkpoint = `trecho${seg}` as Fase3State['checkpoint'];
  s.activeHero = 'jay';
  s.jay.hp = HERO_MAX_HP; s.palito.hp = HERO_MAX_HP; // respawn/início: blocos cheios
  s.jay.invulnT = 1; s.palito.invulnT = 1;
  s.jay.knockT = 0; s.palito.knockT = 0;
  s.jay.blinkT = 0; s.palito.blinkT = 0;
  s.jay.scrapClimb = undefined; s.palito.scrapClimb = undefined; s.prata.scrapClimb = undefined;
  s.hp = HERO_MAX_HP; // espelho do HP do ativo p/ compatibilidade
  if (seg === SNIPER_SEG || seg === SCRAP_SEG) s.medkitAvailable = true; // tentativa nova: kit de volta (inclusive consumido antes do checkpoint da ponte)
  // início/respawn: pente cheio e reserva de pelo menos 12 (sem
  // reduzir quem tinha mais, teto 36) — no início da fase ela
  // nasce 12/24 e o setup preserva os 24; renascer sem bala não
  // vira espiral de morte (Cris, 2026-12-22)
  s.jay.mag = 12;
  s.jay.reserve = Math.min(JAY_RESERVE_CAP, Math.max(s.jay.reserve ?? 12, 12));
  s.ammoFloats = [];
  resetJayMotion(s.jay);
  // Palito: respawn NÃO restaura tiro nem cartucho gasto — o que
  // restava é o que ele tem p/ administrar até o fim (Cris,
  // 2026-12-22). Só o início da fase nasce 5 + 3 cartuchos.
  s.mag = s.jay.mag; s.reserve = s.jay.reserve;
  s.reloading = 0; s.jay.reloadT = 0; s.palito.reloadT = 0;
  s.jay.reloadAuto = false; s.palito.reloadAuto = false;
  s.jay.autoDryAnnounced = false; s.palito.autoDryAnnounced = false;
  s.shotCooldown = 0; s.grenades = [];
  clearDialogues(s); // respawn/atalho: nenhum balão/voz velha sobrevive
  s.crates = makeCrates(); // respawn/início: pilhas do ferro-velho restauradas
  s.tires = makeTires(); s.flyingTires = []; // pneus restaurados idem
  s.bullets = []; // respawn/início limpo: nenhuma bala do trecho anterior sobrevive
  s.grenadeTimer = seg === 1 ? 10 : 4.5;
  s.invuln = 1;
  s.flankWarned = false; s.flankTimer = 0; s.flankSpawned = false;
  s.triggerHeld = true; // Espaço segurado da cena não vira tiro
  // Dente fora de cena até o confronto (a negociação virou texto;
  // ele só entra na cena automática do fim do beco)
  s.dente.x = 8150 + FINAL_OFF; // fora de cena (showDente só no confronto/fuga)
  s.capanga.x = 890; s.capanga.pose = 'dead'; s.capanga.face = -1;
  if (seg === 1) {
    // Jay ativa no muro, Prata agachado nos pneus atrás dela,
    // Palito deitado com o rifle na cobertura anterior
    s.jay.x = 565; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = 355; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = 280; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 200;
    s.tiroteioT = 0;
  } else if (seg === 2) {
    s.jay.x = 1665; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = 1235; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = 1455; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 1250;
  } else if (seg === 3) {
    s.jay.x = 2770; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = 2335; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = 2555; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 2350;
  } else if (seg === 4) {
    s.jay.x = 4075; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = 3640; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = 3855; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 3660;
  } else if (seg === 5) {
    s.jay.x = 5395; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = 4960; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = 5255; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 4980;
  } else if (seg === 15) {
    s.mixedAmmoBoxAvailable = true;
    s.jay.x = 6735 + FINAL_OFF; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = 6295 + FINAL_OFF; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = 6515 + FINAL_OFF; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = 6320 + FINAL_OFF;
  } else if (seg === SCRAP_SEG || seg === SCRAP_SEG + 1) {
    // ferro-velho: trio na entrada, antes do carro sólido (o
    // atalho ao trecho 10 entra na segunda metade da arena)
    const B = segmentDef(seg)!.base;
    s.jay.x = B + 85; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = B - 170; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = B + 35; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = B - 240;
  } else {
    // trecho novo: trio junto na primeira cobertura do trecho
    const B = segmentDef(seg)!.base;
    s.jay.x = B + 130; s.jay.feetY = GROUND_Y; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
    s.prata.x = B - 140; s.prata.feetY = GROUND_Y; s.prata.pose = 'crouch'; s.prata.face = 1;
    s.palito.x = B + 60; s.palito.feetY = GROUND_Y; s.palito.pose = 'prone'; s.palito.face = 1;
    s.camera.x = B - 240;
  }
  s.jay.climbing = false; s.palito.climbing = false;
  s.camera.y = 0; // respawn/início: câmera de volta ao nível da rua
  s.companionWatchT = 0;
  s.companionJayMoving = false;
  s.companionPalitoMoving = true;
  s.companionPalitoCycleT = 0;
  s.aimSettle = 0; s.advanceDir = 1;
  s.aimManual = false; s.aimWalkT = 0;
  s.aim = { x: s.palito.x + 520, y: s.palito.feetY - 86 };
  resetKnife(s); // início/respawn: faca na mão
  // 12 pegada: respawn/avançar de trecho MANTÉM a que ela tinha com
  // as balas restantes (não cria 12 do nada nem some com a dela);
  // metralhadora idem, com os disparos restantes
  s.jay.shotgunT = 0;
  s.jay.smgT = 0; s.jay.smgBurstLeft = 0; s.jay.smgBurstT = 0;
  s.heroTrail = [{ x: s.jay.x, y: s.jay.feetY, climb: false }];
  s.heroPrevX = s.jay.x; s.heroVelX = 0;
  spawnTrecho(s, seg);
  s.objective = trechoObjetivo(seg);
}

// Faca de volta à mão da Jay: início/respawn de trecho, avanço de
// trecho e cena do Dente devolvem — dentro do trecho, tem que buscar.
function resetKnife(s: Fase3State): void {
  s.knife.state = 'ready';
  s.knife.x = s.jay.x; s.knife.y = s.jay.feetY - 92;
  s.knife.vx = 0; s.knife.vy = 0; s.knife.dist = 0; s.knife.enemyId = -1;
  s.knifeThrowDir = null;
  s.jay.throwT = 0;
  s.knifeAim.show = false;
  s.knifeAim.alpha = 0;
}

function setupTiroteio(s: Fase3State, fromCheckpoint = false): void {
  void fromCheckpoint;
  setupTrecho(s, 1);
}

// Avanço de trecho em jogo (sem reposicionar ninguém): checkpoint
// novo, inimigos do trecho seguinte já nas ruínas à frente, fôlego
// parcial de HP para a fase maior não punir demais.
function isFlankSeg(seg: number): boolean {
  return seg === 3 || seg === 15 || segmentDef(seg)?.type === 'flanco';
}
// Checkpoint alcançado (Cris, 2026-12-23): entrada do
// ferro-velho (trecho 9), entrada da ponte (trecho 11) e duelo
// final gravam respawn novo — avançar de trecho, por si só, não
// é checkpoint. Aviso discreto na tela. A ordem é monotônica:
// alcançar um ponto anterior nunca rebaixa o checkpoint atual.
function snapshotCheckpointAmmo(s: Fase3State): void {
  s.checkpointAmmo = {
    jayMag: s.jay.mag ?? 12, jayReserve: s.jay.reserve ?? 24,
    palitoMag: s.palito.mag ?? 5, palitoReserve: s.palito.reserve ?? 3,
  };
}
// Respawn restaura a FOTO do checkpoint (Cris, 2026-12-25): gastar
// depois do checkpoint e morrer não vira farm, e chegar vazio não
// espirala. Único piso preservado é o anti-trava aprovado da Jay:
// total mínimo de 12 balas — primeiro rearranja pente/reserva da
// própria foto sem criar bala; só foto com total <12 completa o
// que falta. Palito volta exatamente à foto (sem reposição nova).
function restoreCheckpointAmmo(s: Fase3State): void {
  const photo = s.checkpointAmmo;
  if (!photo) return;
  const jayTotal = Math.max(12, photo.jayMag + photo.jayReserve);
  s.jay.mag = Math.min(12, jayTotal);
  s.jay.reserve = Math.min(JAY_RESERVE_CAP, jayTotal - s.jay.mag);
  s.palito.mag = photo.palitoMag;
  s.palito.reserve = photo.palitoReserve;
  s.jay.reloadT = 0; s.palito.reloadT = 0;
  s.jay.reloadAuto = false; s.palito.reloadAuto = false;
  s.jay.autoDryAnnounced = false; s.palito.autoDryAnnounced = false;
  s.reloading = 0;
  syncAmmoHud(s, activeActor(s));
}
function reachCheckpoint(
  s: Fase3State, point: 'ferrovelho' | 'meio' | 'dente',
): void {
  const rank = { inicio: 0, ferrovelho: 1, meio: 2, dente: 3 } as const;
  if (rank[point] <= rank[s.respawnPoint]) return;
  s.respawnPoint = point;
  snapshotCheckpointAmmo(s);
  s.checkpointNoticeT = 2.6;
}

function advanceTrecho(s: Fase3State, seg: number): void {
  // Capanga de TELHADO vivo NÃO SOME na troca de trecho (Cris,
  // 2026-12-23: 'se a gente passa pelos capangas do telhado sem
  // mata-los e voltarmos eles somem. eles não devem sumir').
  // A causa era esta: advanceTrecho -> spawnTrecho substituía
  // s.enemies inteiro, descartando quem ficou vivo p/ trás.
  // Agora o de telhado vivo é carregado p/ o trecho seguinte
  // (ele já saltou p/ a rua e persegue, ou salta assim que o
  // update vê o herói além dele); capanga de chão segue como
  // aprovado. Respawn/setupTrecho monta do zero, sem carregar.
  const carryRoof = s.enemies.filter((e) =>
    e.roofBorn && !e.sniper && e.phase !== 'dead');
  // Cadáver CONTINUA ao avançar e voltar (Cris, 2026-12-24:
  // 'quando volto, fica a sombra deles eliptica mas não eles.
  // deve ser ao contrario. deve continuar o cadaver deles'):
  // morto de qualquer trecho é carregado p/ o seguinte (com o
  // drop dele, sem duplicar) — só respawn/setup monta do zero.
  const carryDead = s.enemies.filter((e) => e.phase === 'dead');
  s.segment = seg;
  s.checkpoint = `trecho${seg}`;
  // Chegar ao ferro-velho grava checkpoint na entrada da arena
  // do carro/caixas (Cris, 2026-12-23). Entrar no trecho 11
  // ainda NÃO é checkpoint: ele grava ao CHEGAR na ponte
  // (updateTiroteio, x >= BRIDGE_X0).
  if (seg === SCRAP_SEG) reachCheckpoint(s, 'ferrovelho');
  // fôlego a cada trecho p/ os DOIS, sem curar quem estava bem
  s.jay.hp = Math.max(s.jay.hp ?? HERO_MAX_HP, HERO_SEGMENT_FLOOR);
  s.palito.hp = Math.max(s.palito.hp ?? HERO_MAX_HP, HERO_SEGMENT_FLOOR);
  s.hp = (s.activeHero === 'jay' ? s.jay.hp : s.palito.hp) ?? HERO_MAX_HP;
  // munição dos dois é FINITA (Cris, 2026-12-22): avançar de
  // trecho NÃO repõe a reserva da Jay (ela pega a dos capangas de
  // pistola) nem cartucho do Palito (ele não rouba no caminho).
  resetKnife(s); // avançar de trecho devolve a faca à mão (sem trava)
  s.grenadeTimer = 4.5;
  if (isFlankSeg(seg)) {
    s.flankWarned = false; s.flankTimer = 0; s.flankSpawned = false;
  }
  if (seg === 15) s.mixedAmmoBoxAvailable = true;
  spawnTrecho(s, seg);
  for (const e of [...carryRoof, ...carryDead]) {
    if (!s.enemies.some((o) => o.id === e.id && o.phase === e.phase)) s.enemies.push(e);
  }
  s.objective = s.activeHero === 'palito' ? PALITO_OBJETIVO : trechoObjetivo(seg);
  const d = segmentDef(seg);
  if (seg === 2) { say(s, 'Jay', 'Telhado! Deixa comigo!', 3.2); instruct(s, '↑+direção mira na diagonal — capanga desprotegido na laje cai.'); }
  else if (seg === 3) say(s, 'Palito', 'Encurralando o Dente… mas olha a retaguarda, Jay!', 3);
  else if (seg === 4) say(s, 'Jay', 'Eles não param de vir! Prata, atrás de mim!', 3);
  else if (seg === 5) { say(s, 'Palito', 'Dois na laje, Jay! Fogo neles!', 3); instruct(s, '↑+direção mira na diagonal — capanga desprotegido na laje cai.'); }
  else if (seg === SNIPER_SEG && !s.sniperKilled) {
    say(s, 'Palito', 'Ponte sem cobertura, Jay! E sniper na torre depois dela!', 3.4);
  } else if (seg === SNIPER_SEG && s.sniperAmmoBox) {
    say(s, 'Palito', 'A caixa de munição do sniper caiu na base da torre! É pra mim, preciso dela!', 3.4);
  }
  else if (d?.balao) { say(s, d.balaoQuem ?? 'Jay', d.balao, 3.2, d.balaoTipo ?? 'fala'); if (d.legacySeg === 7) instruct(s, '↑ sobe a escada — protegido no telhado só cai no rifle do Palito.'); }
}

// Cena automática do Dente (coreografia refeita a pedido do Cris em
// 2026-12-21): o Prata NUNCA toma a frente da Jay. Ameaça pela
// retaguarda (tiros vindos da esquerda, inimigos sem aparecer) ocupa
// Jay e Palito atirando para trás, distraídos; o Dente emerge dos
// escombros à direita, andando devagar, e fica só ele × Prata —
// como no livro, em que o Dente surge do outro lado da parede e a
// Jay só vê de longe depois do tiro. Marca do Prata na arena final
// LIMPA (7580, sem obstáculo na frente — Cris, 2026-12-21): ele fica
// visível a cena inteira e no máximo se ajeita agachado até a marca,
// sem avançar para a frente de ninguém.
// Aproximação final do respawn/atalho do duelo: trio antes da
// caixa mista, trecho limpo, jogador anda, pega (ou pula) e o
// trigger aprovado abre a cena. Uma caixa por tentativa final.
function setupFinalApproach(s: Fase3State): void {
  setAct(s, 'tiroteio');
  s.segment = 15;
  s.checkpoint = 'dente';
  s.respawnPoint = 'dente';
  s.enemies = [];
  s.flankWarned = true; s.flankSpawned = true; s.flankTimer = 0;
  s.mixedAmmoBoxAvailable = true;
  s.activeHero = 'jay';
  s.jay.hp = HERO_MAX_HP; s.palito.hp = HERO_MAX_HP; s.hp = HERO_MAX_HP;
  s.jay.x = 7300 + FINAL_OFF; s.jay.pose = 'aimCrouch'; s.jay.face = 1;
  s.prata.x = 6900 + FINAL_OFF; s.prata.pose = 'crouch'; s.prata.face = 1;
  s.palito.x = 7100 + FINAL_OFF; s.palito.pose = 'prone'; s.palito.face = 1;
  for (const a of [s.jay, s.prata, s.palito]) { a.feetY = GROUND_Y; a.invulnT = 1; }
  s.camera.x = 6950 + FINAL_OFF; s.camera.y = 0;
  s.objective = 'Beco limpo. Avance → até o fim, com o Prata atrás';
  s.triggerHeld = true; resetKnife(s); s.ammoFloats = [];
  s.grenades = []; s.bullets = [];
  clearDialogues(s);
}
function setupDente(s: Fase3State): void {
  s.mixedAmmoBoxAvailable = false; // caixa não consumida some da cena aprovada
  setAct(s, 'dente');
  s.checkpoint = 'dente';
  // checkpoint do duelo (Cris, 2026-12-23): errar a barra volta
  // p/ cá, consumindo 1 vida por tentativa
  reachCheckpoint(s, 'dente');
  s.denteShotFired = false;
  s.reloading = 0; s.jay.reloadT = 0; s.palito.reloadT = 0;
  s.jay.reloadAuto = false; s.palito.reloadAuto = false;
  s.prataShots = 0; // nova tentativa do duelo: o tiro que conta é o dela
  resetKnife(s); // cena automática: faca na mão, sem brilho perdido no beco
  s.grenades = []; s.bullets = [];
  clearDialogues(s); // cena final começa limpa; Palito fala na batida dela
  // quem restou do trecho vira a ameaça invisível da retaguarda:
  // tiros entrando pela esquerda, sem sprite nenhum em cena
  s.enemies = [];
  const prataMark = 7580 + FINAL_OFF; // arena limpa: nenhum obstáculo na frente dele
  s.denteScene = {
    phase: 'retaguarda', t: 0,
    prataMark,
    jayMark: prataMark - 140,
    palitoMark: prataMark - 260,
    // marca onde ele já saiu da pilastra e deu uns 3 passos
    // (~72px): aí começam as frases, sem parar de andar
    denteMark: DENTE_PILAR_X - 72,
    rearT: 0, jayShotT: 0, palitoShotT: 0, aimT: 0,
    barPos: -1, barDir: 1, barHalf: 0.17, prevFire: true,
    failKind: null, failShot: false, hitT: -1, impactT: -1, fallSoundDone: false, prataFallSoundDone: false,
    jayDryDone: false, palitoDryDone: false,
  };
  // Dente escondido atrás do PILAR de escombro do fim do beco
  // (centro em DENTE_PILAR_X, 66×128 — cobre o corpo inteiro dele; Cris,
  // 2026-12-22: 'ele sair dentro de um escombro mais alto em pixel
  // arte que cubra ele pra pegar prata de surpresa', pilar sutil
  // como as coberturas, só mais comprido verticalmente). NÃO
  // desenhado ainda na retaguarda: só sai andando de trás do pilar
  // depois que a Jay já virou de costas (Cris, 2026-12-21/22)
  s.dente.x = DENTE_PILAR_X;
  s.dente.anim = 0;
  s.prata.aimFrame = undefined; s.prata.hitFrame = undefined; s.prata.settledT = undefined; s.dente.settledT = undefined; s.dente.shootFrame = undefined; s.dente.denteHitFrame = undefined; s.dente.denteFallFrame = undefined;
  s.dente.feetY = GROUND_Y;
  s.dente.pose = 'stand';
  s.dente.face = -1;
  s.objective = '';
}

// Atalhos de teste: ?fase3=1&act=tiroteio|trecho2..trecho15|
// telhado1..telhado4|ponte|dente (&act=chegada|libertacao|kadu, dos
// atos removidos, caem no último beco, trecho 15)
export function debugWarpFase3(s: Fase3State, act: string): void {
  // atalho de teste entra com as 4 vidas e o checkpoint
  // correspondente ao ponto (antes do ferro-velho = início;
  // ferro-velho até antes da ponte = ferro-velho; da ponte em
  // diante = meio; duelo = duelo), sem aviso escondido
  const warpTo = (seg: Seg) => {
    s.lives = 4;
    s.respawnPoint = seg >= SNIPER_SEG ? 'meio'
      : seg >= SCRAP_SEG ? 'ferrovelho' : 'inicio';
    s.checkpointNoticeT = 0;
    setupTrecho(s, seg);
    if (seg === 1) startOpeningSpeech(s); // atalho ao início mostra a abertura
  };
  if (act === 'tiroteio') { warpTo(1); return; }
  if (act === 'ponte') { warpTo(SNIPER_SEG); return; } // ponte + torre do trecho 11
  const trecho = /^trecho(\d+)$/.exec(act);
  if (trecho) {
    const n = Math.max(1, Math.min(15, Number(trecho[1])));
    warpTo(n);
    return;
  }
  const telhado = /^telhado(\d+)$/.exec(act);
  if (telhado) {
    const n = Math.max(1, Math.min(ROOF_SEGS.length, Number(telhado[1])));
    warpTo(ROOF_SEGS[n - 1]);
    return;
  }
  if (act === 'kadu' || act === 'chegada' || act === 'libertacao') {
    warpTo(15); return;
  }
  if (act === 'dente') {
    s.lives = 4; s.checkpointNoticeT = 0;
    setupFinalApproach(s); // caixa mista alcançável antes da animação
  }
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
  s.characterVoices = input.characterVoices !== false;
  // FREEZE REAL do impacto no Dente (Cris, 2026-12-24): por 2s
  // só o relógio do impacto anda. Personagens, balas, partículas,
  // câmera, diálogo e tremida ficam parados no quadro do acerto;
  // flash e grito são a única vida da cena. Esc continua saindo.
  if (s.act === 'dente' && s.denteScene?.phase === 'tiro'
    && s.denteScene.impactT >= 0 && s.denteScene.impactT < DENTE_IMPACT_FREEZE) {
    if (input.esc) return { action: 'menu', events };
    s.denteScene.impactT += dt;
    const it = s.denteScene.impactT;
    s.dente.denteHitFrame = it < 0.18 ? 0 : it < 0.45 ? 1 : 2;
    s.dente.pose = 'stand'; s.dente.face = -1;
    s.prata.pose = 'aim'; s.prata.face = 1; s.prata.aimFrame = 4;
    return { action: 'none', events };
  }
  // Cursor parado/mexido enquanto a Jay joga não vira mira do
  // Palito ao trocar: a posição atual vira a referência, e só
  // mexer o mouse já com ele ativo assume a mira manual.
  if (s.act !== 'tiroteio' || s.activeHero !== 'palito') {
    s.aimPrevPoint = input.aimPoint ? { ...input.aimPoint } : s.aimPrevPoint;
  }
  // Relógio da mira da faca: mexer o mouse zera; parado, acumula.
  // Roda com qualquer herói ativo p/ a troca não ressuscitar nem
  // esconder a retícula por engano — quem decide mostrar é a Jay.
  if (input.mouseMoved) s.knifeMouseIdle = 0;
  else if (Number.isFinite(s.knifeMouseIdle)) s.knifeMouseIdle += dt;
  s.time += dt;
  s.actT += dt;
  s.shake = Math.max(0, s.shake - dt * 26);
  s.jay.invulnT = Math.max(0, (s.jay.invulnT ?? 0) - dt);
  s.palito.invulnT = Math.max(0, (s.palito.invulnT ?? 0) - dt);
  s.invuln = Math.max(0, s.invuln - dt);
  for (const a of [s.prata, s.jay, s.palito, s.dente, s.capanga, ...s.enemies]) {
    a.muzzle = Math.max(0, a.muzzle - dt * 1000);
    a.flash = Math.max(0, a.flash - dt * 1000);
  }
  // Piscar de impacto da granada (Cris, 2026-12-28): Jay/Palito
  // atingidos piscam em branco no ritmo clássico (~0,14s por ciclo)
  // durante o recuo e até a invencibilidade curta acabar — o flash
  // de dano existente é quem desenha, aqui só liga/desliga.
  for (const a of [s.jay, s.palito]) {
    a.blinkT = Math.max(0, (a.blinkT ?? 0) - dt);
    if ((a.blinkT ?? 0) > 0 && a.pose !== 'dead') {
      a.flash = Math.floor((a.blinkT ?? 0) / 0.07) % 2 === 0 ? 90 : 0;
    }
  }
  s.enemyDialogues = s.enemyDialogues.filter((d) => s.time <= d.until);
  if (s.dialogue && s.time > s.dialogue.until) {
    s.dialogue = null;
    let next = s.dialogueQueue.shift();
    while (next && s.time > next.expiresAt) next = s.dialogueQueue.shift();
    if (next) {
      startDialogue(s, next.who, next.text, next.dur, next.kind,
        next.speakerId, next.protectedOpening);
    }
  }
  s.checkpointNoticeT = Math.max(0, s.checkpointNoticeT - dt);
  if (s.instruction && s.time > s.instruction.until) s.instruction = null;

  // Esc nas caixas de contexto pula direto p/ o tiroteio (como na Fase 2);
  // nos demais atos, Esc sai para o menu
  if (input.esc && s.act !== 'fim' && s.act !== 'intro') return { action: 'menu', events };

  switch (s.act) {
    case 'intro': updateIntro(s, input); break;
    case 'tiroteio': updateTiroteio(s, input, dt, events); break;
    case 'dente': updateDente(s, input, dt, events); break;
    case 'fuga': updateFuga(s, dt, events); break;
    case 'fim':
      if (input.confirm) return { action: 'menu', events };
      if (input.reload) return { action: 'restart', events };
      break;
    case 'respawn':
      // restam vidas: SEM tela de game over — a queda fica visível
      // um instante e o trio volta ao checkpoint mais próximo
      if (s.actT >= 0.95) respawnAtCheckpoint(s);
      break;
    case 'gameover': {
      // só com as 4 vidas acabadas: painel como o da Fase 1, com
      // REINICIAR A FASE / MENU PRINCIPAL (↑↓ + Enter/Espaço,
      // controle pelos mesmos sinais, clique/toque nos botões)
      const up = !!input.keys.up, down = !!input.keys.down;
      if (up && !s.goPrevUp) s.gameOverSel = (s.gameOverSel + 1) % 2;
      if (down && !s.goPrevDown) s.gameOverSel = (s.gameOverSel + 1) % 2;
      s.goPrevUp = up; s.goPrevDown = down;
      if (input.click) {
        const btns = gameOverButtons();
        const hit = btns.findIndex((b) => input.click!.x >= b.x
          && input.click!.x <= b.x + b.w
          && input.click!.y >= b.y && input.click!.y <= b.y + b.h);
        if (hit >= 0) {
          return { action: hit === 0 ? 'restart' : 'menu', events };
        }
      }
      if (input.reload) return { action: 'restart', events };
      if (input.confirm) {
        return { action: s.gameOverSel === 0 ? 'restart' : 'menu', events };
      }
      break;
    }
  }

  updateCrates(s, dt, events);
  updateFlyingTires3(s, dt);
  updateBullets(s, dt, events);
  // partículas
  for (const p of s.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  for (const fl of s.ammoFloats) fl.t += dt;
  s.ammoFloats = s.ammoFloats.filter((fl) => fl.t < 1.1);

  // espelhos do ativo (render/compatibilidade): HP e invencibilidade
  // são individuais, o painel lê os dois direto dos atores
  const mirror = activeActor(s);
  s.hp = mirror.hp ?? s.hp;
  s.invuln = mirror.invulnT ?? 0;
  // Câmera: segue quem importa no ato com o movimento normal (sem corte);
  // na troca Jay⇄Palito ela desliza até o novo ativo, nunca corta.
  const focus = s.act === 'tiroteio' ? activeActor(s).x
    // cena do Dente: enquadra o trio + Dente (Jay/Palito à esquerda
    // atirando p/ trás, Prata no meio, Dente à direita) deslizando
    // no movimento normal da câmera, sem corte
    : s.act === 'dente' && s.denteScene
      ? (s.denteScene.palitoMark + DENTE_PILAR_X) / 2 - CANVAS_W * 0.10 + 6
    : s.prata.x;
  const target = Math.max(0, Math.min(WORLD_MAX - CANVAS_W, focus - CANVAS_W * 0.40));
  const camStep = (target - s.camera.x) * Math.min(1, dt * 3.2);
  s.camera.x += Math.max(-1050 * dt, Math.min(1050 * dt, camStep));
  // Câmera vertical SÓ na torre da caixa d'água (Cris,
  // 2026-12-25): subindo a escada/topando a caixa, ela acompanha
  // deslizando p/ cima (cabeça da Jay inteira na tela no topo);
  // desceu p/ a rua ou trocou p/ quem ficou embaixo, volta suave
  // ao enquadramento aprovado. Telhado/rua: y=0, nada muda.
  const heroFocus = activeActor(s);
  const onTower = s.act === 'tiroteio'
    && heroFocus.x >= TOWER_TANK_X - 170 && heroFocus.x <= TOWER_TANK_X + TOWER_TANK_W + 170
    && heroFocus.feetY < GROUND_Y - 40;
  const targetY = onTower
    ? Math.max(0, Math.min(128, 330 - heroFocus.feetY)) : 0;
  const camStepY = (targetY - s.camera.y) * Math.min(1, dt * 3.2);
  s.camera.y += Math.max(-430 * dt, Math.min(430 * dt, camStepY));
  if (Math.abs(s.camera.y) < 0.05 && targetY === 0) s.camera.y = 0;
  return { action: 'none', events };
}

// Caixas de contexto da abertura — mesmo mecanismo/visual das caixas da
// Fase 2 (cartão navy/dourado, pontos de progresso, Espaço/Enter/toque
// avança, Esc pula). A negociação não é animada: o texto dá o mínimo
// para o tiroteio fazer sentido; os detalhes ficam no livro.
const INTRO_PAGES = 3;
const INTRO_TEXT: { kind: Fase3TextKind; title: string; lines: string[] }[] = [
  {
    kind: 'comentario', title: 'TAMARÉ — A TROCA',
    lines: [
      'Ruínas de Tamaré, fim de tarde. Jay, Palito e Prata',
      'vieram trocar remédios pela liberdade dos prisioneiros.',
      '',
      'Do outro lado, o Dente. E o capanga dele',
      'conferindo a mochila, item por item.',
    ],
  },
  {
    kind: 'comentario', title: 'REMÉDIO VENCIDO',
    lines: [
      '— Remédio vencido é que nem promessa de político…',
      'por dentro só tem veneno.',
      '',
      'Um estalo de língua. Jay saca primeiro',
      'e derruba o capanga. O beco inteiro acorda em tiros.',
    ],
  },
  {
    kind: 'comentario', title: 'O PESO DO GATILHO',
    lines: [
      'Jay e Palito atiram. O Prata, atrás da cobertura,',
      'nunca matou ninguém — e a mão dele treme.',
      '',
      'C atira · X troca Jay/Palito · R recarrega',
      '↑ mira p/ cima/diagonal · ↓ abaixa · Espaço pula',
      '↓+direção rola · F joga a faca (mouse mira)',
      'Palito atira deitado (C/Espaço) e não pula.',
    ],
  },
];

function updateIntro(s: Fase3State, input: Fase3Input): void {
  if (input.esc) {
    setAct(s, 'tiroteio');
    s.triggerHeld = true; // o toque que pula não vira tiro
    startOpeningSpeech(s);
    return;
  }
  if (input.confirm || input.click) {
    s.introPage++;
    if (s.introPage >= INTRO_PAGES) {
      setAct(s, 'tiroteio');
      s.triggerHeld = true;
      startOpeningSpeech(s);
    }
  }
}

export function activeCovers(s: Fase3State): Cover[] {
  // coberturas fixas + caixas vivos do ferro-velho (cada caixa é
  // um retângulo 65×55 na sua altura da pilha; quebrou, some daqui e
  // a cobertura dele deixa de existir p/ bala, mira e proteção) +
  // pilhas de pneus da Fase 1 vivas (90×104 de topo sólido)
  return [
    ...FASE3_COVERS,
    ...s.crates.filter((c) => c.hp > 0).map((c) => ({
      x: c.x, w: CRATE_W, h: CRATE_H, kind: 'caixaMadeira' as const,
      y: c.y, crateId: c.id, cracked: c.hp <= 1,
    })),
    ...s.tires.filter((t) => t.alive).map((t) => ({
      x: t.x, w: TIRE_W, h: TIRE_TOP, kind: 'pneuFerro' as const,
      y: GROUND_Y, tireId: t.id,
    })),
  ];
}

// Desmonta a pilha de pneus EXATAMENTE como o drone na Fase 1
// (spawnRollingTiresFromHideout, physics.ts): 4 pneus soltos com
// raio/velocidades/rotação/vida de lá, direção enviesada p/ o lado
// do tiro. Um tiro de qualquer arma/lado desmonta, como lá.
function breakTireStack(
  s: Fase3State, stack: Fase3TireStack, bulletDir: number,
  events: Fase3Event[],
): void {
  if (!stack.alive) return;
  stack.alive = false;
  const radius = Math.max(32, Math.min(50, TIRE_W * 0.52));
  const cx = stack.x + TIRE_W / 2;
  const cy = Math.min(GROUND_Y - radius - 6, (GROUND_Y - TIRE_TOP) + TIRE_H * 0.68);
  for (let i = 0; i < 4; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const dir = rng(s) < 0.55 ? (bulletDir >= 0 ? 1 : -1) : side;
    const speed = 4.2 + rng(s) * 5.6;
    const vx = dir * speed + (rng(s) - 0.5) * 2.4;
    s.flyingTires.push({
      x: cx + (i - 1.5) * radius * 0.42,
      y: cy - i * 5,
      vx,
      vy: -(3.2 + rng(s) * 6.2),
      radius,
      angle: rng(s) * Math.PI * 2,
      angularVel: (vx / radius) * (0.9 + rng(s) * 0.45),
      bounces: 0,
      life: 360 + rng(s) * 140,
    });
  }
  dust(s, cx, GROUND_Y - 30, 6, '#3a3a3a');
  events.push('tireBreak');
}
// updateFlyingTires da Fase 1, mesmas constantes (unidades de
// quadro a 60fps; dt em segundos vira quadros aqui).
function updateFlyingTires3(s: Fase3State, dt: number): void {
  const frames = dt * 60;
  for (let i = s.flyingTires.length - 1; i >= 0; i--) {
    const t = s.flyingTires[i];
    t.life -= frames;
    t.vy = Math.min(t.vy + 0.55 * frames, 22);
    t.x += t.vx * frames;
    t.y += t.vy * frames;
    t.angle += t.angularVel * frames;
    if (t.y + t.radius >= GROUND_Y) {
      t.y = GROUND_Y - t.radius;
      t.vy = -Math.abs(t.vy) * 0.50;
      t.vx *= Math.pow(0.84, frames);
      t.angularVel = t.vx * 0.05;
      t.bounces++;
      if (Math.abs(t.vy) < 0.8) t.vy = 0;
    } else {
      t.angularVel *= Math.pow(0.97, frames);
    }
    const settled = t.bounces >= 7 && Math.abs(t.vy) < 1.0 && Math.abs(t.vx) < 0.5;
    if (settled || t.life <= 0) s.flyingTires.splice(i, 1);
  }
}

// Altura total da pilha de caixas na coluna de x (0 fora dela)
function crateStackTop(s: Fase3State, x: number): number {
  let top = 0;
  for (const c of s.crates) {
    if (c.hp > 0 && x >= c.x && x <= c.x + CRATE_W) {
      top = Math.max(top, GROUND_Y - (c.y - CRATE_H));
    }
  }
  return top;
}

// Dano num caixa: lascas de madeira, rachou no 1º tiro de pistola,
// quebrou no 2º (12/rifle do Palito/explosão inimiga: 1 só). Os de cima da
// pilha caem com gravidade (updateCrates), como na Fase 1.
function damageCrate(
  s: Fase3State, crate: Fase3Crate, dmg: number,
  events: Fase3Event[], hx: number, hy: number,
): void {
  if (crate.hp <= 0) return;
  crate.hp -= dmg;
  const wood = ['#a37c4a', '#7d5a34', '#54391e'];
  for (let i = 0; i < (crate.hp <= 0 ? 16 : 6); i++) {
    s.particles.push({
      x: hx, y: hy, vx: (rng(s) - 0.5) * 260, vy: -rng(s) * 200,
      life: 0.4 + rng(s) * 0.6, color: wood[i % 3], size: 2 + rng(s) * 4,
    });
  }
  if (crate.hp > 0) { events.push('crateHit'); return; }
  events.push('crateBreak');
  for (const o of s.crates) {
    if (o.hp > 0 && o.x === crate.x && o.y < crate.y) {
      o.falling = true; o.vy = 0; // perdeu o apoio: cai p/ o lugar dele
    }
  }
}
function updateCrates(s: Fase3State, dt: number, events: Fase3Event[]): void {
  for (const c of s.crates) {
    if (c.hp <= 0 || !c.falling) continue;
    // pousa no chão ou em cima do caixa de baixo que restou
    let floor = GROUND_Y;
    for (const o of s.crates) {
      if (o !== c && o.hp > 0 && !o.falling && o.x === c.x && o.y > c.y) {
        floor = Math.min(floor, o.y - CRATE_H);
      }
    }
    c.vy = Math.min(18 * 60, c.vy + JAY_GRAVITY * dt);
    c.y += c.vy * dt;
    if (c.y >= floor) {
      c.y = floor; c.vy = 0; c.falling = false;
      dust(s, c.x + CRATE_W / 2, c.y - 2, 5, '#a37c4a');
      events.push('crateHit'); // baque da madeira pousando
    }
  }
}

// Cobertura protege quem está agachado/deitado ATRÁS DO VÃO DESENHADO
// dela (centro do corpo dentro de [c.x, c.x+c.w], atirador fora do vão).
// A regra antiga (centro da cobertura a <88px e do lado do atirador)
// protegia quem agachava AO LADO do muro, corpo inteiro visível
// (proteção invisível), e deixava desprotegido quem agachava no centro
// exato da cobertura e vários nascimentos do trio (Jay 5–10px além do
// centro do bloco/mureta, Palito deitado no centro do muro). A cobertura
// é desenhada na frente dos personagens; com o topo a ≤72px (Cris,
// 2026-12-21) a bala de quem está em pé passa por cima, e agachado
// dentro do vão segue protegido — abstração da fase, como já era
// nos pneus (68) e na mureta larga (72).
// Em pé a cabeça aparece acima do muro: não protege.
export function coverProtects(
  s: Fase3State, fromX: number, who: Actor = s.prata, fromY = GROUND_Y,
): boolean {
  const low = who.pose === 'crouch' || who.pose === 'aimCrouch'
    || who.pose === 'crouchShoot' || who.pose === 'prone';
  // ferro-velho SÓLIDO: ninguém fica DENTRO do carro/caixa — quem
  // se esconde fica atrás da face, no vão. Protege abaixado/deitado
  // encostado atrás de caixa/carro (topo ≥55px) e até EM PÉ atrás
  // de pilha de 2/3 (110/165px cobre a cabeça de ~118px), com o
  // atirador do outro lado do sólido.
  if (who.x >= SCRAP_X0 - 90 && who.x <= SCRAP_X1 + 90
    && Math.abs(who.feetY - GROUND_Y) <= 3) {
    // sólido alto NO CAMINHO da bala (cabine do carro, coluna,
    // pilha de 2): o tiro bate nele mesmo com o alvo em pé atrás
    for (const sol of scrapSolids(s)) {
      const between = (fromX < sol.x0 && who.x > sol.x1)
        || (fromX > sol.x1 && who.x < sol.x0);
      if (between && sol.top <= who.feetY - 70 && sol.bottom >= who.feetY - 10) {
        return true;
      }
    }
    for (const sol of scrapSolids(s)) {
      const topH = GROUND_Y - sol.top;
      // UM caixote só (55px) NÃO esconde o rosto de quem abaixa
      // atrás dele (Cris, 2026-12-23: 'se restar um caixote só,
      // mesmo o inimigo abaixado meu tiro deve pegar nele porque
      // o rosto dele fica exposto') — vale dos dois lados.
      // Pilha de 2 (110), pneus (104) e carro (78/116) protegem
      // abaixado como aprovado.
      if (sol.kind === 'caixa' && topH <= CRATE_H + 1) continue;
      if (topH < (low ? 50 : 100)) continue;
      const behindLeft = who.x < sol.x0 && sol.x0 - who.x <= 78 && fromX > sol.x1;
      const behindRight = who.x > sol.x1 && who.x - sol.x1 <= 78 && fromX < sol.x0;
      if (behindLeft || behindRight) return true;
    }
    if (!low) return false;
  } else if (!low) {
    return false;
  }
  // cobertura do MESMO nível de quem se esconde (chão ou telhado);
  // atirador fora do vão desenhado, ou abaixo do topo dela (tiro de
  // baixo p/ cima bate na mureta/bloco da laje)
  return activeCovers(s).some((c) => {
    const baseY = c.y ?? GROUND_Y;
    // um caixote só: rosto exposto, não protege (ver acima)
    if (c.kind === 'caixaMadeira' && crateStackTop(s, c.x + CRATE_W / 2) <= CRATE_H) {
      return false;
    }
    return Math.abs(baseY - who.feetY) < 3
      && who.x >= c.x && who.x <= c.x + c.w
      && (fromX < c.x || fromX > c.x + c.w || fromY > baseY - c.h);
  });
}

// ── Sólidos do ferro-velho: nem carro nem caixas dá pra passar
// por dentro (Cris, 2026-12-23, reprovando a v1 atravessável).
// Retângulos das caixas vivas + corpo/cabine do carro (hitboxes da
// plataforma sprite da Fase 1: corpo topo ~78px, cabine ~116px).
interface ScrapSolid {
  x0: number; x1: number; top: number; bottom: number;
  kind: 'caixa' | 'carro' | 'pneu';
  crateId?: number; tireId?: number;
}
function scrapSolids(s: Fase3State, includeTires = true): ScrapSolid[] {
  const out: ScrapSolid[] = [];
  for (const c of s.crates) {
    if (c.hp <= 0) continue;
    out.push({
      x0: c.x, x1: c.x + CRATE_W, top: c.y - CRATE_H, bottom: c.y,
      kind: 'caixa', crateId: c.id,
    });
  }
  // pneus só entram como ESCUDO de bala inimiga; p/ colisão de
  // corpo eles não existem (esconderijo: passa por trás)
  if (includeTires) for (const t of s.tires) {
    if (!t.alive) continue;
    out.push({
      x0: t.x, x1: t.x + TIRE_W, top: GROUND_Y - TIRE_TOP, bottom: GROUND_Y,
      kind: 'pneu', tireId: t.id,
    });
  }
  out.push({ x0: SCRAP_CAR_X + 45, x1: SCRAP_CAR_X + 454, top: GROUND_Y - 78, bottom: GROUND_Y, kind: 'carro' });
  out.push({ x0: SCRAP_CAR_X + 151, x1: SCRAP_CAR_X + 401, top: GROUND_Y - 116, bottom: GROUND_Y - 78, kind: 'carro' });
  return out;
}
// Superfície do carro p/ pisar (perfil das hitboxes da Fase 1):
// capô 78 → rampa do para-brisa → teto 116 → rampa traseira →
// porta-malas 79. Fora do corpo, null.
function carSurfaceY(x: number): number | null {
  const lx = x - SCRAP_CAR_X;
  if (lx < 45 || lx > 454) return null;
  if (lx < 151) return GROUND_Y - 78;
  if (lx < 202) return GROUND_Y - (88 + ((lx - 151) / 51) * 32);
  if (lx <= 346) return GROUND_Y - 116;
  if (lx < 401) return GROUND_Y - (118 - ((lx - 346) / 55) * 50);
  return GROUND_Y - 79;
}
// Superfície sólida mais alta sob o centro do ator no ferro-velho
// (topo da pilha de caixas ou perfil do carro); null fora das ilhas.
function scrapSurfaceY(s: Fase3State, x: number): number | null {
  let best: number | null = carSurfaceY(x);
  for (const c of s.crates) {
    if (c.hp <= 0) continue;
    if (x >= c.x - 4 && x <= c.x + CRATE_W + 4) {
      const top = c.y - CRATE_H;
      if (best === null || top < best) best = top;
    }
  }
  return best;
}
// Resolve a colisão sólida de um ator depois do movimento dele:
// degrau de 55px sobe andando (escada de caixas), capô/porta-malas
// do carro (78px) também, rampa do para-brisa sobe gradual —
// rolando ou deitado NÃO sobe, bate na face; parede mais alta que
// a superfície real (coluna de 3, lateral da pilha de 2 vindo do
// chão, cabine vindo do chão) bloqueia e devolve p/ o lado de
// onde veio. No ar, bate na lateral; por cima do topo, passa e
// pousa (supportY). Vale p/ Jay, Palito, Prata, automático e
// capangas — ninguém atravessa carro/caixa em nenhuma direção.
const SCRAP_HALF = 22; // meia-largura do corpo
function resolveScrapSolid(
  s: Fase3State, a: Actor, prevX: number, prevFeetY: number,
): boolean {
  // Escalando/pulando a pilha (Palito automático, Prata, Jay
  // automática): a interpolação da subida é dona da posição.
  // Resolver o sólido no meio dela empurrava o corpo de volta
  // p/ a face da caixa a cada quadro e a subida recompunha a
  // posição no quadro seguinte — o Palito oscilava entre dois
  // lugares e lia como duplicidade transparente/fantasma
  // (Cris, 2026-12-25: 'o problema não é os sprites mas a forma
  // que ele segue'). Sem o resolver no meio, um corpo só, opaco,
  // subindo contínuo até o topo.
  if (a.scrapClimb) return false;
  if (a.x < SCRAP_X0 - 90 || a.x > SCRAP_X1 + 90) return false;
  let blocked = false;
  const height = bodyHeight(a);
  for (let pass = 0; pass < 3; pass++) {
    let moved = false;
    // superfície sob o corpo inteiro (centro + bordas): encostando
    // na face, a borda já está sobre o degrau/capô
    const surfCands = [a.x - 20, a.x, a.x + 20]
      .map((x) => scrapSurfaceY(s, x)).filter((v) => v !== null);
    const surf = surfCands.length ? Math.min(...surfCands) : null;
    for (const sol of scrapSolids(s, false)) {
      if (a.x + SCRAP_HALF <= sol.x0 || a.x - SCRAP_HALF >= sol.x1) continue;
      if (a.feetY <= sol.top + 2 || a.feetY - height >= sol.bottom - 2) continue;
      if (Math.abs(a.feetY - sol.top) <= 3) continue; // em cima dele
      // pisando na superfície real (rampa/teto/pilha): o retângulo
      // que sobe acima dela no centro não empurra quem está em cima
      if (surf !== null && Math.abs(a.feetY - surf) <= 3 && sol.top < a.feetY - 3) continue;
      // descendo a rampa traseira/teto do carro: pés a ≤14px da
      // superfície do carro não são empurrados p/ fora da cabine
      const carSurfCands = [a.x - 20, a.x, a.x + 20]
        .map((x) => carSurfaceY(x)).filter((v) => v !== null);
      const carSurfNow = carSurfCands.length ? Math.min(...carSurfCands) : null;
      if (carSurfNow !== null && Math.abs(a.feetY - carSurfNow) <= 18
        && (Math.abs(sol.top - (GROUND_Y - 116)) <= 3
          || Math.abs(sol.top - (GROUND_Y - 78)) <= 3)) {
        // quem anda pela rampa (Prata/automático) acompanha a
        // superfície subindo, sem ficar preso na face da cabine
        if (a.feetY > carSurfNow && a.pose !== 'jump' && a.pose !== 'roll'
          && a.pose !== 'prone') a.feetY = carSurfNow;
        continue;
      }
      const surfStep = surf !== null ? prevFeetY - surf : -1;
      // degrau só vindo do apoio (andando), nunca caindo ao lado da
      // parede no ápice do pulo — senão a coluna de 3 vira escada
      const prevSurf = scrapSurfaceY(s, prevX);
      // apoio anterior é a superfície NO NÍVEL dos pés — a caixa
      // vizinha ao lado (topo 55px acima do chão) não é apoio de
      // quem está no chão encostado nela, senão o degrau some
      const prevSupport = Math.min(supportY(s, prevX, prevFeetY),
        prevSurf !== null && Math.abs(prevSurf - prevFeetY) <= 12
          ? prevSurf : Infinity);
      const groundedStep = (a.vy ?? 0) >= 0 && (a.vy ?? 0) <= 60
        && a.pose !== 'jump' && a.pose !== 'jumpShoot'
        && a.pose !== 'jumpUp' && a.pose !== 'jumpDown'
        && prevSupport - prevFeetY <= 58 && prevFeetY - prevSupport <= 12
        && a.pose !== 'roll'
        && a.pose !== 'prone' && !a.climbing;
      const carCands = [a.x - 20, a.x, a.x + 20]
        .map((x) => carSurfaceY(x)).filter((v) => v !== null);
      const carSurf = carCands.length ? Math.min(...carCands) : null;
      const canStep = groundedStep && surf !== null && surfStep > 0 && (
        // degrau de caixa: a superfície real é o topo deste sólido
        (surfStep <= 58 && Math.abs(surf - sol.top) <= 3)
        // capô/porta-malas do carro: degrau de 78px, como na Fase 1
        || (surfStep <= 82 && Math.abs(surf - (GROUND_Y - 78)) <= 3
          && Math.abs(sol.top - (GROUND_Y - 78)) <= 3)
        // rampa do para-brisa/traseira: sobe gradual pela superfície
        || (surfStep <= 58 && carSurf !== null && Math.abs(surf - carSurf) <= 3
          && Math.abs(sol.top - (GROUND_Y - 116)) <= 3));
      if (canStep && surf !== null) {
        a.feetY = surf;
        moved = true;
        continue;
      }
      if (prevX + SCRAP_HALF <= sol.x0 + 2) a.x = sol.x0 - SCRAP_HALF;
      else if (prevX - SCRAP_HALF >= sol.x1 - 2) a.x = sol.x1 + SCRAP_HALF;
      else a.x = a.x < (sol.x0 + sol.x1) / 2 ? sol.x0 - SCRAP_HALF : sol.x1 + SCRAP_HALF;
      blocked = true;
      moved = true;
    }
    if (!moved) break;
  }
  return blocked;
}


// ── Automático/Prata sobre o sólido do ferro-velho ─────────────
// Cris, 2026-12-24: 'prata e palito no automatico ficam presos
// nas caixas pois não pulam. prata pode pular pois ele tem
// movimento/sprite pra isso da primeira e segunda fase. palito,
// pode criar folhas de sprites que ele pode dar um pulo mínimo e
// escalar, já que ele carrega mais peso.' Jay automática pula
// com a folha dela. Ninguém corre no lugar contra a pilha:
// sobe degrau a degrau (55px por caixa) animado, atravessa o
// topo e desce do outro lado com a gravidade de sempre — sem
// teleporte, sem quebrar caixa, sem tomar a frente. Pneu é
// esconderijo em primeiro plano: passa por trás, como aprovado.
function scrapObstacleAhead(
  s: Fase3State, a: Actor, targetX: number,
): { topY: number; toX: number; dir: 1 | -1 } | null {
  if (a.x < SCRAP_X0 - 120 || a.x > SCRAP_X1 + 120) return null;
  const dir = (targetX >= a.x ? 1 : -1) as 1 | -1;
  if (Math.abs(targetX - a.x) < 34) return null;
  for (const probe of [26, 34, 42]) {
    const px = a.x + dir * probe;
    const surf = scrapSurfaceY(s, px);
    if (surf === null) continue;
    if (a.feetY - surf <= 58) continue; // degrau: resolveScrapSolid sobe andando
    // parede de verdade entre ele e o alvo (alvo além do sólido)
    const sol = scrapSolids(s, false).find((o) =>
      px >= o.x0 - 4 && px <= o.x1 + 4 && Math.abs(o.top - surf) <= 3);
    if (!sol) continue;
    // alvo além da parede OU dentro dela (ponto de retaguarda
    // caindo na pilha): sobe p/ o topo e continua de lá
    const beyond = dir > 0 ? targetX > sol.x0 + 10 : targetX < sol.x1 - 10;
    if (!beyond) continue;
    const toX = sol.kind === 'carro'
      ? a.x + dir * 78 // capô/teto: pousa sobre o perfil do carro
      : (sol.x0 + sol.x1) / 2; // centro do topo da pilha
    return { topY: surf, toX, dir };
  }
  return null;
}

function startScrapClimb(
  s: Fase3State, a: Actor, targetX: number,
): boolean {
  if (a.scrapClimb) return true;
  const ob = scrapObstacleAhead(s, a, targetX);
  if (!ob) return false;
  const height = a.feetY - ob.topY;
  const stages = Math.max(1, Math.ceil(height / CRATE_H));
  // Palito pesado: ~0,5s por caixa escalando; Prata/Jay pulam
  // degrau a degrau, mais rápido, sem virar voo.
  const perStage = a.kind === 'palito' ? 0.5 : a.kind === 'prata' ? 0.34 : 0.3;
  a.scrapClimb = {
    t: 0, dur: stages * perStage, fromX: a.x, fromY: a.feetY,
    toX: ob.toX, toY: ob.topY, dir: ob.dir, stages,
  };
  a.face = ob.dir;
  a.vy = 0;
  return true;
}

// Avança a escalada/pulo em curso; true = ele está nela (quem
// chama não aplica o seguir normal neste quadro).
function updateScrapClimb(s: Fase3State, a: Actor, dt: number): boolean {
  const cl = a.scrapClimb;
  if (!cl) return false;
  // a pilha quebrou embaixo dele no meio da subida: solta e cai
  // com gravidade no apoio real, sem flutuar nem teleportar
  const destSurf = scrapSurfaceY(s, cl.toX);
  if (destSurf === null || destSurf > cl.toY + 12) {
    a.scrapClimb = undefined;
    a.vy = 0;
    return false;
  }
  cl.t += dt;
  const p = Math.min(1, cl.t / cl.dur);
  const ease = p * p * (3 - 2 * p);
  a.face = cl.dir;
  a.x = cl.fromX + (cl.toX - cl.fromX) * ease;
  if (a.kind === 'palito') {
    // escalada pesada: sobe contínuo degrau a degrau, corpo
    // colado na face, folha própria de pulo mínimo/escalada
    a.feetY = cl.fromY + (cl.toY - cl.fromY) * ease;
    a.pose = 'climb';
    a.anim += dt * 10;
  } else {
    // Prata/Jay: um pulinho por degrau (parábola curta por caixa)
    const stageFloat = p * cl.stages;
    const frac = stageFloat - Math.floor(stageFloat);
    const baseY = cl.fromY + (cl.toY - cl.fromY) * p;
    a.feetY = baseY - Math.sin(Math.PI * Math.min(1, frac)) * 16;
    a.vy = frac < 0.5 ? -1 : 1; // quadro subida/descida da folha
    a.pose = 'jump';
    a.anim += dt * 12;
  }
  if (p >= 1) {
    a.x = cl.toX;
    a.feetY = cl.toY;
    a.vy = 0;
    a.scrapClimb = undefined;
    a.pose = 'stand';
  }
  return true;
}

// ── Telhados e escadas ─────────────────────────────────────────────
// Apoio sob os pés: a laje mais alta que está no nível dos pés ou
// abaixo deles; sem laje, o chão da rua (sempre jogável embaixo).
function supportY(s: Fase3State, x: number, feetY: number): number {
  let best = GROUND_Y;
  for (const pl of FASE3_PLATFORMS) {
    if (x >= pl.x - 4 && x <= pl.x + pl.w + 4 && pl.y >= feetY - 2 && pl.y < best) {
      best = pl.y;
    }
  }
  // ferro-velho: topo da pilha de caixas e do carro é apoio sólido
  // — pula/pousa em cima das ilhas baixas (110px) e do capô/teto do
  // carro (78/116px); a coluna de 3 (165px) o pulo dela (~154px)
  // não alcança. Quebrou a caixa embaixo, o apoio some e ela cai.
  // apoio sob o corpo inteiro (centro + bordas), igual à colisão:
  // encostando na face do degrau/capô, a borda já está sobre ele
  for (const c of s.crates) {
    if (c.hp <= 0) continue;
    const top = c.y - CRATE_H;
    if (x + 20 >= c.x - 4 && x - 20 <= c.x + CRATE_W + 4
      && top >= feetY - 2 && top < best) {
      best = top;
    }
  }
  for (const cx of [x - 20, x, x + 20]) {
    const carTop = carSurfaceY(cx);
    // rampa: a superfície sobe gradual sob a borda do corpo — até
    // 14px acima dos pés ainda é apoio (senão ela 'cai' na rampa)
    if (carTop !== null && carTop >= feetY - 14 && carTop < best) {
      best = carTop;
    }
  }
  return best;
}
function ladderAt(x: number): Fase3Ladder | undefined {
  return FASE3_LADDERS.find((l) => Math.abs(x - l.x) <= 28);
}
// Escada: encostar e ↑ sobe, ↓ desce (teclado, joystick do celular
// e direcional/analógico do controle escrevem as mesmas teclas).
// Sair andando no topo/base; direção no meio solta e cai com
// gravidade — nunca prende o jogador.
function updateClimb(p: Actor, input: Fase3Input, dt: number): boolean {
  const k = input.keys;
  const lad = ladderAt(p.x);
  if (!p.climbing) {
    if (!lad) return false;
    const upEdge = k.up && !p.prevUp;
    const downEdge = k.down && !p.prevDown;
    if (upEdge && p.feetY > lad.topY + 4) {
      p.climbing = true; p.x = lad.x; p.vy = 0;
    } else if (downEdge && p.feetY <= lad.topY + 4 && p.feetY < GROUND_Y - 4) {
      p.climbing = true; p.x = lad.x; p.vy = 0;
    } else return false;
  }
  if (!lad) { p.climbing = false; return false; }
  const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  if (dir !== 0 && p.feetY > lad.topY + 4 && p.feetY < GROUND_Y - 4) {
    p.climbing = false; p.vy = 0; // soltou da escada: cai com gravidade
    return false;
  }
  const speed = 155;
  if (k.up) p.feetY -= speed * dt;
  if (k.down) p.feetY += speed * dt;
  p.pose = 'climb';
  p.face = 1;
  if (k.up || k.down) p.anim += dt * 16;
  if (p.feetY <= lad.topY) {
    p.feetY = lad.topY; p.climbing = false; p.pose = 'stand'; // saiu no telhado
  } else if (p.feetY >= GROUND_Y) {
    p.feetY = GROUND_Y; p.climbing = false; p.pose = 'stand'; // saiu na rua
  }
  return true;
}

// HP INDIVIDUAL (Cris, 2026-12-21): dano tira só do HP de quem foi
// atingido, como a munição. Trocar de personagem não cura nem
// transfere dano; invencibilidade curta também é de cada um. O
// companheiro inativo não é alvo (tiro inimigo e granada miram o
// ativo) e não morre seguindo atrás fora de tela.
function heroHp(a: Actor): number { return a.hp ?? HERO_MAX_HP; }
// Morte no grupo (Cris, 2026-12-23): 'a tela de game over deve
// ser como no da primeira fase mas mudando para algo que foram
// mortos e com opção de reiniciar a fase ou voltar pro menu
// principal. mas atenção que isso é so se acabar todas as vidas
// pois se morrerem e ainda tiverem vidas, devem voltar pro cp
// mais proximo'. Quem chama já consumiu exatamente 1 vida.
function onGroupDeath(s: Fase3State): void {
  if (s.lives > 0) {
    setAct(s, 'respawn'); // breve queda visível e volta ao checkpoint
  } else {
    s.gameOverSel = 0;
    s.goPrevUp = false; s.goPrevDown = false;
    setAct(s, 'gameover');
  }
}
function respawnAtCheckpoint(s: Fase3State): void {
  if (s.checkpoint === 'dente-falha') {
    s.denteScene = null;
    s.prata.hitFrame = undefined; s.prata.settledT = undefined; s.dente.settledT = undefined; s.dente.shootFrame = undefined; s.dente.denteHitFrame = undefined; s.dente.denteFallFrame = undefined;
    setupFinalApproach(s);
    restoreCheckpointAmmo(s);
  } else if (s.checkpoint === 'dente') {
    setupFinalApproach(s);
    restoreCheckpointAmmo(s);
  } else {
    // Checkpoint da ponte é respawn (Cris, 2026-12-24): assim
    // como os inimigos comuns reaparecem, o sniper da torre
    // também volta vivo e, morto de novo, deixa a caixa outra vez.
    if (s.respawnPoint === 'meio') s.sniperKilled = false;
    setupTrecho(s, s.respawnPoint === 'meio' ? SNIPER_SEG
      : s.respawnPoint === 'ferrovelho' ? SCRAP_SEG : 1);
    restoreCheckpointAmmo(s);
  }
}
// Geometria dos botões do game over (desenho e clique/toque leem
// daqui — teclado, controle e celular navegam o mesmo painel)
export function gameOverButtons(): Array<{ x: number; y: number; w: number; h: number }> {
  const cx = CANVAS_W / 2;
  const y = CANVAS_H / 2 - 180;
  return [
    { x: cx - 170, y: y + 232 - 20, w: 340, h: 40 },
    { x: cx - 170, y: y + 284 - 20, w: 340, h: 40 },
  ];
}
function damagePlayer(
  s: Fase3State, dmg: number, events: Fase3Event[], who: Actor = s.prata,
  invulnAfter = 0.55,
): boolean {
  if (s.act === 'gameover' || s.act === 'respawn') return false;
  if (who.kind !== 'jay' && who.kind !== 'palito') return false;
  if ((who.invulnT ?? 0) > 0) return false;
  who.hp = Math.max(0, heroHp(who) - dmg);
  who.flash = 160;
  who.invulnT = invulnAfter;
  if (activeActor(s) === who) { s.hp = who.hp; s.invuln = invulnAfter; }
  s.shake = Math.max(s.shake, 5);
  events.push('playerHit');
  if (who.hp <= 0) {
    who.pose = 'dead';
    who.rollT = 0; who.knockT = 0; who.blinkT = 0; who.climbing = false;
    s.lives = Math.max(0, s.lives - 1); // 1 vida do grupo (Cris, 2026-12-23)
    onGroupDeath(s);
    events.push('death');
  }
  return true;
}

// ── Capanga bloqueia a passagem (Cris, 2026-12-21) ─────────────────
// Corpo a corpo no MESMO nível: o herói ativo não atravessa capanga
// vivo correndo, rolando ou pulando baixo — p/ passar por aquele
// ponto tem que derrubar ele. Tentar rende facada de 2 BLOCOS,
// empurrão p/ o lado de onde veio, invencibilidade
// breve e cooldown do capanga. Outro nível (telhado sobre a rua,
// rua sob a laje, pulo alto por cima) segue rota legítima.
// Companheiro inativo e Prata não tomam facada nem bloqueiam.
const BLOCK_DIST = 54;      // distância mínima entre centros (corpos encostados)
const KNIFE_DMG = 2;        // 2 blocos (era metade dos 100 pontos)
const KNIFE_ANIM = 0.38;    // segundos da animação do golpe
const KNIFE_CD = 1.15;      // cooldown do capanga entre facadas
const KNIFE_KNOCK_T = 0.28; // duração do empurrão
const KNIFE_KNOCK_SPEED = 390;
// Recuo da granada/bomba (Cris, 2026-12-28): Jay/Palito atingidos
// dão uma recuada curta p/ longe do centro da explosão, piscando,
// p/ mostrar que a granada pegou mesmo — como nos jogos clássicos.
// ~58px em 0,34s desacelerando; o piscar dura a invencibilidade
// curta do dano (0,55s), sem criar invencibilidade nova.
const GRENADE_KNOCK_T = 0.34;
const GRENADE_KNOCK_SPEED = 340;
const GRENADE_BLINK_T = 0.55;

function bodyHeight(a: Actor): number {
  return a.pose === 'crouch' || a.pose === 'aimCrouch' || a.pose === 'crouchShoot'
    || a.pose === 'roll' || a.pose === 'prone' ? 88 : 112;
}
function bodiesOverlap(hero: Actor, e: Enemy): boolean {
  if (hero.climbing) return false; // escada é rota vertical, não corpo a corpo
  const heroTop = hero.feetY - bodyHeight(hero);
  const enemyTop = e.feetY - bodyHeight(e);
  return hero.feetY > enemyTop + 8 && heroTop < e.feetY - 8;
}

function resolveEnemyBlock(
  s: Fase3State, hero: Actor, prevX: number, events: Fase3Event[],
  enemyPrevX?: Map<number, number>,
): void {
  if (s.act !== 'tiroteio') return;
  for (const e of s.enemies) {
    if (e.phase === 'dead' || e.closeJumping) continue; // caído/pulando p/ trás não bloqueia nem faca
    if (!bodiesOverlap(hero, e)) continue;
    const ePrevX = enemyPrevX?.get(e.id) ?? e.x;
    const dx = hero.x - e.x;
    if (Math.abs(dx) >= BLOCK_DIST
      && Math.sign(prevX - ePrevX) === Math.sign(dx)) continue;
    // lado de onde o herói veio (antes do quadro); se já nasceu
    // encostado, o lado mais próximo — sem facada por spawn/troca
    const cameFrom = Math.sign(prevX - ePrevX) || Math.sign(dx) || -hero.face;
    const heroMoved = hero.x - prevX;
    const enemyMoved = e.x - ePrevX;
    const tryingThrough = heroMoved * cameFrom < -0.4
      || (Math.sign(prevX - ePrevX) !== 0
        && Math.sign(hero.x - e.x) !== Math.sign(prevX - ePrevX));
    // capanga avançando/recuando p/ cima do herói parado: quem para
    // é ele (o jogador não tentou atravessar, sem facada nem empurrão)
    if (!tryingThrough && Math.abs(heroMoved) <= 0.4
      && enemyMoved * Math.sign(ePrevX - prevX) < -0.4) {
      const side = Math.sign(ePrevX - prevX) || 1;
      e.x = hero.x + side * BLOCK_DIST;
      continue;
    }
    // barreira corporal: nunca cruza o plano do capanga vivo
    hero.x = Math.max(WORLD_MIN, Math.min(WORLD_MAX - 40, e.x + cameFrom * BLOCK_DIST));
    e.face = (cameFrom > 0 ? 1 : -1) as 1 | -1;
    if (!tryingThrough) continue;
    if ((e.knifeCd ?? 0) > 0 || (hero.invulnT ?? 0) > 0) continue;
    // facada: animação, metade do HP, empurrão p/ trás
    e.knifeT = KNIFE_ANIM;
    e.knifeCd = KNIFE_CD;
    e.knifeDir = cameFrom as 1 | -1;
    e.pose = 'knife';
    e.aiMode = 'normal'; // o golpe interrompe reação/recuo em curso
    hero.rollT = 0; // o giro morre no corpo dele
    hero.knockDir = cameFrom as 1 | -1;
    hero.knockT = KNIFE_KNOCK_T;
    hero.knockDur = KNIFE_KNOCK_T;
    hero.knockSpeed = KNIFE_KNOCK_SPEED;
    events.push('knife');
    reactBalloon(s, e, 'Sai daqui!');
    damagePlayer(s, KNIFE_DMG, events, hero, 0.85);
    if ((hero.hp ?? 1) <= 0) return; // morreu na facada: respawn normal
  }
}

// Empurrão (facada ou granada): desliza p/ trás desacelerando, sem
// atravessar outro capanga em cadeia (a barreira resolve de novo no
// fim do quadro, já com invencibilidade/cooldown — sem facada
// dupla) nem sólido do ferro-velho (resolveScrapSolid no quadro).
function updateKnockback(s: Fase3State, hero: Actor, dt: number): void {
  if ((hero.knockT ?? 0) <= 0) return;
  const dur = hero.knockDur ?? KNIFE_KNOCK_T;
  const speed = hero.knockSpeed ?? KNIFE_KNOCK_SPEED;
  const k = Math.max(0, (hero.knockT ?? 0) / dur);
  hero.x = Math.max(WORLD_MIN, Math.min(WORLD_MAX - 40,
    hero.x + (hero.knockDir ?? -1) * speed * k * dt));
  hero.knockT = Math.max(0, (hero.knockT ?? 0) - dt);
}

// Perfis jogáveis: Jay ágil (tiro SEM limite de alcance, Cris
// 2026-12-19); Palito lento, rifle deitado.
// O Prata NÃO é jogável no tiroteio.
// Jay Metal Slug (Cris, 2026-12-19): mira MANUAL e dinâmica — anda
// atirando, mira p/ cima, diagonal plantada, abaixada atira, pula e
// rola como nas outras fases. SEM limite de alcance (Cris,
// 2026-12-19): a bala vai além da retícula até acertar inimigo,
// cobertura, chão ou sair do mundo — inclusive o telhado de longe.
// Passar sob fogo também avança: o Palito é opção (X), nunca obrigação.
// Carregador maior (12) e recarga mais rápida p/ não travar o ritmo.
const HERO_PROFILE = {
  jay:    { speed: 245, magSize: 12, reloadTime: 0.9, cooldown: 0.24 }, // sem range: tiro sem limite
  palito: { speed: 150, crouchSpeed: 55,  range: 1280, magSize: 5, reloadTime: 1.8, cooldown: 0.90 }, // recarga do cartucho: 1,8s
} as const;

// Escopeta 12 pegável da Jay (Cris, 2026-12-22): capanga de
// escopeta morto deixa a arma piscando; Jay ativa em cima dela +
// ↓ pega (não pega só passando; Palito/Prata/automática não
// pegam). Munição aleatória de 1 a 3 balas, tiro mata com 1 só,
// cadência lenta com pump entre tiros. Com a 12 ela anda mais
// lenta — intermediário entre ela (245px/s) e o Palito
// (150px/s): 195px/s. Rola e pula; faca NÃO joga com a 12 na mão
// (custo da arma pesada) e recarga da pistola não se aplica.
// Acabou: larga a 12 e volta p/ a pistola na hora (a largada sem
// bala some, não vira drop de novo). Pegar outra 12 já tendo uma
// substitui pela nova, com a munição sorteada dela. Trocar p/ o
// Palito mantém a 12 com ela (automática não gasta as balas).
export const JAY_SHOTGUN_SPEED = 195;
export const JAY_SHOTGUN_COOLDOWN = 0.85;
// Metralhadora pegável da Jay (Cris, 2026-12-22): MESMA coisa da
// 12 — capanga de submetralhadora morto deixa a arma piscando,
// Jay ativa em cima + ↓ pega, munição aleatória de 1 a 3
// DISPAROS e cada disparo solta a rajada sequencial de 6 tiros
// (a mesma sequência do inimigo: 6 balas a cada 0,09s, leve
// espalhamento), matando na hora quem acertar. Cadência entre
// disparos de 0,7s (rajada de ~0,45s + respiro). Com ela na mão
// anda na mesma velocidade intermediária da 12 (195px/s), rola,
// pula e sobe escada nas folhas aprovadas; faca NÃO joga e
// recarga da pistola não se aplica (munição de pistola segue
// coletando ao encostar). Acabou: larga e volta p/ a pistola.
// Pegar a 12 substitui a metralhadora e vice-versa. Já com ela
// em mãos, os disparos do capanga de submetralhadora morto
// SOMAM direto nela, sem drop — mesma regra da 12.
export const JAY_SMG_SPEED = 195;
export const JAY_SMG_COOLDOWN = 0.7; // rajada (~0,45s) + respiro entre disparos
export function jayMoveSpeed(p: Actor): number {
  return (p.shotgun ?? 0) > 0 || (p.smg ?? 0) > 0
    ? JAY_SHOTGUN_SPEED : HERO_PROFILE.jay.speed;
}
// Bala da rajada em curso pelo tempo restante do ciclo: 0..5
// durante a sequência de 6 (uma a cada 0,09s), -1 fora dela.
export function jaySmgBurstShot(smgT: number): number {
  if (smgT <= 0) return -1;
  const e = JAY_SMG_COOLDOWN - smgT; // decorrido do ciclo
  if (e >= SMG_BURST_SHOTS * SMG_BURST_INTERVAL) return -1;
  return Math.min(SMG_BURST_SHOTS - 1, Math.floor(e / SMG_BURST_INTERVAL));
}
// Folhas aprovadas no chat (2026-12-22): em pé 6 quadros
// (mira→disparo/recuo→recupera→pump trás c/ cartucho→pump
// frente→mira), abaixada 4 (mira→disparo→pump→mira), 190×158,
// pés na base. O quadro vem do tempo restante do ciclo de
// 0,85s; fora do ciclo, quadro 0 (mira).
export function jayShotgunFrame(shotgunT: number, crouch: boolean): number {
  if (shotgunT <= 0) return 0;
  const e = JAY_SHOTGUN_COOLDOWN - shotgunT; // decorrido do ciclo
  if (crouch) return e < 0.15 ? 1 : e < 0.55 ? 2 : 3;
  return e < 0.12 ? 1 : e < 0.30 ? 2 : e < 0.55 ? 3 : e < 0.72 ? 4 : 5;
}

// Folhas de movimentos com a 12 (Cris, 2026-12-22, aprovadas no
// chat): correr 6 quadros, mira cima/diagonal 4, pulo 5,
// rolamento 6 (cambalhota completa, folha v2 aprovada depois que
// a de 4 quadros leu como mergulho estranho), escada 4 (12 nas
// costas, escada do sprite removida
// na integração — quem desenha a escada é o código, atrás dela).
// Antes ela deslizava correndo com a folha parada, mirava p/ cima
// com a arma horizontal e pulo/rolamento/escada caíam nas poses de
// pistola sem a 12. Quadro da corrida pelo mesmo anim casado com
// o chão (32,5px/quadro a 195px/s, sem deslizar); rolamento pelo
// progresso do giro de 450ms; escada pela altura (climbFrame).
export type JayShotgunSheet = 'stand' | 'crouch' | 'run' | 'aimUp' | 'jump' | 'roll' | 'climb';
export function jayShotgunDraw(
  pose: Pose, shotgunT: number, anim: number, vy: number, rollT: number, feetY: number,
): { sheet: JayShotgunSheet; frame: number } | null {
  const recoil = shotgunT > 0 && (JAY_SHOTGUN_COOLDOWN - shotgunT) < 0.15;
  switch (pose) {
    case 'stand': case 'aim':
      return { sheet: 'stand', frame: jayShotgunFrame(shotgunT, false) };
    case 'crouch': case 'aimCrouch': case 'crouchShoot':
      return { sheet: 'crouch', frame: jayShotgunFrame(shotgunT, true) };
    case 'run': case 'runShoot':
      return { sheet: 'run', frame: Math.floor(anim * 0.75) % 6 };
    case 'aimUp':
      return { sheet: 'aimUp', frame: recoil ? 1 : 0 };
    case 'aimDiag':
      return { sheet: 'aimUp', frame: recoil ? 3 : 2 };
    case 'jump':
      return { sheet: 'jump', frame: vy < 0 ? 0 : 1 };
    case 'jumpShoot':
      return { sheet: 'jump', frame: 2 };
    case 'jumpUp':
      return { sheet: 'jump', frame: 3 };
    case 'jumpDown':
      return { sheet: 'jump', frame: 4 };
    case 'roll': {
      const prog = 1 - Math.max(0, Math.min(1, rollT / JAY_ROLL_TIME));
      return { sheet: 'roll', frame: Math.min(5, Math.floor(prog * 6)) };
    }
    case 'climb':
      return { sheet: 'climb', frame: climbFrame(feetY) };
    default:
      return null; // dead/throwKnife: pose da ação manda
  }
}

// Folhas da Jay com a metralhadora (Cris, 2026-12-22, aprovadas
// no chat): corpos/movimentos copiados dos aprovados dela com a
// 12 (bota toda preta, corrida do ciclo aprovado, cambalhota,
// escada copiada da subida aprovada) com a mesma arma curta em
// todas — em pé 6 quadros de tremida da rajada, abaixada 4,
// corrida 6, mira cima 4, diagonal 4, pulo 5, rolamento 6,
// escada 4 (arma nas costas, sem escada no sprite). Quadro da
// rajada pela bala em curso; fora dela, quadro 0 (mira).
export type JaySmgSheet = 'stand' | 'crouch' | 'run' | 'aimUp' | 'aimDiag' | 'jump' | 'roll' | 'climb';
export function jaySmgDraw(
  pose: Pose, smgT: number, anim: number, vy: number, rollT: number, feetY: number,
): { sheet: JaySmgSheet; frame: number } | null {
  const shot = jaySmgBurstShot(smgT);
  switch (pose) {
    case 'stand': case 'aim':
      return { sheet: 'stand', frame: shot >= 0 ? shot : 0 };
    case 'crouch': case 'aimCrouch': case 'crouchShoot':
      return { sheet: 'crouch', frame: shot >= 0 ? shot % 4 : 0 };
    case 'run': case 'runShoot':
      return { sheet: 'run', frame: Math.floor(anim * 0.75) % 6 };
    case 'aimUp':
      return { sheet: 'aimUp', frame: shot >= 0 ? (shot % 2 ? 3 : 1) : 0 };
    case 'aimDiag':
      return { sheet: 'aimDiag', frame: shot >= 0 ? (shot % 2 ? 3 : 1) : 0 };
    case 'jump':
      return { sheet: 'jump', frame: vy < 0 ? 0 : 1 };
    case 'jumpShoot':
      return { sheet: 'jump', frame: 2 };
    case 'jumpUp':
      return { sheet: 'jump', frame: 3 };
    case 'jumpDown':
      return { sheet: 'jump', frame: 4 };
    case 'roll': {
      const prog = 1 - Math.max(0, Math.min(1, rollT / JAY_ROLL_TIME));
      return { sheet: 'roll', frame: Math.min(5, Math.floor(prog * 6)) };
    }
    case 'climb':
      return { sheet: 'climb', frame: climbFrame(feetY) };
    default:
      return null; // dead/throwKnife: pose da ação manda
  }
}

// Folhas de recarga da Jay (Cris, 2026-12-22, visual aprovado no
// chat): 7 quadros de 190×158 (em pé e abaixada) distribuídos nos
// 0,9s da recarga (~128ms/quadro), terminando na pose de mira.
// Só a POSE entra — a mecânica é a de sempre: R ou pente vazio,
// não atira durante, anda/pula/rola/abaixa/joga a faca, trocar p/
// o Palito cancela. No ar, rolando, na escada e jogando a faca a
// pose dessas ações manda (a recarga segue por baixo, sem travar
// movimento nem inventar pose). Na cena final, a Jay atrás do Prata usa a mesma
// folha/som ao recarregar o pente real dela (Cris, 2026-12-24).
export const JAY_RELOAD_FRAMES = 7;
export function jayReloadFrame(reloading: number): number {
  if (reloading <= 0) return -1;
  const elapsed = HERO_PROFILE.jay.reloadTime - reloading;
  return Math.max(0, Math.min(JAY_RELOAD_FRAMES - 1,
    Math.floor(elapsed / HERO_PROFILE.jay.reloadTime * JAY_RELOAD_FRAMES)));
}
// Folhas de escada da Jay e do Palito (Cris, 2026-12-22, visual
// aprovado no chat): 4 quadros de 190×158, três-quartos de costas,
// mãos nos degraus, pistola no coldre / rifle nas costas, sem
// borda branca de recorte. Só a POSE entra — a mecânica é a de
// sempre: ↑ sobe / ↓ desce a 155px/s, face=1, direção no meio
// solta e cai, ↑/↓+direção perto da escada não gruda (diagonal e
// rolamento intactos). O quadro vem da ALTURA dos pés: troca a
// cada degrau de 24px (o espaçamento desenhado da escada), então
// a cadência casa com os 155px/s (~0,155s/quadro) sem deslizar,
// parado na escada congela o quadro e descer inverte o ciclo
// sozinho. Companheiro automático descendo usa a mesma folha.
export const CLIMB_FRAMES = 4;
export function climbFrame(feetY: number): number {
  const rung = Math.floor((GROUND_Y - feetY) / 24);
  return ((rung % CLIMB_FRAMES) + CLIMB_FRAMES) % CLIMB_FRAMES;
}
// Folha do arrasto deitado do Palito (Cris, 2026-12-22, visual
// aprovado no chat, sem achatar o balanço da cabeça): 6 quadros de
// 260×158 — o quadro de exibição dele deitado, mesma âncora da pose
// de mira aprovada (x-130, feet-156), então parar de arrastar já
// cai na pose de atirar sem salto de tamanho nem de posição. Só a
// POSE entra, e só no ANDAR deitado (55px/s): parado deitado e
// atirando deitado mantêm a pose aprovada de sempre. O quadro vem
// da DISTÂNCIA arrastada no sentido do corpo: um a cada 15px
// (~273ms/quadro a 55px/s), mão/joelho plantados acompanhando o
// chão sem patinar; empurrando sem sair do lugar o quadro congela
// (a distância não anda) e arrastar p/ o outro lado inverte o
// ciclo. Sem borda branca de recorte (contorno medido = 0).
export const PALITO_CRAWL_FRAMES = 6;
export const PALITO_CRAWL_PX_PER_FRAME = 15;
export function palitoCrawlFrame(crawlDist: number): number {
  const step = Math.floor(crawlDist / PALITO_CRAWL_PX_PER_FRAME);
  return ((step % PALITO_CRAWL_FRAMES) + PALITO_CRAWL_FRAMES) % PALITO_CRAWL_FRAMES;
}
// Folhas de recarga do Palito (Cris, 2026-12-22, visual aprovado
// no chat): em pé 7 quadros de 190×158 (abaixa rifle→tira
// cartucho→busca no colete→cartucho novo→encaixa→ferrolho→mira),
// deitado 5 quadros de 260×158 (mira→tira→busca→encaixa→mira),
// distribuídos nos 1,8s aprovados. Na cena final, o Palito atrás
// do Prata usa as mesmas folhas/som gastando cartucho real; trocar
// do ativo cancela sem gastar. Na escada/queda a pose da ação
// manda, como na recarga da Jay.
export const PALITO_RELOAD_FRAMES = 7;
export const PALITO_RELOAD_PRONE_FRAMES = 5;
export function palitoReloadFrame(reloading: number, prone: boolean): number {
  if (reloading <= 0) return -1;
  const frames = prone ? PALITO_RELOAD_PRONE_FRAMES : PALITO_RELOAD_FRAMES;
  const elapsed = HERO_PROFILE.palito.reloadTime - reloading;
  return Math.max(0, Math.min(frames - 1,
    Math.floor(elapsed / HERO_PROFILE.palito.reloadTime * frames)));
}
export function jayReloadSheet(pose: Pose): 'stand' | 'crouch' | null {
  if (pose === 'crouch' || pose === 'aimCrouch' || pose === 'crouchShoot') return 'crouch';
  if (pose === 'stand' || pose === 'run' || pose === 'aim' || pose === 'runShoot'
    || pose === 'aimUp' || pose === 'aimDiag') return 'stand';
  return null; // jump*/roll/climb/throwKnife/dead: pose da ação manda
}

// Física do pulo/rolamento nas MESMAS medidas das fases anteriores
// (constants.ts/physics.ts a 60 passos/s: GRAVITY 0.55px/quadro²,
// JUMP_FORCE -13px/quadro; rolamento manual ↓+direção do Prata
// jogável da Fase 1, updatePlayer: giro de 450ms na velocidade de
// corrida PLAYER_SPEED 6,5px/quadro = 390px/s, desacelerando
// ×0,97/quadro ao soltar a direção — NÃO é o ROLL_SPEED 12/190ms
// do shift, que era o que deixava o giro da Jay rápido demais).
const JAY_GRAVITY = 0.55 * 60 * 60;   // 1980 px/s²
const JAY_JUMP_VY = -13 * 60;         // -780 px/s (ápice ~154px)
const JAY_ROLL_SPEED = 6.5 * 60;      // 390 px/s, igual ao Prata da Fase 1
const JAY_ROLL_TIME = 0.45;           // 450ms por giro, igual ao Prata da Fase 1

function resetJayMotion(p: Actor): void {
  p.vy = 0; p.aim = 'front'; p.rollT = 0; p.rollDir = 1; p.rollSpeed = JAY_ROLL_SPEED;
  p.throwT = 0;
  p.crouchT = 0; p.diag = false;
  p.prevDir = 0; p.prevDown = false; p.prevSpace = false;
}

function syncAmmoHud(s: Fase3State, p: Actor): void {
  s.mag = p.mag ?? 0;
  s.reserve = p.reserve ?? 0;
}

const PALITO_OBJETIVO = 'Palito sniper: mouse/direcional de cima mira · clique/C/Espaço atira (encostado em caixa, Espaço escala; não pula: rifle pesa; 5 tiros + 3 cartuchos, R recarrega, mata na hora, atravessa cobertura) · ↓ deitado · X Jay · capanga vivo bloqueia: facada −2 blocos';

// Recarga própria de cada herói: ativo na gameplay e Jay/Palito
// atrás do Prata SÓ na cena final (Cris, 2026-12-24) respeitam a
// munição real e recarregam com animação/som aprovados — Jay 0,9s
// do pente/reserva, Palito 1,8s gastando 1 cartucho inteiro p/
// voltar aos 5, inclusive em recarga parcial. O gasto só acontece
// quando a recarga TERMINA: trocar do ativo no meio cancela sem
// gastar (regra aprovada), respawn idem. Desde 2026-12-25 o
// companheiro automático da gameplay geral também gasta munição
// real e recarrega sozinho; essa recarga automática CONTINUA ao
// trocar (reloadAuto), para a troca não virar botão de cancelar.
function heroProfile(p: Actor) {
  return HERO_PROFILE[p.kind as keyof typeof HERO_PROFILE];
}
function syncReloadHud(s: Fase3State): void {
  s.reloading = Math.max(0, activeActor(s).reloadT ?? 0);
}
function actorOnScreen(s: Fase3State, a: Actor): boolean {
  return a.x >= s.camera.x - 40 && a.x <= s.camera.x + CANVAS_W + 40;
}
function startHeroReload(
  s: Fase3State, events: Fase3Event[], p: Actor, finalCover = false,
  auto = false,
): boolean {
  const prof = heroProfile(p);
  p.mag = p.mag ?? prof.magSize;
  p.reserve = p.reserve ?? (p.kind === 'palito' ? 3 : 24);
  if ((p.reloadT ?? 0) > 0 || p.mag >= prof.magSize || p.reserve <= 0) return false;
  if (p.kind === 'jay' && ((p.shotgun ?? 0) > 0 || (p.smg ?? 0) > 0
    || (p.shotgunT ?? 0) > 0 || (p.smgT ?? 0) > 0 || (p.smgBurstLeft ?? 0) > 0)) return false;
  p.reloadT = prof.reloadTime;
  p.reloadAuto = auto;
  const far = auto && !actorOnScreen(s, p);
  events.push(finalCover
    ? (p.kind === 'palito' ? 'finalPalitoReload' : 'finalJayReload')
    : auto
      ? (p.kind === 'palito'
        ? (far ? 'autoPalitoReloadFar' : 'autoPalitoReload')
        : (far ? 'autoJayReloadFar' : 'autoJayReload'))
      : (p.kind === 'palito' ? 'palitoReload' : 'jayReload'));
  if (activeActor(s) === p) syncReloadHud(s);
  return true;
}
function tickHeroReload(s: Fase3State, p: Actor, dt: number): void {
  const prof = heroProfile(p);
  p.mag = p.mag ?? prof.magSize;
  p.reserve = p.reserve ?? (p.kind === 'palito' ? 3 : 24);
  if ((p.reloadT ?? 0) <= 0) return;
  p.reloadT = Math.max(0, (p.reloadT ?? 0) - dt);
  if (activeActor(s) === p) syncReloadHud(s); // quadro da folha anda com o tempo real
  if (p.reloadT > 0) return;
  p.reloadAuto = false;
  p.autoDryAnnounced = false;
  if (p.kind === 'palito') {
    if (p.reserve > 0) { p.reserve -= 1; p.mag = prof.magSize; }
  } else {
    const take = Math.min(prof.magSize - p.mag, p.reserve);
    p.mag += take; p.reserve -= take;
  }
  if (activeActor(s) === p) { syncAmmoHud(s, p); syncReloadHud(s); }
}
function updateReload(
  s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[], p: Actor,
): void {
  s.shotCooldown = Math.max(0, s.shotCooldown - dt);
  tickHeroReload(s, p, dt);
  if (input.reload) startHeroReload(s, events, p);
  syncReloadHud(s);
}

// Gatilho segurado atira no ritmo da arma (Metal Slug); pente vazio
// com reserva recarrega sozinho. Sem reserva, é clique seco: a
// munição dela é finita e vem dos capangas de pistola mortos.
function tryFire(
  s: Fase3State, events: Fase3Event[], p: Actor, shoot: () => void,
): void {
  if (s.shotCooldown > 0 || (p.reloadT ?? 0) > 0) return;
  if (p.kind === 'jay' && ((p.shotgun ?? 0) > 0 || (p.smg ?? 0) > 0)) { shoot(); return; } // 12/metralhadora: sem pente/recarga
  if ((p.mag ?? 0) <= 0) {
    events.push('empty');
    s.shotCooldown = 0.3;
    if ((p.reserve ?? 0) <= 0) {
      // sem bala nenhuma: a faca é a última arma — botão de tiro
      // dispara ela reta na mira atual (Cris, 2026-12-25)
      if (p.kind === 'jay' && launchKnifeStraight(s, events, p)) return;
      if (!s.dialogue && !s.jayKnifeVoiceHeard) say(s, 'Jay', 'Sem bala! Ainda tenho a faca!', 2.2);
      return;
    }
    startHeroReload(s, events, p);
    return;
  }
  shoot();
}

// Tiro manual da Jay: bala reta na direção mirada, da ponta do cano,
// SEM limite de alcance (passa da retícula). Sem mira automática.
function jayShoot(s: Fase3State, events: Fase3Event[], p: Actor): void {
  const prof = HERO_PROFILE.jay;
  const aim = p.aim ?? 'front';
  const vx = aim === 'up' || aim === 'down' ? 0
    : aim === 'diag' ? p.face * Math.SQRT1_2 : p.face;
  const vy = aim === 'up' ? -1
    : aim === 'down' ? 1
    : aim === 'diag' ? -Math.SQRT1_2 : 0;
  const withShotgun = (p.shotgun ?? 0) > 0;
  const withSmg = !withShotgun && (p.smg ?? 0) > 0;
  if (withShotgun) {
    p.shotgun = (p.shotgun ?? 0) - 1;
    p.shotgunT = JAY_SHOTGUN_COOLDOWN; // ciclo tiro+pump da folha
    s.shotCooldown = JAY_SHOTGUN_COOLDOWN; // cadência lenta da 12
    p.muzzle = 110;
    events.push('shotgunShot');
    if ((p.shotgun ?? 0) <= 0 && !s.dialogue) {
      say(s, 'Jay', 'Acabou a 12! Volto pra pistola!', 1.8);
    }
  } else if (withSmg) {
    // disparo da metralhadora: gasta 1 disparo e solta a rajada
    // sequencial de 6 — a 1ª bala já, as outras 5 em sequência a
    // cada 0,09s (updateJaySmgBurst), na direção guardada do
    // gatilho. Dano dividido (Cris, 2026-12-23): NÃO mata mais na
    // hora — as 3 primeiras balas tiram 1 dano do primeiro
    // inimigo e as 3 restantes ATRAVESSAM ele e tiram 1 dano do
    // próximo atrás na mesma linha (a 12 segue matando na hora)
    p.smg = (p.smg ?? 0) - 1;
    p.smgT = JAY_SMG_COOLDOWN; // ciclo da rajada + respiro
    s.shotCooldown = JAY_SMG_COOLDOWN; // cadência entre disparos
    p.smgBurstLeft = SMG_BURST_SHOTS - 1;
    p.smgBurstT = SMG_BURST_INTERVAL;
    s.jaySmgBurstSeq += 1;
    p.smgBurstId = s.jaySmgBurstSeq;
    p.smgBurstIndex = 1; // a bala 0 sai já abaixo
    p.smgBurstFinal = false;
    s.jaySmgBursts[p.smgBurstId] = { first: -1, second: -1 };
    p.smgBurstVx = vx; p.smgBurstVy = vy;
    p.smgBurstLow = p.pose === 'crouchShoot';
    p.smgBurstDiag = aim === 'diag';
    p.smgBurstUp = aim === 'up';
    p.smgBurstAir = p.feetY < GROUND_Y - 30;
    p.muzzle = 90;
    events.push('smgShot');
    if ((p.smg ?? 0) <= 0 && !s.dialogue) {
      say(s, 'Jay', 'Acabou a metralhadora! Volto pra pistola!', 1.8);
    }
  } else {
    p.mag = (p.mag ?? prof.magSize) - 1;
    s.shotCooldown = prof.cooldown;
    p.muzzle = 90;
    events.push('jayShot');
  }
  s.shotsFired += 1;
  jayBullet(s, p, vx, vy, withShotgun, withShotgun, withSmg,
    undefined, withSmg ? { burstId: p.smgBurstId ?? 0, index: 0 } : undefined);
  syncAmmoHud(s, p);
}

// Uma bala manual da Jay na direção dada, da ponta do cano da
// pose atual. kill = 12/metralhadora (mata na hora quem acertar);
// a bala da rajada sai com leve espalhamento, como a do inimigo.
function jayBullet(
  s: Fase3State, p: Actor, vx: number, vy: number,
  kill: boolean, shotgun: boolean, spread: boolean,
  flags?: { low: boolean; diag: boolean; up: boolean; air: boolean },
  smg?: { burstId: number; index: number }, companion = false,
): void {
  let dx = vx; let dy = vy;
  if (spread) {
    const ang = Math.atan2(dy, dx) + (rng(s) - 0.5) * 0.035; // ±~1°
    dx = Math.cos(ang); dy = Math.sin(ang);
  }
  const m = muzzleOf(p);
  s.bullets.push({
    // tx/ty bem longe só p/ a direção do rastro; quem para a bala é
    // colisão (inimigo/cobertura/chão) ou sair do mundo
    x: m.x, y: m.y, tx: m.x + dx * 10000, ty: m.y + dy * 10000,
    speed: 950, from: 'jay', enemyId: -1, hitPlayer: false,
    manual: true, companion, vx: dx * 950, vy: dy * 950,
    kill, shotgun, // 12 mata com 1 tiro só; metralhadora divide o dano 3+3
    ...(smg ? { smgBurstId: smg.burstId, smgIndex: smg.index } : {}),
    ox: p.x, oy: m.y,
    airShot: flags ? flags.air : p.feetY < GROUND_Y - 30,
    lowShot: flags ? flags.low : p.pose === 'crouchShoot',
    diagShot: flags ? flags.diag : (p.aim ?? 'front') === 'diag',
    upShot: flags ? flags.up : (p.aim ?? 'front') === 'up',
  });
}

// Rajada da metralhadora da Jay em curso: as 5 balas restantes
// saem em sequência a cada 0,09s na direção guardada do gatilho
// (a boca acompanha o corpo dela), clarão e som por bala.
// Rolar, subir escada ou trocar de herói corta a rajada — o
// disparo já foi gasto, como o tiro da 12.
function updateJaySmgBurst(s: Fase3State, dt: number, events: Fase3Event[], p: Actor): void {
  p.smgT = Math.max(0, (p.smgT ?? 0) - dt);
  if ((p.smgBurstLeft ?? 0) <= 0) return;
  if (p.climbing || (p.rollT ?? 0) > 0) { p.smgBurstLeft = 0; return; }
  p.smgBurstT = (p.smgBurstT ?? 0) - dt;
  while ((p.smgBurstT ?? 0) <= 0 && (p.smgBurstLeft ?? 0) > 0) {
    p.smgBurstLeft = (p.smgBurstLeft ?? 0) - 1;
    p.smgBurstT = (p.smgBurstT ?? 0) + SMG_BURST_INTERVAL;
    p.muzzle = 90;
    events.push(p.smgBurstFinal ? 'finalSmgShot' : 'smgShot');
    jayBullet(s, p, p.smgBurstVx ?? p.face, p.smgBurstVy ?? 0, false, false, true, {
      low: !!p.smgBurstLow, diag: !!p.smgBurstDiag,
      up: !!p.smgBurstUp, air: !!p.smgBurstAir,
    }, { burstId: p.smgBurstId ?? 0, index: p.smgBurstIndex ?? 0 },
    !!p.smgBurstFinal);
    p.smgBurstIndex = (p.smgBurstIndex ?? 0) + 1;
  }
}


// ── Faca arremessável da Jay (Cris, 2026-12-22) ────────────────────
// Ela também sabe jogar faca, como fez com o drone na Fase 2 —
// mesmos sprites (4 quadros: saca da cintura, arma o braço,
// arremessa, acompanha; lâmina curva com cabo girando no voo).
// Alcance médio (~460px): a retícula para no limite quando o cursor
// passa dele. Mata na hora quem estiver exposto na linha; cobertura
// bloqueia igual ao tiro dela (abaixado atrás de pneus/mureta não
// toma, em pé exposto atrás toma na parte exposta, laje bloqueia).
// UMA faca só: cravada no corpo ou na superfície, brilhando igual
// ao drop de munição, até a Jay recolher passando por cima —
// controlada ou automática na retaguarda; Palito/Prata não
// recolhem e a Jay automática NÃO joga sozinha. A pistola funciona
// normal com a faca fora. Sem trava: avançar de trecho ou renascer
// devolve a faca à mão; no limite do alcance ela cai e crava na
// superfície alcançável embaixo (chão/laje/cobertura), nunca some
// num vão inalcançável.
// Controles: PC mouse mira + clique arremessa (F também, na mira do
// mouse ou na direção encarada/diagonal com ↑); celular direcional
// de mira (o mesmo do Palito) + botão FACA; controle analógico
// direito mira + R2 arremessa. Não joga rolando, no ar nem na
// escada — planta os pés durante a animação (0,45s), como a
// diagonal plantada.
function knifeHand(p: Actor): { x: number; y: number } {
  return { x: p.x + p.face * 52, y: p.feetY - 92 };
}

// Direção do arremesso + retícula limitada ao alcance. Prioridade
// de mira: direcional do celular encostado > analógico direito >
// mouse > última posição do direcional do celular > teclado
// (↑+direção diagonal, ↑ cima, ↓+direção baixo, senão a direção
// que ela encara). No celular a retícula FICA onde o jogador a
// posicionou ao soltar o direcional, visível, como a mira do
// rifle do Palito e como no PC (Cris, 2026-12-27): a magnitude
// do direcional põe a retícula na distância colocada, até o teto
// do alcance (460px) — e essa distância é o ponto de força,
// igual à retícula do mouse.
function knifeAimDir(
  s: Fase3State, input: Fase3Input, p: Actor,
): { dx: number; dy: number; show: boolean; alpha: number; rx: number; ry: number; retDist: number } {
  const hand = knifeHand(p);
  const k = input.keys;
  const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  let dx = 0; let dy = 0; let show = false; let alpha = 1; let cursorDist = KNIFE_RANGE;
  const dirMag = input.aimDir ? Math.hypot(input.aimDir.x, input.aimDir.y) : 0;
  const stickMag = input.aimStick ? Math.hypot(input.aimStick.x, input.aimStick.y) : 0;
  if (input.aimDirActive && dirMag > 0.18) {
    dx = input.aimDir!.x / dirMag; dy = input.aimDir!.y / dirMag; show = true;
    cursorDist = KNIFE_RANGE * Math.min(1, dirMag);
  } else if (stickMag > 0.22) {
    dx = input.aimStick!.x / stickMag; dy = input.aimStick!.y / stickMag; show = true;
  } else if (input.aimPoint && knifeMouseAlpha(s.knifeMouseIdle) > 0) {
    // mouse é a mira da faca SÓ enquanto está mexendo/recente
    // (Cris, 2026-12-22): parado há ~2,5s, o cursor velho não
    // manda nem na retícula nem na direção do F — cai p/ a
    // direção encarada/diagonal do teclado, como sem mouse.
    const tx = s.camera.x + input.aimPoint.x;
    const ty = input.aimPoint.y - s.camera.y; // tela -> mundo (câmera da torre)
    const ddx = tx - hand.x; const ddy = ty - hand.y;
    cursorDist = Math.hypot(ddx, ddy);
    if (cursorDist > 24) { dx = ddx / cursorDist; dy = ddy / cursorDist; }
    else { dx = p.face; dy = 0; }
    alpha = knifeMouseAlpha(s.knifeMouseIdle);
    show = true;
  } else if (dirMag > 0.18) {
    // soltou o direcional: a mira fica parada onde foi posta
    dx = input.aimDir!.x / dirMag; dy = input.aimDir!.y / dirMag; show = true;
    cursorDist = KNIFE_RANGE * Math.min(1, dirMag);
  } else if (k.up && dir !== 0) {
    dx = dir * Math.SQRT1_2; dy = -Math.SQRT1_2;
  } else if (k.up) {
    dx = 0; dy = -1;
  } else if (k.down && dir !== 0) {
    dx = dir * 0.89; dy = 0.45;
  } else {
    dx = dir !== 0 ? dir : p.face; dy = 0;
  }
  const len = Math.max(0.001, Math.hypot(dx, dy));
  dx /= len; dy /= len;
  const retDist = Math.min(cursorDist, KNIFE_RANGE);
  return { dx, dy, show, alpha: show ? alpha : 0, rx: hand.x + dx * retDist, ry: hand.y + dy * retDist, retDist };
}

function launchKnife(s: Fase3State, events: Fase3Event[], p: Actor): void {
  const d = s.knifeThrowDir ?? { x: p.face, y: 0 };
  const hand = knifeHand(p);
  const kn = s.knife;
  kn.state = 'flying';
  kn.x = hand.x; kn.y = hand.y;
  kn.vx = d.x * KNIFE_SPEED; kn.vy = d.y * KNIFE_SPEED;
  kn.angle = Math.atan2(d.y, d.x);
  kn.dist = 0; kn.ox = p.x; kn.oy = hand.y; kn.enemyId = -1; kn.ignoreEnemy = -1;
  kn.silentSurfaceHit = false;
  kn.arc = d.y < -0.6; kn.straight = false; // p/ cima/diagonal íngreme: volta em parábola
  // (diagonal rasa segue reta como aprovada, ex.: telhado)
  // Força da faca (Cris, 2026-12-22): o ponto da mira (retícula) é
  // o ponto de força máxima. Até ele, acerto mata na hora; passando
  // dele ela perde força e o acerto só tira 1 dano (um tiro da Jay).
  // Exceção: arremesso a partir de 45° p/ cima sobe mais e pega
  // velocidade na queda — acerto descendo mata na hora, inclusive
  // no escondido abaixado atrás do obstáculo.
  kn.aimDist = d.dist ?? KNIFE_RANGE;
  kn.elev = Math.atan2(-d.y, Math.abs(d.x)) * 180 / Math.PI;
  s.knifeThrowDir = null;
  events.push('knifeThrow');
}

// Faca disparada RETA pelo botão de tiro (Cris, 2026-12-25):
// sem munição nenhuma, a faca vira a última arma dela — C/
// ATIRAR/□ dispara na direção da mira atual (frente/cima/
// diagonal/baixo no ar/baixo abaixada), reta como tiro, com o
// mesmo alcance de 460px do modo mouse: até lá mata na hora,
// passando perde força e cai ferindo. O arco do mouse/F segue
// como aprovado. Uma só: fora da mão, botão de tiro é clique seco.
function launchKnifeStraight(s: Fase3State, events: Fase3Event[], p: Actor): boolean {
  if (s.knife.state !== 'ready') return false;
  const aim = p.aim ?? 'front';
  const dx = aim === 'up' || aim === 'down' ? 0
    : aim === 'diag' ? p.face * Math.SQRT1_2 : p.face;
  const dy = aim === 'up' ? -1 : aim === 'down' ? 1
    : aim === 'diag' ? -Math.SQRT1_2 : 0;
  const hand = { x: p.x + p.face * 52, y: p.feetY - (p.pose === 'crouchShoot' ? 58 : 92) };
  const kn = s.knife;
  kn.state = 'flying';
  kn.x = hand.x; kn.y = hand.y;
  kn.vx = dx * KNIFE_SPEED; kn.vy = dy * KNIFE_SPEED;
  kn.angle = Math.atan2(dy, dx);
  kn.dist = 0; kn.ox = p.x; kn.oy = hand.y; kn.enemyId = -1; kn.ignoreEnemy = -1;
  kn.silentSurfaceHit = false;
  kn.arc = false; kn.straight = true;
  kn.aimDist = KNIFE_RANGE;
  kn.elev = Math.atan2(-dy, Math.abs(dx)) * 180 / Math.PI;
  s.shotCooldown = 0.3;
  events.push('knifeThrow');
  return true;
}
export function jayKnifeMode(s: Fase3State): boolean {
  return (s.jay.mag ?? 0) <= 0 && (s.jay.reserve ?? 0) <= 0
    && (s.jay.shotgun ?? 0) <= 0 && (s.jay.smg ?? 0) <= 0
    && s.knife.state === 'ready';
}

// Orientação da faca fincada em superfície (Cris, 2026-12-22):
// ela para na posição em que foi lançada — o ângulo do impacto
// (que espelha o lançamento pela física simétrica) manda.
// Diagonal baixa finca p/ a frente na diagonal baixa; lançada
// p/ cima/íngreme, cai mais na vertical. Limites p/ não ficar
// horizontal demais nem de cabeça p/ baixo em superfície plana:
// entre 35° e 145° medidos do eixo horizontal (90° = vertical,
// lâmina p/ baixo e cabo p/ cima, como aprovado).
function knifeStickAngle(vx: number, vy: number): number {
  const deg = Math.atan2(Math.max(0, vy), vx) * 180 / Math.PI;
  const clamped = vx >= 0
    ? Math.max(35, Math.min(90, deg))
    : Math.max(90, Math.min(145, deg));
  return clamped * Math.PI / 180;
}

function stickKnife(
  s: Fase3State, events: Fase3Event[], x: number, y: number, enemy: Enemy | null,
  angle = Math.PI / 2,
): void {
  const kn = s.knife;
  kn.state = 'stuck';
  // cravada FINCADA (Cris, 2026-12-22): lâmina dentro da
  // superfície/corpo e cabo p/ fora — nunca cabo na base com a
  // lâmina p/ cima, e nunca fincada no ar: quem chama só crava
  // em topo de superfície (chão/laje/cobertura) ou em corpo, com
  // a ponta no ponto (x, y). Batida em lateral/embaixo de
  // cobertura ou laje NÃO crava: escorrega e cai até a
  // superfície alcançável embaixo (ver updateKnife).
  kn.angle = angle;
  // nunca crava fora do alcance do corpo dela (ex.: jogada p/ trás
  // no início do mundo cairia atrás do limite que ela alcança)
  kn.x = Math.max(45, Math.min(WORLD_MAX - 60, x));
  kn.y = y; kn.vx = 0; kn.vy = 0;
  kn.enemyId = enemy ? enemy.id : -1;
  if (enemy) {
    kn.relX = x - enemy.x;
    // morreu com a faca: o corpo cai e ela vai junto, cravada no
    // cadáver no chão — não fica fincada no ar onde era o peito
    kn.relY = enemy.phase === 'dead'
      ? Math.max(y - enemy.feetY, -24) : y - enemy.feetY;
    kn.y = enemy.feetY + kn.relY;
  }
  // Corpo e superfície têm sons distintos (Cris, 2026-12-24):
  // corpo = cravar seco escolhido; superfície mantém o metal atual.
  if (enemy) events.push('knifeBodyHit');
  else if (!kn.silentSurfaceHit) events.push('knifeHit');
  kn.silentSurfaceHit = false;
  dust(s, x, y, 3, '#c9b896');
  if (!s.knifeHintShown && !s.dialogue) {
    s.knifeHintShown = true;
    say(s, 'Jay', 'Minha faca!', 2.2); instruct(s, 'Passe por cima da faca para recolher.');
  }
}

// Acerto que NÃO mata (Cris, 2026-12-22): a faca não fica
// fincada no inimigo — cai no chão/superfície embaixo dele,
// fincada e recolhível passando por cima. Só fica no corpo se
// ele morrer. Cai sem embalo horizontal e ignora esse corpo na
// queda p/ não acertar de novo no caminho até o chão.
function dropKnifeAfterWound(
  s: Fase3State, events: Fase3Event[], x: number, y: number, enemy: Enemy,
): void {
  const kn = s.knife;
  kn.state = 'falling';
  kn.x = x; kn.y = y; kn.vx = 0; kn.vy = 0;
  kn.enemyId = -1;
  kn.ignoreEnemy = enemy.id;
  kn.silentSurfaceHit = true; // impacto já foi no corpo
  events.push('knifeBodyHit');
  dust(s, x, y, 3, '#c9b896');
  if (!s.knifeHintShown && !s.dialogue) {
    s.knifeHintShown = true;
    say(s, 'Jay', 'Minha faca!', 2.2); instruct(s, 'Passe por cima da faca para recolher.');
  }
}

// Voo, queda no limite do alcance, cravada e coleta. Roda no
// tiroteio inteiro (trocar p/ o Palito com a faca fora mantém a
// faca onde está; ela segue voando/cravada).
function updateKnife(s: Fase3State, dt: number, events: Fase3Event[]): void {
  const kn = s.knife;
  if (s.knifeFloat) {
    s.knifeFloat.t += dt;
    if (s.knifeFloat.t > 1.1) s.knifeFloat = null;
  }
  if (kn.state === 'flying') {
    kn.angle += dt * 22; // lâmina girando no voo, como na Fase 2
    // Parábola fiel e simétrica (Cris, 2026-12-22): 'tem que usar
    // a física. do jeito que sobe, desce'. Projétil puro desde a
    // saída — gravidade de 1600px/s² só na vertical, vx constante
    // (sem arrasto, que quebrava a simetria): a descida espelha a
    // subida em curva suave, sem corte de velocidade no ponto da
    // mira nem no limite. Atingido o ponto de força máxima onde
    // ele mirou, ela segue descendo mais ou menos na mesma
    // diagonal, curvando suave. Números: saída 820px/s; a 45°
    // pousa a ~490px da mão (mão a 92px do chão) descendo a ~47°,
    // espelho dos 45° da subida; reto p/ cima sobe ~210px e volta
    // ao lado dela com a mesma velocidade da saída. Reta
    // horizontal/baixo segue como aprovada até o ponto da mira;
    // passando dele, cai em arco contínuo (sem despencar) e o
    // acerto só fere — ver força no acerto abaixo.
    let nx: number; let ny: number; let step: number;
    if (kn.arc) {
      kn.vy += 1600 * dt; // vx constante: subida e descida espelhadas
      nx = kn.x + kn.vx * dt; ny = kn.y + kn.vy * dt;
      step = Math.hypot(nx - kn.x, ny - kn.y);
    } else {
      const remain = KNIFE_RANGE - kn.dist;
      step = Math.min(KNIFE_SPEED * dt, remain);
      nx = kn.x + (kn.vx / KNIFE_SPEED) * step;
      ny = kn.y + (kn.vy / KNIFE_SPEED) * step;
    }
    const spd = Math.max(1, Math.hypot(kn.vx, kn.vy));
    const ux = kn.vx / spd; const uy = kn.vy / spd;
    // vale o cruzamento mais próximo, igual à bala manual dela
    let bestT = Infinity;
    let bestEnemy: Enemy | null = null;
    // 'top' = pouso em topo de superfície (crava fincada);
    // 'block' = lateral/embaixo (não crava no ar: escorrega e cai)
    let hitKind: 'top' | 'block' | null = null;
    let hitTopY = 0; // y do topo onde a ponta finca
    let hitCrateId: number | undefined; // caixa de madeira atingida de lado
    for (const e of s.enemies) {
      if (e.phase === 'dead') continue;
      // abaixado atrás da cobertura protegido do tiro reto dela;
      // mas a faca em arco DESCENDO vem de cima e mata o escondido
      // abaixado atrás do obstáculo (Cris, 2026-12-22) — a laje
      // ela atravessa; só a barreira bloqueia: vale o cruzamento
      // mais próximo.
      if (e.pose === 'crouch' && coverProtects(s, kn.ox, e, kn.y)
        && !(kn.arc && kn.vy > 0)) continue;
      // sniper atrás da caixa: faca reta bate na caixa; em arco
      // descendendo por cima dela, acerta (mesma lógica da cobertura)
      if (e.sniper && !sniperExposed(e) && !(kn.arc && kn.vy > 0)) continue;
      const r = enemyHitRect(e);
      const t = segRectT(kn.x, kn.y, nx, ny, r.x, r.y, r.w, r.h);
      if (t !== null && t < bestT) { bestT = t; bestEnemy = e; hitKind = null; }
    }
    for (const c of activeCovers(s)) {
      if (c.kind === 'pneuFerro') continue; // pneu é esconderijo: faca dela passa
      // a cobertura de onde ela jogou não bloqueia o arremesso
      if (c.kind !== 'caixaMadeira' && c.kind !== 'carro'
        && kn.ox >= c.x - 10 && kn.ox <= c.x + c.w + 10) continue;
      const baseY = c.y ?? GROUND_Y;
      const t = segRectT(kn.x, kn.y, nx, ny, c.x, baseY - c.h, c.w, c.h);
      if (t === null || t >= bestT) continue;
      // em pé atrás da cobertura toma na parte exposta (mesma
      // exceção do tiro dela): a trajetória acerta o corpo exposto,
      // a cobertura não consome a faca
      const standingBehind = s.enemies.some((e) => {
        if (e.phase === 'dead' || e.pose === 'crouch') return false;
        if (Math.abs(e.feetY - baseY) > 3) return false;
        if (e.x < c.x - 10 || e.x > c.x + c.w + 10) return false;
        if (Math.abs(nx - kn.x) < 0.001) return Math.abs(kn.x - e.x) <= 26;
        const kk = (e.x - kn.x) / (nx - kn.x);
        if (kk < 0) return false;
        const yAt = kn.y + (ny - kn.y) * kk;
        return yAt >= e.feetY - 122 && yAt <= e.feetY - 38
          && ((c.h <= 90 && c.kind !== 'caixaMadeira' && c.kind !== 'carro' && c.kind !== 'pneuFerro')
          || yAt < baseY - c.h);
      });
      if (standingBehind) continue;
      const ey = kn.y + (ny - kn.y) * t;
      bestT = t; bestEnemy = null;
      hitKind = kn.vy > 0 && ey <= baseY - c.h + 2.5 ? 'top' : 'block';
      hitTopY = baseY - c.h - 2;
      hitCrateId = c.crateId;
    }
    for (const pl of FASE3_PLATFORMS) {
      if (pl.seg === SNIPER_SEG) {
        // Tampa da caixa d'água (Cris, 2026-12-25): descendo sobre
        // ela, a faca crava na inclinação desenhada — recolhível
        // subindo a escada da torre, sem cair na base nem flutuar.
        if (kn.vy <= 0 || nx < TOWER_TANK_X || nx > TOWER_TANK_X + TOWER_TANK_W) continue;
        const lid = towerLidY(nx);
        if (kn.y > lid + 2 || ny < lid) continue;
        const tt = (lid - kn.y) / Math.max(0.001, ny - kn.y);
        if (tt >= 0 && tt < bestT) {
          bestT = tt; bestEnemy = null; hitKind = 'top'; hitTopY = lid - 2;
        }
        continue;
      }
      // A faca ATRAVESSA a laje (Cris, 2026-12-22): só a barreira
      // (pneus/mureta/escombro/caixa d'água) bloqueia. Ela sobe
      // através da laje e desce de cima p/ baixo no inimigo lá
      // em cima, como nos do chão. A laje só recebe a faca como
      // superfície de pouso: descendo sobre o topo, finca nela
      // (coleta subindo). Tiro da Jay/Palito não muda — só a faca.
      if (kn.vy <= 0 || kn.y > pl.y - 2) continue; // subindo/dentro: atravessa
      const t = segRectT(kn.x, kn.y, nx, ny, pl.x, pl.y - 2, pl.w, 2);
      if (t !== null && t < bestT) {
        bestT = t; bestEnemy = null;
        hitKind = 'top';
        hitTopY = pl.y - 2;
      }
    }
    if (ny >= GROUND_Y - 2 && uy > 0) {
      const t = (GROUND_Y - 2 - kn.y) / Math.max(0.001, ny - kn.y);
      if (t >= 0 && t < bestT) {
        bestT = t; bestEnemy = null; hitKind = 'top'; hitTopY = GROUND_Y - 2;
      }
    }
    if (bestEnemy) {
      const hx = kn.x + (nx - kn.x) * bestT;
      const hy = kn.y + (ny - kn.y) * bestT;
      // Força (Cris, 2026-12-22): até o ponto da mira mata na
      // hora; passando dele, perdendo força, só tira 1 dano —
      // exceto queda de arremesso a partir de 45°, que pega
      // velocidade descendo e mata na hora. Ferido reage como
      // ferido por tiro (hitEnemy sem kill) e a faca crava no
      // corpo p/ recolher; pistola morta deixa a munição.
      const distHit = kn.dist + step * bestT;
      const kill = distHit <= (kn.aimDist ?? KNIFE_RANGE) + 0.5
        || (!kn.straight && (kn.elev ?? 0) >= 45 && kn.vy > 0); // reta do botão: além de 460 só fere
      hitEnemy(s, bestEnemy, events, 'jay', kill);
      if (bestEnemy.phase === 'dead') {
        // morreu: fica no corpo, lâmina p/ dentro na direção do impacto
        stickKnife(s, events, hx, hy, bestEnemy, Math.atan2(uy, ux));
      } else {
        // não morreu: não fica fincada nele — cai no chão embaixo
        dropKnifeAfterWound(s, events, hx, hy, bestEnemy);
      }
      return;
    }
    if (hitKind === 'top') {
      stickKnife(s, events,
        kn.x + (nx - kn.x) * bestT, hitTopY, null,
        knifeStickAngle(kn.vx, kn.vy));
      return;
    }
    if (hitKind === 'block') {
      // faca de lado na caixa de madeira também quebra (1 de dano):
      // sem munição nenhuma, a coluna ainda abre na faca recolhida
      if (hitCrateId !== undefined) {
        const crate = s.crates.find((o) => o.id === hitCrateId);
        if (crate) damageCrate(s, crate, 1, events, kn.x, kn.y);
      }
      // bateu na lateral/embaixo da cobertura ou da laje: NÃO
      // fica fincada no ar (Cris, 2026-12-22) — perde o embalo
      // horizontal e escorrega rente até a superfície embaixo
      // (base da cobertura = rua; embaixo da laje = rua), onde
      // crava alcançável e a Jay recolhe passando por cima.
      kn.x = kn.x + (nx - kn.x) * bestT - Math.sign(kn.vx) * 0.5;
      kn.y = kn.y + (ny - kn.y) * bestT;
      if (kn.vy < 0) { kn.y += 0.5; kn.vy = 0; } // teto da laje
      kn.vx = 0;
      kn.dist += step * bestT;
      kn.state = 'falling';
      return;
    }
    kn.x = nx; kn.y = ny; kn.dist += step;
    if ((!kn.arc && kn.dist >= (kn.aimDist ?? KNIFE_RANGE) - 0.5)
      || kn.x < 30 || kn.x > WORLD_MAX - 30) {
      // passou do ponto da mira: perde força e entra em queda em
      // arco contínuo, com a velocidade que tinha (sem despencar
      // nem frear de repente) — crava na superfície alcançável
      // embaixo (vão entre lajes = rua); acerto daqui p/ frente
      // só fere, salvo queda de arremesso ≥45° (arc, acima).
      kn.state = 'falling';
    }
    return;
  }
  if (kn.state === 'falling') {
    kn.angle += dt * 14;
    const prevX = kn.x;
    const prevY = kn.y;
    kn.vy = Math.min(18 * 60, kn.vy + 1600 * dt); // mesma gravidade do arco: curva sem quebra
    // borda do mundo: não sai voando p/ fora do alcance dela
    if (kn.x <= 45 && kn.vx < 0) { kn.x = 45; kn.vx = 0; }
    if (kn.x >= WORLD_MAX - 60 && kn.vx > 0) { kn.x = WORLD_MAX - 60; kn.vx = 0; }
    const nx = kn.x + kn.vx * dt;
    const ny = kn.y + kn.vy * dt;
    // Pouso sempre em superfície (Cris, 2026-12-22): vale o
    // cruzamento mais próximo do segmento — topo de laje, topo
    // de cobertura ou rua, com a ponta exatamente no topo e o x
    // do cruzamento (nunca além da borda, flutuando no vão).
    // Lateral/embaixo de cobertura ou laje não crava: perde o
    // embalo horizontal e escorrega rente até embaixo.
    // Queda depois do ponto da mira: se cair em cima de um
    // capanga, acerta — mas sem força, só tira 1 dano (a exceção
    // ≥45° mata na hora). Só vale o cruzamento ANTES do pouso,
    // então topo de cobertura entre a faca e o corpo bloqueia
    // (a laje ela atravessa); abaixado atrás da cobertura
    // exposto por cima dela toma a faca que vem do céu.
    let bestT = Infinity;
    let bestEnemy: Enemy | null = null;
    let hitKind: 'top' | 'block' | null = null;
    let hitTopY = 0;
    for (const e of s.enemies) {
      if (e.phase === 'dead' || e.id === (kn.ignoreEnemy ?? -1)) continue;
      const r = enemyHitRect(e);
      const t = segRectT(prevX, prevY, nx, ny, r.x, r.y, r.w, r.h);
      if (t !== null && t < bestT) { bestT = t; bestEnemy = e; hitKind = null; }
    }
    // laje na queda: só topo de pouso (ela atravessa a laje —
    // lateral/embaixo não bloqueia nem crava no ar); barreira
    // bloqueia como sempre
    // tampa da torre na queda: mesmo pouso da faca em voo
    if (kn.vy > 0 && nx >= TOWER_TANK_X && nx <= TOWER_TANK_X + TOWER_TANK_W) {
      const lid = towerLidY(nx);
      if (prevY <= lid + 2 && ny >= lid) {
        const tt = (lid - prevY) / Math.max(0.001, ny - prevY);
        if (tt >= 0 && tt < bestT) {
          bestT = tt; bestEnemy = null; hitKind = 'top'; hitTopY = lid - 2;
        }
      }
    }
    const rects: { x: number; y: number; w: number; h: number; slab?: boolean }[] = [
      ...FASE3_PLATFORMS.filter((pl) => pl.seg !== SNIPER_SEG)
        .map((pl) => ({ x: pl.x, y: pl.y, w: pl.w, h: 14, slab: true })),
      ...activeCovers(s).map((c) => ({
        x: c.x, y: (c.y ?? GROUND_Y) - c.h, w: c.w, h: c.h,
      })),
    ];
    for (const r of rects) {
      if (r.slab && (kn.vy <= 0 || prevY > r.y - 2)) continue;
      // já dentro do retângulo (ex.: arremesso curto de trás da
      // própria cobertura, que não bloqueia a saída): ignora e
      // segue caindo até a superfície embaixo, sem travar dentro
      if (prevX > r.x && prevX < r.x + r.w && prevY > r.y && prevY < r.y + r.h) continue;
      const t = segRectT(prevX, prevY, nx, ny, r.x, r.y, r.w, r.h);
      if (t === null || t >= bestT) continue;
      const ey = prevY + (ny - prevY) * t;
      bestT = t; bestEnemy = null;
      hitKind = kn.vy > 0 && ey <= r.y + 2.5 ? 'top' : 'block';
      hitTopY = r.y - 2;
    }
    if (kn.vy > 0 && ny >= GROUND_Y - 2 && prevY <= GROUND_Y - 2) {
      const t = (GROUND_Y - 2 - prevY) / Math.max(0.001, ny - prevY);
      if (t < bestT) {
        bestT = t; bestEnemy = null; hitKind = 'top'; hitTopY = GROUND_Y - 2;
      }
    }
    if (bestEnemy) {
      const hx = prevX + (nx - prevX) * bestT;
      const hy = prevY + (ny - prevY) * bestT;
      const kill = !kn.straight && (kn.elev ?? 0) >= 45 && kn.vy > 0; // reta do botão: além de 460 só fere
      hitEnemy(s, bestEnemy, events, 'jay', kill);
      if (bestEnemy.phase === 'dead') {
        stickKnife(s, events, hx, hy, bestEnemy, Math.atan2(kn.vy, kn.vx));
      } else {
        dropKnifeAfterWound(s, events, hx, hy, bestEnemy);
      }
      return;
    }
    if (hitKind === 'top') {
      stickKnife(s, events, prevX + (nx - prevX) * bestT, hitTopY, null,
        knifeStickAngle(kn.vx, kn.vy));
      return;
    }
    if (hitKind === 'block') {
      kn.x = prevX + (nx - prevX) * bestT - Math.sign(kn.vx) * 0.5;
      kn.y = prevY + (ny - prevY) * bestT;
      if (kn.vy < 0) { kn.y += 0.5; kn.vy = 0; }
      kn.vx = 0;
      return;
    }
    kn.x = Math.max(45, Math.min(WORLD_MAX - 60, nx));
    kn.y = ny;
    // rede de segurança: passou do chão sem cruzamento (dt grande)
    if (kn.y >= GROUND_Y - 2) {
      stickKnife(s, events, kn.x, GROUND_Y - 2, null,
        knifeStickAngle(kn.vx, kn.vy));
    }
    return;
  }
  if (kn.state === 'stuck') {
    // cravada no corpo: acompanha o corpo caído (telhado → rua)
    if (kn.enemyId >= 0) {
      const e = s.enemies.find((en) => en.id === kn.enemyId);
      if (e) {
        // ferido que morre depois: a faca desce com o corpo até
        // o cadáver, sem ficar flutuando na altura do peito
        if (e.phase === 'dead' && kn.relY < -24) {
          kn.relY = Math.min(-24, kn.relY + dt * 220);
        }
        kn.x = e.x + kn.relX; kn.y = e.feetY + kn.relY;
      }
    }
    // recolhe passando a Jay por cima — controlada ou automática;
    // Palito e Prata passando não recolhem. Mesmo raio generoso da
    // coleta de munição, no nível dela (rua sob a laje não pega a
    // faca cravada lá em cima; pular alto não coleta, rolar coleta).
    if (Math.abs(s.jay.x - kn.x) <= 72
      && kn.y >= s.jay.feetY - 140 && kn.y <= s.jay.feetY + 16) {
      kn.state = 'ready';
      kn.enemyId = -1;
      s.knifeFloat = { x: kn.x, y: s.jay.feetY - 120, t: 0 };
      events.push('knifePickup');
    }
  }
}

// ── Jay estilo Metal Slug (só ela; o Palito segue no esquema antigo) ──
// Regra da diagonal (Cris, 2026-12-21): ↑+direção PRESSIONADOS
// plantam os pés e miram na diagonal — inclusive correndo: basta
// deixar os dois pressionados, como o rolamento (↓+direção), sem
// janela de timing. Soltar ↑ volta a correr na direção; soltar a
// direção e manter ↑ mira p/ cima parado. No ar não há diagonal:
// ↑ atira p/ cima, ↓ p/ baixo, sem direção na horizontal.
// Rolamento x atirar abaixado (Cris, 2026-12-19): andar agachada
// NÃO existe — ↓+direção SEMPRE rola, em qualquer ordem de aperto,
// inclusive abaixada estabelecida e só depois a direção. ↓ sozinho
// abaixa e atira baixo parada.
function updateJayCombat(
  s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[], p: Actor, maxX: number,
): void {
  const prof = HERO_PROFILE.jay;
  const k = input.keys;
  const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  const support = supportY(s, p.x, p.feetY);
  const grounded = p.feetY >= support - 0.5 && (p.vy ?? 0) >= 0;
  const trigger = !!k.c; // C é o único botão de tiro (Cris, 2026-12-21); Espaço é pulo
  p.shotgunT = Math.max(0, (p.shotgunT ?? 0) - dt);
  updateJaySmgBurst(s, dt, events, p); // rajada da metralhadora em curso
  updateReload(s, input, dt, events, p);
  // retícula da faca: só com ela na mão e mira manual ativa
  // (mouse/direcional de mira/analógico direito), parada no limite
  // do alcance quando o cursor passa dele
  const knifeAim = knifeAimDir(s, input, p);
  s.knifeAim = {
    x: knifeAim.rx, y: knifeAim.ry,
    show: knifeAim.show && s.knife.state === 'ready' && (p.throwT ?? 0) <= 0
      && (p.shotgun ?? 0) <= 0 && (p.smg ?? 0) <= 0, // com a 12/metralhadora na mão, sem faca
    alpha: knifeAim.alpha,
  };
  // Animação do arremesso em curso: pés plantados (como a diagonal),
  // faca sai da mão no quadro do arremesso; sem tiro/pulo/rolamento
  // no meio — a pistola volta assim que a animação acaba.
  if ((p.throwT ?? 0) > 0) {
    const prevT = p.throwT ?? 0;
    p.throwT = Math.max(0, prevT - dt);
    const sup = supportY(s, p.x, p.feetY);
    if (p.feetY < sup - 0.5) {
      p.vy = Math.min(18 * 60, (p.vy ?? 0) + JAY_GRAVITY * dt);
      p.feetY = Math.min(sup, p.feetY + (p.vy ?? 0) * dt);
      if (p.feetY >= sup) p.vy = 0;
    } else { p.feetY = sup; p.vy = 0; }
    if (prevT > KNIFE_RELEASE_AT && (p.throwT ?? 0) <= KNIFE_RELEASE_AT
      && s.knife.state === 'ready') {
      launchKnife(s, events, p);
    }
    p.pose = (p.throwT ?? 0) > 0 ? 'throwKnife' : k.down ? 'crouch' : 'stand';
    p.aim = 'front';
    p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up;
    s.triggerHeld = trigger;
    syncAmmoHud(s, p);
    return;
  }
  // Pegar a arma caída (Cris, 2026-12-22): 12 ou metralhadora —
  // Jay ativa em cima da arma piscando + ↓ sozinho
  // (teclado/controle/celular — o direcional p/ baixo é o mesmo
  // k.down). Não pega só passando, ↓+direção continua rolando e
  // perto da escada pegar manda sobre descer. Munição sorteada
  // de 1 a 3 na morte do capanga e guardada na arma caída.
  // Troca (Cris, 2026-12-22): com a 12 pegando a metralhadora,
  // ela LARGA a 12 no chão onde está, com as balas restantes,
  // piscando com a plaquinha, pegável depois com ↓ de novo — e
  // vice-versa. A largada guarda a munição exata (não ressorteia
  // nem soma sozinha) e só pega depois de soltar o ↓, senão o
  // botão segurado trocaria de volta na hora. Pegar arma do
  // mesmo tipo da que já segura soma a munição dela na mão.
  if (!k.down) {
    for (const d of s.jayWeaponDrops) d.needRelease = false;
  }
  if (k.down && dir === 0 && grounded && !p.climbing) {
    // arma caída mais perto: do corpo do capanga ou largada por ela
    type Cand = { kind: 'shotgun' | 'smg'; x: number; ammo?: number; take: () => void };
    const cands: Cand[] = [];
    for (const e of s.enemies) {
      if ((!e.shotgunDrop && !e.smgDrop) || e.phase !== 'dead') continue;
      if (Math.abs(p.x - e.x) > 56 || Math.abs(p.feetY - e.feetY) > 36) continue;
      cands.push({
        kind: e.smgDrop ? 'smg' : 'shotgun', x: e.x, ammo: e.dropAmmo,
        take: () => { e.shotgunDrop = false; e.smgDrop = false; e.dropAmmo = undefined; },
      });
    }
    for (const d of s.jayWeaponDrops) {
      if (d.needRelease) continue;
      if (Math.abs(p.x - d.x) > 56 || Math.abs(p.feetY - d.feetY) > 36) continue;
      cands.push({
        kind: d.kind, x: d.x, ammo: d.ammo,
        take: () => { s.jayWeaponDrops = s.jayWeaponDrops.filter((o) => o !== d); },
      });
    }
    const drop = cands.sort((a, b) => Math.abs(p.x - a.x) - Math.abs(p.x - b.x))[0];
    if (drop) {
      const ammo = drop.ammo ?? (1 + Math.floor(rng(s) * 3));
      drop.take();
      // larga a arma atual no chão, com a munição exata que tinha
      // (zerada some sem virar drop, como aprovado)
      const dropHeld = (kind: 'shotgun' | 'smg', held: number) => {
        if (held <= 0) return;
        s.jayWeaponDrops.push({
          kind, x: p.x, feetY: p.feetY, ammo: held,
          face: p.face, id: 9000 + s.jayWeaponDrops.length, needRelease: true,
        });
      };
      if (drop.kind === 'smg') {
        if ((p.smg ?? 0) > 0) {
          p.smg = (p.smg ?? 0) + ammo; // mesmo tipo: soma na mão
        } else {
          dropHeld('shotgun', p.shotgun ?? 0);
          p.shotgun = 0; p.shotgunT = 0;
          p.smg = ammo;
        }
        p.smgT = 0; p.smgBurstLeft = 0; p.smgBurstT = 0;
        p.reloadT = 0; p.reloadAuto = false; s.reloading = 0; // largou a pistola: recarga dela cancela
        events.push('weaponPickup'); // comentário foi na queda da arma, sem quarta parede
      } else {
        if ((p.shotgun ?? 0) > 0) {
          p.shotgun = (p.shotgun ?? 0) + ammo; // mesmo tipo: soma na mão
        } else {
          dropHeld('smg', p.smg ?? 0);
          p.smg = 0; p.smgT = 0; p.smgBurstLeft = 0; p.smgBurstT = 0;
          p.shotgun = ammo;
        }
        p.shotgunT = 0;
        p.reloadT = 0; p.reloadAuto = false; s.reloading = 0; // largou a pistola: recarga dela cancela
        events.push('weaponPickup'); // comentário foi na queda da arma, sem quarta parede
      }
    }
  }
  // ↑+direção é a diagonal plantada e ↓+direção é o rolamento
  // (Cris, 2026-12-21): perto da escada nenhum dos dois rouba o
  // comando p/ subir/descer — escada é ↑/↓ sozinho. Sem o ↓ aqui,
  // rolar no topo da laje entrava na escada e caía (2026-12-22).
  if (!((k.up || k.down) && dir !== 0 && !p.climbing) && updateClimb(p, input, dt)) {
    p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up; p.prevUp = k.up;
    s.triggerHeld = trigger;
    syncAmmoHud(s, p);
    return;
  }

  const moveX = (vx: number) => {
    const nx = p.x + vx * dt;
    // trava de avanço do trecho sem puxar de volta quem já passou dela
    p.x = Math.max(WORLD_MIN, vx > 0 && p.x < maxX ? Math.min(maxX, nx) : vx > 0 ? p.x : nx);
    // topo da caixa d'água seguro (Cris, 2026-12-25): andando/
    // rolando/pulando lá em cima ela não cai da beirada — desce
    // pela escada (↓ sozinho no centro). Fora do vão da caixa,
    // nada muda.
    if (p.feetY <= TOWER_WALK_Y + 2
      && p.x >= TOWER_TANK_X - 30 && p.x <= TOWER_TANK_X + TOWER_TANK_W + 30) {
      p.x = Math.max(TOWER_TANK_X + 16, Math.min(TOWER_TANK_X + TOWER_TANK_W - 16, p.x));
    }
  };

  // ── Rolamento em curso: um giro por toque, segurar repete ──
  if ((p.rollT ?? 0) > 0) {
    p.rollT = (p.rollT ?? 0) - dt;
    // trocar de lado no meio emenda o giro p/ o outro lado
    if (k.down && dir !== 0 && dir !== p.rollDir) {
      p.rollDir = dir as 1 | -1;
      p.face = dir as 1 | -1;
      p.rollT = JAY_ROLL_TIME;
      p.rollSpeed = JAY_ROLL_SPEED;
    }
    // mesma desaceleração do Prata (physics.ts): segurando a direção
    // mantém 6,5px/quadro; soltando, vx *= 0,97 por quadro
    if (dir === p.rollDir) p.rollSpeed = JAY_ROLL_SPEED;
    else p.rollSpeed = (p.rollSpeed ?? JAY_ROLL_SPEED) * Math.pow(0.97, dt * 60);
    moveX((p.rollDir ?? 1) * (p.rollSpeed ?? JAY_ROLL_SPEED));
    // rolou p/ fora da laje: cai com gravidade, sem flutuar
    const sup = supportY(s, p.x, p.feetY);
    if (p.feetY < sup - 0.5) {
      p.vy = Math.min(18 * 60, (p.vy ?? 0) + JAY_GRAVITY * dt);
      p.feetY = Math.min(sup, p.feetY + (p.vy ?? 0) * dt);
      if (p.feetY >= sup) p.vy = 0;
    }
    p.pose = 'roll';
    p.aim = 'front';
    p.anim += dt * 30;
    if ((p.rollT ?? 0) <= 0) {
      if (k.down && dir === p.rollDir) {
        p.rollT = JAY_ROLL_TIME; // segurado: emenda o próximo giro
        p.rollSpeed = JAY_ROLL_SPEED;
      } else {
        p.rollT = 0;
        p.crouchT = k.down ? 0.2 : 0; // sai abaixada se ↓ segue segurado
        p.pose = k.down ? 'crouch' : 'stand';
      }
    }
    p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up;
    s.triggerHeld = trigger;
    syncAmmoHud(s, p);
    return;
  }

  // ── No ar: gravidade das outras fases, controle horizontal ──
  if (!grounded) {
    const prevFeet = p.feetY;
    p.vy = Math.min(18 * 60, (p.vy ?? 0) + JAY_GRAVITY * dt);
    p.feetY += (p.vy ?? 0) * dt;
    if (dir !== 0) {
      p.face = dir as 1 | -1;
      moveX(dir * jayMoveSpeed(p));
      p.anim += dt * jayMoveSpeed(p) * 0.041;
    }
    p.aim = k.up ? 'up' : k.down ? 'down' : 'front';
    p.pose = p.aim === 'up' ? 'jumpUp' : p.aim === 'down' ? 'jumpDown'
      : trigger ? 'jumpShoot' : 'jump';
    p.diag = false;
    if (trigger) tryFire(s, events, p, () => jayShoot(s, events, p));
    // pouso na laje que cruzou caindo, no topo da pilha de caixas/
    // carro do ferro-velho, ou na rua
    const landY = (p.vy ?? 0) > 0
      ? Math.min(GROUND_Y, ...FASE3_PLATFORMS
        .filter((pl) => p.x >= pl.x - 4 && p.x <= pl.x + pl.w + 4
          && prevFeet <= pl.y + 2 && p.feetY >= pl.y)
        .map((pl) => pl.y),
        ...s.crates.filter((c) => c.hp > 0
          && p.x >= c.x - 4 && p.x <= c.x + CRATE_W + 4
          && prevFeet <= c.y - CRATE_H + 2 && p.feetY >= c.y - CRATE_H)
          .map((c) => c.y - CRATE_H),
        ...(() => {
          const cs = carSurfaceY(p.x);
          return cs !== null && prevFeet <= cs + 2 && p.feetY >= cs ? [cs] : [];
        })(),
        GROUND_Y)
      : GROUND_Y;
    if ((p.vy ?? 0) > 0 && p.feetY >= landY) {
      p.feetY = landY;
      p.vy = 0;
      p.pose = k.down ? 'crouch' : 'stand';
      p.crouchT = k.down ? 0.2 : 0;
    }
    p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up;
    s.triggerHeld = trigger;
    syncAmmoHud(s, p);
    return;
  }
  p.feetY = support;
  p.vy = 0;

  // ── Faca (clique/F/FACA/R2, borda): uma só, só com ela na mão,
  // no chão e fora da escada/rolamento (esses retornam antes).
  // Abaixada também joga: levanta p/ a pose do arremesso.
  // Clique com a retícula escondida (mouse parado/nunca mexido)
  // só REVELA a mira no ponto do clique — não arremessa no
  // escuro (Cris, 2026-12-22). O próximo clique, já vendo a
  // retícula, arremessa. F/FACA/R2 (input.knife) não dependem
  // do mouse e arremessam direto, como antes.
  const knifeClickVisible = s.knifeAim.show;
  if (input.knifeClick && !knifeClickVisible && s.knife.state === 'ready') {
    s.knifeMouseIdle = 0;
    const revealed = knifeAimDir(s, input, p);
    s.knifeAim = {
      x: revealed.rx, y: revealed.ry,
      show: revealed.show && (p.throwT ?? 0) <= 0,
      alpha: revealed.alpha,
    };
  }
  if ((input.knife || (input.knifeClick && knifeClickVisible))
    && s.knife.state === 'ready' && !p.climbing
    && (p.shotgun ?? 0) <= 0 && (p.smg ?? 0) <= 0) { // com a 12/metralhadora na mão ela não joga a faca
    if (Math.abs(knifeAim.dx) > 0.05) p.face = knifeAim.dx >= 0 ? 1 : -1;
    s.knifeThrowDir = { x: knifeAim.dx, y: knifeAim.dy, dist: knifeAim.retDist };
    p.throwT = KNIFE_THROW_TIME;
    p.pose = 'throwKnife';
    p.aim = 'front';
    p.diag = false;
    p.crouchT = 0;
    p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up;
    s.triggerHeld = trigger;
    syncAmmoHud(s, p);
    return;
  }

  // ── Pulo (Espaço, borda — segurar não repete ao pousar) ──
  if (k.space && !p.prevSpace && !k.down) {
    p.vy = JAY_JUMP_VY;
    p.feetY += p.vy * dt;
    p.diag = false;
    p.crouchT = 0;
    p.aim = k.up ? 'up' : 'front';
    p.pose = p.aim === 'up' ? 'jumpUp' : trigger ? 'jumpShoot' : 'jump';
    if (trigger) tryFire(s, events, p, () => jayShoot(s, events, p));
    p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up;
    s.triggerHeld = trigger;
    syncAmmoHud(s, p);
    return;
  }

  // ── Abaixada: ↓ sozinho abaixa e ATIRA baixo, protegida ──
  // ↓+direção rola SEMPRE (qualquer ordem): não existe andar agachada
  if (k.down) {
    p.crouchT = (p.crouchT ?? 0) + dt;
    p.diag = false;
    if (dir !== 0) {
      p.rollDir = dir as 1 | -1;
      p.face = dir as 1 | -1;
      p.rollT = JAY_ROLL_TIME - dt; // este quadro já é o 1º do giro
      p.rollSpeed = JAY_ROLL_SPEED;
      p.crouchT = 0;
      moveX(dir * JAY_ROLL_SPEED);
      p.pose = 'roll';
      p.aim = 'front';
      p.anim += dt * 30;
    } else {
      p.aim = 'front';
      p.pose = trigger ? 'crouchShoot' : 'crouch';
      if (trigger) tryFire(s, events, p, () => jayShoot(s, events, p));
    }
    p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up;
    s.triggerHeld = trigger;
    syncAmmoHud(s, p);
    return;
  }
  p.crouchT = 0;

  // ── Em pé: andar atirando, mirar p/ cima, diagonal plantada ──
  if (k.up && dir !== 0) {
    // diagonal com os dois pressionados: planta os pés, sem andar,
    // mesmo vindo correndo (sem timing de aperto simultâneo)
    p.diag = true;
    p.face = dir as 1 | -1;
    p.aim = 'diag';
    p.pose = 'aimDiag';
  } else if (k.up) {
    // ↑ sozinho parado: mira p/ cima plantada
    p.diag = false;
    p.aim = 'up';
    if (dir !== 0) {
      p.face = dir as 1 | -1;
      moveX(dir * jayMoveSpeed(p));
      p.anim += dt * jayMoveSpeed(p) * 0.041;
      p.pose = 'run';
    } else {
      p.pose = 'aimUp';
    }
  } else {
    p.diag = false;
    p.aim = 'front';
    if (dir !== 0) {
      p.face = dir as 1 | -1;
      moveX(dir * jayMoveSpeed(p));
      p.anim += dt * jayMoveSpeed(p) * 0.041;
      p.pose = trigger ? 'runShoot' : 'run';
    } else {
      p.pose = trigger || s.shotCooldown > 0.1 ? 'aim' : 'stand';
    }
  }
  if (trigger) tryFire(s, events, p, () => jayShoot(s, events, p));
  p.prevDir = dir; p.prevDown = k.down; p.prevSpace = k.space; p.prevUp = k.up;
  s.triggerHeld = trigger;
  syncAmmoHud(s, p);
}

// ── Palito SNIPER (Cris, 2026-12-21) ───────────────────────────────
// 5 tiros, mira MANUAL (mouse no PC, cursor arrastável no celular,
// analógico direito no controle, ↑/↓ no teclado), cada tiro mata
// na hora. Atira parado ou deitado (↓) — andando não atira.
// NÃO PULA (Cris, 2026-12-22: 'ele não precisa pular porque o
// rifle pesa. ele pode atirar também no lugar do espaço'):
// Espaço/PULAR/✕ viram gatilho do rifle, igual ao C/ATIRAR/□ —
// mesma mira, mesma cadência do ferrolho (segurar repete só nela).
// Cair de borda/laje e escada ↑/↓ sozinho seguem como sempre;
// vão entre lajes é da Jay (trocar sempre pode, sem trava).
// Tremida leve da mira que firma após ~0,5s parado mirando.
// Munição dele (Cris, 2026-12-22): 5 no rifle + 3 cartuchos na
// fase inteira (20 tiros), recarrega na mão com R/gatilho vazio,
// sem trocar sozinho p/ a Jay e sem roubar munição no caminho —
// administrar até o fim. Troca Jay⇄Palito livre a qualquer hora.
export function palitoSwayAmp(s: Fase3State): number {
  return 15 * Math.exp(-s.aimSettle * 4) + 1.5;
}
export function palitoAimPoint(s: Fase3State): { x: number; y: number } {
  const amp = palitoSwayAmp(s);
  return {
    x: s.aim.x + Math.sin(s.time * 2.7) * amp,
    y: s.aim.y + Math.cos(s.time * 3.4) * amp * 0.7,
  };
}
function palitoShoot(s: Fase3State, events: Fase3Event[], p: Actor): void {
  const prof = HERO_PROFILE.palito;
  const aim = palitoAimPoint(s);
  p.face = aim.x >= p.x ? 1 : -1;
  if (p.pose !== 'prone') p.pose = 'aim';
  p.mag = (p.mag ?? prof.magSize) - 1;
  s.shotsFired += 1;
  s.shotCooldown = prof.cooldown; // ferrolho: cadência lenta
  s.aimSettle = 0; // o recuo desfirma a mira
  p.muzzle = 110;
  events.push('palitoShot');
  const m = muzzleOf(p);
  const dx = aim.x - m.x;
  const dy = aim.y - m.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const speed = 1650; // projétil rápido, mas visível: acerta antes da queda
  s.bullets.push({
    x: m.x, y: m.y, tx: m.x + (dx / len) * 10000, ty: m.y + (dy / len) * 10000,
    speed, from: 'palito', enemyId: -1, hitPlayer: false,
    manual: true, kill: true, vx: (dx / len) * speed, vy: (dy / len) * speed,
    ox: p.x,
  });
  syncAmmoHud(s, p);
  if ((p.mag ?? 0) <= 0) {
    // gastou os 5: NÃO troca sozinho p/ a Jay (Cris, 2026-12-22) —
    // ele recarrega com cartucho (R ou gatilho no vazio), se tiver
    if ((p.reserve ?? 0) > 0) {
      if (!s.dialogue) say(s, 'Palito', 'Cartucho novo! Cobre aí, Jay!', 2.2);
    } else if (!s.dialogue) {
      say(s, 'Palito', 'Acabou meu rifle, Jay! É contigo!', 2.6);
    }
  }
}

// Palito CONTROLADO escalando caixa (Cris, 2026-12-25): encostado
// na face da pilha e apertando Espaço (C/ATIRAR/□ idem), ele escala
// pesado com a folha v3 até o topo em vez de atirar; longe da caixa
// Espaço segue sendo gatilho e ele não pula. Vale p/ pilha de 1 a 4
// e p/ degrau mais alto já em cima de outra pilha; descer do outro
// lado é andando/caindo com a gravidade de sempre.
function palitoCrateClimbTarget(
  s: Fase3State, p: Actor, dir: number,
): { toX: number; toY: number; dir: 1 | -1 } | null {
  let best: { toX: number; toY: number; dir: 1 | -1 } | null = null;
  for (const sol of scrapSolids(s, false)) {
    if (sol.kind !== 'caixa') continue;
    const cx = (sol.x0 + sol.x1) / 2;
    const dirTo = (cx >= p.x ? 1 : -1) as 1 | -1;
    if (dir !== 0 && dir !== dirTo) continue;
    const gap = dirTo > 0 ? sol.x0 - (p.x + SCRAP_HALF)
      : (p.x - SCRAP_HALF) - sol.x1;
    if (gap < -8 || gap > 18) continue; // encostado na face
    const top = scrapSurfaceY(s, cx);
    if (top === null || top >= p.feetY - 8) continue; // precisa ser mais alto
    if (p.feetY > sol.bottom + 4) continue;
    if (!best || top < best.toY) best = { toX: cx, toY: top, dir: dirTo };
  }
  return best;
}

function updatePalitoCombat(
  s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[], p: Actor, maxX: number,
): void {
  const prof = HERO_PROFILE.palito;
  const k = input.keys;
  const crouching = k.down;
  const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  updateReload(s, input, dt, events, p); // cooldown + recarga do cartucho (R)
  // escalada manual em curso manda na posição (antes da gravidade:
  // no meio da subida os pés estão acima do apoio e o ramo 'no ar'
  // derrubava ele de volta)
  if (p.scrapClimb) {
    const fireKey = !!k.c || !!k.space;
    if (!fireKey) p.climbSuppressFire = false;
    updateScrapClimb(s, p, dt);
    p.crawling = false;
    p.prevDown = k.down; p.prevUp = k.up; p.prevSpace = k.space;
    p.prevFireKey = fireKey;
    s.triggerHeld = false;
    s.aimSettle = 0;
    syncAmmoHud(s, p);
    return;
  }
  // escada dos telhados: o Palito também sobe/desce (mais lento).
  // ↑/↓+direção não grudam na escada — ↓+direção rasteja deitado e
  // ↑+direção anda; escada é ↑/↓ sozinho, igual à Jay (2026-12-22:
  // sem a guarda ele entrava na escada e caía no topo da laje).
  if (!((k.up || k.down) && dir !== 0 && !p.climbing) && updateClimb(p, input, dt)) {
    p.crawling = false;
    p.prevDown = k.down; p.prevUp = k.up; p.prevSpace = k.space;
    p.prevFireKey = !!k.c || !!k.space;
    s.triggerHeld = !!k.c;
    s.aimSettle = 0;
    syncAmmoHud(s, p);
    return;
  }
  const support = supportY(s, p.x, p.feetY);
  const grounded = p.feetY >= support - 0.5 && (p.vy ?? 0) >= 0;
  if (!grounded) {
    // no ar só por QUEDA (saiu da borda da laje — ele não pula):
    // mesma gravidade da Jay, controle horizontal na velocidade
    // dele. No ar não atira — sniper atira parado ou deitado.
    const prevFeet = p.feetY;
    p.vy = Math.min(18 * 60, (p.vy ?? 0) + JAY_GRAVITY * dt);
    p.feetY += (p.vy ?? 0) * dt;
    if (dir !== 0) {
      p.face = dir as 1 | -1;
      p.x = Math.max(WORLD_MIN, Math.min(maxX, p.x + dir * prof.speed * dt));
      p.anim += dt * prof.speed * 0.041;
    }
    p.pose = 'jump';
    p.crawling = false;
    s.aimSettle = 0;
    const landY = (p.vy ?? 0) > 0
      ? Math.min(GROUND_Y, ...FASE3_PLATFORMS
        .filter((pl) => p.x >= pl.x - 4 && p.x <= pl.x + pl.w + 4
          && prevFeet <= pl.y + 2 && p.feetY >= pl.y)
        .map((pl) => pl.y), GROUND_Y)
      : GROUND_Y;
    if ((p.vy ?? 0) > 0 && p.feetY >= landY) {
      p.feetY = landY; p.vy = 0;
      p.pose = crouching ? 'prone' : 'stand';
    }
    p.prevDown = k.down; p.prevUp = k.up; p.prevSpace = k.space;
    p.prevFireKey = !!k.c || !!k.space;
    s.triggerHeld = !!k.c;
    syncAmmoHud(s, p);
    return;
  }
  p.feetY = support;
  p.vy = 0;
  // Escalada manual nas caixas (Cris, 2026-12-25): encostado +
  // Espaço/C escala; o aperto é consumido (segurar até o topo não
  // vira tiro — soltar e apertar de novo atira de lá).
  const fireKey = !!k.c || !!k.space;
  const fireEdge = fireKey && !p.prevFireKey;
  if (!fireKey) p.climbSuppressFire = false;
  if (fireKey && !crouching && (p.reloadT ?? 0) <= 0) {
    const target = palitoCrateClimbTarget(s, p, dir);
    // parado: só na borda do aperto; andando p/ a caixa, segurar
    // também escala ao encostar (andando ele não atira mesmo)
    if (target && (fireEdge || dir === target.dir)) {
      const stages = Math.max(1, Math.ceil((p.feetY - target.toY) / CRATE_H));
      p.scrapClimb = {
        t: 0, dur: stages * 0.5, fromX: p.x, fromY: p.feetY,
        toX: target.toX, toY: target.toY, dir: target.dir, stages,
      };
      p.face = target.dir;
      p.climbSuppressFire = true;
      updateScrapClimb(s, p, dt);
      p.crawling = false;
      p.prevDown = k.down; p.prevUp = k.up; p.prevSpace = k.space;
      p.prevFireKey = fireKey;
      s.triggerHeld = false;
      s.aimSettle = 0;
      syncAmmoHud(s, p);
      return;
    }
  }
  // Sem pulo: longe das caixas, Espaço/PULAR/✕ (k.space) é
  // gatilho, abaixo, junto do C.

  // ── Mira: manual só quando o jogador mira de verdade ──
  // Cris (2026-12-21): apertar C andando p/ frente sem mirar com
  // o mouse atirava p/ a retaguarda (cursor parado atrás na tela
  // mandava). Regra: mexer o mouse / analógico direito /
  // direcional de mira do celular assume a mira manual; andando
  // sem mexer em nenhum deles por 0,22s, a mira realinha p/ a
  // FRENTE (direção que ele está indo), na altura do corpo.
  // Parado sem mirar, atira p/ onde está virado. ↑/↓ no teclado
  // ajustam a altura da mira à frente. A retícula mostra sempre
  // a direção real do tiro (s.aim é a única fonte).
  const prevAim = { ...s.aim };
  let cursorSpeed: number | null = null;
  let manualInput = false;
  const pointMoved = !!input.aimPoint && (!s.aimPrevPoint
    || Math.hypot(input.aimPoint.x - s.aimPrevPoint.x,
      input.aimPoint.y - s.aimPrevPoint.y) > 1.5);
  if (input.aimPoint) {
    if (s.aimPrevPoint && dt > 0) {
      cursorSpeed = Math.hypot(
        input.aimPoint.x - s.aimPrevPoint.x,
        input.aimPoint.y - s.aimPrevPoint.y) / dt;
    }
    s.aimPrevPoint = { ...input.aimPoint };
  }
  // Clique é mirar: apertar o mouse no ponto assume a mira nele.
  if (pointMoved || (input.aimFire && input.aimPoint)) {
    s.aimManual = true;
    manualInput = true;
  }
  const stickMag = input.aimStick
    ? Math.hypot(input.aimStick.x, input.aimStick.y) : 0;
  const dirMag = input.aimDir
    ? Math.hypot(input.aimDir.x, input.aimDir.y) : 0;
  if (stickMag > 0.22 || (input.aimDirActive && dirMag > 0.18)) {
    s.aimManual = true;
    manualInput = true;
  }

  if (s.aimManual && input.aimDirActive && dirMag > 0.18) {
    // direcional de mira do celular: ângulo livre a partir dele
    const inv = 520 / Math.max(1, dirMag);
    s.aim.x = p.x + input.aimDir!.x * inv;
    s.aim.y = Math.max(-240, Math.min(GROUND_Y + 12, p.feetY - 86 + input.aimDir!.y * inv));
  } else if (s.aimManual && stickMag > 0.22) {
    // analógico direito do controle move a mira
    s.aim.x += input.aimStick!.x * 780 * dt;
    s.aim.y += input.aimStick!.y * 780 * dt;
    s.aim.x = Math.max(s.camera.x - 60, Math.min(s.camera.x + CANVAS_W + 60, s.aim.x));
    s.aim.y = Math.max(-170, Math.min(GROUND_Y + 12, s.aim.y)); // topo da torre: mira acima do pico
  } else if (s.aimManual && input.aimPoint) {
    // mouse (PC) / arrastar na tela (celular): cursor → mundo.
    // Firmeza mede o cursor NA TELA: câmera deslizando com o
    // cursor parado não desfirma a mira.
    s.aim.x = s.camera.x + input.aimPoint.x;
    s.aim.y = input.aimPoint.y - s.camera.y; // tela -> mundo (câmera da torre)
  }
  const aimSpeed = cursorSpeed ?? (dt > 0
    ? Math.hypot(s.aim.x - prevAim.x, s.aim.y - prevAim.y) / dt : 0);

  if (dir !== 0) {
    // andando (ou rastejando deitado) não atira
    p.face = dir as 1 | -1;
    const prevX = p.x;
    p.x = Math.max(WORLD_MIN, Math.min(maxX, p.x + dir * (crouching ? prof.crouchSpeed : prof.speed) * dt));
    // topo da caixa seguro p/ o Palito também: não cai da beirada
    if (p.feetY <= TOWER_WALK_Y + 2
      && p.x >= TOWER_TANK_X - 30 && p.x <= TOWER_TANK_X + TOWER_TANK_W + 30) {
      p.x = Math.max(TOWER_TANK_X + 16, Math.min(TOWER_TANK_X + TOWER_TANK_W - 16, p.x));
    }
    p.pose = crouching ? 'prone' : 'run';
    // arrasto deitado: ciclo pela distância real no sentido do
    // corpo (clamp/bloqueio sem sair do lugar congela o quadro)
    p.crawling = crouching;
    if (crouching) p.crawlDist = (p.crawlDist ?? 0) + (p.x - prevX) * dir;
    p.anim += dt * (crouching ? prof.crouchSpeed : prof.speed) * 0.041;
    s.aimSettle = 0;
    if (manualInput) {
      s.aimWalkT = 0;
    } else {
      s.aimWalkT += dt;
      if (!s.aimManual || s.aimWalkT > 0.22) {
        // sem mirar: mira acompanha a frente dele
        s.aimManual = false;
        s.aim.x = p.x + p.face * 520;
        s.aim.y = p.feetY - 86;
      }
    }
  } else {
    s.aimWalkT = 0;
    if (!s.aimManual) {
      // parado sem mirar: frente, na altura ajustada por ↑/↓
      if (k.up) s.aim.y -= 430 * dt;
      if (k.down) s.aim.y += 430 * dt;
      s.aim.x = p.x + p.face * 520;
      s.aim.y = Math.max(p.feetY - 340, Math.min(p.feetY + 4, s.aim.y));
    }
    p.face = s.aimManual
      ? (s.aim.x >= p.x ? 1 : -1)
      : p.face;
    p.pose = crouching ? 'prone' : 'aim';
    p.crawling = false; // parado/atirando deitado: pose aprovada
    // parado mirando: a tremida firma; mexer a mira rápido desfirma
    if (aimSpeed < 260) s.aimSettle = Math.min(1.2, s.aimSettle + dt);
    else s.aimSettle = Math.max(0, s.aimSettle - dt * 2.5);
    const trigger = (!!k.c || !!k.space || !!input.aimFire) && !p.climbSuppressFire; // C = Espaço/PULAR/✕ = clique
    if (trigger && s.shotCooldown <= 0 && (p.reloadT ?? 0) <= 0) {
      if ((p.mag ?? 0) > 0) {
        palitoShoot(s, events, p);
      } else if ((p.reserve ?? 0) > 0) {
        // gatilho no vazio recarrega o cartucho (celular não tem
        // botão de recarregar: ATIRAR no vazio é a recarga dele)
        startHeroReload(s, events, p);
      } else {
        events.push('empty'); // 0/0: clique seco, ele segue andando/trocável
        s.shotCooldown = 0.3;
        if (!s.dialogue) say(s, 'Palito', 'Sem cartucho! Jay, assume!', 2.2);
      }
    }
  }
  p.prevDown = k.down; p.prevUp = k.up; p.prevSpace = k.space;
  p.prevFireKey = !!k.c || !!k.space;
  s.triggerHeld = !!k.c || !!k.space;
  syncAmmoHud(s, p);
}

function updateHeroCombat(
  s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[], p: Actor, maxX: number,
): void {
  if (p.kind === 'jay') updateJayCombat(s, input, dt, events, p, maxX);
  else updatePalitoCombat(s, input, dt, events, p, maxX);
}


// ── Troca Jay ⇄ Palito e companheiro de retaguarda ─────────────────
// Troca LIVRE a qualquer momento (Cris, 2026-12-22): a limitação
// do Palito agora é a munição total dele (5 + 3 cartuchos), não
// mais o ciclo 5/12 nem a troca automática ao zerar. Quem não
// está ativo SEGUE atrás como
// companheiro de retaguarda — Jay e Palito IGUAIS no automático
// (Cris, 2026-12-21): um pouco mais distante, mirando p/ trás
export const JAY_SWAP_LINES = [
  'Comigo! Perto e rápido!',
  'Minha vez. Atrás de mim!',
  'Perto, rápido e sem parar!',
  'Eco, cobre! Prata, comigo!',
  'Eu abro caminho, vocês vêm atrás!',
];
export const PALITO_SWAP_LINES = [
  'Eco na mira… um tiro, um tombo.',
  'Mira firme, dedo leve...',
  'Deixa comigo, um por vez!',
  'Jay, me dá só um respiro!',
  'Se mexer, cai. Simples assim!',
];
function nextSwapLine(s: Fase3State, who: 'jay' | 'palito'): string {
  const lines = who === 'jay' ? JAY_SWAP_LINES : PALITO_SWAP_LINES;
  let bag = s.swapLineBags[who];
  if (bag.length === 0) {
    bag = lines.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rng(s) * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    // virada de ciclo: a primeira do novo saco não repete a última ouvida
    if (bag[0] === s.swapLineLast[who]) [bag[0], bag[1]] = [bag[1], bag[0]];
    s.swapLineBags[who] = bag;
  }
  const idx = bag.shift()!;
  s.swapLineLast[who] = idx;
  return lines[idx];
}

// vigiando o lado oposto — pela TRILHA do ativo (escada e vão de
// telhado inclusos), então a troca nunca volta lá atrás.
function doSwap(s: Fase3State, input: Fase3Input, events: Fase3Event[], auto = false): void {
  const out = activeActor(s);
  out.scrapClimb = undefined; // trocar no meio da escalada: ele desce pelo apoio normal
  if (!out.reloadAuto) out.reloadT = 0; // recarga manual cancela; automática continua
  out.crawling = false; // automático não se arrasta; volta na pose aprovada
  out.face = s.advanceDir;
  if (out.kind === 'jay') {
    out.rollT = 0; out.diag = false;
    // trocar no meio da animação cancela o arremesso pendente; faca
    // já voando/cravada fica onde está (Cris, 2026-12-22)
    out.throwT = 0; s.knifeThrowDir = null; s.knifeAim.show = false; s.knifeAim.alpha = 0;
    out.smgBurstLeft = 0; out.smgT = 0; // trocar corta a rajada; a arma fica com ela
  }
  s.activeHero = s.activeHero === 'jay' ? 'palito' : 'jay';
  s.companionPalitoMoving = true;
  s.companionPalitoCycleT = 0;
  const inc = activeActor(s);
  // trocar p/ parceiro longe: a camera desliza a ate 1050px/s e ele
  // nao pode tomar tiro antes de aparecer na tela (auditoria 2026-12-24)
  const swapGap = Math.abs(inc.x - out.x);
  if (swapGap > 420) inc.invulnT = Math.max(inc.invulnT ?? 0, Math.min(1.2, swapGap / 1050));
  inc.crawling = false;
  inc.face = s.advanceDir; // entra virado p/ o avanço, não p/ a retaguarda
  if (inc.kind === 'jay') {
    resetJayMotion(inc);
    inc.pose = input.keys.down ? 'crouch' : 'stand';
  } else {
    inc.pose = input.keys.down ? 'prone' : 'aim';
    s.aim = { x: inc.x + inc.face * 520, y: inc.feetY - 86 };
    s.aimSettle = 0;
    s.aimManual = false; s.aimWalkT = 0; // entra mirando p/ frente
  }
  // Espaço segurado na troca: p/ o Palito é gatilho (atira após o
  // respiro de 0,18s, igual ao C segurado); p/ a Jay NÃO é borda
  // de pulo — ela só pula apertando de novo (senão segurar o tiro
  // do Palito e trocar, ou a troca automática do 5º tiro com o
  // Espaço segurado, fazia ela pular sozinha ao entrar).
  inc.prevSpace = input.keys.space;
  inc.prevFireKey = !!input.keys.c || !!input.keys.space;
  if (!inc.reloadAuto) inc.reloadT = 0; // automática segue mesmo assumindo o controle
  s.reloading = inc.reloadT ?? 0;
  s.shotCooldown = Math.max(s.shotCooldown, 0.18);
  s.triggerHeld = true; // o toque da troca não vira tiro
  s.heroTrail = [{ x: inc.x, y: inc.feetY, climb: !!inc.climbing }];
  syncAmmoHud(s, inc);
  events.push('swap');
  s.objective = inc.kind === 'jay' ? trechoObjetivo(s.segment) : PALITO_OBJETIVO;
  s.heroPrevX = inc.x; s.heroVelX = 0;
  if (!auto) {
    say(s, inc.kind === 'jay' ? 'Jay' : 'Palito',
      nextSwapLine(s, inc.kind === 'jay' ? 'jay' : 'palito'), 1.8);
  }
}

// Linha livre da Jay automática (Cris, 2026-12-25): ela só gasta
// bala de pistola se o caminho até o alvo não cruzar caixa, carro,
// pneu ou cobertura comum. A cobertura onde ela mesma está não
// bloqueia; a do alvo bloqueia. Palito não usa isto: o rifle dele
// atravessa e quebra a madeira que cruzar.
function companionJayLineFree(
  s: Fase3State, c: Actor, tx: number, ty: number,
): boolean {
  const m = muzzleOf(c);
  const shield = scrapShield(s, { x: c.x, y: m.y }, { x: tx, y: ty },
    { x: tx, feetY: ty + 84 } as Actor);
  if (shield) return false;
  for (const cv of activeCovers(s)) {
    if (cv.kind === 'caixaMadeira' || cv.kind === 'carro') continue; // scrapShield acima
    const baseY = cv.y ?? GROUND_Y;
    // cobertura da própria Jay: boca já saiu do vão dela
    if (c.x >= cv.x - 10 && c.x <= cv.x + cv.w + 10
      && Math.abs(baseY - c.feetY) < 3) continue;
    const t = segRectT(m.x, m.y, tx, ty, cv.x, baseY - cv.h, cv.w, cv.h);
    if (t !== null && t > 0.04 && t < 0.96) return false;
  }
  for (const pl of FASE3_PLATFORMS) {
    if (m.y < pl.y) continue;
    const t = segRectT(m.x, m.y, tx, ty, pl.x, pl.y, pl.w, 14);
    if (t !== null && t > 0.04 && t < 0.96) return false;
  }
  return true;
}

// Companheiro defende a retaguarda (Cris, 2026-12-21; regra de
// munição dele em 2026-12-25): capanga vivo atrás do ativo —
// inclusive ultrapassado pelo ativo e ainda à frente do
// automático — a até 880px vira alvo. Cada tiro GASTA 1 bala real
// de quem atirou, dano continua 1: deixar ele limpar é opção do
// jogador, paga com o estoque dele; matar você mesmo economiza.
// Pente vazio recarrega sozinho e visível (Palito 1,8s gastando
// 1 cartucho inteiro; Jay 0,9s da reserva), continuando ao
// trocar. Sem munição total: um clique seco/aviso por
// esvaziamento e ele volta a seguir/abrigar. Jay com 12 ou
// metralhadora NÃO atira no automático (a arma pegável é do
// jogador) e a pistola dela só atira com linha livre. A bala só
// pode acertar o alvo escolhido e expira ao passar dele/880px.
function companionRearShot(s: Fase3State, c: Actor, dt: number, events: Fase3Event[]): boolean {
  const active = activeActor(s);
  s.companionShotT = Math.max(0, (s.companionShotT ?? 0) - dt);
  if ((c.mag ?? 0) + (c.reserve ?? 0) > 0) c.autoDryAnnounced = false;
  if (c.climbing || (c.vy ?? 0) !== 0) return false;
  // arma pegável na mão da Jay automática: só segue e se abriga
  if (c.kind === 'jay' && ((c.shotgun ?? 0) > 0 || (c.smg ?? 0) > 0
    || (c.shotgunT ?? 0) > 0 || (c.smgT ?? 0) > 0 || (c.smgBurstLeft ?? 0) > 0)) {
    return false;
  }
  const target = s.enemies
    .filter((e) => e.phase !== 'dead'
      && e.x < active.x - 50 // só atrás do ativo
      && Math.abs(e.x - c.x) <= 880
      && Math.abs(e.feetY - c.feetY) <= 170
      && !(c.kind === 'jay' && e.roof && c.feetY >= GROUND_Y - 2)
      && !(c.kind === 'jay' && e.pose === 'crouch' && coverProtects(s, c.x, e, c.feetY - 84))
      && !(c.kind === 'jay' && !companionJayLineFree(s, c, e.x,
        e.feetY - (e.roof ? 100 : e.pose === 'crouch' ? 58 : 84))))
    .sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0];
  if (!target) {
    s.companionShotT = Math.max(s.companionShotT, 0.35);
    return false;
  }
  c.face = target.x >= c.x ? 1 : -1;
  const inCover = activeCovers(s).some((cv) =>
    cv.kind !== 'caixaMadeira' && cv.kind !== 'carro' && cv.kind !== 'pneuFerro'
    && Math.abs((cv.y ?? GROUND_Y) - c.feetY) < 3 && c.x >= cv.x && c.x <= cv.x + cv.w)
    || coverProtects(s, active.x + 400, c);
  c.pose = inCover ? 'aimCrouch' : 'aim';
  // recarregando: fica na posição, folha de recarga visível
  if ((c.reloadT ?? 0) > 0) return true;
  if ((c.mag ?? 0) <= 0) {
    if ((c.reserve ?? 0) > 0) {
      startHeroReload(s, events, c, false, true);
      return true;
    }
    if (!c.autoDryAnnounced) {
      c.autoDryAnnounced = true;
      events.push(actorOnScreen(s, c) ? 'autoEmpty' : 'autoEmptyFar');
      say(s, c.kind === 'jay' ? 'Jay' : 'Palito',
        c.kind === 'jay' ? 'Sem bala na retaguarda! É contigo!' : 'Sem cartucho! Retaguarda descoberta!',
        2.4);
    }
    return false; // sem bala: segue e se abriga, sem travar mirando
  }
  if (s.companionShotT > 0) return true; // mirando, ainda não atirou
  s.companionShotT = c.kind === 'jay' ? 0.5 : 0.85;
  c.mag = (c.mag ?? 0) - 1; // bala real do estoque dele
  c.muzzle = 110;
  const far = !actorOnScreen(s, c);
  events.push(c.kind === 'jay'
    ? (far ? 'autoJayShotFar' : 'autoJayShot')
    : (far ? 'autoPalitoShotFar' : 'autoPalitoShot'));
  if (!s.companionHintShown && !s.dialogue) {
    s.companionHintShown = true;
    say(s, c.kind === 'jay' ? 'Jay' : 'Palito',
      c.kind === 'jay'
        ? 'Cobrindo a retaguarda — gastando minhas balas!'
        : 'Cobrindo a retaguarda — gastando meus tiros!',
      2.8);
  }
  const m = muzzleOf(c);
  const tx = target.x;
  const ty = target.feetY - (target.roof ? 100 : target.pose === 'crouch' ? 58 : 84);
  const dx = tx - m.x;
  const dy = ty - m.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const speed = c.kind === 'jay' ? 950 : 1650;
  s.bullets.push({
    x: m.x, y: m.y, tx: m.x + (dx / len) * 10000, ty: m.y + (dy / len) * 10000,
    speed, from: c.kind === 'jay' ? 'jay' : 'palito', enemyId: -1, hitPlayer: false,
    manual: true, companion: true, rearAuto: true,
    companionTargetId: target.id,
    companionMaxDist: Math.min(880, len + 36),
    companionTravel: 0,
    vx: (dx / len) * speed, vy: (dy / len) * speed,
    ox: c.x,
  });
  return true;
}

// Companheiro inativo (Cris, 2026-12-21, três regras novas):
// 1) VELOCIDADE REAL: corre na velocidade do perfil jogável dele
//    (Jay 245px/s, Palito 150px/s) — sem multiplicador de alcance
//    ao trocar nem p/ acompanhar o ativo. Palito automático atrás
//    da Jay fica p/ trás mesmo, ele é mais lento.
// 2) SÓ PELO CHÃO, COMO O PRATA: não imita o pulo do controlado,
//    não pula vão de telhado nem sobe escada atrás. Ativo no
//    telhado = automático acompanha pela rua embaixo. Se ele
//    mesmo ficou numa laje ao trocar, desce pela escada da laje
//    ou sai pela borda e cai com gravidade — nunca pulando.
// 3) Rolamento também não imita o do ativo.
// Assentado, fica na retaguarda mirando p/ trás vigiando o lado
// oposto — Jay e Palito iguais no automático. Só atira sozinho na
// ameaça da retaguarda, gastando a munição real dele, e procura
// abrigo sob fogo — tudo na velocidade real dele.
function updateCompanionFollow(s: Fase3State, dt: number, events: Fase3Event[]): void {
  const active = activeActor(s);
  const c = s.activeHero === 'jay' ? s.palito : s.jay;
  const offset = 245; // mesma distância de retaguarda p/ os dois
  const targetX = active.x - offset; // retaguarda no CHÃO, sempre
  const speed = c.kind === 'jay' ? jayMoveSpeed(c) // com a 12, automática também anda mais lenta
    : HERO_PROFILE[c.kind as keyof typeof HERO_PROFILE].speed;
  c.rollT = 0; // automático não rola imitando o ativo
  tickHeroReload(s, c, dt); // recarga automática anda mesmo seguindo/escalando

  // Tempo de cada vez (Cris, 2026-12-22): seguindo o player, o
  // automático alterna em ciclos legíveis — ~0,5s virado p/ o
  // sentido do movimento e ~0,5s virado p/ a retaguarda vigiando
  // — em vez de ficar virando rápido seguindo/vigiando ao mesmo
  // tempo, parecendo bugado. Ameaça atrás e abrigo sob fogo
  // mandam na hora (sem esperar o ciclo); assentado na
  // retaguarda, vigia p/ trás parado, sem ficar virando.
  const watchFace = (): 1 | -1 => {
    s.companionWatchT = ((s.companionWatchT ?? 0) + dt) % 1.0;
    return (s.companionWatchT ?? 0) < 0.5
      ? s.advanceDir : (-s.advanceDir) as 1 | -1;
  };
  const runToward = (tx: number, watch = false): void => {
    const dx = tx - c.x;
    if (Math.abs(dx) <= 2) return;
    // parede de caixas/carro no caminho: escala/pula em vez de
    // correr no lugar contra o sólido (Cris, 2026-12-24)
    if (startScrapClimb(s, c, tx)) { updateScrapClimb(s, c, dt); return; }
    const dirX = (Math.sign(dx) || 1) as 1 | -1;
    c.face = watch ? watchFace() : dirX;
    c.pose = 'run';
    c.x = Math.max(WORLD_MIN, Math.min(WORLD_MAX - 40,
      c.x + dirX * Math.min(Math.abs(dx), speed * dt)));
    c.anim += dt * speed * 0.041; // pernas casadas com o chão
  };

  // Na escada ao virar automático: só DESCE p/ a rua (155px/s, a
  // velocidade de escada jogável), nunca sobe atrás do ativo.
  if (c.climbing) {
    const lad = ladderAt(c.x);
    if (!lad) { c.climbing = false; c.vy = 0; }
    else {
      c.x += Math.max(-speed * dt, Math.min(speed * dt, lad.x - c.x));
      c.feetY = Math.min(GROUND_Y, c.feetY + 155 * dt);
      c.pose = 'climb';
      c.face = 1;
      c.anim += dt * 16;
      if (c.feetY >= GROUND_Y) { c.feetY = GROUND_Y; c.climbing = false; c.pose = 'stand'; }
      return;
    }
  }

  // escalando/pulando a pilha do ferro-velho: a animação manda
  // até pousar no topo (sem ciclo de vigia/abrigo no meio)
  if (updateScrapClimb(s, c, dt)) return;

  const support = supportY(s, c.x, c.feetY);
  const grounded = c.feetY >= support - 0.5 && (c.vy ?? 0) >= 0;
  if (!grounded) {
    // No ar só por queda (saiu da borda da laje ou trocou no meio
    // do pulo dele): gravidade de verdade, horizontal na
    // velocidade real, pousa na laje ou na rua. Nunca um pulo novo.
    const prevFeet = c.feetY;
    c.vy = Math.min(18 * 60, (c.vy ?? 0) + JAY_GRAVITY * dt);
    c.feetY += (c.vy ?? 0) * dt;
    const dx = targetX - c.x;
    if (Math.abs(dx) > 6) {
      c.face = dx > 0 ? 1 : -1;
      c.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
      c.anim += dt * speed * 0.041;
    }
    c.pose = 'jump';
    const scrapLand = scrapSurfaceY(s, c.x);
    const landY = (c.vy ?? 0) > 0
      ? Math.min(GROUND_Y, ...FASE3_PLATFORMS
        .filter((pl) => c.x >= pl.x - 4 && c.x <= pl.x + pl.w + 4
          && prevFeet <= pl.y + 2 && c.feetY >= pl.y)
        .map((pl) => pl.y),
        // ferro-velho: pousa em cima da caixa/pneu/carro, nunca
        // atravessa o topo p/ ser empurrado de lado pelo sólido
        ...(scrapLand !== null && prevFeet <= scrapLand + 2
          && c.feetY >= scrapLand ? [scrapLand] : []),
        GROUND_Y)
      : GROUND_Y;
    if ((c.vy ?? 0) > 0 && c.feetY >= landY) {
      c.feetY = landY; c.vy = 0; c.pose = 'stand';
    }
    return;
  }
  c.feetY = support;
  c.vy = 0;

  // Ficou numa laje ao trocar: desce p/ a rua sem pular — escada
  // da própria laje se for a saída mais perto, senão sai pela
  // borda mais perto e cai com gravidade, como o Prata no chão.
  if (c.feetY < GROUND_Y - 2) {
    const pl = FASE3_PLATFORMS.find((q) =>
      c.x >= q.x - 4 && c.x <= q.x + q.w + 4 && Math.abs(q.y - c.feetY) < 3);
    if (pl) {
      const lad = FASE3_LADDERS.find((l) =>
        Math.abs(l.topY - pl.y) < 3 && l.x >= pl.x && l.x <= pl.x + pl.w);
      const edgeX = Math.abs(pl.x - 34 - c.x) < Math.abs(pl.x + pl.w + 34 - c.x)
        ? pl.x - 34 : pl.x + pl.w + 34;
      const exitX = lad && Math.abs(lad.x - c.x) <= Math.abs(edgeX - c.x)
        ? lad.x : edgeX;
      if (lad && exitX === lad.x && Math.abs(c.x - lad.x) <= 10) {
        c.climbing = true; // alinha na escada na velocidade real, sem snap
        c.pose = 'climb';
        c.face = 1;
        return;
      }
      runToward(exitX);
      return;
    }
    // sem laje identificada sob os pés: segue p/ o alvo no chão
    runToward(targetX);
    return;
  }

  // Caixa de munição do sniper (Cris, 2026-12-29): Palito
  // AUTOMÁTICO também pega a dele, igual a Jay automática pega
  // as munições dela — ele desvia até a caixa na base da torre
  // (sniper já morto, sem fogo dele) e só então volta à
  // retaguarda. Só com a Jay já perto/passada da torre, p/ ele
  // nunca tomar a frente dela.
  if (c.kind === 'palito' && s.sniperAmmoBox
    && active.x > s.sniperAmmoBox.x - 420
    && Math.abs(s.sniperAmmoBox.x - c.x) < 1800) {
    runToward(s.sniperAmmoBox.x);
    return;
  }

  // Ameaça atrás: para, vira e defende a retaguarda (depois retoma
  // a retaguarda na velocidade real, sem teleporte) — reação
  // imediata, o ciclo de vigilância não atrasa
  if (companionRearShot(s, c, dt, events)) {
    s.companionWatchT = 0; s.companionJayMoving = false;
    s.companionPalitoMoving = true; s.companionPalitoCycleT = 0;
    return;
  }

  // ABRIGO SOB FOGO (Cris, 2026-12-21: 'quando palito estiver
  // automatico e na linha de fogo, ele nao deve ficar viajando.
  // ele deve procurar abrigo tambem tipo abaixado atras de um
  // escombro' — igual p/ a Jay automática): capanga mirando no
  // mesmo nível à frente, bala inimiga passando perto ou granada
  // caindo perto = linha de fogo. Ele corre p/ a cobertura
  // próxima atrás do ativo e abaixa atrás dela vigiando a
  // retaguarda; sem cobertura perto, abaixa onde está em vez de
  // correr exposto. Volta a seguir quando o fogo passa (0,8s
  // sem fogo) — sem teleporte e na velocidade real dele.
  const aheadOfActive = c.x > active.x - 58;
  // Na ponte não há abrigo (Cris, 2026-12-23): parar abrigado no
  // meio do deck exposto só trava a travessia — o automático
  // segue na retaguarda na velocidade real dele, atravessando a
  // ponte de verdade com o ativo, sem teleporte nem ficar preso
  // na entrada esperando o fogo passar.
  const onBridge = (x: number) => x >= BRIDGE_X0 - 60 && x <= BRIDGE_X1 + 60;
  const bridgeCrossing = s.segment === SNIPER_SEG
    && (onBridge(c.x) || onBridge(targetX) || onBridge(active.x));
  const underFire = !bridgeCrossing && (s.enemies.some((e) => e.phase === 'aim'
      && Math.abs(e.feetY - c.feetY) < 60
      && e.x > c.x - 60 && e.x - c.x < 820)
    || s.bullets.some((b) => b.from === 'enemy' && !b.manual
      && Math.abs(b.x - c.x) < 220 && Math.abs(b.y - (c.feetY - 70)) < 110)
    || s.grenades.some((g) => Math.abs(g.tx - c.x) < 300));
  s.companionShelterT = underFire ? 0 : (s.companionShelterT ?? 99) + dt;
  if ((underFire || (s.companionShelterT ?? 99) < 0.8) && !aheadOfActive) {
    const shelter = activeCovers(s)
      .filter((cv) => cv.kind !== 'caixaMadeira' && cv.kind !== 'carro' && cv.kind !== 'pneuFerro'
        && Math.abs((cv.y ?? GROUND_Y) - c.feetY) < 3
        && cv.x + cv.w / 2 <= active.x - 76
        && cv.x + cv.w / 2 <= targetX + 90
        && Math.abs(cv.x + cv.w / 2 - c.x) <= 360)
      .sort((a, b) => Math.abs(a.x + a.w / 2 - c.x) - Math.abs(b.x + b.w / 2 - c.x))[0];
    const shelterX = shelter ? shelter.x + shelter.w / 2 : c.x;
    s.companionJayMoving = false; // abrigo manda na hora, sem latch
    s.companionPalitoMoving = true; s.companionPalitoCycleT = 0;
    if (Math.abs(shelterX - c.x) > 14) {
      runToward(shelterX);
      if (c.x > active.x - 58) c.x = active.x - 58;
    } else {
      // abrigado (ou sem cobertura perto): abaixado vigiando a
      // retaguarda, igual ao assentado de sempre
      c.face = c.kind === 'palito' ? (-s.advanceDir) as 1 | -1 : -1;
      c.pose = 'aimCrouch';
      c.anim += dt * 8;
    }
    return;
  }

  // Segue pelo chão p/ a retaguarda na velocidade real dele: se
  // o ativo é mais rápido (Jay correndo, Palito atrás), o vão
  // cresce — sem aceleração escondida p/ alcançar. Seguindo,
  // alterna 0,5s virado p/ o movimento / 0,5s p/ a retaguarda.
  //
  // Jay automática atrás do Palito (Cris, 2026-12-23): ela corre
  // a 245px/s atrás de um ativo de 150px/s; com a faixa morta
  // comum de 16px ela alcançava o ponto em 1 quadro, parava
  // virada p/ trás e arrancava de novo poucos quadros depois —
  // frenética p/ lá e p/ cá. A correção é histerese SÓ dela,
  // no mesmo comportamento aprovado do Palito automático: com
  // o ativo andando, ela só arranca quando o erro p/ o ponto de
  // retaguarda chega a 64px, dá os passos até ficar a 8px e
  // então para vigiando a retaguarda enquanto o vão reabre.
  // Velocidade real e distância de retaguarda (245px) intactas.
  // Ativo parado: ela assenta no ponto exato como antes, sem
  // ficar 64px aquém.
  //
  // Palito automático atrás da Jay (Cris, 2026-12-23): a forma
  // nova da Jay — passos, para mirando p/ trás, passos de novo —
  // ficou melhor que a dele, que só corria atrás virando o
  // rosto com o rifle nas costas, sem entrar na pose de mira.
  // Agora ele faz o mesmo ciclo legível: ~0,55s de passos na
  // velocidade real (150px/s), ~0,45s assentado mirando p/ a
  // retaguarda com o rifle, repetindo enquanto a Jay avança.
  // Como ele é mais lento que ela, parar p/ vigiar abre o vão;
  // se o erro p/ o ponto passar de 320px ele prioriza alcançar
  // correndo sem parar, p/ não ficar perdido atrás — quando a
  // Jay para ou diminui, ele volta ao ciclo e assenta mirando.
  const followDx = targetX - c.x;
  if (c.kind === 'palito' && Math.abs(s.heroVelX) > 40 && followDx > 16) {
    if (followDx > 320) {
      s.companionPalitoMoving = true;
      s.companionPalitoCycleT = 0;
      runToward(targetX);
      return;
    }
    s.companionPalitoCycleT = (s.companionPalitoCycleT ?? 0) + dt;
    if (s.companionPalitoMoving !== false
      && (s.companionPalitoCycleT ?? 0) >= 0.55) {
      s.companionPalitoMoving = false;
      s.companionPalitoCycleT = 0;
    } else if (s.companionPalitoMoving === false
      && (s.companionPalitoCycleT ?? 0) >= 0.45) {
      s.companionPalitoMoving = true;
      s.companionPalitoCycleT = 0;
    }
    if (s.companionPalitoMoving !== false) {
      runToward(targetX);
      return;
    }
    // entre os passos: assentado mirando p/ trás (pose abaixo)
  } else if (c.kind === 'jay' && Math.abs(s.heroVelX) > 40) {
    if (!s.companionJayMoving && Math.abs(followDx) >= 64) {
      s.companionJayMoving = true;
      s.companionWatchT = 0; // os passos começam virados p/ a frente
    }
    if (s.companionJayMoving && Math.abs(followDx) <= 8) {
      s.companionJayMoving = false;
    }
    if (s.companionJayMoving) {
      runToward(targetX, true);
      return;
    }
    // entre os passos: parada vigiando a retaguarda, como o
    // Palito automático assentado (pose abaixo)
  } else {
    s.companionJayMoving = false;
    s.companionPalitoMoving = true;
    s.companionPalitoCycleT = 0;
    if (Math.abs(followDx) > 16) {
      runToward(targetX, true);
      return;
    }
  }
  s.companionWatchT = 0; // assentado: próximo seguir começa virado p/ a frente

  // Assentado na retaguarda — igual p/ Jay e Palito: vigiando o
  // lado oposto ao avanço, mirando p/ trás (agachado mirando
  // quando há cobertura no ponto, em pé mirando quando não há)
  c.face = (-s.advanceDir) as 1 | -1;
  const inCover = activeCovers(s).some((cv) =>
    cv.kind !== 'caixaMadeira' && cv.kind !== 'carro' && cv.kind !== 'pneuFerro'
    && Math.abs((cv.y ?? GROUND_Y) - c.feetY) < 3 && c.x >= cv.x && c.x <= cv.x + cv.w)
    || coverProtects(s, active.x + 400, c);
  c.pose = inCover ? 'aimCrouch' : 'aim';
  c.anim += dt * 8;
}

// Coleta da munição caída (Cris, 2026-12-22): é o CORPO da Jay que
// coleta — controlada ou automática na retaguarda — passando por
// cima do capanga de pistola morto, sem botão. Palito e Prata
// passando não coletam. Coleta INFALÍVEL ao encostar (Cris,
// 2026-12-22: 'só de encostar. Sem erro'): centro na pistolinha
// desenhada (e.x + face*58), raio horizontal largo e tolerância
// vertical que cobre ela passando POR CIMA da cobertura/escombro
// (72px acima do drop — era a causa de 'às vezes não pega': a
// tolerância antiga de ±36px recusava com ela sobre a mureta) e
// pulinho baixo; rua embaixo de laje (148px) e laje sobre drop
// da rua seguem sem coletar (nível diferente).
// Teto de reserva 36: coleta sempre e trava no teto (+8 vira o
// que couber); só com a reserva já em 36 o drop fica brilhando
// no chão p/ ela voltar depois de gastar/recarregar.
// Caixa de munição do sniper (Cris, 2026-12-22): é o CORPO do
// Palito que coleta — ativo ou automático seguindo — passando
// por cima da caixa onde o sniper caiu, no mesmo nível. Jay e
// Prata passando não coletam. Pegou: volta a 5 no rifle + 3
// cartuchos de 5, uma vez só.
function updateSniperAmmoBox(s: Fase3State, events: Fase3Event[]): void {
  const box = s.sniperAmmoBox;
  if (!box) return;
  if (Math.abs(s.palito.x - box.x) > 72) return;
  if (Math.abs(s.palito.feetY - box.y) > 36) return;
  s.sniperAmmoBox = null;
  s.sniperAmmoCollected = true;
  s.palito.mag = 5;
  s.palito.reserve = 3;
  s.palito.autoDryAnnounced = false;
  events.push('palitoAmmoBoxPickup');
  if (s.activeHero === 'palito') syncAmmoHud(s, s.palito);
  say(s, 'Palito', 'Peguei a munição dele! 3 cartuchos de 5 — rifle cheio de novo!', 3);
}

// Kit de primeiros socorros do checkpoint da ponte (Cris,
// 2026-12-23): o personagem ATIVO encostando/passando por cima
// enche os blocos da Jay E do Palito — renovados p/ continuar
// da metade. Com os dois já cheios, NÃO consome: fica lá p/
// depois. Usado, some naquela passagem e só volta no respawn
// no meio (setupTrecho do trecho 11).
function updateMixedAmmoBox(s: Fase3State, events: Fase3Event[]): void {
  if (!s.mixedAmmoBoxAvailable || s.segment !== 15) return;
  const near = [s.jay, s.palito].some((a) =>
    Math.abs(a.x - MIXED_AMMO_X) <= 72 && Math.abs(a.feetY - GROUND_Y) <= 36);
  if (!near) return;
  const jayFull = (s.jay.mag ?? 0) >= 12 && (s.jay.reserve ?? 0) >= 12;
  const palitoFull = (s.palito.mag ?? 0) >= 5 && (s.palito.reserve ?? 0) >= 1;
  if (jayFull && palitoFull) return; // já acima do mínimo: não consome
  s.mixedAmmoBoxAvailable = false;
  s.jay.mag = Math.min(12, Math.max(s.jay.mag ?? 0, 12));
  s.jay.reserve = Math.min(JAY_RESERVE_CAP, Math.max(s.jay.reserve ?? 0, 12));
  s.palito.mag = Math.min(5, Math.max(s.palito.mag ?? 0, 5));
  s.palito.reserve = Math.min(3, Math.max(s.palito.reserve ?? 0, 1));
  s.jay.autoDryAnnounced = false; s.palito.autoDryAnnounced = false;
  s.jay.reloadT = 0; s.palito.reloadT = 0; s.jay.reloadAuto = false; s.palito.reloadAuto = false; s.reloading = 0;
  s.ammoFloats.push({ x: MIXED_AMMO_X, y: GROUND_Y - 72, t: 0,
    label: 'MUNIÇÃO MISTA ✓', color: '#ffd678' });
  events.push('palitoAmmoBoxPickup');
  syncAmmoHud(s, activeActor(s));
}
function updateMedkit(s: Fase3State, events: Fase3Event[]): void {
  if (!s.medkitAvailable) return;
  const p = activeActor(s);
  if (Math.abs(p.x - MEDKIT_X) > 46) return;
  if (p.feetY > GROUND_Y + 4 || p.feetY < GROUND_Y - 92) return;
  if (heroHp(s.jay) >= HERO_MAX_HP && heroHp(s.palito) >= HERO_MAX_HP) return;
  s.medkitAvailable = false;
  s.jay.hp = HERO_MAX_HP;
  s.palito.hp = HERO_MAX_HP;
  s.hp = HERO_MAX_HP;
  s.ammoFloats.push({ x: MEDKIT_X, y: GROUND_Y - 64, t: 0,
    label: 'HP CHEIO ✓', color: '#7dff9a' });
  events.push('medkitPickup');
  say(s, p.kind === 'jay' ? 'Jay' : 'Palito',
    'Kit de primeiros socorros! HP cheio pra continuar!', 2.6);
}

function updateAmmoDrops(s: Fase3State, events: Fase3Event[]): void {
  updateSniperAmmoBox(s, events);
  updateMixedAmmoBox(s, events);
  updateMedkit(s, events);
  for (const e of s.enemies) {
    if (!e.ammoDrop || e.phase !== 'dead') continue;
    if (Math.abs(s.jay.x - (e.x + e.face * 58)) > 92) continue;
    if (s.jay.feetY > e.feetY + 36 || s.jay.feetY < e.feetY - 92) continue;
    const reserve = s.jay.reserve ?? 0;
    if (reserve >= JAY_RESERVE_CAP) continue; // cheia: fica no chão
    e.ammoDrop = false;
    s.jay.reserve = Math.min(JAY_RESERVE_CAP, reserve + JAY_AMMO_DROP);
    s.jay.autoDryAnnounced = false;
    s.ammoFloats.push({ x: e.x, y: e.feetY - 64, t: 0 });
    events.push('pistolAmmoPickup');
    if (s.activeHero === 'jay') syncAmmoHud(s, s.jay);
  }
}

function updateTiroteio(s: Fase3State, input: Fase3Input, dt: number, events: Fase3Event[]): void {
  s.tiroteioT += dt;

  // Vidas do GRUPO (Cris, 2026-12-23): se morrer UM do grupo —
  // Jay OU Palito, ativo ou automático — perde exatamente 1 vida
  // e volta ao checkpoint mais próximo já alcançado. O dano normal
  // já passa por damagePlayer (que consome a vida); esta rede
  // garante que nenhum caminho deixe um dos dois com HP zerado
  // jogando, nem consuma duas vidas pela mesma morte.
  const fallen = heroHp(s.jay) <= 0 ? s.jay : heroHp(s.palito) <= 0 ? s.palito : null;
  if (fallen) {
    fallen.pose = 'dead';
    fallen.rollT = 0; fallen.knockT = 0; fallen.blinkT = 0; fallen.climbing = false;
    s.lives = Math.max(0, s.lives - 1);
    onGroupDeath(s);
    events.push('death');
    return;
  }

  // Troca manual (X / TROCAR) LIVRE nos dois sentidos, a qualquer
  // momento — inclusive Palito sem tiro nenhum (ele anda e a Jay
  // assume; Cris, 2026-12-22)
  if (input.swap) doSwap(s, input, events);
  const p = activeActor(s);
  const inactive = s.activeHero === 'jay' ? s.palito : s.jay;
  // sentido do avanço (retaguarda é o lado oposto)
  if (s.heroVelX > 40) s.advanceDir = 1;
  else if (s.heroVelX < -40) s.advanceDir = -1;
  const companionPrev = { x: inactive.x, feetY: inactive.feetY };
  updateCompanionFollow(s, dt, events);
  // ferro-velho sólido: o automático contorna pelos vãos/degraus
  // em velocidade real — nunca atravessa carro/caixa
  resolveScrapSolid(s, inactive, companionPrev.x, companionPrev.feetY);

  // Limite de avanço é só o fim de cada trecho (checkpoint seguinte /
  // cena do Dente): nenhum encontro trava o beco. A Jay atravessa a
  // fase toda sozinha — resolve os telhados na diagonal ou
  // passa sob fogo; o Palito (X) é opção, nunca obrigação.
  const maxX = s.segment <= 5
    ? [1680, 2770, 3980, 5300, 6620][s.segment - 1]
    : s.segment === 15 ? 7880 + FINAL_OFF
    // trecho 11 é mais longo (ponte de 1600px + torre): o limite
    // passa da base da torre até a entrada do trecho 12
    : s.segment === SNIPER_SEG ? TOWER_CX + 380
    : s.segment === SCRAP_SEG ? SCRAP_X1 + 180 // arena 2x
    : segmentDef(s.segment)!.base + SEG_LEN + 180;
  const heroPrevX = p.x;
  const heroPrevFeet = p.feetY;
  if ((p.knockT ?? 0) > 0) {
    // empurrão da facada: breve atordoamento — segurar a direção
    // não anula o empurrão nem cola de novo no capanga no mesmo
    // encosto; só a gravidade assenta quem foi golpeado no ar
    const support = supportY(s, p.x, p.feetY);
    if (p.feetY < support - 0.5) {
      p.vy = Math.min(18 * 60, (p.vy ?? 0) + JAY_GRAVITY * dt);
      p.feetY = Math.min(support, p.feetY + (p.vy ?? 0) * dt);
      if (p.feetY >= support) p.vy = 0;
      p.pose = 'jump';
    } else {
      p.feetY = support; p.vy = 0;
      p.pose = p.kind === 'palito' && input.keys.down ? 'prone' : 'crouch';
    }
    p.prevDown = input.keys.down; p.prevUp = input.keys.up;
    p.prevSpace = input.keys.space; p.prevDir = 0;
    syncAmmoHud(s, p);
  } else {
    updateHeroCombat(s, input, dt, events, p, maxX);
  }
  updateKnockback(s, p, dt);
  // trocar no meio do recuo: o relógio do inativo anda sem deslocar
  // (o automático segue a retaguarda) — sem atordoamento velho ao voltar
  if ((inactive.knockT ?? 0) > 0) inactive.knockT = Math.max(0, (inactive.knockT ?? 0) - dt);
  // capanga vivo bloqueia o corpo: resolve ANTES da IA dele agir
  resolveEnemyBlock(s, p, heroPrevX, events);
  if (s.act !== 'tiroteio') return; // facada letal: respawn/game over nao e sobrescrito neste frame
  // ferro-velho sólido: nem rolando passa por dentro do carro/caixa
  resolveScrapSolid(s, p, heroPrevX, heroPrevFeet);
  // CHEGAR ao ferro-velho grava checkpoint na entrada da arena
  // do carro/caixas (Cris, 2026-12-23): morrer nela ou no trecho
  // seguinte, antes da ponte, volta p/ a entrada do trecho 9.
  if ((s.segment === SCRAP_SEG - 1 || s.segment === SCRAP_SEG)
    && p.x >= SCRAP_X0) reachCheckpoint(s, 'ferrovelho');
  // CHEGAR na ponte substitui pelo checkpoint do meio: grava uma
  // vez, com o aviso no padrão, ao pisar na entrada do deck —
  // morrer na ponte ou no sniper volta p/ cá
  if (s.segment === SNIPER_SEG && p.x >= BRIDGE_X0) reachCheckpoint(s, 'meio');
  // Jay (ativa ou automática) passando pelo corpo coleta a munição
  updateAmmoDrops(s, events);
  // faca da Jay: voo, cravada e coleta (trocar de herói não a move)
  updateKnife(s, dt, events);
  // velocidade do herói ativo p/ a IA reativa perceber o avanço
  s.heroVelX = dt > 0 ? Math.max(-460, Math.min(460, (p.x - s.heroPrevX) / dt)) : 0;
  s.heroPrevX = p.x;
  const prataPrev = { x: s.prata.x, feetY: s.prata.feetY };
  updatePrataFollow(s, dt);
  resolveScrapSolid(s, s.prata, prataPrev.x, prataPrev.feetY);

  const enemyPrevX = new Map(s.enemies.map((e) => [e.id, e.x]));
  const enemyPrevFeet = new Map(s.enemies.map((e) => [e.id, e.feetY]));
  const heroBeforeEnemies = p.x;
  updateEnemies(s, dt, events, p);
  // capanga também não atravessa carro/caixa: recuo bloqueado na
  // face vira esconder atrás dela, sem correr no lugar
  for (const e of s.enemies) {
    if (e.phase === 'dead') continue;
    const blocked = resolveScrapSolid(
      s, e, enemyPrevX.get(e.id) ?? e.x, enemyPrevFeet.get(e.id) ?? e.feetY);
    if (blocked && e.aiMode === 'retreat') {
      e.aiMode = 'normal';
      e.phase = 'hide';
      e.retreatTo = undefined;
      e.timer = Math.max(e.timer, 0.7);
      e.pose = 'crouch';
    }
  }
  // capanga avançando/recuando/flanqueando também não atravessa o
  // herói: a barreira vale dos dois lados, sem facada em quem parou
  resolveEnemyBlock(s, p, heroBeforeEnemies, events, enemyPrevX);
  if (s.act !== 'tiroteio') return; // idem: morte nao avanca trecho nem abre o duelo

  // granada telegrafada (trecho 2 em diante) obriga o herói ativo a
  // trocar de cobertura: balão + marcador vermelho no chão + 1,55s
  // de voo — tempo de reação de sobra, dano só de quem ficar no raio
  s.grenadeTimer -= dt;
  // Na ponte pode ter até 2 bombas em voo desencontradas; fora
  // dela segue uma de cada vez, como aprovado
  const maxGrenades = s.segment === SNIPER_SEG ? 2 : 1;
  if (s.segment >= 2 && s.grenadeTimer <= 0 && s.grenades.length < maxGrenades) {
    // Na ponte eles jogam MAIS bombas (Cris, 2026-12-23, reforçado
    // depois de aprovar a v2: 'pode ter mais bombas'): cadência de
    // 3,0s e até 2 em voo (fora dela, 13s e uma só), só com o
    // herói já no deck e alvo preso ao deck — nunca bomba sem
    // aviso em cima da entrada/checkpoint, nunca duas caindo no
    // mesmo ponto ao mesmo tempo (a segunda mira deslocada do
    // marcador da primeira), e o voo telegrafado de sempre (balão
    // + marcador + ≥1,55s) dá janela justa rolando/correndo/pulando.
    const onBridge = s.segment === SNIPER_SEG && p.x >= BRIDGE_X0 + 40 && p.x <= BRIDGE_X1 + 120;
    const busyThrowers = new Set(s.grenades.map((g) => g.throwerId));
    const thrower = s.segment === SNIPER_SEG
      ? (onBridge
        ? s.enemies.filter((e) => e.bridge && e.phase !== 'dead'
            && e.feetY >= GROUND_Y - 0.5 && Math.abs(e.x - p.x) < 1150)
            .sort((a, b) => (busyThrowers.has(a.id) ? 1 : 0) - (busyThrowers.has(b.id) ? 1 : 0)
              || Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]
        : undefined)
      : s.enemies.find((e) => e.phase !== 'dead' && !e.roof
          // ferro-velho: só joga granada quem já está no combate
          // (espera o herói chegar — nada de explosão/caixa
          // quebrando à frente, fora da tela)
          && Math.abs(e.x - p.x) < (e.scrap ? SCRAP_ACTIVATE_DIST : 1350)
          && !(e.scrap && (e.pose === 'jump' || e.pose === 'jumpDown'))); // no pulo sobre a caixa/p/ trás, não arremessa
    let targetX = s.segment === SNIPER_SEG
      ? Math.max(BRIDGE_X0 + 70, Math.min(BRIDGE_X1 - 40, p.x)) : p.x;
    const other = s.grenades[0];
    if (other && Math.abs(other.tx - targetX) < 260) {
      // segunda bomba desencontrada: desloca o marcador p/ o lado
      // oposto ao da primeira, ainda preso ao deck
      targetX = Math.max(BRIDGE_X0 + 70, Math.min(BRIDGE_X1 - 40,
        p.x + (other.tx <= p.x ? 280 : -280)));
    }
    if (thrower && !(other && Math.abs(other.tx - targetX) < 180)) {
      thrower.throwT = 0.45; // folha de arremesso (3 quadros)
      s.grenades.push({
        x: thrower.x, y: thrower.feetY - 100,
        tx: targetX,
        ty: p.feetY, t: 0,
        // voo mais longo p/ arremesso de longe: reação sempre justa
        dur: Math.max(1.55, Math.min(2.2, Math.abs(thrower.x - p.x) / 650)),
        sx: thrower.x, sy: thrower.feetY - 100,
        throwerId: thrower.id,
        // Na ponte é a BOMBA (explosão pesada, sem som de queda);
        // fora dela, granada comum. A marca viaja com o projétil.
        bomb: s.segment === SNIPER_SEG,
      });
      s.grenadeTimer = s.segment === SNIPER_SEG ? BRIDGE_GRENADE_CADENCE : 13;
      events.push('grenade');
      say(s, p.kind === 'palito' ? 'Jay' : 'Palito',
        p.kind === 'jay' ? 'GRANADA! Sai daí, Jay!' : 'GRANADA! Eco, se mexe!', 1.8);
    } else s.grenadeTimer = s.segment === SNIPER_SEG ? 0.8 : 3;
  }
  updateGrenade(s, dt, events, true);
  if (s.act !== 'tiroteio') return; // granada letal: idem

  // Trechos 3 e 6: reforço pelo flanco. Aviso em balão ANTES, entrada
  // por trás bem longe do trio (nunca na cara de ninguém, nem do herói
  // inativo nem do Prata) e eles só miram no herói ATIVO — quem ficou
  // protegido atrás não morre sem o jogador poder reagir.
  const flankAt = s.segment === 3 ? 2900
    : s.segment === 15 ? 6920 + FINAL_OFF
    : isFlankSeg(s.segment) ? segmentDef(s.segment)!.base + 500
    : Infinity;
  if (!s.flankWarned && p.x >= flankAt) {
    s.flankWarned = true;
    s.flankTimer = 1.6;
    say(s, 'Palito', 'Estão vindo por trás! Jay, cobre a retaguarda!', 2.8);
  }
  if (isFlankSeg(s.segment) && s.flankWarned && !s.flankSpawned) {
    s.flankTimer -= dt;
    if (s.flankTimer <= 0) {
      s.flankSpawned = true;
      // flanco nasce atrás do trio NO trecho: quem ficou esquecido
      // a quilômetros atrás não puxa o nascimento p/ o início da fase
      const inactiveNear = inactive.x > p.x - 1500 ? inactive.x - 300 : Infinity;
      const segFloor = s.segment === 3 ? 2100
        : s.segment === 15 ? segmentDef(15)!.base - 700
        : segmentDef(s.segment)!.base - 700;
      const spawnX = Math.max(segFloor, Math.min(p.x - 820, inactiveNear, s.prata.x - 300));
      const baseId = (segmentDef(s.segment)?.legacySeg ?? s.segment) * 10 + 7; // arma varia pelo id antigo
      const f1 = makeEnemy(baseId, spawnX, 2, false, 'flank');
      const f2 = makeEnemy(baseId + 1, spawnX - 90, 2, false, 'flank');
      f1.pose = 'run'; f2.pose = 'run';
      s.enemies.push(f1, f2);
    }
  }

  // Transições de trecho e fim do tiroteio: limpar o trecho muda o
  // objetivo. Capanga vivo bloqueia o corpo no mesmo nível (facada
  // em quem tenta atravessar), mas rota por outro nível — telhado
  // sobre a rua, rua sob a laje — continua progredindo sob fogo.
  // O flanco dos trechos 3 e 6 precisa ter entrado antes de avançar
  // p/ o aviso/entrada não serem pulados correndo.
  const alive = s.enemies.some((e) => e.phase !== 'dead');
  if (!alive && s.segment < 15) {
    s.objective = 'Trecho limpo. Avance →, com o Prata atrás';
  }
  if (s.segment === 1) {
    if (p.x >= 1500) advanceTrecho(s, 2);
  } else if (s.segment === 2) {
    if (p.x >= 2550) advanceTrecho(s, 3);
  } else if (s.segment === 3) {
    if (s.flankSpawned && p.x >= 3860) advanceTrecho(s, 4);
  } else if (s.segment === 4) {
    if (p.x >= 5180) advanceTrecho(s, 5);
  } else if (s.segment === 5) {
    if (p.x >= SEG6_BASE) advanceTrecho(s, 6);
  } else if (s.segment >= 6 && s.segment <= 14) {
    // ferro-velho estendido ocupa 9+10: limpar a arena avança
    // direto p/ a ponte do trecho 11, sem remontar nada no meio dela
    const nextSeg = s.segment === SCRAP_SEG ? SCRAP_SEG + 2 : s.segment + 1;
    const nextBase = segmentDef(nextSeg)!.base;
    const flankOk = !isFlankSeg(s.segment) || s.flankSpawned;
    if (flankOk && p.x >= nextBase) advanceTrecho(s, nextSeg);
  } else if (s.segment === 15 && s.flankSpawned) {
    if (!alive) s.objective = 'Beco limpo. Avance → até o fim, com o Prata atrás';
    // cena só abre com o Prata já na arena limpa e 100% visível
    if (p.x >= 7760 + FINAL_OFF && s.prata.x >= 7530 + FINAL_OFF) {
      setupDente(s); // a cena abre com os tiros da retaguarda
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
  for (const c of activeCovers(s)) {
    if ((c.y ?? GROUND_Y) !== GROUND_Y) continue; // Prata segue pela rua
    // sólido do ferro-velho não é ponto de agachar (centro dentro
    // do carro/caixa/pneu); lá mandam os vãos do bloco abaixo
    if (c.kind === 'caixaMadeira' || c.kind === 'carro' || c.kind === 'pneuFerro') continue;
    const cx = c.x + c.w / 2;
    if (cx <= limit) target = cx;
  }
  target = Math.max(180, target);
  // ordem legível na retaguarda: não senta na mesma cobertura do
  // companheiro inativo — recua p/ a cobertura anterior se colidir
  const companion = s.activeHero === 'jay' ? s.palito : s.jay;
  if (Math.abs(target - companion.x) < 84 && s.segment !== 15) {
    let alt = target;
    for (const c of activeCovers(s)) {
      if ((c.y ?? GROUND_Y) !== GROUND_Y) continue;
      if (c.kind === 'caixaMadeira' || c.kind === 'carro' || c.kind === 'pneuFerro') continue;
      const cx = c.x + c.w / 2;
      if (cx < target - 60 && Math.abs(cx - companion.x) >= 84) alt = cx;
    }
    target = Math.max(180, alt);
  }
  // arena final limpa (Cris, 2026-12-21): sem bloco em 7520, a
  // última cobertura é a mureta (7400) e o Prata avança até o ponto
  // limpo da cena (7580) conforme a frente avança — visível, sem
  // obstáculo na frente dele quando a cena abrir
  if (s.segment === 15 && limit > 7400 + FINAL_OFF) target = Math.min(limit, 7580 + FINAL_OFF);
  // Ponte (Cris, 2026-12-23): sem cobertura no deck, o Prata
  // espera agachado na cobertura da entrada enquanto os capangas
  // da ponte estão vivos; ponte limpa, ele atravessa pelo chão
  // atrás do grupo e agacha na base da torre — sem cair no vão,
  // sem ficar preso na entrada e sem tomar a frente de ninguém.
  if (s.segment === SNIPER_SEG
    || (s.segment === SNIPER_SEG + 1 && prata.x < TOWER_CX + 170 && limit < TOWER_CX + 295)) {
    const bridgeAlive = s.enemies.some((e) => e.bridge && e.phase !== 'dead');
    if (!bridgeAlive && limit > BRIDGE_X0) {
      target = Math.min(limit, TOWER_CX + 170);
      if (Math.abs(target - companion.x) < 84) target = companion.x - 110;
    }
  }
  // Ferro-velho sólido (Cris, 2026-12-23): o Prata agacha nos VÃOS
  // entre as ilhas (nunca dentro do carro/caixa), sobe os degraus e
  // o capô atrás do grupo e PULA a coluna de caixas degrau a
  // degrau (Cris, 2026-12-24) — sem teleporte, sem enroscar e
  // sem tomar a frente.
  if (s.segment === SCRAP_SEG
    || (prata.x >= SCRAP_X0 - 400 && prata.x < SCRAP_X1 && limit < SCRAP_X1 + 200)) {
    const B = SCRAP_X0;
    // sem trava nas colunas: o Prata pula/escala a pilha atrás
    // do grupo (Cris, 2026-12-24), então os vãos além dela são
    // alvo normal dele
    // vãos reais entre as ilhas (nenhum ponto dentro de pilha:
    // 1340/1420 caíam nas caixas de 1300/1365 e o Prata corria
    // no lugar contra o sólido — medido no harness 2026-12-24)
    const points = [85, 632, 850, 945, 1090, 1275, 1460,
      1620, 1905, 2195, 2280, 2475, 2700, 2740]
      .map((lx) => B + lx);
    let scrapTarget = B + 85;
    for (const x of points) if (x <= limit) scrapTarget = x;
    target = Math.max(180, Math.min(limit, scrapTarget));
    if (Math.abs(target - companion.x) < 84) {
      const alt = points.filter((x) => x < target - 60
        && Math.abs(x - companion.x) >= 84).pop();
      if (alt !== undefined) target = alt;
    }
  }
  // granada caindo perto: não atravessa a zona da explosão
  const nearGrenade = s.grenades.find((g) => g.ty >= GROUND_Y - 4 && Math.abs(prata.x - g.tx) < 150);
  if (nearGrenade) {
    const away = prata.x < nearGrenade.tx ? nearGrenade.tx - 190 : nearGrenade.tx + 190;
    target = Math.max(180, Math.min(limit, away));
  }
  const dist = Math.abs(target - prata.x);
  // preso nas caixas não (Cris, 2026-12-24): o Prata PULA degrau
  // a degrau com a folha das Fases 1/2 e atravessa a pilha
  if (updateScrapClimb(s, prata, dt)) return;
  if (dist > 14 && startScrapClimb(s, prata, target)) {
    updateScrapClimb(s, prata, dt);
    return;
  }
  if (dist > 14) {
    // longe demais (jogador disparou): corre mais para alcançar,
    // mas sempre a pé, visível, sem teleporte
    const speed = dist > 620 ? 330 : 258;
    moveToward(prata, target, speed, dt);
  } else {
    prata.pose = 'crouch';
    prata.anim += dt * 26; // tremor de quem está se escondendo
  }
  // GRAVIDADE do Prata (Cris, 2026-12-23: 'as vezes da esse bug
  // que prata seguindo fica no ar. isso não pode acontecer'): a
  // causa era o degrau do ferro-velho subir os pés dele p/ cima
  // do carro/caixa (resolveScrapSolid) e o seguir nunca aplicar
  // gravidade — saindo da ilha ele ficava suspenso na altura dela
  // p/ sempre. Agora: sem apoio embaixo, cai com a gravidade do
  // elenco até o apoio real (chão, caixa, pneu, carro, laje).
  const support = supportY(s, prata.x, prata.feetY);
  if (prata.feetY < support - 0.5) {
    prata.vy = Math.min(18 * 60, (prata.vy ?? 0) + JAY_GRAVITY * dt);
    prata.feetY = Math.min(support, prata.feetY + (prata.vy ?? 0) * dt);
    if (prata.feetY >= support) prata.vy = 0;
    if (dist <= 14) prata.pose = 'crouch';
  } else {
    prata.feetY = support;
    prata.vy = 0;
  }
}

// IA reativa (Cris, 2026-12-21): o capanga percebe o herói ativo
// CORRENDO na direção dele (velocidade + distância + nível) ou
// atirando nele, e reage pela arma, com atraso humano:
//  escopeta (0) atira logo · pistola (1) recua p/ a próxima
//  cobertura atrás · submetralhadora (2) se esconde e sai atirando.
// Telhado/flanco não recuam p/ fora do lugar: escondem ou atiram.
function enemyPerceives(s: Fase3State, e: Enemy, target: Actor): boolean {
  const dx = e.x - target.x;
  const dist = Math.abs(dx);
  if (dist > 640 || Math.abs(e.feetY - target.feetY) > 260) return false;
  const approaching = Math.sign(s.heroVelX) === Math.sign(dx) && Math.abs(s.heroVelX) > 120;
  const underFire = target.muzzle > 0
    && Math.sign(target.face) === Math.sign(dx) && dist < 760;
  return approaching || underFire;
}
function reactBalloon(s: Fase3State, e: Enemy, text: string): void {
  // 'Eles tão vindo!' engolida pela abertura protegida (pastel) ou
  // pelo canal cheio não consome a vez da parte: tenta na próxima
  // reação, p/ a única fala do início não se perder no balão dele.
  if (text === 'Eles tão vindo!'
    && (s.dialogue?.protectedOpening || s.enemyDialogues.length >= 2)) return;
  const key = `react-${s.segment}-${e.id}`;
  if (s.beatsFired.has(key)) return; // um balão por capanga/trecho
  s.beatsFired.add(key);
  // 'Eles tão vindo!' só em 3 partes da fase, um falante em cada
  // (Cris, 2026-12-28: repetia muito no início): início (trecho 1),
  // caixas/carro do ferro-velho (trechos 9/10) e ponte (trecho 11).
  // Fora daí, e depois que um já falou na parte, a reação segue
  // igual mas sem essa fala — as outras falas não mudam. O limite
  // mora em beatsFired: avanço de trecho não rearma, respawn
  // (setupTrecho/setAct) rearma só a parte do checkpoint.
  if (text === 'Eles tão vindo!') {
    const parte = e.bridge || s.segment === SNIPER_SEG ? 'ponte'
      : e.scrap || s.segment === SCRAP_SEG || s.segment === SCRAP_SEG + 1
        ? 'ferrovelho'
        : s.segment === 1 ? 'inicio' : null;
    if (!parte) return;
    const parteKey = `eles-tao-vindo-${parte}`;
    if (s.beatsFired.has(parteKey)) return; // só um pode falar na parte
    s.beatsFired.add(parteKey);
  }
  say(s, 'Capanga', text, 1.7, 'fala', e.id);
}
function executeReaction(s: Fase3State, e: Enemy, target: Actor): void {
  e.burstLeft = 0; e.closeDiagBurst = false; // reação nova corta a rajada em curso
  const dist = Math.abs(e.x - target.x);
  const dirAway = e.x >= target.x ? 1 : -1;
  let mode: 'hide' | 'quick' | 'retreat' = e.weapon === 0 ? 'quick'
    : e.weapon === 1 ? 'retreat' : 'hide';
  if (e.roof || e.role === 'flank' || e.bridge) {
    if (mode === 'retreat') mode = 'hide'; // não desce fugindo sem caminho; na ponte, segura a posição
  }
  if (mode === 'quick' && coverProtects(s, e.x, target, e.feetY)) mode = 'hide';
  if (mode === 'retreat' && dist > 380) mode = 'hide'; // longe: esconde primeiro
  if (mode === 'retreat') {
    // destino real: centro da próxima cobertura do mesmo nível
    // atrás dele, sem sair do mundo nem entrar na arena do Dente
    const dest = activeCovers(s)
      .filter((c) => c.kind !== 'caixaMadeira' && c.kind !== 'carro' && c.kind !== 'pneuFerro'
        && Math.abs((c.y ?? GROUND_Y) - e.feetY) < 3)
      .map((c) => c.x + c.w / 2)
      .filter((cx) => (cx - e.x) * dirAway > 150 && cx > 140 && cx < WORLD_MAX - 1060)
      .sort((a, b) => Math.abs(a - e.x) - Math.abs(b - e.x))[0];
    if (dest === undefined) mode = 'hide';
    else {
      e.aiMode = 'retreat';
      e.retreatTo = dest;
      e.role = 'static'; e.advanceTo = dest;
      reactBalloon(s, e, 'Recua! Recua!');
      return;
    }
  }
  e.aiMode = 'normal';
  e.reactCd = 2.8;
  e.role = 'static'; e.advanceTo = e.x; // segura a posição reagindo
  if (mode === 'quick') {
    e.phase = 'aim';
    e.pose = e.roof && target.feetY > e.feetY + 80 ? 'aimDown' : 'aim';
    e.timer = Math.max(0.42, Math.min(e.timer, 0.42)); // mira legível antes do tiro
    reactBalloon(s, e, 'Vem então!');
  } else {
    e.phase = 'hide'; e.pose = 'crouch';
    e.timer = Math.max(e.timer, 1.15);
    reactBalloon(s, e, 'Eles tão vindo!');
  }
}

// Rosto exposto atrás de UM caixote só (Cris, 2026-12-23): quem
// abaixa atrás de 55px de caixa mostra o rosto acima dela — o
// tiro pega no rosto, dos dois lados. Atrás de pilha de 2, pneus
// ou carro, abaixado segue protegido.
function faceExposedBehindSingleCrate(
  s: Fase3State, who: Actor, fromX: number,
): boolean {
  const low = who.pose === 'crouch' || who.pose === 'aimCrouch'
    || who.pose === 'crouchShoot';
  if (!low || Math.abs(who.feetY - GROUND_Y) > 3) return false;
  return scrapSolids(s).some((sol) => sol.kind === 'caixa'
    && GROUND_Y - sol.top <= CRATE_H + 1
    && crateStackTop(s, (sol.x0 + sol.x1) / 2) <= CRATE_H
    && ((who.x < sol.x0 && sol.x0 - who.x <= 90 && fromX > sol.x1)
      || (who.x > sol.x1 && who.x - sol.x1 <= 90 && fromX < sol.x0)));
}
// Sólido do ferro-velho NO CAMINHO da bala (Cris, 2026-12-23:
// 'as caixas devem proteger... a bala dos inimigos atravessam e
// os atingem. deve ser como é com a gente. se eu atiro na caixa
// e ela quebra primeiro pra depois atingir eles, o mesmo deve
// ser do lado de la'): a linha boca→alvo cruzando caixa/pneu/
// carro bate NELE primeiro — racha/quebra/desmonta/faísca — e só
// depois de aberto o caminho atinge quem está atrás. Simetria
// total com o tiro do jogador (que já colidia na cobertura).
// Pneu só desmonta com alguém escondido atrás (Cris, 2026-12-23:
// 'o tiro dos inimigos nos pneus so devem desfaze-los se jay ou
// palito estiver escondido atrás. se eles nao tiverem, o tiro
// passa pela frente'): a pilha é esconderijo — ela só é atingida
// quando está protegendo Jay/Palito (ou o Prata/automático, que
// são os mesmos atores) alinhado atrás dela em relação ao
// atirador, abaixado protegido ou em pé com a parte de baixo
// coberta. Pilha vazia no caminho de um tiro p/ outro alvo: o
// tiro passa pela frente, sem acertar nem desmontar.
function tireGuardsSomeone(
  s: Fase3State, stack: Fase3TireStack, fromX: number,
): boolean {
  if (!stack.alive) return false;
  if (fromX >= stack.x - 10 && fromX <= stack.x + TIRE_W + 10) return false;
  return [s.jay, s.palito, s.prata].some((a) => {
    if (a.pose === 'dead' || a.pose === 'jump' || a.pose === 'jumpShoot'
      || a.pose === 'jumpUp' || a.pose === 'jumpDown') return false;
    if (Math.abs(a.feetY - GROUND_Y) > 3) return false;
    if (a.x < stack.x - 46 || a.x > stack.x + TIRE_W + 46) return false;
    return fromX < stack.x ? a.x >= stack.x - 10 : a.x <= stack.x + TIRE_W + 10;
  });
}
function scrapShield(
  s: Fase3State, from: { x: number; y: number },
  aim: { x: number; y: number }, target: Actor,
): { sol: ScrapSolid; x: number; y: number } | null {
  let best: { sol: ScrapSolid; x: number; y: number; t: number } | null = null;
  for (const sol of scrapSolids(s)) {
    // pneu vazio não é escudo: só desmonta protegendo alguém
    if (sol.kind === 'pneu') {
      const stack = s.tires.find((o) => o.id === sol.tireId);
      if (!stack || !tireGuardsSomeone(s, stack, from.x)) continue;
    }
    const cx = (sol.x0 + sol.x1) / 2;
    if ((cx - from.x) * (target.x - from.x) <= 0) continue; // atrás do atirador
    // centro do sólido pode coincidir com o alvo alinhado atrás
    // dele (em pé atrás dos pneus): quem decide é o cruzamento
    // do segmento com o retângulo, não a distância do centro
    if (Math.abs(cx - from.x) > Math.abs(target.x - from.x) + (sol.x1 - sol.x0) / 2) continue;
    const t = segRectT(from.x, from.y, aim.x, aim.y,
      sol.x0, sol.top, sol.x1 - sol.x0, sol.bottom - sol.top);
    if (t === null || t <= 0.02) continue;
    if (!best || t < best.t) {
      best = {
        sol, t,
        x: from.x + (aim.x - from.x) * t,
        y: Math.max(sol.top + 6, Math.min(sol.bottom - 6,
          from.y + (aim.y - from.y) * t)),
      };
    }
  }
  return best;
}

// Um disparo de capanga comum. burst=true é uma bala da RAJADA
// da submetralhadora (Cris, 2026-12-22): chance por bala menor,
// dano 4 e leve espalhamento no ponto de mira — a sequência de
// 6 é que assusta, não cada bala. Escopeta/pistola: tiro único
// exatamente como aprovado (chance/dano de sempre).
// x0 da cobertura do PRÓPRIO atirador no ferro-velho: a mais
// perto dele entre ele e o herói. Tiro dele nunca a quebra
// (Cris, 2026-12-24); as demais — do lado do herói — seguem
// quebrando no tiro inimigo, como aprovado.
function ownCoverX0(s: Fase3State, fromX: number, targetX: number): number | null {
  let best: ScrapSolid | null = null;
  for (const sol of scrapSolids(s)) {
    const between = (fromX < sol.x0 && targetX > sol.x1)
      || (fromX > sol.x1 && targetX < sol.x0);
    if (!between) continue;
    if (!best || Math.abs((sol.x0 + sol.x1) / 2 - fromX)
      < Math.abs((best.x0 + best.x1) / 2 - fromX)) best = sol;
  }
  return best ? best.x0 : null;
}
function enemyShootOnce(
  s: Fase3State, e: Enemy, target: Actor, events: Fase3Event[], burst = false,
  diagDown = false,
): void {
  e.muzzle = 90;
  events.push(e.weapon === 0 ? 'enemyShotgunShot'
    : e.weapon === 2 ? 'enemySmgShot' : 'enemyPistolShot');
  const m = muzzleOf(e);
  // Mira na altura REAL do herói (Cris, 2026-12-21): abaixado
  // FORA de cobertura não desvia de tudo só por estar baixo —
  // o tiro sai baixo, diagonal p/ baixo no corpo abaixado.
  // Atrás de cobertura segue protegido (p/ isso ela serve).
  // E a exceção dele: tiro reto já saiu e ela abaixa durante
  // o voo → aquela bala passa por cima (wasLow na chegada);
  // os próximos já vêm baixos.
  const lowPose = target.pose === 'crouch' || target.pose === 'crouchShoot'
    || target.pose === 'aimCrouch' || target.pose === 'prone';
  const chest = chestOf(target);
  // um caixote só não esconde o rosto: mira no rosto exposto
  const faceExposed = faceExposedBehindSingleCrate(s, target, e.x);
  const baseAim = lowPose
    ? {
      x: target.x,
      y: target.feetY - (target.pose === 'prone' ? 20 : faceExposed ? 72 : 46),
    }
    // pulo p/ trás deixando bomba (Cris, 2026-12-28): o tiro do
    // salto sai na DIAGONAL P/ BAIXO mirando a cintura/pernas de
    // quem se aproximou e ficou na direção da bomba — o tiro no
    // peito passava por cima dele. Dano/chance/cadência iguais;
    // cobertura segue protegendo quem abaixa atrás dela.
    : diagDown ? { x: target.x, y: target.feetY - 46 }
    : chest;
  // espalhamento da rajada: cada bala sai um pouco fora do centro
  const aimPoint = burst
    ? { x: baseAim.x + (rng(s) - 0.5) * 28, y: baseAim.y + (rng(s) - 0.5) * 20 }
    : baseAim;
  e.aimAngle = Math.atan2(aimPoint.y - m.y, Math.abs(aimPoint.x - m.x));
  // probabilidade de acerto decidida no disparo; abaixado
  // exposto tem a MESMA chance de em pé exposto (o tiro vem
  // baixo mirando ele) — a chegada só respeita a reação do
  // alvo durante o voo
  // escudo calculado do CORPO do atirador, não da boca da arma:
  // capanga colado na caixa tinha a boca (62-65px à frente) já do
  // outro lado dela e o tiro furava sem quebrar (Cris, 2026-12-23:
  // 'nem todos os inimigos respeitam o tiro quebrar primeiro a
  // caixa') — vale p/ pistola, escopeta e cada bala da rajada
  const shield = scrapShield(s, { x: e.x, y: m.y }, aimPoint, target);
  // proteção do PRÓPRIO capanga do ferro-velho (caixa do lado
  // dele, entre ele e o herói): ele pula e atira POR CIMA, nunca
  // quebra a própria caixa (Cris, 2026-12-24). No pulo, a linha
  // passa do topo e o tiro vale; no chão, a bala bate na caixa
  // sem danificá-la. Caixa do lado do HERÓI segue quebrando no
  // tiro inimigo, como aprovado.
  const ownShield = !!e.scrap && !!shield && shield.sol.kind === 'caixa'
    && shield.sol.x0 === ownCoverX0(s, e.x, target.x);
  const exposed = (!shield || (ownShield && (e.pose === 'jump' || e.pose === 'jumpDown')))
    && !coverProtects(s, e.x, target, e.feetY);
  const hitChance = !exposed ? 0
    : burst
      ? target.pose === 'roll' ? 0.08
        : target.feetY < GROUND_Y && !lowPose ? 0.22 : 0.28
      : target.pose === 'roll' ? 0.15
        : target.feetY < GROUND_Y && !lowPose ? 0.38 : 0.48;
  const willHit = rng(s) < hitChance;
  if (willHit) {
    fireBullet(s, 'enemy', m.x, m.y, aimPoint.x, aimPoint.y, -1, true, {
      hero: target.kind as 'jay' | 'palito',
      fromX: e.x, oy: m.y,
      moveDir: target.pose === 'run' || target.pose === 'runShoot' ? target.face
        : target.pose === 'roll' ? (target.rollDir ?? target.face) : 0,
      wasRoll: target.pose === 'roll',
      wasAir: target.feetY < GROUND_Y - 0.5,
      wasLow: lowPose,
      ...(burst ? { damage: SMG_BULLET_DAMAGE, burst: true } : {}),
    });
  } else if (shield) {
    // a bala bate no sólido primeiro, igual ao tiro do jogador:
    // caixa racha/quebra, pneu desmonta, carro faísca — quem está
    // atrás só toma depois que o caminho abrir
    fireBullet(s, 'enemy', m.x, m.y, shield.x, shield.y, -1, false, {
      fromX: e.x,
      ...(burst ? { burst: true, damage: SMG_BULLET_DAMAGE } : {}),
      ...(shield.sol.crateId !== undefined && !ownShield ? { crateId: shield.sol.crateId } : {}),
      ...(shield.sol.tireId !== undefined ? { tireId: shield.sol.tireId } : {}),
      ...(shield.sol.kind === 'carro' ? { carHit: true } : {}),
    });
  } else if (diagDown && exposed) {
    // erro do tiro diagonal do pulo p/ trás: a bala segue
    // descendo na direção de quem se aproximou (e da bomba) até
    // bater no chão logo além dele — nunca reta por cima
    fireBullet(s, 'enemy', m.x, m.y,
      aimPoint.x + e.face * 90, target.feetY - 4, -1, false,
      { wasLow: lowPose, ...(burst ? { burst: true, damage: SMG_BULLET_DAMAGE } : {}) });
  } else if (lowPose && exposed) {
    // erro no alvo abaixado exposto: passa baixo, rente a ele
    fireBullet(s, 'enemy', m.x, m.y,
      aimPoint.x + e.face * 80, aimPoint.y - 34, -1, false,
      { wasLow: true, ...(burst ? { burst: true, damage: SMG_BULLET_DAMAGE } : {}) });
  } else {
    // bate na cobertura do nível do alvo / parede perto dele
    const usableCovers = activeCovers(s).filter((c) => {
      if (c.kind !== 'pneuFerro') return true;
      const stack = s.tires.find((o) => o.id === c.tireId);
      return !!stack && tireGuardsSomeone(s, stack, e.x);
    });
    const sameLevel = usableCovers.filter((c) =>
      Math.abs((c.y ?? GROUND_Y) - target.feetY) < 3);
    const cover = (sameLevel.length ? sameLevel : usableCovers).reduce((best, c) =>
      Math.abs(c.x + c.w / 2 - target.x) < Math.abs(best.x + best.w / 2 - target.x) ? c : best);
    fireBullet(s, 'enemy', m.x, m.y, cover.x + cover.w / 2, (cover.y ?? GROUND_Y) - cover.h + 8,
      -1, false, {
        fromX: e.x,
        ...(burst ? { burst: true, damage: SMG_BULLET_DAMAGE } : {}),
        // ferro-velho: o erro bate no caixa e erode a cobertura
        // do HERÓI — a do próprio capanga, não (ele mantém a
        // proteção dele; quem quebra é o jogador)
        ...(cover.crateId !== undefined
          && !(e.scrap && (() => {
            const own = ownCoverX0(s, e.x, target.x);
            // a cobertura do erro pode ser a escada mesclada
            // (duas colunas): própria se a coluna dele está nela
            return own !== null && own >= cover.x && own <= cover.x + cover.w;
          })())
          ? { crateId: cover.crateId } : {}),
        ...(cover.tireId !== undefined ? { tireId: cover.tireId } : {}),
        ...(cover.kind === 'carro' ? { carHit: true } : {}),
      });
  }
}

// ── Capangas AGRESSIVOS da ponte (Cris, 2026-12-23) ─────────────
// 'os npcs dessa ponte foram muito fáceis de derrotar então esses
// dessa ponte podem ser mais agressivos correndo, abaixando, e até
// pulando para escapar das nossas balas e jogar as deles. e faça
// eles jogarem mais bombas também pra dificultar.' SÓ os da ponte:
// avançam correndo p/ cima do herói ativo, mudam de posição no
// deck, abaixam p/ desviar/atirar baixo, PULAM p/ sair da linha
// do tiro (folhas novas de pulo) atirando no ar e ao pousar, e a
// cadência de bombas da ponte é bem maior (ver granada no
// updateTiroteio). Não saem do deck (clamp nas duas pontas, p/
// não quebrar checkpoint/respawn), continuam bloqueando o corpo
// no mesmo nível e a dificuldade é justa: um decide de cada vez
// por respiros próprios, pulo tem cooldown e ninguém atira sem
// janela de mira legível. Capanga do resto da fase intacto.
export const BRIDGE_GRENADE_CADENCE = 3.0; // s entre bombas na ponte, até 2 em voo (fora dela: 13, uma só)
const BRIDGE_MIN_X = BRIDGE_X0 + 60;
const BRIDGE_MAX_X = BRIDGE_X1 - 30;
function bridgeClamp(x: number): number {
  return Math.max(BRIDGE_MIN_X, Math.min(BRIDGE_MAX_X, x));
}
function bridgeJump(s: Fase3State, e: Enemy, target: Actor, away: boolean): void {
  const dir = (target.x >= e.x ? 1 : -1) * (away ? -1 : 1);
  e.vy = -(590 + rng(s) * 130); // ápice ~88–130px: sai da linha do tiro reto/baixo
  e.bridgeVx = dir * (80 + rng(s) * 120);
  e.jumpCd = 1.7 + rng(s) * 1.5;
  e.airShotDone = false;
  e.pose = 'jump';
  e.face = target.x >= e.x ? 1 : -1;
  e.phase = 'hide';
}
function bridgeDecide(s: Fase3State, e: Enemy, target: Actor): void {
  const dist = Math.abs(e.x - target.x);
  const toward = target.x >= e.x ? 1 : -1;
  e.face = toward as 1 | -1;
  if (dist > 560) {
    // longe: corre p/ cima dele até a distância de tiro
    e.bridgeState = 'run';
    e.bridgeTo = bridgeClamp(target.x - toward * (360 + rng(s) * 120));
    e.bridgeT = 2.2;
    return;
  }
  if (dist < 230) {
    // colado demais: pula p/ trás atirando ou recua correndo
    if ((e.jumpCd ?? 0) <= 0 && rng(s) < 0.6) { bridgeJump(s, e, target, true); return; }
    e.bridgeState = 'run';
    e.bridgeTo = bridgeClamp(e.x - toward * (200 + rng(s) * 140));
    e.bridgeT = 1.6;
    return;
  }
  const r = rng(s);
  if (r < 0.30) {
    // muda de posição correndo (p/ cima ou p/ o lado), sem segurar ponto
    const dir = rng(s) < 0.62 ? toward : -toward;
    e.bridgeState = 'run';
    e.bridgeTo = bridgeClamp(e.x + dir * (170 + rng(s) * 220));
    e.bridgeT = 1.8;
  } else if (r < 0.52) {
    // abaixa p/ desviar e atirar baixo em seguida
    e.bridgeState = 'crouch';
    e.bridgeT = 0.5 + rng(s) * 0.45;
    e.pose = 'crouch';
    e.phase = 'hide';
  } else if (r < 0.74 && (e.jumpCd ?? 0) <= 0) {
    // pula p/ escapar da linha de tiro, atirando no ar
    bridgeJump(s, e, target, rng(s) < 0.35);
  } else {
    e.bridgeState = 'aim';
    e.bridgeT = 0.42 + rng(s) * 0.3;
    e.pose = 'aim';
    e.phase = 'aim';
  }
}
function updateBridgeEnemy(
  s: Fase3State, e: Enemy, dt: number, events: Fase3Event[], target: Actor,
): void {
  e.jumpCd = Math.max(0, (e.jumpCd ?? 0) - dt);
  const dist = Math.abs(e.x - target.x);
  // no ar: física de verdade (gravidade do elenco), atira uma vez
  // no pulo e pousa agachado atirando em seguida
  if (e.feetY < GROUND_Y - 0.5 || (e.vy ?? 0) < 0) {
    e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
    e.feetY += (e.vy ?? 0) * dt;
    e.x = bridgeClamp(e.x + (e.bridgeVx ?? 0) * dt);
    e.pose = 'jump';
    e.face = target.x >= e.x ? 1 : -1;
    if (!e.airShotDone && (e.vy ?? 0) > -160 && dist < 720) {
      e.airShotDone = true;
      if (e.weapon === 2) {
        // rajada também no ar: o resto sai ao pousar (burst)
        enemyShootOnce(s, e, target, events, true);
        e.burstLeft = SMG_BURST_SHOTS - 1;
        e.burstT = SMG_BURST_INTERVAL;
      } else enemyShootOnce(s, e, target, events);
    }
    if (e.feetY >= GROUND_Y) {
      e.feetY = GROUND_Y;
      e.vy = 0;
      e.bridgeVx = 0;
      e.landT = 0.24;
      e.bridgeState = 'land';
      e.bridgeT = 0.24;
      e.pose = 'jump'; // quadro de pouso da folha nova
      dust(s, e.x, GROUND_Y, 3);
    }
    return;
  }
  e.feetY = GROUND_Y;
  e.vy = 0;
  // fora de alcance: espera agachado no deck (não persegue até a
  // entrada nem quebra o checkpoint)
  if (dist > 860 && e.bridgeState !== 'run') {
    e.pose = 'crouch';
    e.phase = 'hide';
    e.face = target.x >= e.x ? 1 : -1;
    return;
  }
  // primeiro a perceber o trio chegando na ponte avisa
  // 'Eles tão vindo!' — um só no deck (limite em reactBalloon)
  if (enemyPerceives(s, e, target)) reactBalloon(s, e, 'Eles tão vindo!');
  // desvio reativo: herói atirou na direção dele de perto — pula
  // p/ sair da linha da bala (com cooldown, não desvia de tudo)
  if ((e.jumpCd ?? 0) <= 0 && dist < 640 && target.muzzle > 0
    && Math.sign(e.x - target.x) === target.face && rng(s) < 0.5) {
    bridgeJump(s, e, target, rng(s) < 0.45);
    return;
  }
  e.bridgeT = (e.bridgeT ?? 0) - dt;
  switch (e.bridgeState) {
    case 'run': {
      const arrived = moveToward(e, e.bridgeTo ?? e.x, 212, dt);
      e.phase = 'hide';
      if (arrived || (e.bridgeT ?? 0) <= 0) {
        e.face = target.x >= e.x ? 1 : -1;
        e.bridgeState = 'aim';
        e.bridgeT = 0.4 + rng(s) * 0.28;
        e.pose = 'aim';
        e.phase = 'aim';
      }
      break;
    }
    case 'crouch':
      e.pose = 'crouch';
      e.phase = 'hide';
      e.face = target.x >= e.x ? 1 : -1;
      if ((e.bridgeT ?? 0) <= 0) {
        // levanta atirando (tiro baixo já saiu da pose agachada)
        e.bridgeState = 'aim';
        e.bridgeT = 0.3;
        e.pose = 'aim';
        e.phase = 'aim';
      }
      break;
    case 'land':
      e.landT = Math.max(0, (e.landT ?? 0) - dt);
      e.pose = 'jump';
      if ((e.bridgeT ?? 0) <= 0) {
        if ((e.burstLeft ?? 0) > 0) {
          e.bridgeState = 'burst';
          e.pose = 'aim';
          e.phase = 'aim';
        } else bridgeDecide(s, e, target);
      }
      break;
    case 'burst':
      e.pose = 'aim';
      e.phase = 'aim';
      e.face = target.x >= e.x ? 1 : -1;
      e.burstT = (e.burstT ?? 0) - dt;
      if ((e.burstT ?? 0) <= 0) {
        e.burstLeft = (e.burstLeft ?? 0) - 1;
        enemyShootOnce(s, e, target, events, true, !!e.closeDiagBurst);
        if ((e.burstLeft ?? 0) > 0) e.burstT = SMG_BURST_INTERVAL;
        else { e.closeDiagBurst = false; bridgeDecide(s, e, target); }
      }
      break;
    case 'aim':
      e.pose = 'aim';
      e.phase = 'aim';
      e.face = target.x >= e.x ? 1 : -1;
      if ((e.bridgeT ?? 0) <= 0) {
        if (e.weapon === 2) {
          enemyShootOnce(s, e, target, events, true);
          e.burstLeft = SMG_BURST_SHOTS - 1;
          e.burstT = SMG_BURST_INTERVAL;
          e.bridgeState = 'burst';
        } else {
          enemyShootOnce(s, e, target, events);
          bridgeDecide(s, e, target);
        }
      }
      break;
    default: // 'wait'
      e.pose = 'crouch';
      e.phase = 'hide';
      e.face = target.x >= e.x ? 1 : -1;
      if ((e.bridgeT ?? 0) <= 0) bridgeDecide(s, e, target);
      break;
  }
}

// ── Capanga de TELHADO desprotegido (Cris, 2026-12-23) ──────────
// 'os capangas que ficam no telhado que nao tem proteção, atiram
// pra baixo mas sem o cano ta virado pra baixo... e ele fica
// parado deixando ser levado tiro. ponha folha de sprite nele pra
// asim que jay ou palito chegar proximo de baixo dele ele pular
// para um lado ou outro atirando pra baixo.'
// Folhas novas *_aim_down/*_jump_down_sheet: cano virado p/ baixo
// a 34° (diagonal do tiro na rua), clarão na ponta inclinada.
// Herói ativo (Jay OU Palito) perto embaixo dele desprotegido:
// PULA p/ um lado sobre a própria laje atirando p/ baixo no ar,
// pousa agachado e continua o combate. Lado escolhido pelo espaço
// da laje e distância da linha do herói (cobertura perto soma);
// nunca cai na rua nem sai da laje. Cooldown de ~2,6–3,8s entre
// pulos: não fica pulando sem parar nem vira imortal — continua
// acertável pela diagonal da Jay e pelo rifle do Palito, HP 2.
// Protegido atrás da caixa/cobertura PERMANECE PARADO na posição
// (Cris, 2026-12-23: 'os capangas do telhado que pulam devem ser
// somente os que não ficam atras de proteção... os que ficam
// escondidos atras de proteção no telhado permanecem parados pois
// eles ja tem proteção') — sem pulo e sem correr p/ cobertura, só o
// ciclo aprovado escondido/mirando p/ baixo (só Palito/faca em
// arco derruba). Desprotegido de longe: reação aprovada de correr
// p/ cobertura segue valendo — o pulo é a reação ao herói PERTO
// embaixo. Classificação pelo vão desenhado da cobertura
// (behindRoofCover), não pela pose.
export const ROOF_JUMP_RANGE = 340; // herói embaixo a até 340px: pula
// Protegido no telhado (Cris, 2026-12-23: 'os que ficam escondidos
// atras de proteção no telhado permanecem parados pois eles ja tem
// proteção'): corpo dentro do vão DESENHADO de uma cobertura da
// própria laje (caixa d'água/mureta), em qualquer pose. NÃO usar
// coverProtects aqui: ela só protege agachado/deitado, então ao
// levantar p/ mirar (aimDown) o capanga atrás da caixa virava
// 'desprotegido' p/ o gatilho e pulava — todos os protegidos dos
// trechos de telhado nascem atrás da cobertura e todos pulavam,
// enquanto os desprotegidos dos prédios desmoronados nunca
// pulavam (sem plataforma).
export function behindRoofCover(e: Enemy): boolean {
  return FASE3_COVERS.some((c) => c.y !== undefined
    && Math.abs(c.y - (e.roofBaseY ?? e.feetY)) < 3
    && e.x >= c.x && e.x <= c.x + c.w);
}
function roofPlatformOf(e: Enemy) {
  const pl = FASE3_PLATFORMS.find((p) => p.seg !== SNIPER_SEG
    && Math.abs(p.y - (e.roofBaseY ?? e.feetY)) < 3
    && e.x >= p.x - 30 && e.x <= p.x + p.w + 30);
  if (pl) return pl;
  // atiradores dos prédios desmoronados (trechos 2 e 5): a laje é
  // a desenhada (bx-6..bx+w-6 em ROOF_Y), sem cobertura
  if (Math.abs((e.roofBaseY ?? e.feetY) - ROOF_Y) < 3) {
    const roof = EARLY_ROOFS.find((r) => e.x >= r.bx - 36 && e.x <= r.bx + r.w + 30);
    if (roof) return { x: roof.bx - 6, w: roof.w, y: ROOF_Y, seg: 0 };
  }
  return undefined;
}
function roofJump(s: Fase3State, e: Enemy, target: Actor): boolean {
  const pl = roofPlatformOf(e);
  if (!pl) return false;
  const minX = pl.x + 34, maxX = pl.x + pl.w - 34;
  let bestDir = 1, bestLand = e.x, bestScore = -Infinity;
  for (const dir of [1, -1]) {
    const land = Math.max(minX, Math.min(maxX, e.x + dir * (150 + rng(s) * 60)));
    if (Math.abs(land - e.x) < 60) continue; // sem espaço desse lado
    let score = Math.abs(land - target.x); // longe da linha do herói
    // trecho 5 tem dois na mesma laje: não pousar em cima do
    // outro nem pular por cima dele — cada um fica no seu lado
    let blockedByPartner = false;
    for (const other of s.enemies) {
      if (other === e || other.phase === 'dead' || !other.roof) continue;
      if (Math.abs((other.roofBaseY ?? other.feetY) - pl.y) >= 3) continue;
      if (Math.abs(land - other.x) < 95
        || (e.x - other.x) * (land - other.x) < 0) blockedByPartner = true;
    }
    if (blockedByPartner) continue;
    const coverNear = activeCovers(s).some((c) =>
      Math.abs((c.y ?? GROUND_Y) - pl.y) < 3
      && land >= c.x - 70 && land <= c.x + c.w + 70);
    if (coverNear) score += 70; // pousar perto de cobertura é melhor
    if (score > bestScore) { bestScore = score; bestDir = dir; bestLand = land; }
  }
  if (bestScore === -Infinity) return false; // laje curta demais: fica e atira
  e.roofBaseY = pl.y;
  e.vy = -(560 + rng(s) * 90); // ápice ~79–107px sobre a laje
  const airTime = 2 * Math.abs(e.vy) / JAY_GRAVITY;
  e.roofVx = (bestLand - e.x) / airTime;
  void bestDir;
  e.roofJumpCd = 2.6 + rng(s) * 1.2;
  e.roofAirShot = false;
  e.burstLeft = 0; e.closeDiagBurst = false;
  e.phase = 'aim';
  e.pose = 'jumpDown';
  e.face = target.x >= e.x ? 1 : -1;
  reactBalloon(s, e, 'Tá embaixo!');
  return true;
}
// Física do pulo lateral: gravidade do elenco, clamp na laje,
// um tiro p/ baixo no ar (rajada continua ao pousar), pouso
// agachado e volta ao combate mirando p/ baixo se o herói seguir
// embaixo. Retorna true enquanto o pulo/pouso manda no capanga.
function updateRoofJump(
  s: Fase3State, e: Enemy, dt: number, events: Fase3Event[], target: Actor,
): boolean {
  if (e.pose !== 'jumpDown') return false;
  const baseY = e.roofBaseY ?? e.feetY;
  e.face = target.x >= e.x ? 1 : -1;
  if ((e.landT ?? 0) > 0) {
    e.landT = Math.max(0, (e.landT ?? 0) - dt);
    if ((e.landT ?? 0) <= 0) {
      e.phase = 'aim';
      e.pose = target.feetY > e.feetY + 80 ? 'aimDown' : 'aim';
      e.timer = (e.burstLeft ?? 0) > 0 ? 999 : 0.5;
      e.burstT = SMG_BURST_INTERVAL;
    }
    return true;
  }
  e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
  e.feetY += (e.vy ?? 0) * dt;
  const pl = roofPlatformOf(e);
  e.x += (e.roofVx ?? 0) * dt;
  if (pl) e.x = Math.max(pl.x + 30, Math.min(pl.x + pl.w - 30, e.x));
  if (!e.roofAirShot && (e.vy ?? 0) > -160
    && target.feetY > e.feetY + 60 && Math.abs(e.x - target.x) < 720) {
    e.roofAirShot = true;
    if (e.weapon === 2) {
      enemyShootOnce(s, e, target, events, true);
      e.burstLeft = SMG_BURST_SHOTS - 1;
    } else enemyShootOnce(s, e, target, events);
  }
  if (e.feetY >= baseY) {
    e.feetY = baseY;
    e.vy = 0;
    e.roofVx = 0;
    e.landT = 0.24;
    dust(s, e.x, baseY, 3);
  }
  return true;
}

// ── Capanga de telhado NÃO SOME: passou dele, ele desce ────────
// Cris, 2026-12-23: 'vi que se a gente passa pelos capangas do
// telhado sem mata-los e voltarmos eles somem. eles não devem
// sumir. se a gente passar por eles sem matar ai sim eles podem
// saltar de la, cair no chão e ir atrás da gente atirando.'
// Enquanto o herói ativo não passou dele, vale o aprovado
// (protegido parado atrás da proteção mirando p/ baixo;
// desprotegido pula lateral atirando p/ baixo). Passou da
// posição dele seguindo em frente sem matar: ele SALTA da laje
// (folha jumpDown, cano p/ baixo, um tiro na queda), cai na rua
// com gravidade e passa a PERSEGUIR o herói ativo no chão
// atirando — corre atrás, para na distância de tiro e entra no
// ciclo esconde/mira da arma dele; bloqueia o corpo e toma
// facada como capanga de chão (resolveEnemyBlock). Não some ao
// sair da tela/trecho (advanceTrecho carrega ele vivo), morre
// com 2 tiros da Jay e o drop de arma segue sendo de telhado
// (roofBorn). Sniper da torre NÃO desce: ele é da torre.
export const ROOF_PASS_MARGIN = 90; // herói 90px além dele = passou
function startRoofDrop(s: Fase3State, e: Enemy, target: Actor): void {
  e.roof = false; // agora é corpo no chão/rua (tiro reto acerta)
  e.roofChase = 'drop';
  e.aiMode = 'normal';
  e.burstLeft = 0; e.closeDiagBurst = false;
  e.vy = -260; // saltinho p/ fora da laje, depois a gravidade manda
  e.chaseVx = 175; // p/ a frente, atrás do herói que passou
  e.chaseAirShot = false;
  e.landT = 0;
  e.phase = 'aim';
  e.pose = 'jumpDown';
  e.face = target.x >= e.x ? 1 : -1;
  reactBalloon(s, e, 'Não foge!');
}
function updateRoofChase(
  s: Fase3State, e: Enemy, dt: number, events: Fase3Event[], target: Actor,
): void {
  e.face = target.x >= e.x ? 1 : -1;
  if (e.roofChase === 'drop') {
    e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
    e.feetY += (e.vy ?? 0) * dt;
    e.x += (e.chaseVx ?? 0) * dt;
    e.pose = 'jumpDown';
    if (!e.chaseAirShot && (e.vy ?? 0) > -160
      && Math.abs(e.x - target.x) < 720) {
      e.chaseAirShot = true; // um tiro p/ baixo na queda
      if (e.weapon === 2) {
        enemyShootOnce(s, e, target, events, true);
        e.burstLeft = SMG_BURST_SHOTS - 1;
        e.burstT = SMG_BURST_INTERVAL;
      } else enemyShootOnce(s, e, target, events);
    }
    if (e.feetY >= GROUND_Y) {
      e.feetY = GROUND_Y;
      e.vy = 0;
      e.chaseVx = 0;
      e.landT = 0.24; // pouso agachado (quadro 3 da folha)
      e.roofChase = 'chase';
      dust(s, e.x, GROUND_Y, 4);
    }
    return;
  }
  // perseguição no chão: corre atrás do herói ativo (188px/s —
  // alcança o Palito a 150, a Jay a 245 abre distância mas ele
  // não desiste nem some), para a ~400px e atira no ciclo da
  // arma dele; colado demais, recua p/ manter o respiro.
  e.feetY = GROUND_Y;
  e.vy = 0;
  const dist = target.x - e.x;
  const adist = Math.abs(dist);
  if ((e.landT ?? 0) > 0) {
    e.landT = Math.max(0, (e.landT ?? 0) - dt);
    e.pose = 'jumpDown';
    if ((e.landT ?? 0) <= 0) {
      e.phase = 'aim';
      e.pose = 'aim';
      e.timer = (e.burstLeft ?? 0) > 0 ? 999 : 0.45;
      e.burstT = SMG_BURST_INTERVAL;
    }
    return;
  }
  if ((e.burstLeft ?? 0) > 0) {
    e.phase = 'aim';
    e.pose = 'aim';
    e.burstT = (e.burstT ?? 0) - dt;
    if ((e.burstT ?? 0) <= 0) {
      e.burstLeft = (e.burstLeft ?? 0) - 1;
      enemyShootOnce(s, e, target, events, true);
      if ((e.burstLeft ?? 0) > 0) e.burstT = SMG_BURST_INTERVAL;
      else {
        e.phase = 'hide'; e.pose = 'crouch';
        e.timer = SMG_BURST_PAUSE + rng(s) * 0.7;
      }
    }
    return;
  }
  // dois que desceram da mesma laje (trecho 5) não perseguem
  // colados um dentro do outro: o segundo segura ~110px atrás
  const chaseSlot = s.enemies.filter((o) => o !== e && o.phase !== 'dead'
    && o.roofChase === 'chase' && o.id < e.id).length;
  if (adist > 430 + chaseSlot * 110) {
    moveToward(e, target.x - Math.sign(dist) * (400 + chaseSlot * 110), 188, dt);
    e.face = target.x >= e.x ? 1 : -1;
    e.phase = 'hide';
    e.timer = 0.55; // chegou: mira legível antes do tiro
    return;
  }
  if (adist < 190 + chaseSlot * 80 && Math.abs(target.feetY - GROUND_Y) < 80) {
    moveToward(e, target.x - Math.sign(dist || 1) * (270 + chaseSlot * 80), 150, dt);
    e.face = target.x >= e.x ? 1 : -1;
    e.phase = 'hide';
    e.timer = Math.max(e.timer, 0.4);
    return;
  }
  e.timer -= dt;
  if (e.phase === 'hide') {
    e.pose = 'crouch';
    if (e.timer <= 0) { e.phase = 'aim'; e.timer = 0.6; e.pose = 'aim'; }
  } else {
    e.phase = 'aim';
    e.pose = 'aim';
    if (e.timer <= 0) {
      if (e.weapon === 2) {
        e.burstLeft = SMG_BURST_SHOTS - 1;
        e.burstT = SMG_BURST_INTERVAL;
        enemyShootOnce(s, e, target, events, true);
      } else {
        e.phase = 'hide';
        e.timer = 1.4 + rng(s) * 1.0;
        enemyShootOnce(s, e, target, events);
      }
    }
  }
}

// ── Capanga do FERRO-VELHO (Cris, 2026-12-24) ────────────────────
// 'os npcs que ja estavam a frente a quebraram mas, eles devem
// nos esperar chegar... os inimigos que ficam nessa área atrás
// das caixas não devem quebra-las com tiro pra depois me acertar
// como eu faço com eles mas sim, eles devem pular e atirar por
// cima pois querem manter suas proteções. eu é que atiro pra
// quebrar.'
// Regras: (1) ESPERA — fora do alcance (herói a >640px ou ainda
// antes da arena) fica agachado parado atrás da proteção, sem
// atirar, sem granada, sem quebrar caixa: as pilhas chegam
// intactas e altas ao jogador. (2) Atrás de caixa/carro/pneus,
// o ciclo é esconder agachado → PULAR vertical atrás da própria
// proteção (folha de pulo da arma dele, mesma da ponte) até a
// arma passar do topo → atirar por cima no ápice → pousar atrás
// da mesma proteção. Tiro dele nunca danifica a própria caixa
// (enemyShootOnce/resolveBullet distinguem o dono da caixa);
// caixa que protege o HERÓI segue quebrando no tiro inimigo,
// como aprovado. (3) Sem proteção na frente (jogador quebrou),
// volta ao ciclo esconde/mira no chão. Quem quebra caixa do
// ferro-velho é só o herói CONTROLADO: automático e granada
// inimiga não danificam caixa ali.
export const SCRAP_ACTIVATE_DIST = 640;
function scrapOwnCover(
  s: Fase3State, e: Enemy, target: Actor,
): ScrapSolid | null {
  let best: ScrapSolid | null = null;
  for (const sol of scrapSolids(s)) {
    const between = (e.x < sol.x0 && target.x > sol.x1)
      || (e.x > sol.x1 && target.x < sol.x0);
    if (!between) continue;
    // proteção de verdade: topo acima da arma agachada dele
    if (sol.top > e.feetY - 60) continue;
    const d = Math.abs((sol.x0 + sol.x1) / 2 - e.x);
    // mesma coluna de caixas: vale o TOPO da pilha inteira, não
    // a caixa do meio (senão o pulo nasce baixo p/ a coluna de 4)
    if (best && sol.x0 === best.x0) {
      if (sol.top < best.top) best = sol;
      continue;
    }
    if (!best || d < Math.abs((best.x0 + best.x1) / 2 - e.x)) best = sol;
  }
  return best;
}
function updateScrapEnemy(
  s: Fase3State, e: Enemy, dt: number, events: Fase3Event[], target: Actor,
): void {
  const homeY = e.scrapHomeY ?? GROUND_Y;
  e.face = target.x >= e.x ? 1 : -1;
  const dist = Math.abs(e.x - target.x);
  // no ar (pulo sobre a própria caixa): gravidade do elenco, um
  // tiro por cima no ápice (rajada continua ao pousar), pouso
  // agachado atrás da mesma proteção — sem andar p/ frente
  if (e.pose === 'jump' && (e.feetY < homeY - 0.5 || (e.vy ?? 0) < 0)) {
    e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
    e.feetY += (e.vy ?? 0) * dt;
    if (!e.scrapAirShot && (e.vy ?? 0) > -170 && dist < 720) {
      e.scrapAirShot = true;
      e.phase = 'aim';
      if (e.weapon === 2) {
        enemyShootOnce(s, e, target, events, true);
        e.burstLeft = SMG_BURST_SHOTS - 1;
        e.burstT = SMG_BURST_INTERVAL;
      } else enemyShootOnce(s, e, target, events);
    }
    if (e.feetY >= homeY) {
      e.feetY = homeY;
      e.vy = 0;
      e.landT = 0.24; // quadro de pouso da folha de pulo
      dust(s, e.x, homeY, 3);
    }
    return;
  }
  if ((e.landT ?? 0) > 0) {
    e.landT = Math.max(0, (e.landT ?? 0) - dt);
    e.pose = 'jump';
    if ((e.landT ?? 0) <= 0) {
      e.phase = 'hide'; e.pose = 'crouch';
      e.timer = (e.burstLeft ?? 0) > 0 ? 0 : 1.1 + rng(s) * 0.8;
    }
    return;
  }
  // caixa embaixo dele quebrou (jogador quebrou): cai com
  // gravidade até o apoio real, nunca flutua
  const sup = supportY(s, e.x, e.feetY);
  if (e.feetY < sup - 0.5) {
    e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
    e.feetY = Math.min(sup, e.feetY + (e.vy ?? 0) * dt);
    e.pose = 'jump';
    if (e.feetY >= sup - 0.5) {
      e.feetY = sup; e.vy = 0; e.scrapHomeY = sup;
      e.phase = 'hide'; e.pose = 'crouch'; e.timer = Math.max(e.timer, 0.6);
    }
    return;
  }
  e.feetY = sup;
  e.scrapHomeY = sup;
  // ESPERA o herói chegar: longe ou antes da arena, agachado
  // parado — sem tiro, sem reação, sem quebrar nada
  if (dist > SCRAP_ACTIVATE_DIST || target.x < SCRAP_X0 - 120) {
    e.phase = 'hide';
    e.pose = 'crouch';
    e.burstLeft = 0; e.closeDiagBurst = false;
    e.timer = Math.max(e.timer, 0.8);
    return;
  }
  // primeiro a perceber o trio chegando nas caixas/carro avisa
  // 'Eles tão vindo!' — um só na arena (limite em reactBalloon)
  if (enemyPerceives(s, e, target)) reactBalloon(s, e, 'Eles tão vindo!');
  // rajada em curso no chão (continuação do tiro do pulo)
  if ((e.burstLeft ?? 0) > 0) {
    e.phase = 'aim'; e.pose = 'aim';
    e.burstT = (e.burstT ?? 0) - dt;
    if ((e.burstT ?? 0) <= 0) {
      e.burstLeft = (e.burstLeft ?? 0) - 1;
      enemyShootOnce(s, e, target, events, true);
      if ((e.burstLeft ?? 0) > 0) e.burstT = SMG_BURST_INTERVAL;
      else { e.phase = 'hide'; e.pose = 'crouch'; e.timer = SMG_BURST_PAUSE + rng(s) * 0.7; }
    }
    return;
  }
  e.timer -= dt;
  if (e.phase === 'hide') {
    e.pose = 'crouch';
    if (e.timer > 0) return;
    const cover = scrapOwnCover(s, e, target);
    if (cover && dist > 150) {
      // PULA por cima da própria proteção: ápice p/ a arma
      // (feetY-90) passar do topo com folga, sem voar alto
      // demais — coluna de 4 (220px) pede ápice ~150, pilha
      // de 2 (110px) pede ~70
      const coverH = e.feetY - cover.top;
      const apex = Math.max(70, Math.min(152, coverH - 58));
      e.vy = -Math.sqrt(2 * JAY_GRAVITY * apex);
      e.scrapAirShot = false;
      e.phase = 'aim';
      e.pose = 'jump';
      return;
    }
    // sem proteção na frente: mira no chão, ciclo de sempre
    e.phase = 'aim'; e.pose = 'aim'; e.timer = 0.6;
    return;
  }
  // aim no chão (sem cobertura): atira e volta a esconder
  e.pose = 'aim';
  if (e.timer <= 0) {
    if (e.weapon === 2) {
      e.burstLeft = SMG_BURST_SHOTS - 1;
      e.burstT = SMG_BURST_INTERVAL;
      enemyShootOnce(s, e, target, events, true);
    } else {
      e.phase = 'hide';
      e.timer = 1.4 + rng(s) * 1.0;
      enemyShootOnce(s, e, target, events);
    }
  }
}

// Apoio do CADÁVER: só a superfície sob o CENTRO do corpo
// (Cris, 2026-12-24: mortos flutuando na altura das caixas).
// O supportY comum olha centro ±20px p/ o pé vivo encostar no
// degrau — no cadáver isso pousava o corpo no topo da pilha
// VIZINHA mesmo com o centro no vão, flutuando ao lado dela.
// Centro sobre a pilha/carro/laje: descansa ali; centro no
// vão: cai até o chão.
function corpseSupportY(s: Fase3State, e: Enemy): number {
  // sniper da torre: o corpo fica onde morreu (mirando deitado
  // ou escondido atrás da caixa) — sem isso o apoio comum não
  // reconhecia a torre e o cadáver caía até a rua
  if (e.sniper) return SNIPER_CORPSE_Y; // tronco/cabeça encostados na tampa cônica (ver constante)
  let best = GROUND_Y;
  for (const pl of FASE3_PLATFORMS) {
    if (e.x >= pl.x && e.x <= pl.x + pl.w && pl.y >= e.feetY - 2 && pl.y < best) {
      best = pl.y;
    }
  }
  for (const c of s.crates) {
    if (c.hp <= 0) continue;
    const top = c.y - CRATE_H;
    if (e.x >= c.x && e.x <= c.x + CRATE_W && top >= e.feetY - 2 && top < best) {
      best = top;
    }
  }
  const carTop = carSurfaceY(e.x);
  if (carTop !== null && carTop >= e.feetY - 2 && carTop < best) best = carTop;
  return best;
}


// ── Capanga perto demais pula p/ trás atirando (Cris, 2026-12-25) ──
// Herói ativo no MESMO nível, fora do alcance da facada/bloqueio
// (BLOCK_DIST=54) mas perto demais encarando (58–150px): depois de
// ~0,22s de reação ele PULA p/ trás afastando e atira no ar, como o
// desprotegido do telhado, pousa e retoma a IA. Vale chão, ponte,
// ferro-velho (sem a própria caixa entre eles — protegido mantém o
// pulo por cima da caixa aprovado), flanco e quem desceu do telhado.
// Telhado (protegido ou desprotegido) e sniper da torre: intactos.
export const CLOSE_JUMP_MIN = 58;   // logo além da facada (54)
export const CLOSE_JUMP_MAX = 150;  // perto demais p/ só se encararem
export const CLOSE_JUMP_REACT = 0.22;
export const CLOSE_JUMP_CD = 2.8;
// Bomba deixada no pulo p/ trás (Cris, 2026-12-25): ao pular, o
// capanga deixa uma bomba NO LOCAL onde estava, piscando com
// pavio de 1,8s p/ recuar — mesmo raio/dano da granada (95px,
// 2 blocos), quebra caixa de madeira no raio, som de explosão.
// Anti-spam: respiro de 7s por capanga, no máximo 2 deixadas
// ativas e nenhuma empilhada em outra granada/bomba a <160px.
export const CLOSE_BOMB_FUSE = 1.8;
export const CLOSE_BOMB_CD = 7;
export const CLOSE_BOMB_MAX = 2;
function closeJumpLanding(s: Fase3State, e: Enemy, target: Actor): number {
  const dir = e.x >= target.x ? 1 : -1;
  let land = e.x + dir * 175;
  // limites do mundo e do deck da ponte
  land = Math.max(WORLD_MIN + 30, Math.min(WORLD_MAX - 70, land));
  if (e.bridge || (e.x >= BRIDGE_X0 - 60 && e.x <= BRIDGE_X1 + 60)) {
    land = Math.max(BRIDGE_MIN_X, Math.min(BRIDGE_MAX_X, land));
  }
  // não atravessar/pousar dentro de sólido: caixa, carro, pneu e
  // cobertura do mesmo nível param o pouso antes da face deles
  const baseY = e.feetY;
  const spans: { x0: number; x1: number }[] = [];
  for (const sol of scrapSolids(s)) {
    if (sol.bottom <= baseY - 112 || sol.top >= baseY - 4) continue;
    spans.push({ x0: sol.x0, x1: sol.x1 });
  }
  for (const c of activeCovers(s)) {
    if (Math.abs((c.y ?? GROUND_Y) - baseY) > 3) continue;
    if (c.kind === 'caixaMadeira' || c.kind === 'pneuFerro') continue; // já nos sólidos
    spans.push({ x0: c.x, x1: c.x + c.w });
  }
  for (const sp of spans) {
    // sólido que ele já ocupa/encosta (a própria cobertura) não
    // conta: só a face À FRENTE dele no sentido do pulo limita
    const crosses = dir > 0
      ? sp.x0 > e.x + 24 && sp.x0 < land + 24
      : sp.x1 < e.x - 24 && sp.x1 > land - 24;
    if (!crosses) continue;
    land = dir > 0 ? Math.min(land, sp.x0 - 30) : Math.max(land, sp.x1 + 30);
  }
  // pouso no mesmo nível de apoio (nunca em cima de caixa/carro/laje
  // nem caindo p/ outro nível) e sem cair dentro de outro capanga
  if (Math.abs(supportY(s, land, baseY) - baseY) > 3) land = e.x;
  for (const o of s.enemies) {
    if (o === e || o.phase === 'dead') continue;
    if (Math.abs(o.feetY - baseY) < 40 && Math.abs(land - o.x) < BLOCK_DIST + 6) {
      land = e.x + dir * Math.max(0, Math.abs(o.x - e.x) - BLOCK_DIST - 10);
    }
  }
  // sem espaço de verdade atrás: saltinho curto/vertical atirando
  if ((land - e.x) * dir < 55) land = e.x + dir * Math.max(0, Math.min(28, (land - e.x) * dir));
  return land;
}
function startCloseJump(
  s: Fase3State, e: Enemy, target: Actor, events: Fase3Event[],
): void {
  // bomba no local onde ele estava, antes de sair do chão: o
  // herói ativo tem o pavio inteiro p/ recuar (automático/Prata
  // reagem como na granada — abrigo/fuga pelo marcador; dano só
  // no ativo, como a granada aprovada). Ele escapou no pulo
  // (~175px, fora do raio de 95px).
  const droppedActive = s.grenades.filter((g) => g.dropped).length;
  if ((e.closeBombCd ?? 0) <= 0 && droppedActive < CLOSE_BOMB_MAX
    && !s.grenades.some((g) => Math.abs(g.tx - e.x) < 160
      && Math.abs(g.ty - e.feetY) < 60)) {
    e.closeBombCd = CLOSE_BOMB_CD;
    s.grenades.push({
      x: e.x, y: e.feetY - 8, tx: e.x, ty: e.feetY, t: 0,
      dur: CLOSE_BOMB_FUSE, sx: e.x, sy: e.feetY - 8,
      throwerId: e.id, bomb: !!e.bridge, dropped: true,
    });
    events.push('grenade'); // clique/pavio audível na hora que cai
    say(s, target.kind === 'palito' ? 'Jay' : 'Palito',
      target.kind === 'jay' ? 'BOMBA! Sai daí, Jay!' : 'BOMBA! Eco, se mexe!', 1.6);
  }
  const land = closeJumpLanding(s, e, target);
  e.closeBaseY = e.feetY;
  e.vy = -580; // ápice ~86px, folha de pulo da arma dele
  const airTime = 2 * 580 / JAY_GRAVITY;
  e.closeVx = (land - e.x) / airTime;
  e.closeJumping = true;
  e.closeAirShot = false;
  e.closeJumpCd = CLOSE_JUMP_CD;
  e.closeReactT = 0;
  e.burstLeft = 0; e.closeDiagBurst = false;
  e.aiMode = 'normal';
  e.phase = 'aim';
  e.pose = 'jumpDown'; // cano p/ baixo: o tiro do salto é diagonal (Cris, 2026-12-28)
  e.face = target.x >= e.x ? 1 : -1;
}
function updateCloseJump(
  s: Fase3State, e: Enemy, dt: number, events: Fase3Event[], target: Actor,
): boolean {
  if (!e.closeJumping) return false;
  const baseY = e.closeBaseY ?? GROUND_Y;
  e.face = target.x >= e.x ? 1 : -1;
  if ((e.landT ?? 0) > 0 && e.feetY >= baseY - 0.5 && (e.vy ?? 0) >= 0) {
    e.landT = Math.max(0, (e.landT ?? 0) - dt);
    e.pose = 'jumpDown';
    if ((e.landT ?? 0) <= 0) {
      e.closeJumping = false;
      e.closeVx = 0;
      if (e.bridge) { e.bridgeState = (e.burstLeft ?? 0) > 0 ? 'burst' : 'aim'; e.bridgeT = 0.4; }
      if (e.scrap) e.scrapHomeY = baseY;
      if ((e.burstLeft ?? 0) > 0 && !e.bridge) { e.phase = 'aim'; e.pose = 'aim'; e.timer = 0; }
      else { e.phase = 'hide'; e.pose = 'crouch'; e.timer = 0.7 + rng(s) * 0.5; }
      e.burstT = SMG_BURST_INTERVAL;
    }
    return true;
  }
  e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
  e.feetY += (e.vy ?? 0) * dt;
  e.x += (e.closeVx ?? 0) * dt;
  if (e.bridge) e.x = bridgeClamp(e.x);
  e.x = Math.max(WORLD_MIN + 20, Math.min(WORLD_MAX - 60, e.x));
  e.pose = 'jumpDown';
  e.phase = 'aim';
  if (!e.closeAirShot && (e.vy ?? 0) > -160) {
    e.closeAirShot = true;
    // tiro do salto na diagonal p/ baixo, na direção de quem se
    // aproximou/da bomba (Cris, 2026-12-28); a rajada da
    // metralhadora inteira segue na mesma diagonal
    if (e.weapon === 2) {
      enemyShootOnce(s, e, target, events, true, true);
      e.burstLeft = SMG_BURST_SHOTS - 1;
      e.burstT = SMG_BURST_INTERVAL;
      e.closeDiagBurst = true;
    } else enemyShootOnce(s, e, target, events, false, true);
  }
  if (e.feetY >= baseY && (e.vy ?? 0) > 0) {
    e.feetY = baseY;
    e.vy = 0;
    e.landT = 0.22;
    dust(s, e.x, baseY, 3);
  }
  return true;
}
function maybeCloseJump(
  s: Fase3State, e: Enemy, dt: number, target: Actor, events: Fase3Event[],
): boolean {
  e.closeJumpCd = Math.max(0, (e.closeJumpCd ?? 0) - dt);
  e.closeBombCd = Math.max(0, (e.closeBombCd ?? 0) - dt);
  const dist = Math.abs(e.x - target.x);
  const eligible = !e.roof && !e.sniper
    && (target.kind === 'jay' || target.kind === 'palito')
    && !target.climbing
    && Math.abs(e.feetY - target.feetY) <= 36
    && dist > CLOSE_JUMP_MIN && dist <= CLOSE_JUMP_MAX
    && (e.knifeT ?? 0) <= 0 && (e.throwT ?? 0) <= 0
    // protegido pela própria caixa no ferro-velho: mantém o
    // comportamento aprovado (pula por cima dela), sem pulo p/ trás
    && !(e.scrap && scrapOwnCover(s, e, target))
    // já no ar por outro pulo (ponte/caixa/queda): não empilha
    && e.feetY >= supportY(s, e.x, e.feetY) - 0.5 && (e.vy ?? 0) >= 0;
  if (!eligible || (e.closeJumpCd ?? 0) > 0) {
    e.closeReactT = 0;
    return false;
  }
  e.closeReactT = (e.closeReactT ?? 0) + dt;
  if (e.closeReactT < CLOSE_JUMP_REACT) return false;
  startCloseJump(s, e, target, events);
  return true;
}

function updateEnemies(
  s: Fase3State, dt: number, events: Fase3Event[], target: Actor = s.prata,
): void {
  for (const e of s.enemies) {
    if (e.phase === 'dead') {
      if (e.sniper) {
        // Corpo do sniper desaba p/ o centro da tampa (Cris,
        // 2026-12-25: flutuava sobre a caixa): ele morre deitado
        // na borda esquerda (x=SNIPER_X) ou ajoelhado atrás da
        // caixa (pés dentro dela) — desliza/assenta em ~0,4s até
        // tronco e cabeça encostarem na inclinação da tampa, sem
        // teleporte p/ cima (o snap antigo subia até 96px num
        // quadro) e sem sombra. A faca cravada acompanha (relX/Y).
        const stepX = 170 * dt;
        e.x += Math.max(-stepX, Math.min(stepX, TOWER_CX - e.x));
        const stepY = 300 * dt;
        e.feetY += Math.max(-stepY, Math.min(stepY, SNIPER_CORPSE_Y - e.feetY));
        e.vy = 0;
        continue;
      }
      // corpo encostado na base (Cris, 2026-12-21: mortos
      // flutuando): quem morre fora da laje — ou é empurrado p/
      // fora dela — cai com gravidade até pousar no chão/laje
      const sup = corpseSupportY(s, e);
      if (e.feetY < sup - 0.5) {
        e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
        e.feetY = Math.min(sup, e.feetY + (e.vy ?? 0) * dt);
        if (e.feetY >= sup - 0.5) { e.feetY = sup; e.vy = 0; }
      } else { e.feetY = sup; e.vy = 0; }
      continue;
    }
    e.knifeCd = Math.max(0, (e.knifeCd ?? 0) - dt);
    if ((e.knifeT ?? 0) > 0) {
      // golpe de faca em curso: segura a pose, não atira nem anda
      e.knifeT = Math.max(0, (e.knifeT ?? 0) - dt);
      e.pose = 'knife';
      e.face = e.knifeDir ?? e.face;
      if ((e.knifeT ?? 0) <= 0) { e.phase = 'hide'; e.timer = Math.max(e.timer, 0.7); e.pose = 'crouch'; }
      continue;
    }
    if ((e.throwT ?? 0) > 0) {
      // arremesso de granada em curso (folha nova): segura a pose
      e.throwT = Math.max(0, (e.throwT ?? 0) - dt);
      e.pose = 'throwBomb';
      e.face = target.x >= e.x ? 1 : -1;
      continue;
    }
    // perto demais encarando: pula p/ trás atirando (antes das
    // IAs próprias; protegido do ferro-velho não entra — ver
    // maybeCloseJump)
    if (updateCloseJump(s, e, dt, events, target)) continue;
    if (maybeCloseJump(s, e, dt, target, events)) continue;
    // ferro-velho: IA própria (espera chegar + pula por cima da
    // própria caixa sem quebrá-la — Cris, 2026-12-24)
    if (e.scrap) { updateScrapEnemy(s, e, dt, events, target); continue; }
    // ferro-velho: capanga em cima da caixa baixa cai com gravidade
    // quando a caixa quebra embaixo dele — nunca flutua
    if (s.segment === SCRAP_SEG && e.feetY < GROUND_Y - 0.5) {
      const sup = supportY(s, e.x, e.feetY);
      if (e.feetY < sup - 0.5) {
        e.vy = Math.min(18 * 60, (e.vy ?? 0) + JAY_GRAVITY * dt);
        e.feetY = Math.min(sup, e.feetY + (e.vy ?? 0) * dt);
        e.pose = 'jump';
        if (e.feetY >= sup - 0.5) { e.feetY = sup; e.vy = 0; e.phase = 'hide'; e.timer = Math.max(e.timer, 0.6); }
        continue;
      }
    }
    if (e.bridge) { updateBridgeEnemy(s, e, dt, events, target); continue; }
    if (e.roofChase) { updateRoofChase(s, e, dt, events, target); continue; }
    // passou do capanga de telhado sem matar (herói ativo além
    // dele, no nível da rua ou da laje): ele salta p/ a rua e
    // persegue atirando — protegido ou desprotegido (item 2).
    // Antes de passar, nada muda: protegido parado, desprotegido
    // pulando lateral na laje, como aprovado.
    if (e.roof && !e.sniper
      && (target.kind === 'jay' || target.kind === 'palito')
      && target.x > e.x + ROOF_PASS_MARGIN
      && target.feetY > e.feetY - 40) {
      startRoofDrop(s, e, target);
      updateRoofChase(s, e, dt, events, target);
      continue;
    }
    e.roofJumpCd = Math.max(0, (e.roofJumpCd ?? 0) - dt);
    if (e.roof && updateRoofJump(s, e, dt, events, target)) continue;
    // ── Sniper inimigo (metade da fase, atrás da caixa da torre) ──
    // Ciclo legível: ajoelhado escondido atrás da caixa (1,5s) →
    // aparece deitado e MIRA
    // por 1,1s com brilho da luneta + linha de mira (aviso p/
    // buscar cobertura/rolar) → tiro (2 de dano) e recuo →
    // volta a vigiar. Atrás de cobertura o tiro bate nela;
    // rolando a chance cai muito; a reação durante o voo salva
    // como nos outros tiros. Não avança, não recua, não faca.
    if (e.sniper) {
      e.face = target.x >= e.x ? 1 : -1;
      e.recoilT = Math.max(0, (e.recoilT ?? 0) - dt);
      // atrás da caixa (Cris, 2026-12-23): escondido ajoelhado
      // atrás dela, sobe/desliza p/ a posição de mira deitado com
      // cabeça/rifle p/ fora — movimento fluido, sem teleporte
      const exposedPos = e.phase === 'aim' || (e.recoilT ?? 0) > 0;
      const tx = exposedPos ? SNIPER_X : SNIPER_HIDE_X;
      const ty = exposedPos ? SNIPER_AIM_Y : SNIPER_HIDE_Y;
      const step = 320 * dt;
      e.x += Math.max(-step, Math.min(step, tx - e.x));
      e.feetY += Math.max(-step, Math.min(step, ty - e.feetY));
      const dist = Math.abs(e.x - target.x);
      const inRange = dist < SNIPER_RANGE && dist > 130;
      if (e.phase === 'hide') {
        e.pose = (e.recoilT ?? 0) > 0 ? 'prone' : 'crouch';
        if (inRange) {
          e.timer -= dt;
          if (e.timer <= 0) {
            e.phase = 'aim';
            e.timer = SNIPER_AIM_TIME;
            e.pose = 'prone';
            if (!s.sniperHintShown) {
              s.sniperHintShown = true;
              say(s, 'Jay', 'Cuidado! Sniper mirando — cobertura!', 2.6);
            }
          }
        }
      } else if (e.phase === 'aim') {
        e.pose = 'prone';
        if (!inRange) {
          e.phase = 'hide'; e.timer = 0.6; e.pose = 'crouch';
        } else {
          e.timer -= dt;
          if (e.timer <= 0) {
            e.phase = 'hide';
            e.timer = SNIPER_CYCLE;
            e.recoilT = 0.38;
            e.muzzle = 120;
            events.push('enemySniperShot');
            const m = muzzleOf(e);
            const lowPose = target.pose === 'crouch' || target.pose === 'crouchShoot'
              || target.pose === 'aimCrouch' || target.pose === 'prone';
            const aimPoint = lowPose
              ? { x: target.x, y: target.feetY - (target.pose === 'prone' ? 20 : 46) }
              : chestOf(target);
            e.aimAngle = Math.atan2(aimPoint.y - m.y, Math.abs(aimPoint.x - m.x));
            // mesmo escudo dos capangas comuns: sólido no caminho
            // (caixa/pneu/carro) toma o tiro primeiro, sem furar
            const shield = scrapShield(s, { x: e.x, y: m.y }, aimPoint, target);
            const exposed = !shield && !coverProtects(s, e.x, target, e.feetY);
            const hitChance = !exposed ? 0
              : target.pose === 'roll' ? 0.22 : 0.78;
            if (rng(s) < hitChance) {
              fireBullet(s, 'enemy', m.x, m.y, aimPoint.x, aimPoint.y, -1, true, {
                hero: target.kind as 'jay' | 'palito',
                fromX: e.x, oy: m.y,
                moveDir: target.pose === 'run' || target.pose === 'runShoot' ? target.face
                  : target.pose === 'roll' ? (target.rollDir ?? target.face) : 0,
                wasRoll: target.pose === 'roll',
                wasAir: target.feetY < GROUND_Y - 0.5,
                wasLow: lowPose,
                damage: SNIPER_DAMAGE, sniperShot: true,
              });
              s.bullets[s.bullets.length - 1].speed = 1250;
            } else if (shield) {
              // bate no sólido primeiro: caixa quebra (2 de dano do
              // sniper), pneu desmonta, carro faísca
              fireBullet(s, 'enemy', m.x, m.y, shield.x, shield.y, -1, false, {
                sniperShot: true, damage: SNIPER_DAMAGE,
                ...(shield.sol.crateId !== undefined ? { crateId: shield.sol.crateId } : {}),
                ...(shield.sol.tireId !== undefined ? { tireId: shield.sol.tireId } : {}),
                ...(shield.sol.kind === 'carro' ? { carHit: true } : {}),
              });
              s.bullets[s.bullets.length - 1].speed = 1250;
            } else {
              // erro/cobertura: traçante bate na cobertura ou passa rente
              const tx = exposed ? aimPoint.x + e.face * 90 : aimPoint.x;
              const ty = exposed ? aimPoint.y - 40 : aimPoint.y + 26;
              fireBullet(s, 'enemy', m.x, m.y, tx, ty, -1, false, { sniperShot: true });
              s.bullets[s.bullets.length - 1].speed = 1250;
            }
          }
        }
      }
      continue;
    }
    e.reactCd = Math.max(0, (e.reactCd ?? 0) - dt);
    // recuando p/ a próxima cobertura: corre de costas p/ o herói,
    // para lá e volta ao ciclo esconde/mira
    if (e.aiMode === 'retreat') {
      const arrived = moveToward(e, e.retreatTo ?? e.x, 205, dt);
      if (arrived) {
        e.aiMode = 'normal';
        e.phase = 'hide'; e.pose = 'crouch'; e.timer = 0.9;
        e.face = target.x >= e.x ? 1 : -1;
        e.reactCd = 3.5;
      }
      continue;
    }
    // Capanga da LAJE sob fogo de baixo (Cris, 2026-12-22): Jay
    // embaixo mirando p/ cima/diagonal nele desprotegido — ou
    // ele já tomou o tiro — ele não fica parado tomando de
    // graça: corre p/ a cobertura da laje (caixa d'água/mureta)
    // e abaixa atrás dela, ou atira p/ BAIXO nela (escopeta
    // responde logo; sem cobertura na laje, todo mundo atira
    // p/ baixo). Protegido atrás da caixa segue como aprovado,
    // sem reação nova; capanga do chão intacto.
    if (e.roof && (target.kind === 'jay' || target.kind === 'palito')
      && target.feetY > e.feetY + 80
      && Math.abs(e.x - target.x) < ROOF_JUMP_RANGE
      && (e.roofJumpCd ?? 0) <= 0
      && !behindRoofCover(e) // protegido atrás da cobertura: parado
      && roofJump(s, e, target)) {
      continue;
    }
    if (e.roof && target.kind === 'jay' && target.feetY > e.feetY + 80
      && Math.abs(e.x - target.x) < 760
      && !behindRoofCover(e)) { // protegido: parado, ciclo aprovado
      const aimedFromBelow = (target.aim === 'up' && Math.abs(e.x - target.x) < 320)
        || (target.aim === 'diag' && Math.sign(e.x - target.x) === target.face);
      const wasHit = e.flash > 0;
      // atraso humano (~0,35s) p/ reagir só à mira: o primeiro
      // tiro dela de baixo acerta antes de ele sair do lugar;
      // tomou o tiro, reage na hora
      if (!wasHit && aimedFromBelow) {
        e.roofReactT = (e.roofReactT ?? 0.35) - dt;
        if (e.roofReactT > 0) { /* ainda percebendo */ }
        else e.roofReactT = undefined;
      } else if (!aimedFromBelow) e.roofReactT = undefined;
      const reactNow = wasHit
        || (aimedFromBelow && e.roofReactT === undefined);
      if (reactNow) {
        const cover = activeCovers(s)
          .filter((c) => Math.abs((c.y ?? GROUND_Y) - e.feetY) < 3
            && e.x >= c.x - 300 && e.x <= c.x + c.w + 300)
          .sort((a, b) => Math.abs(a.x + a.w / 2 - e.x) - Math.abs(b.x + b.w / 2 - e.x))[0];
        if (e.weapon !== 0 && cover) {
          e.aiMode = 'retreat';
          e.retreatTo = cover.x + cover.w / 2;
          e.role = 'static'; e.advanceTo = e.retreatTo;
          e.reactCd = 3.5;
          reactBalloon(s, e, 'Pra caixa!');
          continue;
        }
        if ((e.reactCd ?? 0) > 0 && !wasHit) {
          // acabou de reagir atirando p/ baixo: nao reinicia a
          // mira a cada quadro sob a mira dela
        } else {
        // atira p/ baixo: entra na mira já (o disparo mira no
        // corpo dela lá embaixo, diagonal descendente, mesmo
        // dano/velocidade dos outros capangas — sem virar sniper)
        if (e.phase !== 'aim') e.timer = 0.42;
        else e.timer = Math.min(e.timer, 0.42); // nao reinicia a mira a cada acerto
        e.phase = 'aim'; e.pose = 'aimDown';
        e.reactCd = 2.8;
        reactBalloon(s, e, 'Tá embaixo!');
        }
      }
    }
    // atraso humano da reação: percebeu, está decidindo
    if (e.aiMode === 'pending') {
      e.reactT = (e.reactT ?? 0) - dt;
      e.face = target.x >= e.x ? 1 : -1;
      if ((e.reactT ?? 0) <= 0) executeReaction(s, e, target);
      continue;
    }
    if ((e.reactCd ?? 0) <= 0 && enemyPerceives(s, e, target)) {
      e.aiMode = 'pending';
      e.reactT = e.weapon === 0 ? 0.30 : e.weapon === 1 ? 0.40 : 0.35;
      continue;
    }
    // capanga avançando: corre de cobertura em cobertura (sem atirar
    // no caminho) e só entra no ciclo esconde/mira ao chegar
    if (e.role === 'advance' && e.x > e.advanceTo + 4) {
      moveToward(e, e.advanceTo, 96, dt);
      continue;
    }
    // flanco: fecha distância por trás até ~430px do herói ativo e
    // segura ali atirando; se o jogador recuar, ele acompanha mantendo
    // a distância (nunca cola nem atira no inativo/Prata)
    if (e.role === 'flank') {
      const stopX = target.x - 430;
      if (e.x < stopX - 6) {
        moveToward(e, stopX, 168, dt);
        continue;
      }
      if (e.x > target.x - 300) {
        // jogador recuou pra cima dele: ele recua mantendo o respiro
        moveToward(e, target.x - 430, 150, dt);
        continue;
      }
    }
    e.face = target.x >= e.x ? 1 : -1;
    if (Math.abs(e.x - target.x) > 700) { e.pose = 'crouch'; continue; } // fora de alcance/tela
    e.timer -= dt;
    if (e.phase === 'hide') {
      e.pose = 'crouch';
      if (e.timer <= 0) {
        e.phase = 'aim'; e.timer = 0.6;
        e.pose = e.roof && target.feetY > e.feetY + 80 ? 'aimDown' : 'aim';
      }
    } else if (e.phase === 'aim') {
      e.pose = e.roof && target.feetY > e.feetY + 80 ? 'aimDown' : 'aim';
      if ((e.burstLeft ?? 0) > 0) {
        // rajada da submetralhadora em curso: uma bala a cada
        // 0,09s, mirando de novo a cada bala (se ela abaixar
        // atrás da cobertura no meio, o resto bate nela)
        e.burstT = (e.burstT ?? 0) - dt;
        if ((e.burstT ?? 0) <= 0) {
          e.burstLeft = (e.burstLeft ?? 0) - 1;
          enemyShootOnce(s, e, target, events, true, !!e.closeDiagBurst);
          if ((e.burstLeft ?? 0) > 0) {
            e.burstT = SMG_BURST_INTERVAL;
          } else {
            e.closeDiagBurst = false;
            // fim da rajada: pausa maior escondido, recarregando
            e.phase = 'hide'; e.pose = 'crouch';
            e.timer = SMG_BURST_PAUSE + rng(s) * 0.7;
          }
        }
      } else if (e.timer <= 0) {
        if (e.weapon === 2) {
          // começa a rajada de 6: primeira bala já, resto em sequência
          e.burstLeft = SMG_BURST_SHOTS - 1;
          e.burstT = SMG_BURST_INTERVAL;
          enemyShootOnce(s, e, target, events, true);
        } else {
          e.phase = 'hide';
          e.timer = 1.4 + rng(s) * 1.0;
          enemyShootOnce(s, e, target, events);
        }
      }
    }
  }
}

function updateGrenade(s: Fase3State, dt: number, events: Fase3Event[], hurt: boolean): void {
  for (const g of [...s.grenades]) {
  g.t += dt;
  const k = Math.min(1, g.t / g.dur);
  if (g.dropped) {
    // bomba deixada: parada onde caiu, pavio queimando — explode
    // no fim do pavio OU na hora se Jay/Palito pisarem nela,
    // como mina (Cris, 2026-12-28). Mesma explosão da granada
    // abaixo: raio, dano, caixas, escudo de sólido.
    g.x = g.tx; g.y = g.ty - 8;
  } else {
    g.x = g.sx + (g.tx - g.sx) * k;
    g.y = g.sy + (g.ty - 6 - g.sy) * k - Math.sin(k * Math.PI) * 130;
  }
  // Mina (Cris, 2026-12-28): pisar na bomba deixada detona na
  // hora, sem esperar o pavio. Pisar = pés no mesmo nível da
  // bomba e corpo sobre ela (rolamento conta, é contato com o
  // chão; pular por cima não, os pés passam acima; escada/
  // escalada de caixa também não). Vale p/ ativo e retaguarda
  // correndo por cima — o DANO segue o desenho aprovado (só o
  // herói ativo, como a granada). Bomba recém-deixada sob os
  // pés de alguém detona já: sem período de graça.
  const steppedOn = g.dropped && [s.jay, s.palito].some((h) =>
    !h.climbing && !h.scrapClimb
    && Math.abs(h.feetY - g.ty) <= 4
    && Math.abs(h.x - g.tx) <= 24);
  if (k >= 1 || steppedOn) {
    s.grenades = s.grenades.filter((o) => o !== g);
    s.shake = Math.max(s.shake, 9);
    events.push(g.bomb ? 'bombExplosion' : 'explosion');
    // Bombas/granadas inimigas destroem de uma vez toda caixa de
    // madeira cujo CORPO entra no raio real da explosão (Cris,
    // 2026-12-25). É o mesmo projétil: na ponte ele é a bomba
    // pesada (bomb=true, sem caixas no deck); no ferro-velho, a
    // granada dos capangas. Distância do ponto da explosão ao
    // retângulo da caixa — borda dentro do raio quebra, fora não.
    // Alvos são fotografados antes do dano p/ a queda das de cima
    // não mudar quem estava no raio. Carro/pneu/cobertura comum
    // não entram aqui.
    const blastCrates = s.crates.filter((c) => {
      if (c.hp <= 0) return false;
      const nearestX = Math.max(c.x, Math.min(g.tx, c.x + CRATE_W));
      const nearestY = Math.max(c.y - CRATE_H, Math.min(g.ty, c.y));
      return Math.hypot(g.tx - nearestX, g.ty - nearestY) <= GRENADE_BLAST_RADIUS;
    });
    for (const c of blastCrates) {
      damageCrate(s, c, 2, events, c.x + CRATE_W / 2, c.y - CRATE_H / 2);
    }
    for (const t of s.tires) {
      // granada idem: pneu só desmonta com alguém escondido atrás
      if (t.alive && Math.abs(t.x + TIRE_W / 2 - g.tx) < 130
        && tireGuardsSomeone(s, t, g.sx)) {
        breakTireStack(s, t, g.tx - g.sx, events);
      }
    }
    dust(s, g.tx, g.ty - 8, 26);
    dust(s, g.tx, g.ty - 30, 14, '#6e6252');
    const hero = activeActor(s);
    // raio da explosão conta a altura dos pés: pular sobre a granada
    // (ápice ~154px) sai do raio; no chão, o raio é o mesmo de sempre
    const blast = Math.hypot(hero.x - g.tx, g.ty - hero.feetY);
    // sólido entre a explosão e o herói segura o dano (a caixa/
    // pneu no raio já quebrou/desmontou acima): granada não fere
    // através da caixa sem quebrá-la primeiro
    const blastShield = scrapShield(s, { x: g.tx, y: g.ty - 10 },
      { x: hero.x, y: hero.feetY - 46 }, hero);
    if (hurt && blast < GRENADE_BLAST_RADIUS && !blastShield) {
      hero.invulnT = 0; // explosão ignora a invencibilidade curta de tiro
      // recuo piscando (Cris, 2026-12-28): vale p/ granada jogada e
      // p/ bomba deixada no pulo p/ trás (mesma explosão). Empurrão
      // curto p/ longe do centro; bem no centro, recua p/ trás do
      // olhar. Dano/HP/vidas iguais — se matar, damagePlayer limpa
      // recuo e piscar e o respawn segue como aprovado.
      hero.knockDir = (Math.sign(hero.x - g.tx) || -hero.face) as 1 | -1;
      hero.knockT = GRENADE_KNOCK_T;
      hero.knockDur = GRENADE_KNOCK_T;
      hero.knockSpeed = GRENADE_KNOCK_SPEED;
      hero.blinkT = GRENADE_BLINK_T;
      hero.rollT = 0; hero.climbing = false;
      damagePlayer(s, GRENADE_DAMAGE, events, hero);
      say(s, hero.kind === 'jay' ? 'Palito' : 'Jay', 'Eu falei pra sair daí!', 2);
    }
  }
  }
}


// Fogo de cobertura SÓ da cena final (Cris, 2026-12-24): Jay e
// Palito atrás do Prata atiram p/ a retaguarda enquanto o Dente
// surge, fala e se aproxima. Aqui — e só aqui — os tiros são
// pausados, gastam a munição real com que chegaram e a recarga
// aparece com folha/som aprovados ao esvaziar. Na gameplay geral
// o companheiro automático também gasta munição real desde
// 2026-12-25, mas em cadência/volume próprios da retaguarda.
function updateFinalCoverFire(
  s: Fase3State, dt: number, events: Fase3Event[],
  firing: boolean, jayArrived: boolean, palitoArrived: boolean,
): void {
  const sc = s.denteScene;
  if (!sc) return;
  const jay = s.jay;
  const palito = s.palito;

  // Ciclos da arma pegável e recargas avançam na cena; ao terminar
  // uma recarga, um respiro curto antes do próximo tiro.
  jay.shotgunT = Math.max(0, (jay.shotgunT ?? 0) - dt);
  if ((jay.smgBurstLeft ?? 0) > 0) updateJaySmgBurst(s, dt, events, jay);
  else jay.smgT = Math.max(0, (jay.smgT ?? 0) - dt);
  const jayWasReloading = (jay.reloadT ?? 0) > 0;
  const palitoWasReloading = (palito.reloadT ?? 0) > 0;
  tickHeroReload(s, jay, dt);
  tickHeroReload(s, palito, dt);
  if (jayWasReloading && (jay.reloadT ?? 0) <= 0) sc.jayShotT = Math.max(sc.jayShotT, 0.25);
  if (palitoWasReloading && (palito.reloadT ?? 0) <= 0) sc.palitoShotT = Math.max(sc.palitoShotT, 0.4);
  if (!firing) return;

  if (jayArrived) {
    jay.pose = 'aim'; jay.face = -1;
    if ((jay.reloadT ?? 0) <= 0) {
      const withShotgun = (jay.shotgun ?? 0) > 0;
      const withSmg = !withShotgun && (jay.smg ?? 0) > 0;
      const pickupCycle = (jay.shotgunT ?? 0) > 0 || (jay.smgT ?? 0) > 0
        || (jay.smgBurstLeft ?? 0) > 0;
      if (!withShotgun && !withSmg && !pickupCycle && (jay.mag ?? 0) <= 0) {
        if (!startHeroReload(s, events, jay, true) && !sc.jayDryDone) {
          sc.jayDryDone = true;
          events.push('empty'); // sem munição total: um clique seco e para
        }
      } else {
        sc.jayShotT -= dt;
        if (sc.jayShotT <= 0 && !pickupCycle) {
          const m = muzzleOf(jay);
          if (withShotgun) {
            jay.shotgun = (jay.shotgun ?? 0) - 1;
            jay.shotgunT = JAY_SHOTGUN_COOLDOWN;
            sc.jayShotT = FINAL_JAY_SHOT_INTERVAL;
            jay.muzzle = 110;
            events.push('finalShotgunShot');
            jayBullet(s, jay, -1, 0.06, true, true, false, undefined, undefined, true);
          } else if (withSmg) {
            jay.smg = (jay.smg ?? 0) - 1;
            jay.smgT = JAY_SMG_COOLDOWN;
            sc.jayShotT = FINAL_JAY_SHOT_INTERVAL;
            jay.smgBurstLeft = SMG_BURST_SHOTS - 1;
            jay.smgBurstT = SMG_BURST_INTERVAL;
            s.jaySmgBurstSeq += 1;
            jay.smgBurstId = s.jaySmgBurstSeq;
            jay.smgBurstIndex = 1;
            jay.smgBurstFinal = true;
            s.jaySmgBursts[jay.smgBurstId] = { first: -1, second: -1 };
            jay.smgBurstVx = -1; jay.smgBurstVy = 0.06;
            jay.smgBurstLow = false; jay.smgBurstDiag = false;
            jay.smgBurstUp = false; jay.smgBurstAir = false;
            jay.muzzle = 90;
            events.push('finalSmgShot');
            jayBullet(s, jay, -1, 0.06, false, false, true,
              { low: false, diag: false, up: false, air: false },
              { burstId: jay.smgBurstId, index: 0 }, true);
          } else if ((jay.mag ?? 0) > 0) {
            jay.mag = (jay.mag ?? 0) - 1;
            sc.jayShotT = FINAL_JAY_SHOT_INTERVAL;
            jay.muzzle = 90;
            events.push('finalJayShot');
            s.bullets.push({
              x: m.x, y: m.y, tx: m.x - 10000, ty: m.y, speed: 950,
              from: 'jay', enemyId: -1, hitPlayer: false,
              manual: true, companion: true, vx: -950, vy: 55, ox: jay.x,
            });
          }
        }
      }
    }
  }

  if (palitoArrived) {
    palito.pose = 'prone'; palito.face = -1;
    if ((palito.reloadT ?? 0) <= 0) {
      if ((palito.mag ?? 0) <= 0) {
        if (!startHeroReload(s, events, palito, true) && !sc.palitoDryDone) {
          sc.palitoDryDone = true;
          events.push('empty'); // sem cartucho: um clique seco e para
        }
      } else {
        sc.palitoShotT -= dt;
        if (sc.palitoShotT <= 0) {
          palito.mag = (palito.mag ?? 0) - 1;
          sc.palitoShotT = FINAL_PALITO_SHOT_INTERVAL;
          palito.muzzle = 90;
          events.push('finalPalitoShot');
          const m = muzzleOf(palito);
          fireBullet(s, 'palito', m.x, m.y, palito.x - 780, GROUND_Y - 112,
            -1, false, { companion: true });
        }
      }
    }
  }
}

// Cena automática do Dente (coreografia do Cris, 2026-12-21): sai o
// controle do jogador e a cena tem dono único até a fuga. Linha do
// tempo nomeada, ordem causal legível:
//  1. 'retaguarda' — tiros entram pela esquerda (inimigos sem
//     aparecer), balão avisa ANTES, Jay se volta e recua atirando
//     para trás, Palito deitado cobre a retaguarda (livro: "Eco,
//     cobre a retaguarda!"). O Prata fica na arena limpa, agachado
//     e VISÍVEL, tremendo — nunca toma a frente (Cris, 2026-12-21:
//     nenhum obstáculo na frente dele na cena).
//  2. 'dente-surge' — com Jay/Palito ocupados à esquerda, o Dente
//     emerge de trás da pilastra à direita e dá uns 3 passos.
//  3. 'provoca1'/'provoca2' — só Prata × Dente: ele PARA depois
//     dos 3 passos e fala as frases da provocação PARADO (Cris,
//     2026-12-22: 'falar as frases dele parado'); Jay segue
//     atirando p/ trás.
//  4. 'avanca' — terminou de falar, ele volta a andar lentamente
//     em direção ao Prata e, assim que começa a andar de novo, o
//     Prata já aponta a arma, mirando tremendo durante a
//     aproximação inteira — e aparece a BARRA DE PRECISÃO (Cris,
//     2026-12-22, tipo a do arremesso no basquete): ponto rolando
//     pra lá e pra cá, zona-alvo no meio, ponto acelerando
//     conforme o Dente se aproxima. Apertar o botão de atirar
//     (C/clique no PC, ATIRAR no celular, □ no controle; Espaço/✕
//     também valem p/ não punir reflexo) com o ponto no alvo:
//     'tiro' — UM tiro seco (o único dele na fase), bala acerta
//     antes da queda, fogo da retaguarda para. Fora do alvo ele
//     atira e ERRA; não apertar até o Dente chegar perto idem:
//     'falha' — o Dente levanta a pistola, atira, o Prata cai
//     atingido e volta pro MEIO da fase (trecho 11).
// Chegadas gateadas por posição, não só por relógio: quem foi
// deixado atrás alcança a marca a pé, sem teleporte nem corte.
function updateDente(s: Fase3State, input: Fase3Input, dtRaw: number, events: Fase3Event[]): void {
  const dt = dtRaw; // cena no tempo nominal; Espaço/C não aceleram
  const sc = s.denteScene;
  if (!sc) { setupDente(s); return; }
  sc.t += dt;
  if (sc.impactT >= 0) sc.impactT += dt; // paralizada do impacto no Dente
  const prata = s.prata;
  const dente = s.dente;
  // o tiro do Prata cala o beco; na falha, o beco cala quando o
  // Prata cai (o fogo de cobertura para junto)
  const firing = sc.phase !== 'tiro' && !(sc.phase === 'falha' && sc.hitT >= 0);
  // botão de atirar da barra: C/clique (PC), ATIRAR (celular,
  // chega como C), □ (controle, idem) — e Espaço/✕/Enter também
  // valem, p/ não punir o reflexo de quem aperta o outro botão
  const fireHeld = !!input.keys.c || !!input.keys.space
    || !!input.aimFire || input.confirm;
  const fireEdge = fireHeld && !sc.prevFire;
  sc.prevFire = fireHeld;

  // Tiros da retaguarda: entram pela borda esquerda e batem na
  // cobertura do Palito — ameaça legível sem inimigo em cena e sem
  // dano a ninguém (a cena não pune o jogador).
  if (firing) {
    sc.rearT -= dt;
    if (sc.rearT <= 0) {
      sc.rearT = 0.38 + rng(s) * 0.35;
      events.push('enemyPistolShot');
      fireBullet(s, 'enemy',
        Math.min(s.camera.x - 30, sc.palitoMark - 430), GROUND_Y - 92 + rng(s) * 26,
        sc.palitoMark - 62, GROUND_Y - 46 + rng(s) * 18);
    }
  }

  // Jay: assenta do pulo/rolamento com física, recua p/ a marca da
  // retaguarda e fica atirando p/ a esquerda, distraída do Dente.
  const jay = s.jay;
  let jayArrived = Math.abs(jay.x - sc.jayMark) < 4 && jay.feetY >= GROUND_Y;
  if ((jay.rollT ?? 0) > 0) {
    jay.rollT = Math.max(0, (jay.rollT ?? 0) - dt);
    jay.rollSpeed = (jay.rollSpeed ?? JAY_ROLL_SPEED) * Math.pow(0.97, dt * 60);
    jay.x += (jay.rollDir ?? 1) * (jay.rollSpeed ?? JAY_ROLL_SPEED) * dt;
    jay.pose = 'roll'; jay.anim += dt * 30;
    if (jay.rollT <= 0) jay.pose = 'crouch';
  } else if (jay.feetY < GROUND_Y) {
    jay.vy = Math.min(18 * 60, (jay.vy ?? 0) + JAY_GRAVITY * dt);
    jay.feetY = Math.min(GROUND_Y, jay.feetY + (jay.vy ?? 0) * dt);
    jay.pose = 'jump';
    if (jay.feetY >= GROUND_Y) { jay.vy = 0; jay.pose = 'crouch'; }
  } else if (sc.phase === 'retaguarda' && sc.t < 0.55) {
    jay.pose = 'aimCrouch'; jay.face = 1; // ainda de frente: o balão vem antes da virada
  } else if (!jayArrived) {
    // alcance proporcional à distância: quem ficou p/ trás no mundo
    // 4x chega em segundos, desacelerando ao entrar no enquadramento
    const dist = Math.abs(sc.jayMark - jay.x);
    jayArrived = moveToward(jay, sc.jayMark, Math.min(6000, Math.max(300, dist * 0.8)), dt);
    if (jayArrived) { jay.pose = 'aim'; jay.face = -1; }
  } else {
    jay.pose = 'aim'; jay.face = -1;
  }
  // 'chegou' p/ a cena = na marca E já de costas atirando p/ trás:
  // vindo de longe ela pode cruzar a marca ainda correndo de frente,
  // e o Dente só pode aparecer depois que ela virou (Cris, 2026-12-21)
  jayArrived = Math.abs(jay.x - sc.jayMark) < 4 && jay.feetY >= GROUND_Y
    && (jay.rollT ?? 0) <= 0 && jay.face === -1 && jay.pose === 'aim';

  // Palito: alcança a marca a pé (correndo mais se ficou longe) e
  // deita mirando p/ a retaguarda, no papel dele do livro.
  const palito = s.palito;
  let palitoArrived = Math.abs(palito.x - sc.palitoMark) < 4;
  if (sc.phase === 'retaguarda' && sc.t < 0.35 && !palitoArrived) {
    palito.pose = 'prone'; palito.face = 1;
  } else if (!palitoArrived) {
    const dist = Math.abs(sc.palitoMark - palito.x);
    palitoArrived = moveToward(palito, sc.palitoMark,
      Math.min(6000, Math.max(210, dist * 0.8)), dt);
    if (palitoArrived) { palito.pose = 'prone'; palito.face = -1; }
  } else {
    palito.pose = 'prone'; palito.face = -1;
  }
  palitoArrived = Math.abs(palito.x - sc.palitoMark) < 4 && palito.face === -1 && palito.pose === 'prone';

  // Fogo de cobertura p/ a esquerda, atrás do Prata: pausado,
  // contando munição real e recarregando visível só nesta cena.
  updateFinalCoverFire(s, dt, events, firing, jayArrived, palitoArrived);

  // Prata: agachado tremendo na arena limpa, visível a cena inteira.
  // Só se ajeita p/ a marca depois que a Jay já recuou p/ trás dele —
  // ele nunca avança p/ a frente dela nem cruza o caminho dela.
  prata.face = 1;
  if (sc.phase === 'retaguarda' || sc.phase === 'dente-surge'
    || sc.phase === 'provoca0'
    || (sc.phase === 'provoca1' && sc.t < 2.6)) {
    prata.pose = 'crouch';
    prata.anim += dt * 26; // tremor de quem está se escondendo
    // só depois que a Jay já assentou na retaguarda atirando p/ trás
    if (jayArrived && Math.abs(prata.x - sc.prataMark) > 3) {
      prata.x += Math.sign(sc.prataMark - prata.x)
        * Math.min(Math.abs(sc.prataMark - prata.x), 90 * dt);
    }
  } else if (sc.phase === 'avanca' || sc.phase === 'mira' || sc.phase === 'tiro') {
    // Assim que o Dente volta a andar depois de falar, o Prata já
    // aponta a arma (Cris, 2026-12-22) e segue mirando tremendo
    // durante a aproximação inteira; firma quando ele chega perto
    prata.pose = 'aim';
    prata.anim += dt * 30; // mão tremendo (desenho usa o anim)
    if (sc.phase === 'mira') sc.aimT += dt;
    // Folha de mira aprovada (Cris, 2026-12-22): saca hesitante,
    // levanta, mira TREMENDO alternando os quadros 3/4, firma no
    // fim da respiração; no tiro o quadro do recuo e depois abaixa
    prata.aimFrame = sc.phase === 'tiro'
      ? (sc.impactT < DENTE_IMPACT_FREEZE ? 4 : 5) // segura o recuo na paralizada
      : sc.phase === 'mira' ? 3
      : sc.t < 0.45 ? 0
      : sc.t < 0.9 ? 1
      : 2 + (Math.floor((sc.t - 0.9) / 0.18) % 2);
  } else if (sc.phase === 'falha') {
    // folha do Prata atingido manda no desenho (hitFrame); antes
    // do impacto ele fica de arma abaixada, sem reação
    prata.pose = 'stand';
    prata.aimFrame = sc.hitT >= 0 ? undefined : 5;
  } else {
    prata.pose = 'stand'; // levantou na arena limpa, sem sair do lugar
    prata.aimFrame = undefined;
  }

  // Linha do tempo: cada batida espera a chegada de quem ela depende
  if (sc.phase === 'retaguarda') {
    beat(s, 'retaguarda-aviso', 0.15, () =>
      say(s, 'Palito', 'Estão vindo por trás! Jay, cobre a retaguarda!', 2.8));
    if (jayArrived && palitoArrived && sc.t >= 2.4) {
      sc.phase = 'dente-surge'; sc.t = 0;
    }
  } else if (sc.phase === 'dente-surge') {
    // Sai ANDANDO de trás da pilastra e dá uns 3 passos (~72px,
    // já inteiro fora dela) — logo depois já fala (Cris,
    // 2026-12-22: 'dente deve falar as frases logo depois que ele
    // sai da pilastra e dar uns 3 passos'). Ciclo de pernas pela
    // distância andada (1 quadro a cada 16px), de frente p/ o
    // Prata, sem moonwalk nem deslizar
    const arrived = moveToward(dente, sc.denteMark, 58, dt);
    dente.anim = Math.max(0, (DENTE_PILAR_X - dente.x) / 16);
    if (arrived) {
      dente.pose = 'stand'; dente.face = -1; // para p/ falar
      // Fala nova antes das aprovadas (Cris, 2026-12-29): ele
      // sai da pilastra, o Prata gela agachado, e o Dente
      // provoca com a frase do livro ('pede desculpa antes de
      // atirar', dita na troca) — depois vêm as falas finais.
      sc.phase = 'provoca0'; sc.t = 0;
      const voices = input.characterVoices !== false;
      say(s, 'Dente', 'Tá surpreso? Seus amigos tão ocupados agora. Só você e eu… e você tem cara de quem pede desculpa antes de atirar.',
        voices ? DENTE_VOICE0_HOLD : 5.5);
      if (voices) events.push('denteVoice0');
    }
  } else if (sc.phase === 'provoca0' || sc.phase === 'provoca1' || sc.phase === 'provoca2') {
    // PARADO falando (Cris, 2026-12-22: 'ele deve sair da
    // pilastra, dar uns 3 passos e falar as frases dele parado.
    // depois que ele falar que ele vem andando lentamente')
    dente.pose = 'stand'; dente.face = -1;
    if (sc.phase === 'provoca0'
      && sc.t >= (input.characterVoices !== false ? DENTE_VOICE0_HOLD : 5.5)) {
      sc.phase = 'provoca1'; sc.t = 0;
      say(s, 'Dente', 'Sabia… Sabia que era só pose, garoto.', 3.2);
      if (input.characterVoices !== false) events.push('denteVoice1');
    } else if (sc.phase === 'provoca1' && sc.t >= 3.4) {
      sc.phase = 'provoca2'; sc.t = 0;
      const voices = input.characterVoices !== false;
      say(s, 'Dente', 'Você tem o cheiro da dúvida. Vai, então… me mostra que é igual a nós.',
        voices ? DENTE_VOICE2_HOLD : 4.0);
      if (voices) events.push('denteVoice2');
    } else if (sc.phase === 'provoca2'
      && sc.t >= (input.characterVoices !== false ? DENTE_VOICE2_HOLD : 3.6)) {
      sc.phase = 'avanca'; sc.t = 0;
      comment(s, 'Prata', '(respira… mira no peito…)', 2.4); // pensamento, não fala
    }
  } else if (sc.phase === 'avanca') {
    // Terminou de falar, volta a andar lentamente em direção ao
    // Prata (42px/s, pernas animadas pela distância, de frente
    // sem moonwalk) — e o Prata já aponta a arma desde o primeiro
    // passo (batida do Prata acima). Para a ~165px dele — se o
    // jogador não apertar até lá, o Dente atira primeiro.
    const arrived = moveToward(dente, sc.prataMark + 165, 42, dt);
    dente.anim = Math.max(0, (DENTE_PILAR_X - dente.x) / 16);
    // Barra de precisão (Cris, 2026-12-22; mais lenta a pedido
    // dele em 2026-12-29 p/ ficar mais fácil): ponto rolando pra
    // lá e pra cá sobre a barra, zona-alvo no meio. O ponto
    // acelera (1,05 → 1,9 meias-barras/s) e o alvo estreita um
    // pouco (48 → 36px numa barra de 280px) conforme o Dente se
    // aproxima — a janela de acerto vai de ~0,32s p/ ~0,14s.
    const total = Math.max(1, sc.denteMark - (sc.prataMark + 165));
    const prog = Math.max(0, Math.min(1, 1 - (dente.x - (sc.prataMark + 165)) / total));
    sc.barHalf = 0.17 - 0.04 * prog;
    // O ponto só parte quando a arma já levantou (0,9s, mesmo
    // gate do tiro abaixo): partindo do avanço ele cruzava o
    // alvo aceso em t≈0,58–0,82s, e apertar ali — como o
    // rótulo manda — não fazia nada (auditoria 2026-12-23).
    // Parado na borda esquerda durante saca/levanta, a 1ª
    // passagem acesa já vale.
    if (sc.t >= 0.9) sc.barPos += sc.barDir * (1.05 + 0.85 * prog) * dt;
    if (sc.barPos > 1) { sc.barPos = 2 - sc.barPos; sc.barDir = -1; }
    if (sc.barPos < -1) { sc.barPos = -2 - sc.barPos; sc.barDir = 1; }
    if (fireEdge && sc.t >= 0.9) {
      // apertou com a arma já levantada (quadros de saca/levanta
      // não contam, p/ o aperto da transição não virar erro):
      // o Prata atira NA HORA — no alvo acerta, fora erra
      s.denteShotFired = true;
      s.prataShots += 1;
      prata.pose = 'aim'; prata.face = 1; prata.muzzle = 110;
      prata.aimFrame = 4; // recuo
      events.push('prataShot');
      const m = muzzleOf(prata);
      jay.reloadT = 0; palito.reloadT = 0; jay.reloadAuto = false; palito.reloadAuto = false; // fogo de cobertura cala sem gastar recarga
      if (Math.abs(sc.barPos) <= sc.barHalf) {
        // ponto dentro do alvo: o único tiro dele acerta o Dente
        sc.phase = 'tiro'; sc.t = 0;
        dente.pose = 'stand'; dente.face = -1; // para, surpreso
        fireBullet(s, 'prata', m.x, m.y, dente.x, dente.feetY - 86, -3);
        events.push('silence');
      } else {
        // fora do alvo: a bala passa por cima do Dente e bate
        // atrás dele — e ele responde (folha dele atirando)
        sc.phase = 'falha'; sc.t = 0; sc.failKind = 'miss';
        dente.pose = 'stand'; dente.face = -1;
        fireBullet(s, 'prata', m.x, m.y, dente.x + 300, dente.feetY - 158, -1);
      }
    } else if (arrived) {
      // não apertou a tempo: chegou perto, ele atira primeiro
      jay.reloadT = 0; palito.reloadT = 0; jay.reloadAuto = false; palito.reloadAuto = false;
      s.denteShotFired = true;
      sc.phase = 'falha'; sc.t = 0; sc.failKind = 'timeout';
      dente.pose = 'stand'; dente.face = -1;
    }
  } else if (sc.phase === 'falha') {
    // O Dente levanta a pistola e atira (folha aprovada: baixa →
    // levanta → mira → recuo → abaixa), clarão igual ao da Jay;
    // o Prata cai atingido (folha aprovada) e volta pro MEIO da
    // fase. Errando, ele tem o tempo de reação do susto; no
    // timeout já está perto e levanta mais rápido.
    dente.face = -1;
    const raiseT = sc.failKind === 'miss' ? 0.55 : 0.35;
    dente.shootFrame = sc.hitT >= 0.55 ? 4
      : sc.failShot ? 3
      : sc.t < raiseT * 0.45 ? 0
      : sc.t < raiseT ? 1 : 2;
    if (!sc.failShot && sc.t >= raiseT) {
      sc.failShot = true;
      dente.muzzle = 110;
      // Tiro do Dente com som de pistola DE PERTO, sincronizado ao
      // clarão (Cris, 2026-12-24: 'se dente atirar em prata a arma
      // tambem deve ter som'): antes saía como tiro de capanga
      // distante/abafado, igual ao fundo da cena — agora é o mesmo
      // peso do tiro do Prata no duelo, uma vez só (failShot).
      events.push('denteShot');
      const m = muzzleOf(dente);
      fireBullet(s, 'dente', m.x, m.y, prata.x, prata.feetY - 86, -4);
    }
    if (sc.hitT >= 0) {
      sc.hitT += dt;
      // impacto → cambaleia → caindo → bate no chão → caído
      prata.hitFrame = sc.hitT < 0.22 ? 1
        : sc.hitT < 0.5 ? 2
        : sc.hitT < 0.8 ? 3
        : sc.hitT < 1.1 ? 4 : 5;
      prata.settledT = sc.hitT >= 1.1 ? sc.hitT - 1.1 : undefined;
      if (sc.hitT >= 1.1 && !sc.prataFallSoundDone) {
        // corpo assentou (quadro 5): baque uma vez só, depois do
        // grito do impacto — mesma ordem da queda do Dente
        sc.prataFallSoundDone = true;
        dust(s, prata.x, prata.feetY - 4, 8);
        events.push('prataFall');
      }
      if (sc.hitT >= 2.1) {
        // morreu no duelo: consome 1 vida do grupo e, ao
        // confirmar, volta ao checkpoint do duelo (Cris,
        // 2026-12-23) — tentativas = vidas que restarem
        s.lives = Math.max(0, s.lives - 1);
        s.checkpoint = 'dente-falha';
        s.objective = '';
        onGroupDeath(s);
        events.push('death');
      }
    }
  } else if (sc.phase === 'tiro') {
    // Impacto: Dente ainda de pé/atingido, tela piscando e grito
    // Dor 4 inteiro por DENTE_IMPACT_FREEZE; só então ele cai, o
    // baque entra ao assentar e a fuga começa depois da queda.
    if (sc.impactT >= DENTE_IMPACT_FREEZE) {
      // Acabou a paralizada: ele CAI quadro a quadro (folha
      // dedicada, Cris 2026-12-24) — joelhos cedem, tronco tomba,
      // corpo desce e só então estira no chão. Nada de aparecer
      // já estirado ao fim do freeze.
      const fallT = sc.impactT - DENTE_IMPACT_FREEZE;
      dente.denteHitFrame = undefined;
      dente.denteFallFrame = denteFallFrameAt(fallT);
      dente.settledT = fallT - DENTE_FALL_CONTACT; // só tempo desde o contato; escala constante
      dente.face = -1;
      dente.flash = 0;
      if (fallT >= DENTE_FALL_CONTACT && !sc.fallSoundDone) {
        sc.fallSoundDone = true;
        dust(s, dente.x, dente.feetY - 4, 8);
        events.push('denteFall'); // Corpo caindo 1 só no contato/assentamento
      }
      if (fallT >= DENTE_FALL_DURATION) dente.pose = 'dead';
    }
    if (sc.impactT >= DENTE_IMPACT_FREEZE + DENTE_FALL_DURATION + DENTE_FALL_SETTLE) {
      s.objective = '';
      setAct(s, 'fuga');
      s.silenceT = 0;
    }
  }
}

// Fuga: silêncio de ~2s, depois o trio corre pelo beco e a fase
// termina — o galpão e a libertação ficam só no livro (Cris, 2026-12-19).
function updateFuga(s: Fase3State, dt: number, events: Fase3Event[]): void {
  s.silenceT += dt;
  if (s.silenceT < 2.1) {
    s.prata.pose = 'aim'; // arma abaixando (quadro 6 da folha), respirando
    s.prata.aimFrame = 5;
    // O fogo da retaguarda calou: Jay baixa a arma ainda virada p/
    // trás, estranha o silêncio, se volta e vê o Dente caído de
    // longe — não diz nada (livro). Palito levanta do rifle.
    if (s.silenceT < 0.9) {
      s.jay.pose = 'aim'; s.jay.face = -1;
      s.palito.pose = 'prone'; s.palito.face = -1;
    } else {
      s.jay.pose = 'stand'; s.jay.face = 1;
      s.palito.pose = 'stand'; s.palito.face = 1;
    }
    return;
  }
  s.prata.aimFrame = undefined;
  beat(s, 'fuga-corre', 2.1, () => say(s, 'Jay', 'Corre. Pro beco, agora.', 2.4));
  const doneP = moveToward(s.prata, 8285 + FINAL_OFF, 255, dt);
  moveToward(s.jay, 8235 + FINAL_OFF, 300, dt);
  moveToward(s.palito, 8185 + FINAL_OFF, 240, dt); // Palito é o mais lento, até fugindo
  if (doneP && s.actT > 4) {
    setAct(s, 'fim');
    s.endStats = { shots: s.shotsFired, hits: s.hits, time: s.tiroteioT };
    s.objective = '';
    events.push('finish');
  }
}

// Em que ponto do segmento (0–1) ele entra no retângulo, ou null se
// não cruza (colisão da bala manual da Jay: vale o cruzamento mais
// próximo, p/ a cobertura na frente do corpo parar a bala)
function segRectT(
  x1: number, y1: number, x2: number, y2: number,
  rx: number, ry: number, rw: number, rh: number,
): number | null {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let t0 = 0;
  let t1 = 1;
  const clip = (p: number, q: number): boolean => {
    if (p === 0) return q >= 0;
    const r = q / p;
    if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
    else { if (r < t0) return false; if (r < t1) t1 = r; }
    return true;
  };
  const ok = clip(-dx, x1 - rx) && clip(dx, rx + rw - x1)
    && clip(-dy, y1 - ry) && clip(dy, ry + rh - y1);
  return ok ? t0 : null;
}

// Retícula da Jay (Cris, 2026-12-21): assenta no inimigo mais
// próximo na LINHA DE MIRA — quem a bala dela acertaria primeiro
// naquela direção (frente, diagonal 45°, cima, baixo no ar,
// abaixada) — acompanhando o movimento dele, em vez de flutuar
// no vazio a uma distância fixa. É só o indicador visual: a mira
// continua manual, sem mira automática. Se a cobertura/chão/laje
// bloqueia antes, ou não há ninguém na linha, retorna null e a
// retícula some (não marca protegido atrás de cobertura como
// alvo livre). Mesmas regras de colisão da bala manual da Jay:
// agachado atrás de cobertura protegido, em pé atrás dela exposto,
// cobertura de quem atira não bloqueia o próprio tiro.
export function jayAimTarget(
  s: Fase3State,
): { x: number; y: number; enemyId: number } | null {
  const p = s.jay;
  const m = muzzleOf(p);
  const aim = p.aim ?? 'front';
  const vx = aim === 'up' || aim === 'down' ? 0
    : aim === 'diag' ? p.face * Math.SQRT1_2 : p.face;
  const vy = aim === 'up' ? -1
    : aim === 'down' ? 1
    : aim === 'diag' ? -Math.SQRT1_2 : 0;
  const LEN = 4200; // alcance visual da retícula (a bala não tem limite)
  const ex = m.x + vx * LEN;
  const ey = m.y + vy * LEN;
  let bestT = Infinity;
  let bestEnemy: Enemy | null = null;
  let blocked = false;
  for (const e of s.enemies) {
    if (e.phase === 'dead') continue;
    // capanga de telhado: do chão, a Jay acerta p/ CIMA ou na
    // DIAGONAL se ele estiver DESPROTEGIDO (Cris, 2026-12-21/22:
    // embaixo dele atirando p/ cima ele tem que sofrer dano,
    // mesmo de perto — a beira da laje não esconde o corpo
    // exposto); reto horizontal não acerta lá em cima e
    // protegido atrás da caixa d'água é só do sniper/faca.
    // Pulando ou na laje, acerta como antes.
    // sniper atrás da caixa: retícula só assenta quando ele
    // aparece p/ mirar (escondido, a caixa é a cobertura dele)
    if (e.sniper && !sniperExposed(e)) continue;
    if (e.roof && p.feetY >= GROUND_Y - 2 && aim !== 'diag' && aim !== 'up') continue;
    if (e.roof && (aim === 'diag' || aim === 'up') && coverProtects(s, p.x, e, m.y)) continue;
    // capanga ABAIXADO sem proteção só é alvo do tiro ABAIXADO
    // da Jay (Cris, 2026-12-21): em pé/andando/diagonal a bala
    // passa por cima dele, então a retícula não marca; abaixada
    // ela marca, e pulando a geometria decide
    const jayLow = p.pose === 'crouchShoot' || p.pose === 'crouch';
    const jayAir = p.pose === 'jumpShoot' || p.pose === 'jumpUp' || p.pose === 'jumpDown' || p.pose === 'jump';
    if (e.pose === 'crouch' && !jayLow && !jayAir && !((aim === 'diag' || aim === 'up') && e.roof)) continue;
    if (e.pose === 'crouch' && coverProtects(s, p.x, e, m.y)) continue;
    const r = enemyHitRect(e);
    const t = segRectT(m.x, m.y, ex, ey, r.x, r.y, r.w, r.h);
    if (t !== null && t < bestT) { bestT = t; bestEnemy = e; blocked = false; }
  }
  for (const c of activeCovers(s)) {
    if (c.kind === 'pneuFerro') continue; // tiro dela não acerta pneu: não bloqueia
    if (p.x >= c.x - 10 && p.x <= c.x + c.w + 10) continue; // cobertura dela
    const baseY = c.y ?? GROUND_Y;
    const t = segRectT(m.x, m.y, ex, ey, c.x, baseY - c.h, c.w, c.h);
    if (t === null || t >= bestT) continue;
    // em pé atrás desta cobertura toma tiro: ela não bloqueia
    const standingBehind = s.enemies.some((e) => {
      if (e.phase === 'dead' || e.pose === 'crouch') return false;
      if (Math.abs(e.feetY - baseY) > 3) return false;
      if (e.x < c.x - 10 || e.x > c.x + c.w + 10) return false;
      if (Math.abs(vx) < 0.001) return Math.abs(m.x - e.x) <= 26;
      const k = (e.x - m.x) / (vx * LEN);
      if (k < 0) return false;
      const yAt = m.y + vy * LEN * k;
      return yAt >= e.feetY - 122 && yAt <= e.feetY - 38
        && ((c.h <= 90 && c.kind !== 'caixaMadeira' && c.kind !== 'carro' && c.kind !== 'pneuFerro')
          || yAt < baseY - c.h);
    });
    if (standingBehind) continue;
    bestT = t; bestEnemy = null; blocked = true;
  }
  for (const pl of FASE3_PLATFORMS) {
    if (pl.seg === SNIPER_SEG && bestEnemy?.sniper) continue; // topo da caixa não esconde o sniper exposto
    if (m.y < pl.y) continue; // mesma regra da bala: laje só bloqueia de baixo
    // cima/diagonal p/ capanga desprotegido NA laje: a borda
    // dela não esconde o corpo exposto acima dela
    if ((aim === 'diag' || aim === 'up') && bestEnemy?.roof
      && Math.abs(bestEnemy.feetY - pl.y) < 3) continue;
    const t = segRectT(m.x, m.y, ex, ey, pl.x, pl.y, pl.w, 14);
    if (t !== null && t < bestT) { bestT = t; bestEnemy = null; blocked = true; }
  }
  if (vy > 0) {
    const tGround = (GROUND_Y - m.y) / (vy * LEN);
    if (tGround >= 0 && tGround < bestT) { bestEnemy = null; blocked = true; }
  }
  if (blocked || !bestEnemy) return null;
  const e = bestEnemy;
  // centro do corpo legível (cabeça/tronco), acompanhando o alvo
  const cy = e.feetY - (e.pose === 'prone' ? 34 : e.pose === 'crouch' ? 58 : 72);
  return { x: e.x, y: cy, enemyId: e.id };
}

// Comentário da Jay quando o capanga deixa a arma (Cris,
// 2026-12-25): nada de quarta parede ('ponho pra baixo pra
// pegar') — ela comenta o que ele deixou e quanta munição tem.
// Na primeira vez de cada arma, voz + o que ela faz (12 mata na
// hora; metralhadora atravessa); depois, balão curto sem voz.
function sayWeaponLeft(s: Fase3State, kind: 'shotgun' | 'smg', ammo: number): void {
  if (s.dialogue || s.knife.state === 'flying') return;
  const first = !s.jayPickupVoiceHeard[kind];
  const text = kind === 'shotgun'
    ? `Ele deixou a 12 com ${ammo} bala${ammo > 1 ? 's' : ''}!`
    : `Ele deixou a metralhadora com ${ammo} disparo${ammo > 1 ? 's' : ''}!`;
  say(s, 'Jay', text, first ? 3 : 2);
  if (first) instruct(s, kind === 'shotgun'
    ? '12: mata na hora. ↓ em cima dela para pegar.'
    : 'Metralhadora: um tiro atravessa os inimigos. ↓ em cima dela para pegar.');
}

function hitEnemy(s: Fase3State, e: Enemy, events: Fase3Event[], from: Bullet['from'], kill = false, companion = false, dmg = 1): void {
  if (e.phase === 'dead') return;
  e.hp = kill ? 0 : e.hp - dmg; // rifle do Palito/12 matam na hora; resto tira `dmg`
  e.flash = 150;
  events.push('hit'); // impacto de sempre, inclusive ferido sem morrer
  if (!companion && (from === 'jay' || from === 'palito')) s.hits += 1;
  if (e.hp <= 0) {
    events.push('enemyPain'); // Dor 1 SÓ na morte (Cris, 2026-12-24); mix limita vozes
    e.phase = 'dead';
    e.pose = 'dead';
    dust(s, e.x, e.feetY - 4, 8);
    if (e.sniper && !s.sniperKilled) {
      s.sniperKilled = true;
      // caixa de munição do sniper morto (Cris, 2026-12-22):
      // aparece piscando com mensagem que é munição p/ o Palito
      // — NÃO recarrega na hora; o Palito passando por cima pega
      // e recarrega os 3 cartuchos de 5. Com o sniper no topo da
      // torre (2026-12-23), a caixa CAI NA BASE da torre, no
      // chão do caminho do grupo — nunca presa lá em cima.
      // Respawn na ponte restaura o sniper (Cris, 2026-12-24) e
      // TODA morte dele deixa a caixa de novo (Cris, 2026-12-25):
      // morreu, voltou no checkpoint e matou outra vez, a munição
      // do Palito cai outra vez. Ainda no chão, não duplica.
      if (!s.sniperAmmoBox) {
        s.sniperAmmoBox = { x: TOWER_CX, y: GROUND_Y };
        say(s, 'Palito', 'A caixa dele caiu na base da torre! É pra mim, preciso dela!', 3.2);
      }
    }
    // capanga de PISTOLA pode deixar a munição dele no chão p/ a
    // Jay (+8, sorteio de 65% como aprovado); arma PEGÁVEL (12/
    // metralhadora) só capanga de TELHADO deixa — protegido atrás
    // da proteção ou desprotegido, e inclusive o que desceu p/ a
    // rua perseguindo (roofBorn) — no mesmo sorteio de 50% por
    // morte (Cris, 2026-12-23: 'as armas aleatorias que os
    // capangas deixam só vão ser deixadas pelos capangas dos
    // telhados... seguindo o mesmo esquema'). Capanga de chão de
    // escopeta/submetralhadora morto NÃO deixa arma nem soma na
    // mão dela. Sem sorteio, nenhuma plaquinha nem arma
    // piscando; com sorteio, tudo como aprovado.
    // Cris, 2026-12-25: QUALQUER capanga de 12/metralhadora pode
    // deixar a arma (não só os de telhado), mesmo sorteio de 50%;
    // a compensação é a munição de pistola cair p/ +5.
    const weaponDropRoll = !e.sniper && rng(s) < WEAPON_DROP_CHANCE;
    if (e.weapon === 0 && (s.jay.shotgun ?? 0) > 0 && weaponDropRoll) {
      // Jay já com a 12 em mãos: as balas dele (1 a 3) SOMAM
      // direto na dela, sem drop no chão (Cris, 2026-12-22)
      const gain = 1 + Math.floor(rng(s) * 3);
      s.jay.shotgun = (s.jay.shotgun ?? 0) + gain;
      s.ammoFloats.push({ x: e.x, y: e.feetY - 64, t: 0, label: `+${gain} balas da 12` });
      events.push('weaponPickup');
      sayWeaponLeft(s, 'shotgun', gain);
    } else if (e.weapon === 0 && weaponDropRoll) {
      // capanga de escopeta deixa a 12 piscando p/ a Jay pegar
      // com ↓ em cima dela (Cris, 2026-12-22)
      e.shotgunDrop = true;
      e.dropAmmo = 1 + Math.floor(rng(s) * 3); // 1 a 3 balas, guardadas na arma
      // morto pela faca em voo: o balão de ensino da faca tem
      // prioridade neste instante; o da 12 fica p/ próxima morte
      s.shotgunHintShown = true;
      sayWeaponLeft(s, 'shotgun', e.dropAmmo);
    }
    if (e.weapon === 2 && !e.sniper && (s.jay.smg ?? 0) > 0 && weaponDropRoll) {
      // Jay já com a metralhadora em mãos: os disparos dele (1 a
      // 3) SOMAM direto na dela, sem drop no chão — mesma regra
      // da 12 (Cris, 2026-12-22). O sniper não entra: a
      // recompensa dele é a caixa de munição do Palito.
      const gain = 1 + Math.floor(rng(s) * 3);
      s.jay.smg = (s.jay.smg ?? 0) + gain;
      s.ammoFloats.push({ x: e.x, y: e.feetY - 64, t: 0, label: `+${gain} disparos da metralhadora` });
      events.push('weaponPickup');
      sayWeaponLeft(s, 'smg', gain);
    } else if (e.weapon === 2 && !e.sniper && weaponDropRoll) {
      // capanga de submetralhadora deixa a arma piscando p/ a Jay
      // pegar com ↓ em cima dela (Cris, 2026-12-22)
      e.smgDrop = true;
      e.dropAmmo = 1 + Math.floor(rng(s) * 3); // 1 a 3 disparos, guardados na arma
      s.smgHintShown = true;
      sayWeaponLeft(s, 'smg', e.dropAmmo);
    }
    if (e.weapon === 1 && rng(s) < AMMO_DROP_CHANCE) {
      e.ammoDrop = true;
      if (!s.ammoHintShown && !s.dialogue) {
        s.ammoHintShown = true;
        say(s, 'Jay', 'A munição dele serve pra mim!', 2.4); instruct(s, 'Passe por cima da munição para pegar (+5).');
      }
    }
  } else if (e.bridge && e.feetY >= GROUND_Y - 0.5) {
    // ponte: tomou tiro, sai da linha — pula p/ longe do herói
    // ativo ou abaixa e volta atirando (IA agressiva, sem travar)
    e.burstLeft = 0; e.closeDiagBurst = false;
    const hero = activeActor(s);
    if ((e.jumpCd ?? 0) <= 0 && rng(s) < 0.55) bridgeJump(s, e, hero, true);
    else {
      e.bridgeState = 'crouch';
      e.bridgeT = 0.5 + rng(s) * 0.3;
      e.phase = 'hide';
      e.pose = 'crouch';
    }
  } else if (e.phase === 'aim' && e.pose !== 'jumpDown') {
    // recua para a cobertura ao ser atingido — menos no pulo
    // lateral da laje: tomar tiro no ar não congela o pulo no
    // ápice (a física do pulo segue até pousar na laje)
    e.phase = 'hide';
    e.timer = 1.6;
    e.pose = 'crouch';
    e.burstLeft = 0; e.closeDiagBurst = false; // rajada cortada no meio
  }
}

function updateBullets(s: Fase3State, dt: number, events: Fase3Event[]): void {
  const done: Bullet[] = [];
  for (const b of s.bullets) {
    if (b.manual) {
      // bala da Jay: reta na direção mirada, SEM limite de alcance;
      // colide com o primeiro capanga/cobertura/chão que cruzar
      let step = b.speed * dt;
      // bala da retaguarda expira ao passar do alvo/880px: nada de
      // sobra de trajetória acertando quem está à frente do ativo
      if (b.rearAuto) {
        const remaining = Math.max(0, (b.companionMaxDist ?? 880)
          - (b.companionTravel ?? 0));
        step = Math.min(step, remaining);
      }
      const nx = b.x + ((b.vx ?? 0) / b.speed) * step;
      const ny = b.y + ((b.vy ?? 0) / b.speed) * step;
      // vale o cruzamento mais próximo no caminho: cobertura na
      // frente do corpo para a bala, mesmo se um mesmo quadro de
      // 15,8px cruzar a quina do muro e o retângulo do capanga
      let bestT = Infinity;
      let bestEnemy: Enemy | null = null;
      let hitCover = false;
      let hitCoverObj: Cover | null = null;
      const piercedCrates: { crate: Fase3Crate; t: number }[] = []; // rifle quebra cada caixa cruzada
      let piercedTire: Fase3TireStack | null = null; // idem desmontando os pneus
      let piercedCar = false;
      for (const e of s.enemies) {
        if (e.phase === 'dead') continue;
        if (b.rearAuto && e.id !== b.companionTargetId) continue;
        // Metralhadora da Jay, balas 4–6 (Cris, 2026-12-23):
        // ATRAVESSAM o corpo do primeiro inimigo que tomou o
        // dano das 3 primeiras — a bala segue visível p/ o de
        // trás na mesma linha. Cobertura continua bloqueando.
        if (b.smgIndex !== undefined && b.smgIndex >= 3
          && s.jaySmgBursts[b.smgBurstId ?? -1]?.first === e.id) {
          if (!b.smgPierceFx) {
            const r0 = enemyHitRect(e);
            if (segRectT(b.x, b.y, nx, ny, r0.x, r0.y, r0.w, r0.h) !== null) {
              b.smgPierceFx = true;
              e.flash = Math.max(e.flash, 90);
              dust(s, e.x, b.y, 3, '#c9a0a0');
            }
          }
          continue;
        }
        // Capanga na parte alta das casas (Cris, 2026-12-21/22):
        // tiro RETO horizontal da Jay do chão não acerta lá em
        // cima e o protegido atrás da caixa d'água é só do
        // sniper do Palito/faca em arco; mas o tiro p/ CIMA ou
        // na DIAGONAL acerta o DESPROTEGIDO na laje — se não tá
        // protegido, o tiro pega, mesmo com ela colada embaixo
        // da casa. Jay pulando ou na laje acerta como antes.
        // Vale o nível no DISPARO.
        if (b.from === 'jay' && e.sniper && !sniperExposed(e)) continue;
        if (b.from === 'jay' && e.roof && !b.airShot
          && (b.oy ?? GROUND_Y) > e.feetY + 40
          && !((b.diagShot || b.upShot) && !coverProtects(s, b.ox ?? b.x, e, b.oy ?? b.y))) continue;
        // Agachado atrás da cobertura está protegido da bala da
        // JAY (mesma regra do tiro inimigo, inclusive cobertura
        // baixa). O rifle do PALITO atravessa cobertura (Cris,
        // 2026-12-21: 'os bloqueios não devem funcionar com o
        // sniper dele') — abaixado atrás de pneus/mureta/bloco/
        // pneus/mureta larga morre na hora se a mira estiver
        // nele, cabeça ou corpo. Continua precisando mirar no
        // capanga: o retângulo dele decide, sem acerto ao lado.
        if (b.from !== 'palito' && e.pose === 'crouch' && coverProtects(s, b.ox ?? b.x, e, b.y)) {
          continue;
        }
        // Capanga ABAIXADO sem proteção só cai p/ o tiro ABAIXADO
        // da Jay (Cris, 2026-12-21): em pé, andando ou diagonal a
        // bala dela passa por cima dele. Exceções: ela abaixada
        // (lowShot), ela pulando atirando p/ baixo (airShot, a
        // geometria decide), o sniper do Palito e o companheiro
        // automático matando o flanqueador atrás.
        if (b.from === 'jay' && !b.companion && e.pose === 'crouch'
          && !b.lowShot && !b.airShot && !((b.diagShot || b.upShot) && e.roof)
          // um caixote só: o rosto abaixado fica na linha da arma
          // em pé dela — esse tiro pega (Cris, 2026-12-23)
          && !faceExposedBehindSingleCrate(s, e, b.ox ?? b.x)) continue;
        const r = enemyHitRect(e);
        const t = segRectT(b.x, b.y, nx, ny, r.x, r.y, r.w, r.h);
        if (t !== null && t < bestT) { bestT = t; bestEnemy = e; hitCover = false; }
      }
      for (const c of activeCovers(s)) {
        // pneu da Fase 1 é esconderijo: tiro do jogador NÃO acerta
        // (Cris, 2026-12-23) — passa direto, sem desmontar
        if (c.kind === 'pneuFerro') continue;
        // cobertura NÃO bloqueia o sniper do Palito (atravessa) — mas
        // o caixa que o rifle atravessa QUEBRA (1 tiro dele), e a
        // carro só faísca; p/ a Jay, a cobertura de quem atira não
        // bloqueia o tiro
        // cobertura de quem atira não bloqueia: boca da arma dentro
        // do vão dela e na altura dela (atrás da pilha, o tiro
        // abaixado sai por cima do caixa de baixo sem bater nele;
        // atrás da carro idem)
        if (c.kind !== 'caixaMadeira' && c.kind !== 'carro'
          && (b.ox ?? 0) >= c.x - 10 && (b.ox ?? 0) <= c.x + c.w + 10) continue;
        if (b.from === 'palito') {
          const baseYp = c.y ?? GROUND_Y;
          const pt = segRectT(b.x, b.y, nx, ny, c.x, baseYp - c.h, c.w, c.h);
          if (pt !== null) {
            if (c.crateId !== undefined) {
              const crate = s.crates.find((o) => o.id === c.crateId);
              if (crate && !(b.piercedCrateIds ?? []).includes(crate.id)) {
                piercedCrates.push({ crate, t: pt });
              }
            } else if (c.tireId !== undefined && !piercedTire) {
              piercedTire = s.tires.find((o) => o.id === c.tireId) ?? null;
            } else if (c.kind === 'carro') piercedCar = true;
          }
          continue;
        }
        const baseY = c.y ?? GROUND_Y;
        const t = segRectT(b.x, b.y, nx, ny, c.x, baseY - c.h, c.w, c.h);
        if (t === null || t >= bestT) continue;
        // EM PÉ atrás da cobertura toma tiro (Cris, 2026-12-21): com
        // o topo a ≤72px a bala horizontal da Jay (77–84px) já passa
        // por cima; esta exceção cobre o tiro abaixado/diagonal cuja
        // trajetória acerta o corpo exposto. Se a trajetória
        // acerta o corpo de quem está EM PÉ atrás DESTA cobertura,
        // ela não para nela. Agachado atrás segue protegido, e
        // quem está AO LADO (fora do vão) não ganha acerto fantasma
        // pela quina: o centro dele tem que estar dentro do vão.
        const standingBehind = s.enemies.some((e) => {
          if (e.phase === 'dead' || e.pose === 'crouch') return false;
          if (Math.abs(e.feetY - baseY) > 3) return false;
          if (e.x < c.x - 10 || e.x > c.x + c.w + 10) return false;
          const vx = nx - b.x;
          if (Math.abs(vx) < 0.001) return Math.abs(b.x - e.x) <= 26;
          const k = (e.x - b.x) / vx;
          if (k < 0) return false;
          const yAt = b.y + (ny - b.y) * k;
          return yAt >= e.feetY - 122 && yAt <= e.feetY - 38
            && ((c.h <= 90 && c.kind !== 'caixaMadeira' && c.kind !== 'carro' && c.kind !== 'pneuFerro')
          || yAt < baseY - c.h);
        });
        if (standingBehind) continue;
        // rosto exposto atrás de UM caixote: a caixa não consome
        // o tiro que vai no rosto dele (Cris, 2026-12-23)
        if (c.kind === 'caixaMadeira'
          && s.enemies.some((e) => e.phase !== 'dead'
            && faceExposedBehindSingleCrate(s, e, b.ox ?? b.x)
            && Math.abs(e.x - (c.x + c.w / 2)) < 130)) continue;
        bestT = t; bestEnemy = null; hitCover = true; hitCoverObj = c;
      }
      // laje do telhado bloqueia tiro de baixo p/ cima (quem atira
      // de cima dela não é bloqueado pela própria laje) — menos o
      // sniper do Palito: capanga de telhado só ele acerta do
      // chão (Cris, 2026-12-21), e a borda da laje é cobertura
      // como outra qualquer p/ o rifle dele
      for (const pl of FASE3_PLATFORMS) {
        if (b.from === 'palito') break;
        // topo da caixa da torre não consome o tiro no sniper exposto
        if (pl.seg === SNIPER_SEG && (b.diagShot || b.upShot)
          && s.enemies.some((e) => e.sniper && sniperExposed(e))) continue;
        if (b.y < pl.y) continue;
        // cima/diagonal da Jay p/ desprotegido na laje: a
        // trajetória cruza o plano da laje antes do corpo
        // exposto acima dela — a borda não pode consumir esse
        // tiro (Cris, 2026-12-22: embaixo atirando p/ cima, ele
        // sofre dano mesmo de perto)
        if ((b.diagShot || b.upShot) && s.enemies.some((e) => e.phase !== 'dead' && e.roof
          && e.feetY <= pl.y + 3
          && !coverProtects(s, b.ox ?? b.x, e, b.oy ?? b.y)
          && segRectT(b.x, b.y, b.x + (b.vx ?? 0) * 4, b.y + (b.vy ?? 0) * 4,
            e.x - 26, e.feetY - (e.pose === 'crouch' ? 88 : 118), 52,
            e.pose === 'crouch' ? 88 : 118) !== null)) continue;
        const t = segRectT(b.x, b.y, nx, ny, pl.x, pl.y, pl.w, 14);
        if (t !== null && t < bestT) { bestT = t; bestEnemy = null; hitCover = true; }
      }
      let consumed = false;
      if (bestEnemy) {
        if (b.smgIndex !== undefined) {
          // Dano dividido da metralhadora (Cris, 2026-12-23):
          // balas 1–3 tiram 1 dano NO TOTAL do primeiro inimigo;
          // balas 4–6 tiram 1 dano NO TOTAL do próximo atrás.
          // Capanga aguenta 2: nenhum morre só com a rajada, salvo
          // quem já estava com 1 de vida. Bala repetida no mesmo
          // corpo só pisca — não soma dano.
          const rec = s.jaySmgBursts[b.smgBurstId ?? -1]
            ?? (s.jaySmgBursts[b.smgBurstId ?? -1] = { first: -1, second: -1 });
          if (b.smgIndex < 3 && rec.first === -1) {
            rec.first = bestEnemy.id;
            hitEnemy(s, bestEnemy, events, b.from, false, !!b.companion, 1);
          } else if (b.smgIndex >= 3 && rec.second === -1
            && bestEnemy.id !== rec.first) {
            rec.second = bestEnemy.id;
            hitEnemy(s, bestEnemy, events, b.from, false, !!b.companion, 1);
          } else {
            bestEnemy.flash = Math.max(bestEnemy.flash, 90);
            dust(s, nx, ny, 2, '#c9a0a0');
          }
        } else {
          hitEnemy(s, bestEnemy, events, b.from, !!b.kill, !!b.companion);
        }
        consumed = true;
      } else if (hitCover) {
        // ferro-velho: tiro da Jay no caixa racha/quebra (pistola
        // 1 de dano = 2 tiros; 12 quebra num só; metralhadora erode
        // meia unidade por bala da rajada); na carro, só faísca
        if (hitCoverObj?.crateId !== undefined && !b.companion) {
          // Jay automática não atira sem linha livre e o fogo da
          // cena final não quebra caixa; exceção nova é só o rifle
          // do Palito automático, tratado no piercedCrates acima
          const crate = s.crates.find((o) => o.id === hitCoverObj!.crateId);
          if (crate) {
            damageCrate(s, crate,
              b.shotgun ? 2 : b.smgIndex !== undefined ? 0.5 : 1,
              events, b.x + (nx - b.x) * bestT, b.y + (ny - b.y) * bestT);
          }
        } else if (hitCoverObj?.tireId !== undefined) {
          const stack = s.tires.find((o) => o.id === hitCoverObj!.tireId);
          if (stack) breakTireStack(s, stack, b.vx ?? 1, events);
        } else if (hitCoverObj?.kind === 'carro') {
          dust(s, nx, ny, 5, '#ffd9a0');
          events.push('carHit');
        } else {
          dust(s, nx, ny, 4, '#c9b896');
        }
        consumed = true;
      }
      // Rifle potente (Cris, 2026-12-25): controlado OU automático,
      // cada caixa de madeira que a trajetória realmente cruza
      // quebra de uma vez só e a bala continua até o inimigo atrás.
      // Caixa além do corpo acertado neste quadro não quebra.
      for (const pc of piercedCrates) {
        if (bestEnemy && pc.t > bestT) continue;
        b.piercedCrateIds = [...(b.piercedCrateIds ?? []), pc.crate.id];
        damageCrate(s, pc.crate, 2, events,
          b.x + (nx - b.x) * pc.t, b.y + (ny - b.y) * pc.t);
      }
      if (piercedTire) breakTireStack(s, piercedTire, b.vx ?? 1, events);
      else if (piercedCar && !bestEnemy) events.push('carHit');
      b.x = nx; b.y = ny;
      if (b.rearAuto) {
        b.companionTravel = (b.companionTravel ?? 0) + step;
        if (b.companionTravel >= (b.companionMaxDist ?? 880) - 0.001) consumed = true;
      }
      if (consumed || b.y >= GROUND_Y || b.y < -80
        || b.x < 0 || b.x > WORLD_MAX + 200) {
        if (!consumed && b.y >= GROUND_Y) dust(s, b.x, GROUND_Y - 2, 3, '#c9b896');
        done.push(b);
      }
      continue;
    }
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
  if (b.enemyId === -3) {
    // O tiro acerta e a cena paralisa: Dente continua de pé com o
    // meio sorriso, tela piscando, grito Dor 4 inteiro; a queda e
    // o baque vêm depois, em updateDente (Cris, 2026-12-24).
    if (s.denteScene && s.denteScene.impactT >= 0) return; // sem repetir
    if (s.denteScene) s.denteScene.impactT = 0;
    s.dente.pose = 'stand';
    s.dente.face = -1;
    s.dente.denteHitFrame = 0;
    s.dente.flash = 160;
    events.push('dentePain'); // Dor 4 só na morte dele, inteiro
    return;
  }
  if (b.enemyId === -4) {
    // o tiro do Dente no Prata (falha da barra de precisão):
    // impacto no peito e a queda começa (folha aprovada)
    s.prata.flash = 160;
    s.prata.hitFrame = 1;
    if (s.denteScene && s.denteScene.hitT < 0) {
      s.denteScene.hitT = 0;
      // Grito do Prata atingido = EXATAMENTE o grito de quando ele
      // cai no bueiro na Fase 1 (Cris, 2026-12-24): mesmo asset
      // /sounds/grito_buraco.mp3 via playGritoBuraco, sem Dor 1/4
      // nem síntese nova. Uma vez só, no impacto.
      events.push('prataScream');
    }
    dust(s, s.prata.x, s.prata.feetY - 4, 8);
    events.push('playerHit');
    return;
  }
  if (b.enemyId >= 0) {
    const e = s.enemies.find((en) => en.id === b.enemyId);
    if (e) hitEnemy(s, e, events, b.from);
    return;
  }
  if (b.hitPlayer) {
    // A probabilidade foi decidida no disparo; aqui só a reação do
    // alvo durante o voo (~0,3–0,7s) pode salvar: trocou de herói
    // (o dano não cai em quem acabou de entrar, longe dali), abaixou
    // atrás da cobertura do lado do atirador, começou a rolar, pulou
    // sobre a linha da bala ou saiu do ponto de impacto estando
    // parado no disparo. Quem já corria/rolava/pulava no disparo e
    // continuou fere como sempre (a chance menor já foi aplicada e a
    // mira acompanhou o movimento) — dificuldade inalterada. Tiro que
    // era erro (mirado na cobertura) nunca passa por aqui.
    const hero = b.hero === 'palito' ? s.palito
      : b.hero === 'jay' ? s.jay : activeActor(s);
    // BARREIRA na chegada (Cris, 2026-12-23): qualquer tiro
    // inimigo — pistola, escopeta, cada bala da rajada, ponte,
    // flanco, telhado p/ baixo, descendente, sniper — com caixa/
    // pneu/carro no caminho entre o atirador e o ponto de impacto
    // bate NO SÓLIDO primeiro e não fere quem está atrás, mesmo
    // se ele se moveu p/ trás da caixa durante o voo ou o atirador
    // estava colado nela. Rosto exposto atrás de UM caixote segue
    // valendo: a linha p/ o rosto passa por cima da caixa.
    const arrivalShield = b.fromX !== undefined
      ? scrapShield(s, { x: b.fromX, y: b.oy ?? b.ty }, { x: b.tx, y: b.ty }, hero)
      : null;
    if (arrivalShield) {
      if (arrivalShield.sol.crateId !== undefined) {
        const crate = s.crates.find((o) => o.id === arrivalShield.sol.crateId);
        // caixa do lado do ATIRADOR no ferro-velho é a proteção
        // dele: a bala dele não a quebra (Cris, 2026-12-24)
        const ownCrate = !!crate && b.fromX !== undefined
          && crate.x >= SCRAP_X0 && crate.x <= SCRAP_X1
          && crate.x === ownCoverX0(s, b.fromX, hero.x);
        if (crate && !ownCrate) damageCrate(s, crate, b.sniperShot ? 2 : b.burst ? 0.5 : 1,
          events, arrivalShield.x, arrivalShield.y);
      } else if (arrivalShield.sol.tireId !== undefined) {
        const stack = s.tires.find((o) => o.id === arrivalShield.sol.tireId);
        if (stack) breakTireStack(s, stack, hero.x - (b.fromX ?? hero.x), events);
      } else if (arrivalShield.sol.kind === 'carro') {
        dust(s, arrivalShield.x, arrivalShield.y, 5, '#ffd9a0');
        events.push('carHit');
      }
      return;
    }
    const dx = hero.x - b.tx;
    const nowLow = hero.pose === 'crouch' || hero.pose === 'crouchShoot'
      || hero.pose === 'aimCrouch' || hero.pose === 'prone';
    const reacted = (b.hero !== undefined && s.activeHero !== b.hero)
      || (b.fromX !== undefined && coverProtects(s, b.fromX, hero, b.ty + 86))
      // tiro reto já saiu e ela abaixou durante o voo: passa por
      // cima (Cris, 2026-12-21). Se já estava abaixada no disparo,
      // o tiro veio baixo mirando ela e acerta se ficar lá.
      || (!b.wasLow && nowLow)
      || (!b.wasRoll && hero.pose === 'roll')
      || (!b.wasAir && hero.feetY < b.ty)
      || ((b.moveDir ?? 0) === 0 ? Math.abs(dx) > 48 : dx * (b.moveDir ?? 0) < -48);
    if (reacted) {
      dust(s, b.tx, b.ty, 4, '#c9b896'); // bate na cobertura / no ponto
      // ferro-velho: a bala que a cobertura segurou erode o caixa
      // (ou faísca na carro) — cobertura não é eterna ali
      const shield = b.fromX !== undefined
        ? scrapShield(s, { x: b.fromX, y: b.ty }, { x: hero.x, y: b.ty }, hero)
        : null;
      if (shield?.sol.crateId !== undefined) {
        const crate = s.crates.find((o) => o.id === shield.sol.crateId);
        const ownCrate = !!crate && b.fromX !== undefined
          && crate.x >= SCRAP_X0 && crate.x <= SCRAP_X1
          && crate.x === ownCoverX0(s, b.fromX, hero.x);
        if (crate && !ownCrate) damageCrate(s, crate, b.burst ? 0.5 : 1, events, b.tx, b.ty);
      } else if (shield?.sol.tireId !== undefined) {
        const stack = s.tires.find((o) => o.id === shield.sol.tireId);
        if (stack) breakTireStack(s, stack, hero.x - (b.fromX ?? hero.x), events);
      } else if (shield?.sol.kind === 'carro') {
        events.push('carHit');
      }
      return;
    }
    // HP em blocos inteiros (Cris, 2026-12-23): tiro comum apaga
    // 1 bloco, sniper apaga 2, rajada inimiga apaga 1 no total
    // (invencibilidade padrão de 0,55s cobre o resto da rajada).
    // O bloco apagando no HUD é o feedback — sem fração, sem
    // número, sem '-2 HP'.
    damagePlayer(s, b.damage ?? COMMON_BULLET_DAMAGE, events, hero, 0.55);
    return;
  }
  // impacto em cobertura/parede: faísca de poeira — no ferro-velho,
  // o erro do capanga quebra o caixa que ele mirou
  if (b.crateId !== undefined) {
    const crate = s.crates.find((o) => o.id === b.crateId);
    if (crate) {
      damageCrate(s, crate, b.sniperShot ? 2 : b.burst ? 0.5 : 1, events, b.tx, b.ty);
      return;
    }
  }
  if (b.carHit) {
    dust(s, b.tx, b.ty, 5, '#ffd9a0');
    events.push('carHit');
    return;
  }
  if (b.tireId !== undefined) {
    const stack = s.tires.find((o) => o.id === b.tireId);
    if (stack) {
      breakTireStack(s, stack, b.tx - b.x, events);
      return;
    }
  }
  dust(s, b.tx, b.ty, 4, '#c9b896');
}

// ── Render ─────────────────────────────────────────────────────────────────
// Mesma estética das fases 1/2: fundo sombrio de Bravuna, sprites reais
// do Prata/Jay nos tamanhos calibrados, coberturas pixel art da Fase 2,
// HUD/balão/cartões nos padrões existentes. Palito e os capangas
// do Dente e o próprio Dente têm folhas próprias (2026-12-21).

export interface Fase3DrawAssets {
  prataIdle?: HTMLImageElement | null;
  prataRun?: HTMLImageElement | null;
  prataAim?: HTMLImageElement | null; // Prata segurando/apontando a arma (6 quadros 190×158, aprovada 2026-12-22)
  prataHit?: HTMLImageElement | null; // Prata atingido e caindo (6 quadros 190×158, aprovada 2026-12-22)
  jayIdle?: HTMLImageElement | null;
  jayCrouch?: HTMLImageElement | null;
  jayRun?: HTMLImageElement | null;
  jayShoot?: HTMLImageElement | null;
  jayRunShoot?: HTMLImageElement | null;
  jayAimUp?: HTMLImageElement | null;
  jayAimDiag?: HTMLImageElement | null;
  jayCrouchShoot?: HTMLImageElement | null;
  jayJumpShoot?: HTMLImageElement | null;
  jayJumpUp?: HTMLImageElement | null;
  jayJumpDown?: HTMLImageElement | null;
  jayJump?: HTMLImageElement | null;
  jayRoll?: HTMLImageElement | null;
  jayClimb?: HTMLImageElement | null;
  jayThrow?: HTMLImageElement | null;
  jayKnifeAim?: HTMLImageElement | null; // faca apontada em pé (sem munição)
  jayKnifeRun?: HTMLImageElement | null;
  jayKnifeAimUp?: HTMLImageElement | null;
  jayKnifeAimDiag?: HTMLImageElement | null;
  jayKnifeCrouch?: HTMLImageElement | null;
  jayKnifeJump?: HTMLImageElement | null;
  jayKnifeJumpUp?: HTMLImageElement | null;
  jayKnifeJumpDown?: HTMLImageElement | null;
  jayKnifeClimb?: HTMLImageElement | null; // folha do arremesso da faca (Fase 2, 4 quadros 190×158)
  jayReload?: HTMLImageElement | null; // recarga em pé (7 quadros 190×158, aprovada 2026-12-22)
  jayReloadCrouch?: HTMLImageElement | null; // recarga abaixada (idem)
  jayShotgun?: HTMLImageElement | null; // 12 em pé (6 quadros 190×158, aprovada 2026-12-22)
  jayShotgunCrouch?: HTMLImageElement | null; // 12 abaixada (4 quadros 190×158, aprovada)
  jayShotgunRun?: HTMLImageElement | null; // 12 correndo (6 quadros 190×158, folha v2 bota preta aprovada 2026-12-22)
  jayShotgunAimUp?: HTMLImageElement | null; // 12 mira cima/diagonal (4 quadros, aprovada)
  jayShotgunJump?: HTMLImageElement | null; // 12 no pulo (5 quadros, aprovada)
  jayShotgunRoll?: HTMLImageElement | null; // 12 rolando, cambalhota (6 quadros, folha v2 aprovada)
  jayShotgunClimb?: HTMLImageElement | null; // 12 nas costas na escada (4 quadros, folha v5 aprovada 2026-12-22)
  jaySmg?: HTMLImageElement | null; // metralhadora em pé, rajada (6 quadros 190×158, aprovada 2026-12-22)
  jaySmgCrouch?: HTMLImageElement | null; // metralhadora abaixada (4 quadros, aprovada)
  jaySmgRun?: HTMLImageElement | null; // metralhadora correndo (6 quadros, aprovada)
  jaySmgAimUp?: HTMLImageElement | null; // metralhadora mira cima (4 quadros, aprovada)
  jaySmgAimDiag?: HTMLImageElement | null; // metralhadora diagonal 45° (4 quadros, aprovada)
  jaySmgJump?: HTMLImageElement | null; // metralhadora no pulo (5 quadros, aprovada)
  jaySmgRoll?: HTMLImageElement | null; // metralhadora rolando, cambalhota (6 quadros, aprovada)
  jaySmgClimb?: HTMLImageElement | null; // metralhadora nas costas na escada (4 quadros, aprovada)
  jayClimbLadder?: HTMLImageElement | null; // escada da Jay (4 quadros 190×158, aprovada 2026-12-22)
  palitoClimbLadder?: HTMLImageElement | null; // escada do Palito (idem)
  palitoCrateClimb?: HTMLImageElement | null; // Palito escalando caixas (6 quadros 190×158, folha nova 2026-12-24)
  prataJump?: HTMLImageElement | HTMLCanvasElement | null; // pulo do Prata das Fases 1/2 (jump_sheet, 2 quadros 212×150)
  palitoIdle?: HTMLImageElement | null;
  palitoRun?: HTMLImageElement | null;
  palitoCrouch?: HTMLImageElement | null;
  palitoAim?: HTMLImageElement | null;
  palitoProne?: HTMLImageElement | null;
  palitoCrawl?: HTMLImageElement | null; // arrasto deitado (6 quadros 260×158, aprovado 2026-12-22)
  palitoReload?: HTMLImageElement | null; // recarga em pé (7 quadros 190×158, aprovada 2026-12-22)
  palitoReloadProne?: HTMLImageElement | null; // recarga deitado (5 quadros 260×158, aprovada)
  sniperInimigo?: HTMLImageElement | null; // sniper inimigo v3 (4 quadros 260×158; mira/recuo com rifle inclinado p/ baixo)
  palitoDown?: HTMLImageElement | null;
  capanga1Idle?: HTMLImageElement | null;
  capanga1Run?: HTMLImageElement | null;
  capanga1Crouch?: HTMLImageElement | null;
  capanga1Aim?: HTMLImageElement | null;
  capanga1Down?: HTMLImageElement | null;
  capanga1AimDown?: HTMLImageElement | null; // telhado mirando p/ baixo (380x316, cano a 34°)
  capanga1JumpDown?: HTMLImageElement | null; // pulo lateral na laje atirando p/ baixo (4 quadros 300x316)
  capanga1Jump?: HTMLImageElement | null; // pulo do capanga da ponte (4 quadros 300×316, folha nova)
  capanga1Throw?: HTMLImageElement | null; // arremesso de granada (3 quadros 300×316, folha nova)
  capanga1Knife?: HTMLImageElement | null; // facada corpo a corpo v2 (3 quadros 300×316, dois braços)
  capangapIdle?: HTMLImageElement | null;
  capangapRun?: HTMLImageElement | null;
  capangapCrouch?: HTMLImageElement | null;
  capangapAim?: HTMLImageElement | null;
  capangapDown?: HTMLImageElement | null;
  capangapAimDown?: HTMLImageElement | null; // telhado mirando p/ baixo (380x316, cano a 34°)
  capangapJumpDown?: HTMLImageElement | null; // pulo lateral na laje atirando p/ baixo (4 quadros 300x316)
  capangapJump?: HTMLImageElement | null;
  capangapThrow?: HTMLImageElement | null;
  capangapKnife?: HTMLImageElement | null; // facada corpo a corpo (3 quadros 300×316)
  capangamIdle?: HTMLImageElement | null;
  capangamRun?: HTMLImageElement | null;
  capangamCrouch?: HTMLImageElement | null;
  capangamAim?: HTMLImageElement | null;
  capangamDown?: HTMLImageElement | null;
  capangamAimDown?: HTMLImageElement | null; // telhado mirando p/ baixo (380x316, cano a 34°)
  capangamJumpDown?: HTMLImageElement | null; // pulo lateral na laje atirando p/ baixo (4 quadros 300x316)
  capangamJump?: HTMLImageElement | null;
  capangamThrow?: HTMLImageElement | null;
  capangamKnife?: HTMLImageElement | null; // facada corpo a corpo (3 quadros 300×316)
  torreEstrutura?: HTMLImageElement | null; // torre maior pixel art (520×560, exibida 260×280)
  torreCaixa?: HTMLImageElement | null; // caixa menor pixel art (420×192, exibida 210×96), na frente do sniper
  denteIdle?: HTMLImageElement | null;
  denteWalk?: HTMLImageElement | null;
  denteWalkV2?: HTMLImageElement | null; // caminhada do Dente, pernas animadas (6 quadros 190×158, aprovada 2026-12-22)
  pilarDente?: HTMLImageElement | null; // pilar de escombro onde o Dente se esconde (66×128 em jogo, aprovado 2026-12-22)
  denteShoot?: HTMLImageElement | null; // Dente atirando (5 quadros 190×158, nasce virada p/ esquerda, aprovada 2026-12-22)
  denteHit?: HTMLImageElement | null; // Dente acertado (3 quadros 190×158, nasce virada p/ esquerda)
  denteFall?: HTMLImageElement | null; // Dente caindo (6 quadros 260×158, nasce virada p/ esquerda)
  denteCrouch?: HTMLImageElement | null;
  denteAim?: HTMLImageElement | null;
  denteDown?: HTMLImageElement | null;
  coverPneus?: HTMLImageElement | null;
  coverMureta?: HTMLImageElement | null;
  coverMuretaLarga?: HTMLImageElement | null;
  coverBloco?: HTMLImageElement | null;
  coverCaixa?: HTMLImageElement | null;
  carroFase1?: HTMLImageElement | null; // carro abandonado DA FASE 1 (carro_abandonado_pixelart_1776652992846.webp, 474×474)
  pneuFase1?: HTMLImageElement | null; // pilha de pneus DA FASE 1 (pneu_1776643651883.webp, tireHideout 90×113)
  pneuRolando?: HTMLImageElement | null; // pneu solto rolando DA FASE 1 (pneu2_1776643651884.webp)
}

// Conjunto de folhas do capanga pela arma (mesmo corpo largo)
function capangaSet(assets: Fase3DrawAssets, weapon: 0 | 1 | 2 | undefined) {
  if (weapon === 1) return {
    idle: assets.capangapIdle, run: assets.capangapRun,
    crouch: assets.capangapCrouch, aim: assets.capangapAim, down: assets.capangapDown,
    jump: assets.capangapJump, throwBomb: assets.capangapThrow, knife: assets.capangapKnife,
    aimDown: assets.capangapAimDown, jumpDown: assets.capangapJumpDown,
  };
  if (weapon === 2) return {
    idle: assets.capangamIdle, run: assets.capangamRun,
    crouch: assets.capangamCrouch, aim: assets.capangamAim, down: assets.capangamDown,
    jump: assets.capangamJump, throwBomb: assets.capangamThrow, knife: assets.capangamKnife,
    aimDown: assets.capangamAimDown, jumpDown: assets.capangamJumpDown,
  };
  return {
    idle: assets.capanga1Idle, run: assets.capanga1Run,
    crouch: assets.capanga1Crouch, aim: assets.capanga1Aim, down: assets.capanga1Down,
    jump: assets.capanga1Jump, throwBomb: assets.capanga1Throw, knife: assets.capanga1Knife,
    aimDown: assets.capanga1AimDown, jumpDown: assets.capanga1JumpDown,
  };
}

type Img = HTMLImageElement | HTMLCanvasElement;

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

// Clarão de disparo (mesmo desenho da Fase 2); angle gira p/ a mira
// da Jay (cima/diagonal/baixo), face espelha p/ a esquerda
function drawMuzzleFlash3(
  ctx: CanvasRenderingContext2D, x: number, y: number, face: 1 | -1, angle = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face, 1);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(255,200,90,0.35)';
  ctx.beginPath(); ctx.arc(6, 0, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(20, 0); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff6d0';
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(9, 0); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Ângulo do clarão pela pose (mira da Jay p/ cima/diagonal/baixo);
// capanga acompanha o ângulo do tiro dele (baixo diagonal no
// herói abaixado exposto)
function muzzleAngle(a: Actor): number {
  const enemyAngle = (a as Enemy).aimAngle;
  if (a.kind === 'inimigo' && enemyAngle !== undefined) return enemyAngle;
  return a.pose === 'aimUp' || a.pose === 'jumpUp' ? -Math.PI / 2
    : a.pose === 'aimDiag' ? -Math.PI / 4
    : a.pose === 'jumpDown' ? Math.PI / 2 : 0;
}

// Fallback só enquanto o sprite carrega (silhueta escura no tamanho certo)
function drawSilhouette(ctx: CanvasRenderingContext2D, a: Actor, camX: number): void {
  const x = a.x - camX;
  ctx.fillStyle = 'rgba(24,22,28,0.95)';
  if (a.pose === 'dead' || a.pose === 'prone') {
    // corpo caído (nunca elipse: sombra elíptica sob cadáver
    // inimigo não existe — Cris, 2026-12-24)
    ctx.beginPath(); ctx.roundRect(x - 62, a.feetY - 26, 124, 28, 12); ctx.fill();
    return;
  }
  const h = a.pose === 'crouch' || a.pose === 'aimCrouch' ? 92 : 122;
  ctx.beginPath(); ctx.roundRect(x - 24, a.feetY - h, 48, h, 10); ctx.fill();
  ctx.beginPath(); ctx.arc(x, a.feetY - h - 12, 15, 0, Math.PI * 2); ctx.fill();
}

// Folha de queda do Dente: quadros 0–3 no tamanho aprovado;
// os dois últimos já no tamanho final, cabeça no chão
// (denteFallTransform). Usado
// caindo e já 'dead' — sem troca/pulo de tamanho ao assentar.
function drawDenteFall(
  ctx: CanvasRenderingContext2D, img: HTMLImageElement, frame: number,
  x: number, feet: number, face: 1 | -1, flash: number, settledT?: number,
): void {
  const { scale, sink } = denteFallTransform(frame, settledT);
  const dw = 260 * scale;
  const dh = 158 * scale;
  ctx.save();
  if (face > 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
  ctx.imageSmoothingEnabled = false;
  if (flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
  ctx.drawImage(img, frame * 260, 0, 260, 158, x - dw / 2, feet - dh + sink, dw, dh);
  ctx.restore();
  ctx.imageSmoothingEnabled = true;
}

function drawActor(
  ctx: CanvasRenderingContext2D, a: Actor, camX: number, assets: Fase3DrawAssets, act: Fase3Act,
  hideMuzzle = false, // clarão desenhado depois, por cima da cobertura
  jayReloading = 0, // segundos restantes da recarga do herói ativo (0 = sem pose)
  jayKnifeOut = false, // faca fora da mão: sem folha de faca apontada
): void {
  const showMuzzle = a.muzzle > 0 && !hideMuzzle;
  const tremble = a.kind === 'prata' && (a.pose === 'crouch' || a.pose === 'aim')
    && (act === 'tiroteio' || act === 'dente') ? Math.sin(a.anim * 2.1) * 1.6 : 0;
  const x = a.x - camX + tremble;
  const feet = a.feetY;
  const runFrame = Math.floor(a.anim * 0.75) % 4;

  // ── Caído: corpo inteiro onde morreu, COLADO na base ──
  // (Cris, 2026-12-21: mortos flutuando; 'ainda flutuam um pouco
  // quando morrem. devem ficar mais colados no chão/laje') —
  // corpo afundado +7px sobre a rodada anterior: massa do
  // sprite (alfa até 314/316, exibido a 158px) assentada a
  // feet+21, vão zero entre corpo e chão/laje, sem enterrar
  // metade do corpo. Inimigo morto SEM sombra embaixo (Cris,
  // 2026-12-23): a elipse preta rígida parecia um tapete sob o
  // cadáver, estranha principalmente na laje. Só a sombra do
  // cadáver inimigo sai — corpo, queda, drops e sombras dos
  // vivos/heróis/Dente ficam como aprovados.
  if (a.pose === 'dead') {
    if (a.kind !== 'inimigo' && a.kind !== 'capanga') {
      ctx.fillStyle = 'rgba(20,12,8,0.5)';
      ctx.beginPath();
      ctx.ellipse(x, feet + 17, 78, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (a.kind === 'prata' || a.kind === 'jay') {
      const img = a.kind === 'prata' ? assets.prataIdle : assets.jayCrouch;
      if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
      // Âncora medida no bbox alfa do sprite girado: sem o deslocamento
      // o corpo caía inteiro ao lado da posição física (Jay centro
      // ∓57px, base 29–33px abaixo dos pés; Prata ∓69px, 41–44px).
      // Deslocar a origem põe o centro do corpo sobre `x` e a base
      // na linha do chão, nos dois lados.
      const deadShiftX = a.kind === 'jay' ? 57 : 69;
      const deadShiftY = a.kind === 'jay' ? 19 : 30; // +7px: colado na base
      ctx.save();
      ctx.translate(x + a.face * deadShiftX, feet - deadShiftY);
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
      ctx.drawImage(assets.palitoDown, 0, 0, 520, 316, x - 130, feet - 155, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    if ((a as Enemy).sniper && imgOk(assets.sniperInimigo)) {
      // Morto da folha aprovada (quadro 3), medido pixel a pixel
      // (2026-12-25): fundo do TRONCO y124–132, fundo da cabeça
      // vermelha y128–139, botas y~140; abaixo disso só o braço
      // caído (mão y148) e o rifle (y157). A âncora antiga
      // feet-148 assentava a MÃO no pico da tampa e deixava
      // tronco/cabeça 16–40px no ar (print do Cris) — e a tampa
      // é cônica, o pico é só no centro. Agora a âncora é o
      // fundo do tronco (feet-130) com o corpo assentado no
      // centro da tampa (SNIPER_CORPSE_Y, camada na frente da
      // caixa): tronco e cabeça encostam na inclinação, braço e
      // rifle pendem pela frente da tampa. Sem sombra.
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.sniperInimigo, 3 * 260, 0, 260, 158, x - 130, feet - 130, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    if (a.kind === 'inimigo' || a.kind === 'capanga') {
      const img = capangaSet(assets, a.weapon).down;
      if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
      // capanga*_down 520x316 exibido a 260x158: o bbox alfa
      // total vai até y314, mas esse fundo é a ARMA caída; o
      // fundo do tronco/pernas termina em ~y286 (medido nas 3
      // folhas). Ancorar pelo bbox (feet-155) deixava o corpo
      // ~12,5px acima da superfície, só a arma encostando —
      // os mortos "flutuando" dos prints do Cris (2026-12-24).
      // Âncora feet-143 punha o fundo do tronco/pernas em feet+0,
      // mas a CABEÇA vermelha ainda ficava levantada no recorte
      // do Cris (2026-12-24: 'afundar ainda mais os sprites até
      // a cabeça não flutuar'). Fundo da cabeça medido por folha:
      // escopeta y272, pistola y278, submetralhadora y265 — cada
      // uma afunda o mínimo p/ a cabeça assentar em feet+0
      // (âncora = fundo/2), tronco 4–10px dentro da superfície,
      // corpo ainda inteiro/legível sobre chão/laje/topo onde
      // morreu (apoio lógico: corpseSupportY).
      const deadAnchor = a.weapon === 1 ? 139 : a.weapon === 2 ? 133 : 136;
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(img, 0, 0, 520, 316, x - 130, feet - deadAnchor, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    if (a.kind === 'dente') {
      // Quadro final da folha de queda é o corpo assentado: sem
      // troca/pulo p/ outra folha ao virar 'dead' (mesma escala/
      // afundamento do quadro 5, cabeça encostada no chão).
      if (a.denteFallFrame !== undefined && imgOk(assets.denteFall)) {
        const frame = Math.max(0, Math.min(5, a.denteFallFrame));
        drawDenteFall(ctx, assets.denteFall, frame, x, feet, a.face, a.flash, a.settledT);
        return;
      }
      if (!imgOk(assets.denteDown)) { drawSilhouette(ctx, a, camX); return; }
      // dente_down 520x316 exibido a 260x158, corpo inteiro no chão,
      // meio sorriso congelado com o canino dourado na própria folha
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      // cabeça assentada: fundo do cabelo em feet+0 (gap 0px)
      ctx.drawImage(assets.denteDown, 0, 0, 520, 316, x - 130, feet - DENTE_DEAD_ANCHOR, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    drawSilhouette(ctx, a, camX);
    return;
  }

  // ── Sniper inimigo deitado mirando/recuo (folha aprovada) ──
  if ((a as Enemy).sniper && a.pose === 'prone') {
    if (!imgOk(assets.sniperInimigo)) { drawSilhouette(ctx, a, camX); return; }
    const frame = ((a as Enemy).recoilT ?? 0) > 0 ? 1 : 0; // recuo / mira
    ctx.save();
    if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    ctx.imageSmoothingEnabled = false;
    if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
    ctx.drawImage(assets.sniperInimigo, frame * 260, 0, 260, 158, x - 130, feet - 158, 260, 158);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    if (showMuzzle) drawMuzzleFlash3(ctx, x + a.face * 92, feet - 10, a.face,
      (a as Enemy).aimAngle ?? 0.28); // clarão na diagonal do tiro p/ baixo
    return;
  }

  // ── Deitado com rifle (Palito, folha própria) ──
  if (a.pose === 'prone') {
    // Recarregando deitado: folha aprovada de 5 quadros na mesma
    // âncora do arrasto/mira (x-130, feet-158), quadro pelo tempo
    // restante dos 1,8s. Sem asset, cai na pose de mira.
    if (a.kind === 'palito' && jayReloading > 0 && imgOk(assets.palitoReloadProne)) {
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.palitoReloadProne,
        palitoReloadFrame(jayReloading, true) * 260, 0, 260, 158,
        x - 130, feet - 158, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    // Andando deitado se arrastando: folha do arrasto aprovada
    // (6 quadros de 260×158, mesma âncora x-130/feet-156 da pose
    // de mira — parar já está na pose de atirar, sem salto).
    // Quadro pela distância arrastada (palitoCrawlFrame). Sem o
    // asset novo, cai no sprite único de sempre (fallback).
    if (a.crawling && imgOk(assets.palitoCrawl)) {
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.palitoCrawl,
        palitoCrawlFrame(a.crawlDist ?? 0) * 260, 0, 260, 158,
        x - 130, feet - 156, 260, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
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
    if (showMuzzle) drawMuzzleFlash3(ctx, x + a.face * 88, feet - 30, a.face);
    return;
  }

  // ── Subindo/descendo a escada dos telhados ──
  if (a.pose === 'climb') {
    // folhas novas aprovadas (4 quadros de 190×158) exibidas a
    // 190×158 com os pés na base, centro do quadro no centro da
    // escada — a mesma âncora da prova aprovada e das folhas de
    // tiro/recarga (sem encolher nem crescer ao entrar/sair).
    // Quadro pela altura (climbFrame): um por degrau de 24px,
    // parado congela, descer inverte o ciclo.
    // Com a 12, ela sobe com a arma nas costas (folha v5 aprovada
    // 2026-12-22: corpo/pernas copiados da subida aprovada com
    // pistola + a mesma 12 de combate nas costas, sem escada no
    // sprite — a do código desenha atrás). Mesma âncora da subida
    // com pistola, sem deslocamento: o corpo é o mesmo.
    const shotgunClimb = a.kind === 'jay'
      && ((a.shotgun ?? 0) > 0 || (a.shotgunT ?? 0) > 0)
      && imgOk(assets.jayShotgunClimb);
    const smgClimb = a.kind === 'jay' && !shotgunClimb
      && ((a.smg ?? 0) > 0 || (a.smgT ?? 0) > 0)
      && imgOk(assets.jaySmgClimb);
    // Palito escalando caixa do ferro-velho: folha v3 só de lado
    // (prepara → alcança → puxa → alcança → passa a perna →
    // pousa), sem alternar costas/lado — a alternância da folha
    // anterior lia como fantasma/reflexo em movimento (Cris,
    // 2026-12-24). Quadro pelo progresso; rifle nas costas.
    if (a.kind === 'palito' && a.scrapClimb && imgOk(assets.palitoCrateClimb)) {
      const prog = Math.min(1, a.scrapClimb.t / a.scrapClimb.dur);
      const frame = Math.min(5, Math.floor(prog * 6));
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      // posição inteira: x/feet fracionários com smoothing desligado
      // faziam o contorno cintilar como reflexo/fantasma na subida
      // Tamanho igual ao Palito em pé/correndo (Cris, 2026-12-25):
      // a arte da folha é ~18% menor que a corrida (cabeça 42–44px
      // contra ~54px correndo; corpo 56–60px de largura contra
      // 72–100px). Exibida a 1,22× (232×193), a cabeça volta a
      // 51–54px e o corpo a 68–89px, sem achatar/alongar. Âncora
      // pelo fundo desenhado (y=155 da folha): pés em feet-1, como
      // antes, e centro do corpo (x≈95 da folha) no x dele.
      ctx.drawImage(assets.palitoCrateClimb, frame * 190, 0, 190, 158,
        Math.round(x - 116), Math.round(feet - 190), 232, 193);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    const knifeClimb = a.kind === 'jay' && !shotgunClimb && !smgClimb && !jayKnifeOut
      && (a.mag ?? 0) <= 0 && (a.reserve ?? 0) <= 0 && imgOk(assets.jayKnifeClimb);
    const ladderImg = shotgunClimb ? assets.jayShotgunClimb
      : smgClimb ? assets.jaySmgClimb
      : knifeClimb ? assets.jayKnifeClimb
      : a.kind === 'jay' ? assets.jayClimbLadder
      : a.kind === 'palito' ? assets.palitoClimbLadder : null;
    if (imgOk(ladderImg)) {
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(ladderImg, climbFrame(feet) * 190, 0, 190, 158,
        x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    // fallback sem o asset novo: poses de sempre, não quebra
    if (a.kind === 'jay' && imgOk(assets.jayClimb)) {
      const frame = Math.floor(a.anim * 0.55) % 2;
      drawFrame(ctx, assets.jayClimb, frame * 106, 106, 150, x, feet, 152, a.face, 0, a.flash);
      return;
    }
    if (a.kind === 'palito' && imgOk(assets.palitoRun)) {
      drawFrame(ctx, assets.palitoRun, runFrame * 212, 212, 316, x, feet, 152, a.face, -5, a.flash);
      return;
    }
    drawSilhouette(ctx, a, camX);
    return;
  }

  // ── Sniper inimigo ajoelhado vigiando (quadro 2 da folha) ──
  if ((a as Enemy).sniper) {
    if (!imgOk(assets.sniperInimigo)) { drawSilhouette(ctx, a, camX); return; }
    ctx.save();
    if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
    ctx.imageSmoothingEnabled = false;
    if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
    ctx.drawImage(assets.sniperInimigo, 2 * 260, 0, 260, 158, x - 130, feet - 158, 260, 158);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    return;
  }

  // ── Palito (folhas próprias, mesmo tamanho do Prata/Jay) ──
  if (a.kind === 'palito') {
    // Recarregando em pé/andando/agachado: folha aprovada de 7
    // quadros a 190×158, pés na base, quadro pelo tempo restante.
    // Correndo recarregando desliza com as pernas da folha, como
    // a Jay. Sem asset, cai nas poses de sempre.
    if (jayReloading > 0 && imgOk(assets.palitoReload)) {
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.palitoReload,
        palitoReloadFrame(jayReloading, false) * 190, 0, 190, 158,
        x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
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
      if (showMuzzle) drawMuzzleFlash3(ctx, x + a.face * 72, feet - 87, a.face);
      return;
    }
    // parado / agachado / aimCrouch (216×270): ancorados pela
    // base desenhada real dos pés na mesma linha da corrida aprovada
    // (base ~feet+2). Idle a 127px: topo ~feet-111, mesma altura visual
    // da corrida (~112px), sem encolher nem afundar ao parar. Agachado
    // a 131px com a mesma âncora: base ~feet+2, topo ~feet-85.
    const crouching = a.pose === 'crouch' || a.pose === 'aimCrouch';
    const img = crouching ? assets.palitoCrouch : assets.palitoIdle;
    if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
    drawFrame(ctx, img, 0, 216, 270, x, feet, crouching ? 131 : 127, a.face, -12, a.flash);
    if (showMuzzle && a.pose === 'aimCrouch') {
      drawMuzzleFlash3(ctx, x + a.face * 62, feet - 64, a.face);
    }
    return;
  }

  // ── Prata (sprites reais) ──
  if (a.kind === 'prata') {
    // Atingido na falha da barra (folha aprovada 2026-12-22):
    // impacto → cambaleia → caindo → chão → caído de costas,
    // corpo inteiro proporcional na linha do chão
    if (a.hitFrame !== undefined && imgOk(assets.prataHit)) {
      const frame = Math.max(0, Math.min(5, a.hitFrame));
      // dois últimos quadros já no tamanho final constante,
      // sem crescer aos poucos nem flutuar (prataHitTransform)
      const { scale, sink } = prataHitTransform(frame, a.settledT);
      const dw = 190 * scale;
      const dh = 158 * scale;
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.prataHit, frame * 190, 0, 190, 158, x - dw / 2, feet - dh + sink, dw, dh);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    if (a.pose === 'jump' && assets.prataJump) {
      // pulo do Prata das Fases 1/2 (folha jump_sheet: subida e
      // descida, 212×150 por quadro) — usado pulando as caixas
      // do ferro-velho atrás do grupo (Cris, 2026-12-24)
      const frame = (a.vy ?? 0) < 0 ? 0 : 1;
      const anchor = frame === 0 ? 2 : 16;
      // Tamanho ORIGINAL do pulo das Fases 1/2 (JUMP_DISPLAY_H =
      // 125 no render.ts). A 160 ele ficava ~28% gigante pulando
      // as caixas (Cris, 2026-12-25); a 125 o corpo mede
      // ~98/107px, casando com a corrida (~112px) dele.
      drawFrame(ctx, assets.prataJump, frame * 212, 212, 150,
        x + a.face * anchor, feet, 125, a.face, 0, a.flash);
      return;
    }
    if (a.pose === 'run') {
      const sheet = imgOk(assets.prataRun) ? assets.prataRun : null;
      if (!sheet) { drawSilhouette(ctx, a, camX); return; }
      drawFrame(ctx, sheet, runFrame * 106, 106, 158, x, feet, 160, a.face, 0, a.flash);
      return;
    }
    // Apontando a arma na cena do Dente (folha aprovada
    // 2026-12-22): saca → levanta → mira tremendo → firma →
    // tiro com recuo → abaixa. Tronco ancorado na posição física
    // (corpo desenhado à esquerda do quadro: desloca +30px p/ não
    // saltar de lugar ao levantar a arma); clarão é o MESMO
    // clarão único da Jay, na ponta do cano medida na folha.
    if (a.pose === 'aim' && imgOk(assets.prataAim)) {
      const frame = Math.max(0, Math.min(5, a.aimFrame ?? 3));
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.prataAim, frame * 190, 0, 190, 158, x - 65, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (showMuzzle) drawMuzzleFlash3(ctx, x + a.face * 48, feet - 91, a.face);
      return;
    }
    const idle = imgOk(assets.prataIdle) ? assets.prataIdle : null;
    if (!idle) { drawSilhouette(ctx, a, camX); return; }
    const crouch = a.pose === 'crouch' || a.pose === 'aimCrouch';
    // Folha idle antiga (108×135, bbox alfa y9–119): com sink 0 os pés
    // ficavam 11px abaixo da linha do chão e o topo a feet-96, contra
    // feet-109/+2 da corrida e feet-111/+2 do Palito parado. Sink -11
    // põe os pés em ~feet+0 e o topo em feet-107. Agachado mantém o
    // -6 de sempre (cabeça a feet-102 atrás da cobertura, como aprovado).
    drawFrame(ctx, idle, 0, 108, 135, x, feet, 131, a.face, crouch ? -6 : -11, a.flash);
    if (a.pose === 'aim' || a.pose === 'aimCrouch') {
      // pistola na mão estendida (o sprite idle não tem arma);
      // em pé a arma sobe os mesmos 11px do sprite (muzzleOf idem)
      const gy = feet - (crouch ? 72 : 95);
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
      ctx.fillStyle = '#191b20';
      ctx.fillRect(24, gy - 3, 28, 6);
      ctx.fillRect(26, gy + 2, 7, 13);
      ctx.fillStyle = '#2c2f36';
      ctx.fillRect(24, gy - 3, 28, 2);
      ctx.restore();
      if (showMuzzle) drawMuzzleFlash3(ctx, x + a.face * 54, gy, a.face);
    }
    return;
  }

  // ── Jay (sprites reais + folhas Metal Slug novas) ──
  if (a.kind === 'jay') {
    const flashAngle = a.pose === 'aimUp' || a.pose === 'jumpUp' ? -Math.PI / 2
      : a.pose === 'aimDiag' ? -Math.PI / 4
      : a.pose === 'jumpDown' ? Math.PI / 2 : 0;
    const drawJaySheet = (img: HTMLImageElement | null | undefined, sx: number, sw: number) => {
      if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
      // folhas novas 380×316 (corrida 260×316/quadro) exibidas a
      // 190×158 (130×158), pés na base = linha do chão, corpo ~110px
      // (pernas encurtadas na arte p/ casar com a Jay antiga correndo/parada)
      const dw = sw === 260 ? 130 : 190;
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(img, sx, 0, sw, 316, x - dw / 2, feet - 158, dw, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (showMuzzle) {
        const m = muzzleOf(a);
        drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face, flashAngle);
      }
    };
    if (a.pose === 'throwKnife') {
      // folha da Fase 2 (760×158, 4 quadros de 190×158: saca da
      // cintura, arma o braço, arremessa, acompanha) exibida a
      // 190×158 com os pés na base — MESMO tamanho da folha de tiro
      // da Fase 3 (topo/pés casados; na Fase 2 ela entra menor
      // porque lá o Cris pediu 'um pouquinho menor' naquele contexto)
      if (!imgOk(assets.jayThrow)) { drawSilhouette(ctx, a, camX); return; }
      const tt = a.throwT ?? 0;
      const frame = tt > 0.34 ? 0 : tt > KNIFE_RELEASE_AT ? 1 : tt > 0.13 ? 2 : 3;
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.jayThrow, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }

    // Sem munição nenhuma e faca na mão: ela aponta a faca como
    // última arma (Cris, 2026-12-25) em todas as posições de tiro.
    const knifeMode = !jayKnifeOut && (a.mag ?? 0) <= 0 && (a.reserve ?? 0) <= 0
      && (a.shotgun ?? 0) <= 0 && (a.smg ?? 0) <= 0;
    if (knifeMode && a.pose !== 'roll') {
      if (a.pose === 'runShoot' || a.pose === 'run') { drawJaySheet(assets.jayKnifeRun, runFrame * 260, 260); return; }
      if (a.pose === 'aimUp') { drawJaySheet(assets.jayKnifeAimUp, 0, 380); return; }
      if (a.pose === 'aimDiag') { drawJaySheet(assets.jayKnifeAimDiag, 0, 380); return; }
      if (a.pose === 'crouchShoot' || a.pose === 'crouch' || a.pose === 'aimCrouch') { drawJaySheet(assets.jayKnifeCrouch, 0, 380); return; }
      if (a.pose === 'jumpShoot' || a.pose === 'jump') { drawJaySheet(assets.jayKnifeJump, 0, 380); return; }
      if (a.pose === 'jumpUp') { drawJaySheet(assets.jayKnifeJumpUp, 0, 380); return; }
      if (a.pose === 'jumpDown') { drawJaySheet(assets.jayKnifeJumpDown, 0, 380); return; }
      if (imgOk(assets.jayKnifeAim)) {
        ctx.save();
        if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
        ctx.imageSmoothingEnabled = false;
        if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
        ctx.drawImage(assets.jayKnifeAim, (a.pose === 'aim' ? 2 : 0) * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
        ctx.restore(); ctx.imageSmoothingEnabled = true; return;
      }
    }
    // Com a 12 na mão (folhas aprovadas 2026-12-22): parada/
    // abaixada pelo ciclo tiro+pump; correndo, mira cima/diagonal,
    // pulo e rolamento nas folhas de movimento aprovadas (antes
    // deslizava correndo, arma horizontal mirando p/ cima e poses
    // de pistola no ar/rolando). Escada é no ramo climb acima.
    // O último tiro ainda mostra o pump antes de voltar p/ a
    // pistola. Sem asset, cai nas poses de sempre.
    const shotgunDraw = ((a.shotgun ?? 0) > 0 || (a.shotgunT ?? 0) > 0)
      ? jayShotgunDraw(a.pose, a.shotgunT ?? 0, a.anim, a.vy ?? 0, a.rollT ?? 0, feet)
      : null;
    if (shotgunDraw && shotgunDraw.sheet !== 'climb') {
      const img = shotgunDraw.sheet === 'crouch' ? assets.jayShotgunCrouch
        : shotgunDraw.sheet === 'run' ? assets.jayShotgunRun
        : shotgunDraw.sheet === 'aimUp' ? assets.jayShotgunAimUp
        : shotgunDraw.sheet === 'jump' ? assets.jayShotgunJump
        : shotgunDraw.sheet === 'roll' ? assets.jayShotgunRoll
        : assets.jayShotgun;
      if (imgOk(img)) {
        const frame = shotgunDraw.frame;
        ctx.save();
        if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
        ctx.imageSmoothingEnabled = false;
        if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
        ctx.drawImage(img, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
        ctx.restore();
        ctx.imageSmoothingEnabled = true;
        if (showMuzzle) {
          const m = muzzleOf(a);
          drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face, flashAngle);
        }
        return;
      }
    }
    // Com a metralhadora na mão (folhas aprovadas 2026-12-22):
    // rajada em pé/abaixada/cima/diagonal pelo quadro da bala em
    // curso; correndo, pulo e rolamento nas folhas de movimento
    // aprovadas. Escada é no ramo climb acima. O último disparo
    // ainda mostra a rajada inteira antes de voltar p/ a pistola
    // (smgT segue contando com smg já em 0). Sem asset, cai nas
    // poses de sempre.
    const smgDraw = ((a.smg ?? 0) > 0 || (a.smgT ?? 0) > 0)
      ? jaySmgDraw(a.pose, a.smgT ?? 0, a.anim, a.vy ?? 0, a.rollT ?? 0, feet)
      : null;
    if (smgDraw && smgDraw.sheet !== 'climb') {
      const img = smgDraw.sheet === 'crouch' ? assets.jaySmgCrouch
        : smgDraw.sheet === 'run' ? assets.jaySmgRun
        : smgDraw.sheet === 'aimUp' ? assets.jaySmgAimUp
        : smgDraw.sheet === 'aimDiag' ? assets.jaySmgAimDiag
        : smgDraw.sheet === 'jump' ? assets.jaySmgJump
        : smgDraw.sheet === 'roll' ? assets.jaySmgRoll
        : assets.jaySmg;
      if (imgOk(img)) {
        const frame = smgDraw.frame;
        ctx.save();
        if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
        ctx.imageSmoothingEnabled = false;
        if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
        ctx.drawImage(img, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
        ctx.restore();
        ctx.imageSmoothingEnabled = true;
        if (showMuzzle) {
          const m = muzzleOf(a);
          drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face, flashAngle);
        }
        return;
      }
    }
    // Recarregando (folhas aprovadas 2026-12-22): 7 quadros nos 0,9s,
    // em pé/correndo/mirando a folha em pé, abaixada a folha abaixada;
    // levantar/abaixar no meio troca de folha sem reiniciar o tempo
    // (o quadro vem do tempo restante, não da pose). No ar/rolando/
    // escada/faca a pose da ação manda. Sem asset, cai nas poses de
    // sempre (fallback não quebra). HUD 'recarregando…' fica: lê no
    // celular e nenhum texto aprovado muda.
    const reloadSheet = jayReloading > 0 ? jayReloadSheet(a.pose) : null;
    if (reloadSheet) {
      const img = reloadSheet === 'crouch' ? assets.jayReloadCrouch : assets.jayReload;
      if (imgOk(img)) {
        const frame = jayReloadFrame(jayReloading);
        ctx.save();
        if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
        ctx.imageSmoothingEnabled = false;
        if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
        ctx.drawImage(img, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
        ctx.restore();
        ctx.imageSmoothingEnabled = true;
        return;
      }
    }
    if (a.pose === 'runShoot') { drawJaySheet(assets.jayRunShoot, runFrame * 260, 260); return; }
    if (a.pose === 'aimUp') { drawJaySheet(assets.jayAimUp, 0, 380); return; }
    if (a.pose === 'aimDiag') { drawJaySheet(assets.jayAimDiag, 0, 380); return; }
    if (a.pose === 'crouchShoot') { drawJaySheet(assets.jayCrouchShoot, 0, 380); return; }
    if (a.pose === 'jumpShoot') { drawJaySheet(assets.jayJumpShoot, 0, 380); return; }
    if (a.pose === 'jumpUp') { drawJaySheet(assets.jayJumpUp, 0, 380); return; }
    if (a.pose === 'jumpDown') { drawJaySheet(assets.jayJumpDown, 0, 380); return; }
    if (a.pose === 'jump') {
      // folha de pulo das fases 1/2 (424×150) tem DOIS quadros de
      // 212×150 — subida (vy<0) e descida — como o drawJay da Fase 2
      // recorta. Recortar em 4 fatias de 106 cortava o corpo ao meio
      // (subida deslocada p/ a esquerda, descida com metade do corpo).
      if (!imgOk(assets.jayJump)) { drawJaySheet(assets.jayJumpShoot, 0, 380); return; }
      const frame = (a.vy ?? 0) < 0 ? 0 : 1;
      // âncora pelo centro do tronco medido na folha (exibição a
      // 135px, como na Fase 2): subida −3px e descida −20px em
      // relação ao centro do quadro. Deslocar o centro de desenho
      // pelo mesmo tanto (espelhado com o rosto) põe o tronco sobre
      // a posição física nos dois quadros: pulando reto ela sobe e
      // desce na mesma vertical, sem salto lateral no ápice.
      const anchor = frame === 0 ? 3 : 20;
      drawFrame(ctx, assets.jayJump, frame * 212, 212, 150, x + a.face * anchor, feet, 135, a.face, 0, a.flash);
      return;
    }
    if (a.pose === 'roll') {
      // folha de rolamento das fases 1/2 (424×150, 4 quadros por giro)
      if (!imgOk(assets.jayRoll)) { drawSilhouette(ctx, a, camX); return; }
      const prog = 1 - Math.max(0, Math.min(1, (a.rollT ?? 0) / JAY_ROLL_TIME));
      const frame = Math.min(3, Math.floor(prog * 4));
      drawFrame(ctx, assets.jayRoll, frame * 106, 106, 150, x, feet, 152, a.face, 0, a.flash);
      return;
    }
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
      if (showMuzzle) drawMuzzleFlash3(ctx, x + a.face * 56, feet - 98, a.face);
      return;
    }
    if (a.pose === 'run') {
      if (!imgOk(assets.jayRun)) { drawSilhouette(ctx, a, camX); return; }
      drawFrame(ctx, assets.jayRun, runFrame * 106, 106, 158, x, feet, 160, a.face, 0, a.flash);
      return;
    }
    // Parada/abaixada COM A ARMA EM PUNHO (Cris, 2026-12-23: 'a
    // posicao parada de jay precisa esta com a sua arma em
    // punho'): a folha antiga jay_idle/jay_crouch nao tinha arma
    // nenhuma. Em pe usa o quadro 0 da folha de tiro aprovada —
    // ela parada com a pistola na mao ao lado da coxa, corpo
    // 118px como na mira/12/metralhadora paradas (a antiga
    // encolhia p/ 108px ao parar); abaixada usa a folha do tiro
    // agachado aprovada (corpo 84px, mesmo tamanho da antiga,
    // pistola em punho mirando baixo). Vale ativa e automatica
    // na retaguarda, nos dois lados (espelho do drawJaySheet).
    // Sem os assets, cai na folha antiga (fallback nao quebra).
    if (a.pose === 'crouch' && imgOk(assets.jayCrouchShoot)) {
      drawJaySheet(assets.jayCrouchShoot, 0, 380); return;
    }
    if (a.pose !== 'crouch' && imgOk(assets.jayShoot)) {
      // quadro 0 sem clarão: parada nao esta atirando
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.jayShoot, 0, 0, 190, 158, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    const img = a.pose === 'crouch' ? assets.jayCrouch : assets.jayIdle;
    if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
    drawFrame(ctx, img, 0, 108, 135, x, feet, 131, a.face, -11, a.flash);
    return;
  }


  // ── Capangas do Dente (folhas próprias, balaclava vermelha) ──
  // Bandidos, não guardas da Fase 2: corpo largo, arma variando
  // (escopeta/pistola/submetralhadora), mesmo tamanho de exibição do
  // Palito (em pé 112px, mirando 118px, agachado 87px, pés no chão).
  if (a.kind === 'inimigo' || a.kind === 'capanga') {
    const set = capangaSet(assets, a.weapon);
    if (a.pose === 'run') {
      const sheet = set.run;
      if (!imgOk(sheet)) { drawSilhouette(ctx, a, camX); return; }
      // folha 4 quadros 260x316 exibida a 152px, como a corrida do Palito
      drawFrame(ctx, sheet, runFrame * 260, 260, 316, x, feet, 152, a.face, -5, a.flash);
      return;
    }
    if (a.pose === 'jump' && imgOk(set.jump)) {
      // folha nova do pulo da ponte (4 quadros 300x316, mesmo corpo
      // largo/balaclava/arma, exibida a 152px como a corrida):
      // subida → ápice encolhido → descida → pouso agachado
      const e = a as Enemy;
      const frame = (e.landT ?? 0) > 0 ? 3
        : (a.vy ?? 0) < -220 ? 0
        : (a.vy ?? 0) < 200 ? 1 : 2;
      drawFrame(ctx, set.jump, frame * 300, 300, 316, x, feet, 152, a.face, -5, a.flash);
      if (showMuzzle) {
        const m = muzzleOf(a);
        drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face);
      }
      return;
    }
    if (a.pose === 'jumpDown' && imgOk(set.jumpDown)) {
      // pulo lateral na laje atirando p/ baixo (folha nova, 4
      // quadros 300x316 exibidos a 152px como o pulo da ponte):
      // subida → ápice → descida → pouso agachado, cano p/ baixo
      const e = a as Enemy;
      const frame = (e.landT ?? 0) > 0 ? 3
        : (a.vy ?? 0) < -220 ? 0
        : (a.vy ?? 0) < 200 ? 1 : 2;
      drawFrame(ctx, set.jumpDown, frame * 300, 300, 316, x, feet, 152, a.face, -5, a.flash);
      if (showMuzzle) {
        const m = muzzleOf(a);
        drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face, muzzleAngle(a));
      }
      return;
    }
    if (a.pose === 'throwBomb' && imgOk(set.throwBomb)) {
      // folha nova do arremesso de granada (3 quadros 300x316):
      // arma o braço p/ trás → solta p/ cima/frente → acompanha
      const t = a.throwT ?? 0;
      const frame = t > 0.30 ? 0 : t > 0.15 ? 1 : 2;
      drawFrame(ctx, set.throwBomb, frame * 300, 300, 316, x, feet, 152, a.face, -5, a.flash);
      return;
    }
    if (a.pose === 'knife' && imgOk(set.knife)) {
      // facada corpo a corpo (Cris, 2026-12-23: 'ta parecendo um
      // sabre de luz'; depois 'como se fosse um terceiro braço ou
      // tentáculo. refaça'): folha v2 refeita do zero sobre o corpo
      // aprovado parado — EXATAMENTE dois braços: um segura a arma
      // de fogo abaixada (intacto), o outro, com braçadeira, arma
      // atrás com o cotovelo dobrado, corta p/ a frente e acompanha
      // p/ baixo; lâmina CURTA de aço fosco na mão, sem brilho.
      const e = a as Enemy;
      const prog = 1 - Math.max(0, Math.min(1, (e.knifeT ?? 0) / KNIFE_ANIM));
      const frame = prog < 0.34 ? 0 : prog < 0.7 ? 1 : 2;
      drawFrame(ctx, set.knife, frame * 300, 300, 316, x, feet, 152, a.face, -5, a.flash);
      return;
    }
    if (a.pose === 'aim' || a.pose === 'aimDown' || a.pose === 'knife') {
      const img = a.pose === 'aimDown' && imgOk(set.aimDown) ? set.aimDown : set.aim;
      if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
      // capanga1_aim 380x316 exibido a 190x158; clarão na ponta do cano
      // (pose 'knife' sem folha carregada cai aqui como fallback)
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(img, 0, 0, 380, 316, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (showMuzzle) {
        const m = muzzleOf(a);
        drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face, muzzleAngle(a));
      }
      return;
    }
    // parado / agachado atrás da cobertura (216x270, âncora do Palito)
    const crouching = a.pose === 'crouch' || a.pose === 'aimCrouch';
    const img = crouching ? set.crouch : set.idle;
    if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
    drawFrame(ctx, img, 0, 216, 270, x, feet, crouching ? 131 : 127, a.face, -12, a.flash);
    return;
  }

  // ── Dente (folhas próprias no estilo do livro, 2026-12-21) ──
  // Magro como um espantalho, sobretudo escuro até perto do chão,
  // botas militares, barba rala, olho caído, cigarro e canino
  // dourado — mesmo tamanho de exibição do Prata/Jay (em pé ~108px,
  // mirando ~118px, agachado ~87px, pés na linha do chão), fundo
  // transparente de verdade, sem quadrado atrás.
  if (a.kind === 'dente') {
    // Acertado no duelo (folha dedicada, Cris 2026-12-24):
    // recuo → dobra com a mão no peito → pose congelada por 1s.
    // Mesma âncora/tamanho da caminhada aprovada (190×158, pés
    // na base, bbox 112px), nasce virada p/ a esquerda.
    if (a.denteFallFrame !== undefined && imgOk(assets.denteFall)) {
      const frame = Math.max(0, Math.min(5, a.denteFallFrame));
      drawDenteFall(ctx, assets.denteFall, frame, x, feet, a.face, a.flash, a.settledT);
      return;
    }
    if (a.denteHitFrame !== undefined && imgOk(assets.denteHit)) {
      const frame = Math.max(0, Math.min(2, a.denteHitFrame));
      ctx.save();
      if (a.face > 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.denteHit, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      return;
    }
    // Atirando na falha da barra (folha aprovada 2026-12-22):
    // baixa → levanta → mira → recuo → abaixa; a folha já nasce
    // virada p/ a ESQUERDA (p/ o Prata), espelha só p/ a direita,
    // clarão igual ao da Jay na ponta do cano medida
    if (a.shootFrame !== undefined && imgOk(assets.denteShoot)) {
      const frame = Math.max(0, Math.min(4, a.shootFrame));
      ctx.save();
      if (a.face > 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.denteShoot, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (showMuzzle) {
        const m = muzzleOf(a);
        drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face);
      }
      return;
    }
    if (a.pose === 'run') {
      // Caminhada aprovada (Cris, 2026-12-22: 'nao esqueça de
      // animar as pernas de dente'): 6 quadros 190×158 exibidos a
      // 190×158 com os pés na base, pernas alternando embaixo do
      // sobretudo; o quadro vem da distância andada (anim, ver
      // updateDente) p/ a perna casar com o chão sem deslizar
      if (imgOk(assets.denteWalkV2)) {
        const frame = Math.floor(Math.abs(a.anim)) % 6;
        ctx.save();
        // a folha já nasce virada p/ a ESQUERDA (ele vem em direção
        // ao Prata): espelhar com face<0 fazia ele andar de costas
        // 'tipo moon walker' (Cris, 2026-12-22) — espelha só p/ a direita
        if (a.face > 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
        ctx.imageSmoothingEnabled = false;
        if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
        ctx.drawImage(assets.denteWalkV2, frame * 190, 0, 190, 158, x - 95, feet - 158, 190, 158);
        ctx.restore();
        ctx.imageSmoothingEnabled = true;
        return;
      }
      if (!imgOk(assets.denteWalk)) { drawSilhouette(ctx, a, camX); return; }
      // folha antiga 4 quadros 260x316 exibida a 152px (fallback)
      drawFrame(ctx, assets.denteWalk, runFrame * 260, 260, 316, x, feet, 152, a.face, -5, a.flash);
      return;
    }
    if (a.pose === 'aim') {
      if (!imgOk(assets.denteAim)) { drawSilhouette(ctx, a, camX); return; }
      // dente_aim 380x316 exibido a 190x158; clarão na ponta do cano
      ctx.save();
      if (a.face < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      ctx.imageSmoothingEnabled = false;
      if (a.flash > 0) ctx.filter = 'brightness(2.1) saturate(0.35)';
      ctx.drawImage(assets.denteAim, 0, 0, 380, 316, x - 95, feet - 158, 190, 158);
      ctx.restore();
      ctx.imageSmoothingEnabled = true;
      if (showMuzzle) {
        const m = muzzleOf(a);
        drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face);
      }
      return;
    }
    // parado/provocando e agachado (216x270, âncora do Palito)
    const crouching = a.pose === 'crouch' || a.pose === 'aimCrouch';
    const img = crouching ? assets.denteCrouch : assets.denteIdle;
    if (!imgOk(img)) { drawSilhouette(ctx, a, camX); return; }
    drawFrame(ctx, img, 0, 216, 270, x, feet, crouching ? 131 : 127, a.face, -12, a.flash);
    return;
  }

  drawSilhouette(ctx, a, camX);
}

// ── Cenário: Ruínas de Tamaré ao entardecer (cap. 5) ───────────────────────
// Pedido do Cris em 2026-12-18: cenário como descrito no livro e céu de
// entardecer NESTA fase (as fases 1/2 e o menu seguem no fundo sombrio
// original). O livro: "céu de chumbo" sobre o trecho estreito entre dois
// muros de concreto descascado; antigo setor HABITACIONAL tomado pelo
// mato, pela ferrugem e pelo silêncio dos fantasmas urbanos; estruturas
// caindo aos pedaços, concreto rachado contando histórias de famílias
// expulsas; beco fechado por paredes descascadas e destroços; prédio
// desmoronado do atirador; coluna rachada do Dente; caixa quebrado.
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
  // Céu RESTAURADO do estilo aprovado pelo Cris em 2026-12-18
  // (commit 8e1b965): ele perguntou em 2026-12-21 se as nuvens
  // tinham mudado — tinham: no commit ef3d155 (coberturas) o céu
  // foi reescrito com 11 discos escuros em 3 fileiras e sem as
  // faixas de fumaça no sol. Volta o desenho aprovado: degradê
  // chumbo→âmbar, sol baixo sujo cortado por fumaça e 4 nuvens
  // pesadas de massas translúcidas sobrepostas (repetidas a cada
  // 960px p/ cobrir a largura lógica dinâmica, mesmo desenho).
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, '#39404f');
  g.addColorStop(0.3, '#5c4c48');
  g.addColorStop(0.52, '#8a5a3e');
  g.addColorStop(0.72, '#c07a3e');
  g.addColorStop(0.85, '#9c5c34');
  g.addColorStop(1, '#5e3a28');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Sol baixo e sujo, quase encostando nos telhados (parallax lento).
  // Sol FIXO na tela (Cris, 2026-12-24: 'o parallax do sol muda
  // de posição como um vídeo que chega ao fim e repete em loop...
  // deve se manter sem esse corte do início ao fim da fase, como
  // o sol da vida real que tá sempre lá'): o % 120 fazia o disco
  // saltar 120px a cada 3000px de câmera. Sem parallax de loop:
  // mesma posição do início ao fim, fumaça cortando igual.
  const sunX = CANVAS_W * 0.72;
  const sunY = GROUND_Y - 178;
  const halo = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 150);
  halo.addColorStop(0, 'rgba(255,186,110,0.42)');
  halo.addColorStop(0.35, 'rgba(232,140,72,0.16)');
  halo.addColorStop(1, 'rgba(232,128,64,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = 'rgba(246,196,138,0.9)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
  ctx.fill();
  // Nuvem na frente do sol no MESMO estilo das de cima (Cris,
  // 2026-12-23: 'ainda tem a nuvem antiga que parece umas elipses
  // neutras, que estao na frente do sol. o certo é ser igual as
  // de cima que são mais bem feitas'): aglomerado de massas
  // translúcidas sobrepostas com barriga pegando o sol — fora as
  // 3 elipses neutras chapadas. Degradê, sol e nuvens de cima
  // aprovados intactos.
  for (const c of [
    { x: sunX - 70, y: sunY - 16, w: 430, h: 66 },
    { x: sunX + 150, y: sunY + 34, w: 300, h: 44 },
  ]) {
    for (const m of [{ dx: -0.3, dy: 0.08, rw: 0.3, rh: 0.42 }, { dx: -0.05, dy: -0.12, rw: 0.36, rh: 0.55 }, { dx: 0.24, dy: 0.05, rw: 0.28, rh: 0.4 }, { dx: 0.05, dy: 0.18, rw: 0.42, rh: 0.34 }]) {
      ctx.fillStyle = 'rgba(56,50,54,0.42)';
      ctx.beginPath();
      ctx.ellipse(c.x + c.w * m.dx, c.y + c.h * m.dy, c.w * m.rw, c.h * m.rh, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(200,120,70,0.13)'; // barriga pegando o sol
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + c.h * 0.34, c.w / 2.6, c.h / 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Nuvens pesadas de fim de tarde (desenho aprovado, 8e1b965)
  for (let rep = -960; rep < CANVAS_W + 960; rep += 960) {
    for (const c of [{ x: 110, y: 34, w: 360, h: 44 }, { x: 470, y: 20, w: 280, h: 32 }, { x: 760, y: 58, w: 320, h: 38 }, { x: 300, y: 84, w: 240, h: 26 }]) {
      // aglomerado de massas sobrepostas, nao um disco so
      // deslocamento contínuo no período do desenho (960): a
      // nuvem anda devagar sem saltar (o % 50 antigo cortava 50px)
      const ox = rep + c.x - (s.camera.x * 0.03) % 960;
      for (const m of [{ dx: -0.3, dy: 0.08, rw: 0.3, rh: 0.42 }, { dx: -0.05, dy: -0.12, rw: 0.36, rh: 0.55 }, { dx: 0.24, dy: 0.05, rw: 0.28, rh: 0.4 }, { dx: 0.05, dy: 0.18, rw: 0.42, rh: 0.34 }]) {
        ctx.fillStyle = 'rgba(56,50,54,0.42)';
        ctx.beginPath();
        ctx.ellipse(ox + c.w * m.dx, c.y + c.h * m.dy, c.w * m.rw, c.h * m.rh, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(200,120,70,0.13)'; // barriga da nuvem pegando o sol
      ctx.beginPath();
      ctx.ellipse(ox, c.y + c.h * 0.34, c.w / 2.6, c.h / 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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
          // Janelas em TAMANHO REAL p/ os personagens (Cris,
          // 2026-12-21: 'desproporcionais, pequenas demais; deixe
          // no tamanho real mesmo que precise reduzir o número'):
          // personagem ~118px, janela da camada próxima 40×68,
          // da distante 26×44 (menor pela distância, sem virar
          // grade de quadradinhos) — bem menos janelas por prédio
          const winW = detail ? 40 : 26;
          const winH = detail ? 68 : 44;
          const colStep = detail ? 74 : 50;
          const rowStep = detail ? 94 : 62;
          for (let row = 0; baseY - h + 14 + row * rowStep + winH < baseY - 10; row++) {
            const wy = baseY - h + 14 + row * rowStep;
            for (let col = 0; x + 14 + col * colStep + winW < x + w - 8; col++) {
              const wx = x + 14 + col * colStep;
              const wid = id * 37 + row * 11 + col;
              const r = rand3(wid, seed + 4);
              if (r < 0.18) continue; // parede cega / janela sumida
              ctx.fillStyle = 'rgba(12,10,12,0.92)'; // vão vazio, sem vidro
              ctx.fillRect(wx, wy, winW, winH);
              if (detail) {
                ctx.strokeStyle = 'rgba(150,124,96,0.4)'; // caixilho gasto
                ctx.lineWidth = 2;
                ctx.strokeRect(wx + 1, wy + 1, winW - 2, winH - 2);
                ctx.beginPath(); // travessas da janela grande
                ctx.moveTo(wx + winW / 2, wy); ctx.lineTo(wx + winW / 2, wy + winH);
                ctx.moveTo(wx, wy + winH / 2); ctx.lineTo(wx + winW, wy + winH / 2);
                ctx.stroke();
                if (r > 0.9) { // tábuas pregadas
                  ctx.strokeStyle = 'rgba(96,72,50,0.85)';
                  ctx.lineWidth = 5;
                  ctx.beginPath();
                  ctx.moveTo(wx - 2, wy + 14); ctx.lineTo(wx + winW + 2, wy + 26);
                  ctx.moveTo(wx - 2, wy + 46); ctx.lineTo(wx + winW + 2, wy + 36);
                  ctx.stroke();
                } else if (r > 0.8) { // caco de vidro pegando o entardecer
                  ctx.fillStyle = 'rgba(255,166,92,0.4)';
                  ctx.beginPath();
                  ctx.moveTo(wx + 3, wy + winH - 3);
                  ctx.lineTo(wx + winW * 0.6, wy + 16);
                  ctx.lineTo(wx + winW - 3, wy + winH - 3);
                  ctx.closePath();
                  ctx.fill();
                }
                if (rand3(wid, seed + 8) > 0.72) rust3(ctx, wx + winW / 2, wy + winH, 22 + rand3(wid, seed + 9) * 30, 6);
              }
            }
            // varanda de um apartamento por andar (camada da frente)
            if (detail && w > 150 && rand3(id + row, seed + 10) > 0.5) {
              const bx = x + 14 + rand3(id + row, seed + 11) * Math.max(10, w - 120);
              const bw = 88; // varanda proporcional à janela grande
              ctx.fillStyle = 'rgba(40,33,29,0.95)';
              ctx.fillRect(bx, wy + winH + 2, bw, 6); // laje
              ctx.strokeStyle = 'rgba(20,17,16,0.9)';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(bx, wy + winH + 2); ctx.lineTo(bx, wy + 30);
              ctx.moveTo(bx + bw, wy + winH + 2); ctx.lineTo(bx + bw, wy + 30);
              ctx.moveTo(bx, wy + 30); ctx.lineTo(bx + bw, wy + 30);
              for (let k = 1; k < 8; k++) {
                ctx.moveTo(bx + k * (bw / 8), wy + winH + 2);
                ctx.lineTo(bx + k * (bw / 8), wy + 30);
              }
              ctx.stroke();
              if (rand3(id + row, seed + 12) > 0.6) { // roupa esquecida no varal
                ctx.strokeStyle = 'rgba(30,26,24,0.8)';
                ctx.beginPath();
                ctx.moveTo(bx + 6, wy + 24); ctx.lineTo(bx + bw - 6, wy + 24);
                ctx.stroke();
                ctx.fillStyle = 'rgba(122,96,84,0.75)';
                ctx.fillRect(bx + 16, wy + 24, 20, 26);
                ctx.fillStyle = 'rgba(84,92,104,0.7)';
                ctx.fillRect(bx + 48, wy + 24, 17, 21);
              }
              rust3(ctx, bx + 12, wy + winH + 8, 30, 7);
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
  // ferro-velho (trecho 9): SEM casas no fundo — os blocos do
  // parallax apagam com fade conforme a câmera entra na área (céu
  // aprovado intacto; a cerca e as pilhas de sucata do drawWorld3
  // assumem o fundo imediato). Transição suave nas bordas.
  const camCenter = s.camera.x + CANVAS_W / 2;
  const scrapDist = camCenter < SCRAP_X0 ? SCRAP_X0 - camCenter
    : camCenter > SCRAP_X1 ? camCenter - SCRAP_X1 : 0;
  const houseAlpha = Math.max(0, Math.min(1, scrapDist / 650));
  if (houseAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = houseAlpha;
    layer(0.15, GROUND_Y + 6, 150, 320, 'rgba(116,88,72,0.9)', 31, false);
    layer(0.42, GROUND_Y + 10, 80, 205, 'rgba(74,60,50,0.97)', 47, true);
    ctx.restore();
  }
}

// Sombra da cobertura: desenhada no mundo, ATRÁS dos atores (a
// cobertura em si vai sempre na frente deles — ver drawFase3).
function drawCoverShadow(
  ctx: CanvasRenderingContext2D, c: Cover, camX: number, s?: Fase3State,
): void {
  // Caixa d'água da laje SEM sombra (Cris, 2026-12-23): a elipse
  // sob ela ficava flutuando/bugada sobre a laje no print dele.
  // Só a sombra dela sai — arte, tamanho, hitbox e cobertura da
  // caixa intactos, e as sombras das outras coberturas também.
  // A caixa da torre não tem elipse própria sob ela (a sombra no
  // chão é da estrutura da torre) e segue como aprovada.
  if (c.kind === 'caixa') return;
  const cx = c.x - camX;
  if (cx + c.w < -30 || cx > CANVAS_W + 30) return;
  // morto inimigo encostado nesta cobertura: a elipse dela não
  // desenha sob o cadáver (Cris, 2026-12-24: 'ainda tem sombra
  // em cima dos inimigos que morrem na laje' — era esta elipse
  // da cobertura somada ao corpo enterrado). Cobertura sem
  // cadáver encostado mantém a sombra aprovada.
  if (s && s.enemies.some((e) => e.phase === 'dead'
    && Math.abs(e.feetY - (c.y ?? GROUND_Y)) < 3
    && e.x + 70 > c.x - 30 && e.x - 70 < c.x + c.w + 46)) return;
  // sombra longa do entardecer no chão (como na Fase 2, mais quente)
  ctx.fillStyle = 'rgba(24,12,8,0.5)';
  ctx.beginPath();
  ctx.ellipse(cx + c.w / 2 + 16, (c.y ?? GROUND_Y) + 4, c.w / 2 + 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCover(ctx: CanvasRenderingContext2D, c: Cover, camX: number, assets: Fase3DrawAssets): void {
  const cx = c.x - camX;
  const GROUND_Y = c.y ?? 410; // nível da cobertura (rua ou laje do telhado)
  if (cx + c.w < -30 || cx > CANVAS_W + 30) return;

  // SÓ pixel art (Cris, 2026-12-21): sem obstáculo vetor desenhado
  // por código. Se o sprite ainda não carregou, fica só a sombra
  // (drawCoverShadow) até ele chegar — nada de parede chapada.
  if (c.kind === 'caixaMadeira') {
    // A caixa de madeira DA FASE 1 (box 65×55): mesmo desenho do
    // render.ts da Fase 1 — madeira marrom, tábuas, X de reforço e
    // parafusos de canto. Rachada ganha só a rachadura por cima.
    const x = cx, y = GROUND_Y - CRATE_H, w = CRATE_W, h = CRATE_H;
    ctx.fillStyle = '#5c3d1a'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#7a5228'; ctx.fillRect(x, y, w, 6);
    ctx.fillStyle = '#3a2510'; ctx.fillRect(x, y + h - 8, w, 8);
    ctx.fillStyle = '#6e4820'; ctx.fillRect(x, y, 5, h);
    ctx.fillStyle = '#2e1a08'; ctx.fillRect(x + w - 5, y, 5, h);
    ctx.strokeStyle = 'rgba(40,20,5,0.4)'; ctx.lineWidth = 1;
    for (let ly = y + 14; ly < y + h - 6; ly += 14) {
      ctx.beginPath(); ctx.moveTo(x + 3, ly); ctx.lineTo(x + w - 3, ly); ctx.stroke();
    }
    ctx.strokeStyle = '#3d2410'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 4); ctx.lineTo(x + w - 4, y + h - 9);
    ctx.moveTo(x + w - 4, y + 4); ctx.lineTo(x + 4, y + h - 9);
    ctx.stroke();
    ctx.fillStyle = '#9a8070';
    ctx.fillRect(x + 3, y + 3, 4, 4); ctx.fillRect(x + w - 7, y + 3, 4, 4);
    ctx.fillRect(x + 3, y + h - 11, 4, 4); ctx.fillRect(x + w - 7, y + h - 11, 4, 4);
    if (c.cracked) {
      ctx.strokeStyle = 'rgba(20,10,2,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 14, y + 6); ctx.lineTo(x + 26, y + 20); ctx.lineTo(x + 20, y + 30);
      ctx.lineTo(x + 34, y + 42); ctx.lineTo(x + 30, y + h - 6);
      ctx.moveTo(x + 26, y + 20); ctx.lineTo(x + 42, y + 26);
      ctx.stroke();
    }
    return;
  }
  if (c.kind === 'pneuFerro') {
    // Pilha de pneus DA FASE 1 (tireHideout do editor, 90×113,
    // topo a 104px e base afundada 9px — igual ao print dele).
    const img = assets.pneuFase1;
    if (imgOk(img)) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, cx, GROUND_Y - TIRE_TOP, TIRE_W, TIRE_H);
      ctx.imageSmoothingEnabled = true;
    } else {
      ctx.fillStyle = '#1c1c1e';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(cx + TIRE_W / 2, GROUND_Y - 16 - i * 26, 42, 15, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }
  if (c.kind === 'carro') {
    // O carro abandonado DA FASE 1, uma vez só: sprite 474×474 com
    // base em GY-283 e rotação de 1°, igual à plataforma sprite do
    // editor (x:16542 w:474 h:474). Só o retângulo do corpo desenha
    // (o da cabine é só colisão/cobertura).
    if (c.y !== undefined) return;
    const img = assets.carroFase1;
    if (!imgOk(img)) return;
    ctx.save();
    ctx.translate(SCRAP_CAR_X - camX + SCRAP_CAR_W / 2, 410 - 283 + SCRAP_CAR_W / 2);
    ctx.rotate(Math.PI / 180);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, -SCRAP_CAR_W / 2, -SCRAP_CAR_W / 2, SCRAP_CAR_W, SCRAP_CAR_W);
    ctx.restore();
    ctx.imageSmoothingEnabled = true;
    return;
  }
  const img = c.kind === 'pneus' ? assets.coverPneus
    : c.kind === 'mureta' ? assets.coverMureta
    : c.kind === 'muretaLarga' ? assets.coverMuretaLarga
    : c.kind === 'caixa' ? assets.coverCaixa
    : assets.coverBloco;
  if (!imgOk(img)) return;
  // Sprite no tamanho natural de exibição, só ENTERRADO p/ o topo
  // desenhado ficar a ≤72px do chão (Cris, 2026-12-21: bloco mais
  // achatado, bala de quem está em pé passa por cima, abaixado se
  // esconde atrás). Sem achatar a arte: a parte enterrada é
  // recortada na linha do chão (+2, base de sempre). Topo medido
  // no alfa de cada sprite: mureta afunda 34, bloco 31,5.
  // pneus MAIS LARGOS e no topo das outras coberturas (Cris,
  // 2026-12-21: baixos demais, o tiro da Jay acertava o capanga
  // abaixado atrás deles): pilha 190px de vão x topo a 72px,
  // base afundada no chão como aprovado (sprite 300x139 na
  // proporção natural 190x88, enterrado 14px, sem esticar);
  // abaixado atrás protegido, em pé atrás exposto. Caixa
  // d'água rachada do telhado no mesmo topo de 72px.
  const sprite = c.kind === 'pneus' ? { h: 88, sink: 14 }
    : c.kind === 'mureta' ? { h: 120, sink: 34 }
    : c.kind === 'bloco' ? { h: 120, sink: 31.5 }
    : c.kind === 'caixa' ? { h: 120, sink: 33 }
    : { h: 83, sink: 0 }; // muretaLarga
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - 4, 0, c.w + 8, GROUND_Y + 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, cx, GROUND_Y - sprite.h + 2 + sprite.sink, c.w, sprite.h);
  ctx.restore();
  ctx.imageSmoothingEnabled = true;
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
  // janelas vazias da moradia antiga em tamanho real (48×84,
  // personagem ~118px) — menos janelas, proporcionais
  for (let col = 0; x + 30 + col * 112 < x + w - 40; col++) {
    const wx = x + 30 + col * 112;
    const wy = GROUND_Y - h + 20;
    if (wy + 84 > GROUND_Y - 16) continue;
    ctx.fillStyle = 'rgba(14,11,12,0.95)';
    ctx.fillRect(wx, wy, 48, 84);
    ctx.strokeStyle = 'rgba(158,130,100,0.4)';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx + 1, wy + 1, 46, 82);
    ctx.beginPath();
    ctx.moveTo(wx + 24, wy); ctx.lineTo(wx + 24, wy + 84);
    ctx.moveTo(wx, wy + 42); ctx.lineTo(wx + 48, wy + 42);
    ctx.stroke();
    if (rand3(seed + col, 137) > 0.55) { // cortina esquecida, desbotada
      ctx.fillStyle = 'rgba(140,116,96,0.55)';
      ctx.beginPath();
      ctx.moveTo(wx + 3, wy + 3);
      ctx.lineTo(wx + 23, wy + 3);
      ctx.lineTo(wx + 17, wy + 58);
      ctx.lineTo(wx + 4, wy + 50);
      ctx.closePath();
      ctx.fill();
    }
    rust3(ctx, wx + 24, wy + 84, 34, 9);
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


// Ponte de madeira + torre da caixa d'água (rascunho do Cris,
// 2026-12-23; ponte dobrada e torre maior/caixa menor em pixel
// art a pedido dele no mesmo dia), no mesmo nível de detalhe do
// cenário das ruínas: deck de tábuas com veio, pregos e viga
// embaixo sobre um vão escuro com água no fundo; torre alta em
// sprite pixel art (pernas de aço enferrujado, travessas,
// escada na frente, cano com registro) e a caixa menor também
// em sprite, desenhada em drawFase3 NA FRENTE do sniper que
// fica atrás dela. Sem corrimão e sem cobertura no deck:
// atravessou, está exposto.
function drawBridgeTower3(ctx: CanvasRenderingContext2D, camX: number, assets: Fase3DrawAssets, s?: Fase3State): void {
  const bx0 = BRIDGE_X0 - camX;
  const bx1 = BRIDGE_X1 - camX;
  if (bx1 > -40 && bx0 < CANVAS_W + 40) {
    // vão sob a ponte: garganta escura, estratos de pedra e água
    const vg = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_H);
    vg.addColorStop(0, '#241812');
    vg.addColorStop(0.55, '#180f0a');
    vg.addColorStop(1, '#0e0a08');
    ctx.fillStyle = vg;
    ctx.fillRect(bx0, GROUND_Y, bx1 - bx0, CANVAS_H - GROUND_Y);
    ctx.strokeStyle = 'rgba(120,92,64,0.28)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 9; i++) {
      const yy = GROUND_Y + 16 + i * 9 + rand3(i, 701) * 4;
      ctx.beginPath();
      ctx.moveTo(bx0 + rand3(i, 703) * 90, yy);
      ctx.lineTo(bx1 - rand3(i, 707) * 90, yy + (rand3(i, 709) - 0.5) * 5);
      ctx.stroke();
    }
    // água parada no fundo pegando o entardecer
    ctx.fillStyle = 'rgba(38,54,52,0.9)';
    ctx.fillRect(bx0 + 26, CANVAS_H - 13, bx1 - bx0 - 52, 13);
    ctx.fillStyle = 'rgba(255,166,92,0.35)';
    for (let i = 0; i < 7; i++) {
      const gx = bx0 + 60 + rand3(i, 711) * (bx1 - bx0 - 130);
      ctx.fillRect(gx, CANVAS_H - 10 + rand3(i, 713) * 5, 18 + rand3(i, 717) * 30, 2);
    }
    // apoios de madeira descendo p/ o vão + travessas em X
    const posts = [280, 560, 840, 1120, 1400].map((off) => BRIDGE_X0 + off);
    ctx.strokeStyle = '#4a3018';
    ctx.lineWidth = 15;
    ctx.beginPath();
    for (const px of posts) {
      ctx.moveTo(px - camX, GROUND_Y + 26);
      ctx.lineTo(px - camX, CANVAS_H + 4);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(92,60,34,0.9)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    const braces: Array<[number, number, number, number]> = [];
    const anchors = [BRIDGE_X0 + 8, ...posts, BRIDGE_X1 - 8];
    for (let i = 0; i < anchors.length - 1; i++) {
      braces.push([anchors[i], CANVAS_H - 6, anchors[i + 1], GROUND_Y + 34]);
      if (i > 0 && i < anchors.length - 2) {
        braces.push([anchors[i + 1], CANVAS_H - 6, anchors[i], GROUND_Y + 34]);
      }
    }
    for (const [ax, ay, bxx, by] of braces) {
      ctx.moveTo(ax - camX, ay);
      ctx.lineTo(bxx - camX, by);
    }
    ctx.stroke();
    // encontros de pedra nas duas pontas do deck
    for (const ex of [bx0 - 30, bx1 - 6]) {
      ctx.fillStyle = '#55463a';
      ctx.fillRect(ex, GROUND_Y - 2, 36, CANVAS_H - GROUND_Y + 2);
      ctx.fillStyle = '#6e5138';
      ctx.fillRect(ex, GROUND_Y - 2, 36, 4);
      crack3(ctx, ex + 12, GROUND_Y + 4, 64, Math.round(ex + camX), 0.6);
      crack3(ctx, ex + 26, GROUND_Y + 10, 46, Math.round(ex + camX) + 5, 0.5);
    }
    // viga longitudinal sob o deck
    ctx.fillStyle = '#4f3419';
    ctx.fillRect(bx0 - 8, GROUND_Y + 24, bx1 - bx0 + 16, 13);
    ctx.fillStyle = 'rgba(255,170,100,0.16)';
    ctx.fillRect(bx0 - 8, GROUND_Y + 24, bx1 - bx0 + 16, 3);
    // deck de tábuas: topo na linha do chão (pés nele), face
    // frontal com veio, nós e pregos; sem corrimão (exposto)
    ctx.fillStyle = '#6e4a2c';
    ctx.fillRect(bx0 - 8, GROUND_Y, bx1 - bx0 + 16, 25);
    ctx.fillStyle = '#96683e'; // borda do topo pegando o sol baixo
    ctx.fillRect(bx0 - 8, GROUND_Y, bx1 - bx0 + 16, 3);
    ctx.fillStyle = 'rgba(46,28,14,0.55)'; // sombra da face frontal
    ctx.fillRect(bx0 - 8, GROUND_Y + 17, bx1 - bx0 + 16, 8);
    for (let px = BRIDGE_X0 - 8; px < BRIDGE_X1 + 8; px += 46) {
      const sx = px - camX;
      ctx.fillStyle = 'rgba(30,18,8,0.85)'; // junta entre tábuas
      ctx.fillRect(sx, GROUND_Y + 2, 2.4, 23);
      // veio da madeira da tábua
      ctx.strokeStyle = 'rgba(52,32,16,0.55)';
      ctx.lineWidth = 1.3;
      for (let gline = 0; gline < 3; gline++) {
        const gy = GROUND_Y + 7 + gline * 6 + rand3(px + gline, 719) * 3;
        ctx.beginPath();
        ctx.moveTo(sx + 4, gy);
        ctx.quadraticCurveTo(sx + 23, gy + (rand3(px + gline, 721) - 0.5) * 4, sx + 43, gy);
        ctx.stroke();
      }
      if (rand3(px, 723) > 0.55) { // nó da madeira
        ctx.fillStyle = 'rgba(44,26,12,0.8)';
        ctx.beginPath();
        ctx.ellipse(sx + 12 + rand3(px, 727) * 22, GROUND_Y + 9 + rand3(px, 729) * 9, 3.4, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#2c2118'; // pregos nas pontas da tábua
      ctx.fillRect(sx + 5, GROUND_Y + 5, 2.6, 2.6);
      ctx.fillRect(sx + 38, GROUND_Y + 5, 2.6, 2.6);
      ctx.fillRect(sx + 5, GROUND_Y + 19, 2.6, 2.6);
      ctx.fillRect(sx + 38, GROUND_Y + 19, 2.6, 2.6);
    }
  }

  const tcx = TOWER_CX - camX;
  if (tcx > -220 && tcx < CANVAS_W + 220) {
    // sombra longa da torre no chão — some se houver inimigo
    // morto encostado na base (nenhuma sombra sob cadáver
    // inimigo, Cris 2026-12-24; a estrutura em si não muda)
    const corpseAtBase = !!s && s.enemies.some((e) => e.phase === 'dead'
      && Math.abs(e.feetY - GROUND_Y) < 14
      && Math.abs(e.x - (TOWER_CX + 26)) < 190);
    if (!corpseAtBase) {
      ctx.fillStyle = 'rgba(24,12,8,0.5)';
      ctx.beginPath();
      ctx.ellipse(tcx + 26, GROUND_Y + 5, 168, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    const tankBottom = TOWER_TOP_Y + TOWER_TANK_H;
    if (imgOk(assets.torreEstrutura)) {
      // estrutura pixel art da torre maior (260×280 exibida):
      // pernas/travessas/escada/cano com registro, base no chão,
      // topo encostando embaixo da caixa menor
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(assets.torreEstrutura, tcx - 130, GROUND_Y - 280, 260, 280);
      ctx.imageSmoothingEnabled = true;
    } else {
      // fallback sem o sprite: estrutura detalhada por código,
      // nas mesmas medidas da torre maior
      ctx.lineCap = 'round';
      const leg = (topX: number, botX: number, color: string, w: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(tcx + topX, tankBottom - 4);
        ctx.lineTo(tcx + botX, GROUND_Y + 2);
        ctx.stroke();
      };
      leg(-84, -104, '#4c3423', 11);
      leg(84, 104, '#4c3423', 11);
      leg(-58, -76, '#5f4128', 9);
      leg(58, 76, '#5f4128', 9);
      ctx.strokeStyle = 'rgba(96,62,38,0.92)';
      ctx.lineWidth = 6;
      for (const [y1, y2] of [[tankBottom + 8, GROUND_Y - 150], [GROUND_Y - 150, GROUND_Y - 4]] as const) {
        ctx.beginPath();
        ctx.moveTo(tcx - 96, y2);
        ctx.lineTo(tcx + 96, y1);
        ctx.moveTo(tcx + 96, y2);
        ctx.lineTo(tcx - 96, y1);
        ctx.moveTo(tcx - 100, y2);
        ctx.lineTo(tcx + 100, y2);
        ctx.stroke();
      }
      ctx.fillStyle = '#55463a';
      ctx.fillRect(tcx - 118, GROUND_Y - 8, 34, 10);
      ctx.fillRect(tcx + 84, GROUND_Y - 8, 34, 10);
      ctx.fillStyle = '#4f3419';
      ctx.fillRect(TOWER_TANK_X - 12 - camX, tankBottom - 6, TOWER_TANK_W + 24, 13);
      // escada de ferro na frente (desenho dele), base até a caixa
      ctx.strokeStyle = '#5a3a28';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(tcx - 17, GROUND_Y);
      ctx.lineTo(tcx - 17, tankBottom);
      ctx.moveTo(tcx + 17, GROUND_Y);
      ctx.lineTo(tcx + 17, tankBottom);
      ctx.stroke();
      ctx.strokeStyle = '#7a4e30';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let ry = GROUND_Y - 18; ry > tankBottom + 8; ry -= 24) {
        ctx.moveTo(tcx - 17, ry);
        ctx.lineTo(tcx + 17, ry);
      }
      ctx.stroke();
      vine3(ctx, tcx - 90, GROUND_Y, 150, 17521);
    }
  }
}

// Caixa d'água menor da torre (sprite pixel art novo), desenhada
// em drawFase3 numa camada NA FRENTE do sniper escondido atrás
// dela e atrás de quem está no chão na base.
function drawTowerTank3(ctx: CanvasRenderingContext2D, camX: number, assets: Fase3DrawAssets): void {
  const sx = TOWER_TANK_X - camX;
  if (sx + TOWER_TANK_W < -30 || sx > CANVAS_W + 30) return;
  if (imgOk(assets.torreCaixa)) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(assets.torreCaixa, sx, TOWER_TOP_Y, TOWER_TANK_W, TOWER_TANK_H);
    ctx.imageSmoothingEnabled = true;
    return;
  }
  // fallback sem o sprite: caixa detalhada por código, menor
  ctx.fillStyle = '#6b5a48';
  ctx.fillRect(sx + 6, TOWER_TOP_Y + 10, TOWER_TANK_W - 12, TOWER_TANK_H - 18);
  ctx.fillStyle = '#7d6a54';
  ctx.beginPath();
  ctx.moveTo(sx + 2, TOWER_TOP_Y + 14);
  ctx.lineTo(sx + TOWER_TANK_W / 2, TOWER_TOP_Y);
  ctx.lineTo(sx + TOWER_TANK_W - 2, TOWER_TOP_Y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,30,22,0.7)';
  ctx.lineWidth = 3;
  for (const by of [36, 62, 86]) {
    ctx.beginPath();
    ctx.moveTo(sx + 6, TOWER_TOP_Y + by);
    ctx.lineTo(sx + TOWER_TANK_W - 6, TOWER_TOP_Y + by);
    ctx.stroke();
  }
  crack3(ctx, sx + TOWER_TANK_W * 0.68, TOWER_TOP_Y + 14, 72, TOWER_CX, 0.6);
  rust3(ctx, sx + 34, TOWER_TOP_Y + 24, 60, 9);
}

function drawWorld3(ctx: CanvasRenderingContext2D, s: Fase3State, assets: Fase3DrawAssets): void {
  const camX = s.camera.x;
  drawBackdrop3(ctx, s);

  // Paredes do beco entre os blocos (fundo imediato, atrás dos
  // atores), geradas ao longo do mundo 4x com variação determinística
  for (let wx = 90; wx < WORLD_MAX - 300; wx += 620) {
    const w = 300 + Math.floor(rand3(wx, 401) * 90);
    // trecho 11: nada de parede de fundo atravessando a ponte/torre
    if (wx + w > BRIDGE_X0 - 30 && wx < TOWER_TANK_X + TOWER_TANK_W + 20) continue;
    // trecho 9 (ferro-velho): nada de parede de casa no fundo
    if (wx + w > SCRAP_X0 - 30 && wx < SCRAP_X1 + 30) continue;
    const h = 128 + Math.floor(rand3(wx, 409) * 42);
    const sx = wx - camX;
    if (sx + w > -20 && sx < CANVAS_W + 20) drawRuinWall3(ctx, sx, w, h, wx);
  }

  // Fundo do ferro-velho (trecho 9): cerca de chapa enferrujada +
  // pilhas de sucata/pneus ao fundo, no lugar das casas — céu de
  // entardecer aprovado por cima, transição nas bordas do trecho
  {
    const fx0 = SCRAP_X0 - 60 - camX;
    const fx1 = SCRAP_X1 + 60 - camX;
    if (fx1 > -40 && fx0 < CANVAS_W + 40) {
      // pilhas de sucata distantes (silhuetas baixas)
      ctx.fillStyle = 'rgba(74,60,50,0.85)';
      for (const [px, pw, ph] of [[120, 300, 64], [520, 380, 82], [980, 340, 58]] as const) {
        const sx = SCRAP_X0 + px - camX;
        ctx.beginPath();
        ctx.moveTo(sx, GROUND_Y);
        ctx.lineTo(sx + pw * 0.3, GROUND_Y - ph);
        ctx.lineTo(sx + pw * 0.62, GROUND_Y - ph * 0.8);
        ctx.lineTo(sx + pw, GROUND_Y);
        ctx.closePath(); ctx.fill();
      }
      // cerca de chapa ondulada enferrujada
      const fenceTop = GROUND_Y - 96;
      for (let x = Math.max(fx0, -60); x < Math.min(fx1, CANVAS_W + 60); x += 46) {
        const shade = rand3(Math.round(x + camX), 907);
        ctx.fillStyle = shade > 0.5 ? '#5c4a3a' : '#524134';
        ctx.fillRect(x, fenceTop, 44, 96);
        ctx.fillStyle = 'rgba(255,170,100,0.10)';
        ctx.fillRect(x, fenceTop, 5, 96);
        ctx.fillStyle = 'rgba(20,14,10,0.5)';
        ctx.fillRect(x + 40, fenceTop, 4, 96);
        rust3(ctx, x + 22, fenceTop + 8, 62, 8);
      }
      ctx.fillStyle = '#6e5138'; // topo da cerca pegando o sol
      ctx.fillRect(Math.max(fx0, -60), fenceTop, Math.min(fx1, CANVAS_W + 60) - Math.max(fx0, -60), 4);
      // mourões
      ctx.fillStyle = '#3e2f24';
      for (let x = SCRAP_X0 - 60; x <= SCRAP_X1 + 60; x += 230) {
        const sx = x - camX;
        if (sx < -30 || sx > CANVAS_W + 30) continue;
        ctx.fillRect(sx - 5, fenceTop - 14, 10, 110);
      }
      vine3(ctx, SCRAP_X0 + 300 - camX, GROUND_Y, 84, 909);
      vine3(ctx, SCRAP_X0 + 1050 - camX, GROUND_Y, 76, 911);
    }
  }

  // Casas dos trechos de telhado: fachada de Tamaré até a laje
  // jogável (telhas/laje rachada no topo, caixa d'água e antena em
  // algumas, varal esquecido, mato subindo) + escada de ferro
  // enferrujado na fachada. A rua embaixo segue jogável na frente.
  for (const pl of FASE3_PLATFORMS) {
    if (pl.seg === SNIPER_SEG) continue; // topo da torre: sem fachada de casa atrás dela
    const sx = pl.x - camX;
    if (sx + pl.w < -30 || sx > CANVAS_W + 30) continue;
    const seed = pl.x;
    ctx.fillStyle = '#4d4137';
    ctx.fillRect(sx, pl.y, pl.w, GROUND_Y - pl.y);
    ctx.fillStyle = 'rgba(255,170,100,0.07)';
    ctx.fillRect(sx, pl.y, pl.w * 0.4, GROUND_Y - pl.y);
    // janelas vazias da fachada em tamanho real (48×80 ao lado
    // do personagem de ~118px) — uma fileira, menos janelas
    for (let col = 0; sx + 34 + col * 116 < sx + pl.w - 44; col++) {
      const wy = pl.y + 30;
      if (wy + 80 > GROUND_Y - 10) continue;
      if (rand3(seed + col * 3, 421) < 0.2) continue;
      ctx.fillStyle = 'rgba(14,11,12,0.95)';
      ctx.fillRect(sx + 34 + col * 116, wy, 48, 80);
      ctx.strokeStyle = 'rgba(158,130,100,0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx + 35 + col * 116, wy + 1, 46, 78);
      ctx.beginPath();
      ctx.moveTo(sx + 58 + col * 116, wy); ctx.lineTo(sx + 58 + col * 116, wy + 80);
      ctx.moveTo(sx + 34 + col * 116, wy + 40); ctx.lineTo(sx + 82 + col * 116, wy + 40);
      ctx.stroke();
      rust3(ctx, sx + 58 + col * 116, wy + 80, 30, 8);
    }
    peel3(ctx, sx + pl.w * 0.3, pl.y + (GROUND_Y - pl.y) * 0.55, 54, 40, seed + 3);
    crack3(ctx, sx + pl.w * 0.68, pl.y + 10, (GROUND_Y - pl.y) * 0.7, seed + 7, 0.55);
    vine3(ctx, sx + 14, GROUND_Y, (GROUND_Y - pl.y) * 0.62, seed + 11);
    // laje do telhado: espessura, topo pegando o sol, telhas rachadas
    ctx.fillStyle = '#463c32';
    ctx.fillRect(sx - 6, pl.y - 3, pl.w + 12, 10);
    ctx.fillStyle = '#96683e';
    ctx.fillRect(sx - 6, pl.y - 3, pl.w + 12, 3);
    ctx.strokeStyle = 'rgba(24,18,14,0.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let tx = sx + 26; tx < sx + pl.w - 8; tx += 42) {
      ctx.moveTo(tx, pl.y + 1);
      ctx.lineTo(tx + 12, pl.y + 6);
    }
    ctx.stroke();
    // antena torta / varal em algumas lajes
    if (rand3(seed, 431) > 0.45) {
      const ax = sx + pl.w - 52;
      ctx.strokeStyle = 'rgba(28,22,20,0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ax, pl.y - 2);
      ctx.lineTo(ax + 8, pl.y - 52);
      ctx.moveTo(ax - 12, pl.y - 40);
      ctx.lineTo(ax + 26, pl.y - 44);
      ctx.moveTo(ax - 8, pl.y - 28);
      ctx.lineTo(ax + 22, pl.y - 31);
      ctx.stroke();
    }
    if (rand3(seed, 433) > 0.55 && pl.w > 300) {
      const vx = sx + 40;
      ctx.strokeStyle = 'rgba(30,26,24,0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(vx, pl.y - 34);
      ctx.lineTo(vx + 96, pl.y - 30);
      ctx.stroke();
      ctx.fillStyle = 'rgba(122,96,84,0.8)';
      ctx.fillRect(vx + 14, pl.y - 33, 16, 20);
      ctx.fillStyle = 'rgba(84,92,104,0.75)';
      ctx.fillRect(vx + 52, pl.y - 32, 13, 16);
      ctx.strokeStyle = '#3a2f28';
      ctx.beginPath();
      ctx.moveTo(vx, pl.y); ctx.lineTo(vx, pl.y - 34);
      ctx.moveTo(vx + 96, pl.y); ctx.lineTo(vx + 96, pl.y - 30);
      ctx.stroke();
    }
  }
  // escadas de ferro enferrujado (atrás de quem sobe)
  for (const lad of FASE3_LADDERS) {
    const sx = lad.x - camX;
    if (sx < -40 || sx > CANVAS_W + 40) continue;
    ctx.strokeStyle = '#5a3a28';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx - 15, GROUND_Y);
    ctx.lineTo(sx - 15, lad.topY - 26);
    ctx.moveTo(sx + 15, GROUND_Y);
    ctx.lineTo(sx + 15, lad.topY - 26);
    ctx.stroke();
    ctx.strokeStyle = '#6e4a32';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let ry = GROUND_Y - 18; ry > lad.topY - 14; ry -= 24) {
      ctx.moveTo(sx - 15, ry);
      ctx.lineTo(sx + 15, ry);
    }
    ctx.stroke();
    // suportes na fachada + ferrugem
    ctx.strokeStyle = 'rgba(74,52,40,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let ry = GROUND_Y - 60; ry > lad.topY; ry -= 84) {
      ctx.moveTo(sx - 15, ry); ctx.lineTo(sx - 26, ry + 8);
      ctx.moveTo(sx + 15, ry); ctx.lineTo(sx + 26, ry + 8);
    }
    ctx.stroke();
    rust3(ctx, sx - 15, lad.topY + 30, 70, 6);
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

  // Prédios desmoronados dos atiradores desprotegidos (trechos 2
  // e 5; o do trecho 3 saiu na redução de 2026-12-23)
  const drawRoofBuilding = (bx: number, w: number) => {
    // Prédio desmoronado do atirador do telhado (bloco habitacional)
    const roofX = bx - camX;
    const bw = w - 12; // corpo do prédio; a laje passa 6px de cada lado
    ctx.fillStyle = '#4d4137';
    ctx.fillRect(roofX, ROOF_Y, bw, GROUND_Y - ROOF_Y);
    ctx.fillStyle = '#7a5a3c';
    ctx.fillRect(roofX - 6, ROOF_Y - 8, w, 5); // laje quebrada no sol
    ctx.fillStyle = '#463c32';
    ctx.fillRect(roofX - 6, ROOF_Y - 3, w, 7);
    // canto desmoronado da laje
    ctx.fillStyle = '#4d4137';
    ctx.beginPath();
    ctx.moveTo(roofX + bw - 54, ROOF_Y - 8);
    ctx.lineTo(roofX + bw + 6, ROOF_Y - 8);
    ctx.lineTo(roofX + bw + 6, ROOF_Y + 26);
    ctx.lineTo(roofX + bw - 24, ROOF_Y + 12);
    ctx.lineTo(roofX + bw - 42, ROOF_Y + 22);
    ctx.closePath();
    ctx.fill();
    const wins = w > 400
      ? [{ x: 28, y: 30 }, { x: 150, y: 30 }, { x: 272, y: 30 }, { x: 394, y: 30 }, { x: 89, y: 90 }, { x: 333, y: 90 }]
      : [{ x: 28, y: 30 }, { x: 118, y: 30 }, { x: 73, y: 90 }];
    for (const win of wins) {
      ctx.fillStyle = 'rgba(14,11,12,0.95)';
      ctx.fillRect(roofX + win.x, ROOF_Y + win.y, 36, 46);
      ctx.strokeStyle = 'rgba(158,130,100,0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(roofX + win.x + 1, ROOF_Y + win.y + 1, 34, 44);
      ctx.beginPath();
      ctx.moveTo(roofX + win.x + 18, ROOF_Y + win.y);
      ctx.lineTo(roofX + win.x + 18, ROOF_Y + win.y + 46);
      ctx.moveTo(roofX + win.x, ROOF_Y + win.y + 23);
      ctx.lineTo(roofX + win.x + 36, ROOF_Y + win.y + 23);
      ctx.stroke();
      rust3(ctx, roofX + win.x + 18, ROOF_Y + win.y + 46, 26, 8);
    }
    peel3(ctx, roofX + bw - 50, ROOF_Y + 96, 52, 40, bx);
    crack3(ctx, roofX + 60, ROOF_Y + 4, 128, bx + 3, 0.6);
    if (w > 400) crack3(ctx, roofX + 330, ROOF_Y + 4, 118, bx + 5, 0.55);
    vine3(ctx, roofX + 12, GROUND_Y, 132, bx + 7);
    vine3(ctx, roofX + bw - 14, GROUND_Y, 96, bx + 11);
  };
  for (const roof of EARLY_ROOFS) drawRoofBuilding(roof.bx, roof.w);

  // Muros das pontas + boca do beco seguro (concreto descascado)
  const endWallX = 8220 + FINAL_OFF;
  ctx.fillStyle = '#4d4137';
  ctx.fillRect(20 - camX, GROUND_Y - 210, 48, 210);
  ctx.fillRect(endWallX - camX, GROUND_Y - 190, 64, 190);
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(20 - camX, GROUND_Y - 210, 48, 5);
  ctx.fillRect(endWallX - camX, GROUND_Y - 190, 64, 5);
  peel3(ctx, 44 - camX, GROUND_Y - 130, 36, 52, 20);
  peel3(ctx, endWallX + 32 - camX, GROUND_Y - 140, 42, 44, 8220);
  crack3(ctx, 36 - camX, GROUND_Y - 204, 170, 23, 0.6);
  crack3(ctx, endWallX + 16 - camX, GROUND_Y - 184, 150, 8223, 0.6);
  vine3(ctx, 26 - camX, GROUND_Y, 160, 29);
  vine3(ctx, endWallX + 56 - camX, GROUND_Y, 130, 8227);
  ctx.fillStyle = '#14100e'; // boca escura do beco seguro
  ctx.fillRect(endWallX + 18 - camX, GROUND_Y - 110, 38, 110);
  ctx.strokeStyle = 'rgba(158,130,100,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(endWallX + 19 - camX, GROUND_Y - 109, 36, 108);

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
  for (let i = 0; i < 720; i++) {
    const gx = ((i * 173) % WORLD_MAX) - camX;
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

  // Ponte de madeira + torre da caixa d'água do trecho 11, sobre
  // o chão (o vão corta a terra) e atrás dos atores
  drawBridgeTower3(ctx, camX, assets, s);

  // Só as sombras aqui: o corpo das coberturas é desenhado depois
  // dos atores, sempre na frente deles (drawFase3).
  for (const c of activeCovers(s)) drawCoverShadow(ctx, c, camX, s);

}

export function drawFase3(ctx: CanvasRenderingContext2D, s: Fase3State, assets: Fase3DrawAssets = {}): void {
  const camX = s.camera.x;
  const camY = s.camera.y; // >0 só na torre: mundo desce, câmera olha p/ cima
  if (camY > 0) {
    // céu aprovado estendido p/ cima (mesmo degradê, sem faixa
    // vazia no topo quando o mundo desloca p/ baixo)
    const g = ctx.createLinearGradient(0, -camY, 0, CANVAS_H - camY);
    g.addColorStop(0, '#39404f');
    g.addColorStop(0.3, '#5c4c48');
    g.addColorStop(0.52, '#8a5a3e');
    g.addColorStop(0.72, '#c07a3e');
    g.addColorStop(0.85, '#9c5c34');
    g.addColorStop(1, '#5e3a28');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
  ctx.save();
  if (s.shake > 0.3) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  }
  if (camY !== 0) ctx.translate(0, camY);
  drawWorld3(ctx, s, assets);

  // Coberturas em primeiro plano NO NÍVEL DELAS, em qualquer pose
  // — em pé, andando, atirando, abaixada, rolando — como as
  // coberturas frontais da Fase 2 (Cris, 2026-12-19: em pé a Jay
  // ficava NA FRENTE da mureta e só abaixada aparecia atrás; a
  // troca de camada por pose acabou). Mas objeto de OUTRO nível
  // não cobre quem está embaixo: Jay pulando na rua embaixo da
  // laje com caixa d'água/escombro em cima fica SEMPRE na frente
  // deles (Cris, 2026-12-22: 'ela atravessa por tras, mas ela
  // deve sempre se manter na frente'). Separação: desenho
  // ordenado pela base (feetY do ator, y da cobertura) — nível
  // mais alto (menor y) desenha primeiro, quem está embaixo
  // (maior y) por cima; no MESMO nível a cobertura ganha o
  // empate e segue na frente de quem abaixa atrás dela.
  // Quem atira de trás de uma cobertura tem o clarão segurado no
  // ator e desenhado UMA vez por cima dela abaixo (clarão duplo
  // corrigido em ba51bc7, mantido).
  const behindCover = new Set<Actor>();
  for (const a of [s.capanga, s.dente, s.prata, s.jay, s.palito, ...s.enemies]) {
    if (a.muzzle <= 0) continue;
    const m = muzzleOf(a);
    const near = activeCovers(s).some((c) => Math.abs((c.y ?? GROUND_Y) - a.feetY) < 3
      && (Math.abs(c.x + c.w / 2 - a.x) < 95
        || (m.x >= c.x - 24 && m.x <= c.x + c.w + 24 && m.y > (c.y ?? GROUND_Y) - c.h - 24)));
    if (near) behindCover.add(a);
  }

  // Atores (capanga caído da negociação; Dente só depois que a Jay
  // já virou de costas atirando p/ a retaguarda — antes disso ele
  // não é desenhado de jeito nenhum, nem atrás do escombro: pedido
  // do Cris em 2026-12-21. A fase 'dente-surge' só abre com a Jay
  // já assentada de costas (jayArrived, face=-1) e o Palito cobrindo.)
  const showDente = s.act === 'fuga' || s.act === 'fim' || s.act === 'gameover'
    || (s.act === 'dente' && !!s.denteScene && s.denteScene.phase !== 'retaguarda');
  const draw = (a: Actor) => drawActor(ctx, a, camX, assets, s.act, behindCover.has(a),
    Math.max(a.reloadT ?? 0, a.kind === s.activeHero ? s.reloading : 0), s.knife.state !== 'ready');
  const blink = s.invuln > 0.15 && Math.floor(s.time * 14) % 2 === 0;
  // atores e coberturas intercalados pela base: cobertura do
  // telhado (y menor) desenha antes de quem está na rua embaixo
  // (feetY maior) — Jay pulando embaixo da laje fica na frente da
  // caixa/escombro lá de cima; cobertura do mesmo nível desenha
  // depois do ator (empate +0.5) e segue na frente dele.
  const layers: { y: number; order: number; fn: () => void }[] = [];
  let layerOrder = 0;
  const actorLayer = (a: Actor) => layers.push({
    // sniper vivo atrás da caixa desenha ANTES dela (camada da
    // caixa logo abaixo): escondido, o corpo some atrás do
    // sprite; mirando, cabeça/rifle aparecem p/ fora. Morto, ele
    // cai p/ a base e volta à camada normal dos pés.
    // morto, o corpo fica NA FRENTE da caixa (tronco na tampa,
    // braço/rifle pendendo pela frente; quem sobe a escada ou
    // anda no topo desenha depois dele, na frente)
    y: (a as Enemy).sniper
      ? ((a as Enemy).phase !== 'dead' ? TOWER_TOP_Y : TOWER_TOP_Y + 0.45)
      : a.feetY,
    order: layerOrder++, fn: () => draw(a),
  });
  if (s.act === 'intro' || s.act === 'tiroteio') actorLayer(s.capanga);
  for (const e of s.enemies) actorLayer(e);
  if (showDente) actorLayer(s.dente);
  actorLayer(s.prata);
  if (!(blink && s.activeHero === 'palito')) actorLayer(s.palito);
  if (!(blink && s.activeHero === 'jay')) actorLayer(s.jay);
  for (const c of activeCovers(s)) {
    layers.push({ y: (c.y ?? GROUND_Y) + 0.5, order: layerOrder++, fn: () => drawCover(ctx, c, camX, assets) });
  }
  // Pilar de escombro do fim do beco (Cris, 2026-12-22): pixel
  // art sutil como as coberturas, só mais comprido verticalmente
  // (66×128, cobre o corpo do Dente inteiro atrás dele). Desenha
  // NA FRENTE dos atores do mesmo nível: o Dente espera escondido
  // atrás e sai andando de trás dele p/ pegar o Prata de surpresa
  // — sem aparecer do nada. Sem hitbox: é a arena da cena.
  layers.push({
    y: GROUND_Y + 0.6, order: layerOrder++,
    fn: () => {
      if (!imgOk(assets.pilarDente)) return;
      const px = DENTE_PILAR_X - camX;
      if (px < -80 || px > CANVAS_W + 80) return;
      ctx.fillStyle = 'rgba(24,12,8,0.5)'; // sombra longa do entardecer
      ctx.beginPath();
      ctx.ellipse(px + 16, GROUND_Y + 4, 58, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(assets.pilarDente, px - 33, GROUND_Y - 128, 66, 128);
      ctx.imageSmoothingEnabled = true;
    },
  });
  // Caixa d'água menor da torre: na frente do sniper escondido
  // atrás dela, atrás de quem passa pela base no chão
  layers.push({
    y: TOWER_TOP_Y + 0.4, order: layerOrder++,
    fn: () => drawTowerTank3(ctx, camX, assets),
  });
  layers.sort((a, b) => a.y - b.y || a.order - b.order);
  for (const l of layers) l.fn();
  // Pneus soltos da pilha desmontada (drawFlyingTires da Fase 1):
  // giram com o sprite rolando, quicam e assentam no chão
  for (const t of s.flyingTires) {
    const tx = t.x - camX;
    if (tx < -70 || tx > CANVAS_W + 70) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(tx, GROUND_Y + 4, t.radius * 0.8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(tx, t.y);
    ctx.rotate(t.angle);
    const img = assets.pneuRolando;
    if (imgOk(img)) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, -t.radius, -t.radius, t.radius * 2, t.radius * 2);
      ctx.imageSmoothingEnabled = true;
    } else {
      ctx.strokeStyle = '#1c1c1e';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(0, 0, t.radius - 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  // clarão ÚNICO de quem atira atrás da cobertura, por cima dela,
  // no ângulo da mira (cima/diagonal/baixo inclusos)
  for (const a of behindCover) {
    const m = muzzleOf(a);
    drawMuzzleFlash3(ctx, m.x - camX, m.y, a.face, muzzleAngle(a));
  }

  // Munição caída do capanga de pistola (Cris, 2026-12-22): brilho
  // pulsante pequeno NA PISTOLA ao lado do corpo — não o cadáver
  // inteiro — p/ ler de longe que ali tem bala p/ a Jay pegar.
  for (const e of s.enemies) {
    if (!e.ammoDrop || e.phase !== 'dead') continue;
    const gx = e.x - camX + e.face * 58;
    const gy = e.feetY - 5;
    if (gx < -30 || gx > CANVAS_W + 30) continue;
    const pulse = 0.5 + 0.5 * Math.sin(s.time * 6 + e.id * 1.7);
    // halo no chão
    ctx.fillStyle = `rgba(255,214,120,${(0.10 + pulse * 0.12).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(gx, gy + 3, 20 + pulse * 5, 5, 0, 0, Math.PI * 2); ctx.fill();
    // pistolinha caída (cano + cabo), escura com contorno claro
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(e.face, 1);
    ctx.rotate(-0.18);
    ctx.fillStyle = '#23252c';
    ctx.strokeStyle = 'rgba(255,233,168,0.85)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.rect(-3, -4, 17, 4); ctx.fill(); ctx.stroke(); // cano/corpo
    ctx.beginPath(); ctx.rect(-5, -1, 5, 8); ctx.fill(); ctx.stroke(); // cabo
    ctx.restore();
    // estrela de brilho pulsante sobre a pistola
    const r = 5 + pulse * 4;
    ctx.strokeStyle = `rgba(255,233,168,${(0.45 + pulse * 0.5).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 12 - r); ctx.lineTo(gx, gy - 12 + r);
    ctx.moveTo(gx - r, gy - 12); ctx.lineTo(gx + r, gy - 12);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,244,200,${(0.6 + pulse * 0.4).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(gx, gy - 12, 1.8, 0, Math.PI * 2); ctx.fill();
  }

  // Arma caída do capanga (Cris, 2026-12-22): 12 ou
  // metralhadora piscando no chão ao lado do corpo, halo +
  // estrela como o drop de munição — lê de longe que dá p/
  // pegar com ↓, com a mesma plaquinha abaixo.
  const weaponDropsDraw = [
    ...s.enemies
      .filter((e) => (e.shotgunDrop || e.smgDrop) && e.phase === 'dead')
      .map((e) => ({
        gx: e.x - camX + e.face * 52, gy: e.feetY - 4,
        face: e.face, id: e.id, smgDrop: !!e.smgDrop,
      })),
    // arma largada pela Jay ao trocar: mesma plaquinha, nos pés dela
    ...s.jayWeaponDrops.map((d) => ({
      gx: d.x - camX, gy: d.feetY - 4,
      face: d.face, id: d.id, smgDrop: d.kind === 'smg',
    })),
  ];
  for (const e of weaponDropsDraw) {
    const gx = e.gx;
    const gy = e.gy;
    if (gx < -40 || gx > CANVAS_W + 40) continue;
    const pulse = 0.5 + 0.5 * Math.sin(s.time * 7 + e.id * 2.1);
    ctx.fillStyle = `rgba(255,214,120,${(0.12 + pulse * 0.16).toFixed(2)})`;
    ctx.beginPath(); ctx.ellipse(gx, gy + 3, 26 + pulse * 6, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.65 + pulse * 0.35; // piscando
    ctx.translate(gx, gy);
    ctx.scale(e.face, 1);
    ctx.rotate(-0.10);
    ctx.strokeStyle = 'rgba(255,233,168,0.9)';
    ctx.lineWidth = 1;
    if (e.smgDrop) {
      // metralhadora improvisada caída: coronha curta, corpo
      // escuro, carregador longo inclinado com fita e cano com
      // quebra-chamas — a mesma arma das folhas aprovadas
      ctx.fillStyle = '#3a3d46';
      ctx.beginPath(); ctx.rect(-26, -3, 9, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#23252c';
      ctx.beginPath(); ctx.rect(-18, -5, 24, 6); ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.translate(-2, 0); ctx.rotate(0.5); // carregador inclinado
      ctx.fillStyle = '#2c2f38';
      ctx.beginPath(); ctx.rect(-2.5, 0, 5, 13); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a7a5a'; // fita improvisada
      ctx.beginPath(); ctx.rect(-2.5, 4, 5, 3); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#191b20';
      ctx.beginPath(); ctx.rect(6, -4.5, 18, 3.5); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.rect(23, -5.5, 5, 5.5); ctx.fill(); ctx.stroke();
    } else {
      // coronha de madeira + corpo + pump + cano da 12
      ctx.fillStyle = '#7a4a26';
      ctx.beginPath(); ctx.rect(-24, -3, 13, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#23252c';
      ctx.beginPath(); ctx.rect(-12, -4, 16, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a5a34';
      ctx.beginPath(); ctx.rect(5, -2, 10, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#191b20';
      ctx.beginPath(); ctx.rect(4, -5, 24, 3.5); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    const r = 6 + pulse * 4;
    ctx.strokeStyle = `rgba(255,233,168,${(0.5 + pulse * 0.5).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 16 - r); ctx.lineTo(gx, gy - 16 + r);
    ctx.moveTo(gx - r, gy - 16); ctx.lineTo(gx + r, gy - 16);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,244,200,${(0.6 + pulse * 0.4).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(gx, gy - 16, 1.8, 0, Math.PI * 2); ctx.fill();
    // Legenda com seta abaixo da 12 caída (Cris, 2026-12-22):
    // seta BEM MAIOR indicando pôr pra baixo em cima dela, e
    // texto avisando que só a Jay pode pegar e que é opcional.
    // Acompanha a arma onde ela cair, abaixo dela p/ não cobrir
    // a Jay, e some ao pegar (o drop deixa de existir).
    const label = t(e.smgDrop ? 'PEGAR A METRALHADORA' : 'PEGAR A 12');
    const sub = t('só a Jay · opcional');
    ctx.font = 'bold 15px monospace';
    const tw = Math.max(ctx.measureText(label).width + 30, 132);
    const lx = Math.max(tw / 2 + 4, Math.min(CANVAS_W - tw / 2 - 4, gx));
    const ly = gy + 24 + Math.sin(s.time * 5 + e.id) * 1.5;
    ctx.fillStyle = 'rgba(12,10,18,0.82)';
    ctx.beginPath();
    ctx.roundRect(lx - tw / 2 - 8, ly - 16, tw + 16, 36, 6);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,214,120,${(0.55 + pulse * 0.45).toFixed(2)})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // seta grande desenhada (não depende da fonte): haste + ponta
    const ax = lx - tw / 2 + 13;
    const bob = Math.sin(s.time * 5 + e.id) * 2;
    ctx.fillStyle = '#ffd678';
    ctx.beginPath();
    ctx.rect(ax - 3.5, ly - 13 + bob, 7, 13);
    ctx.moveTo(ax - 9, ly + bob);
    ctx.lineTo(ax + 9, ly + bob);
    ctx.lineTo(ax, ly + 11 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx + 14, ly + 1);
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = 'rgba(255,233,168,0.85)';
    ctx.fillText(sub, lx + 6, ly + 15);
    ctx.textAlign = 'left';
  }

  // Kit de primeiros socorros do checkpoint da ponte (Cris,
  // 2026-12-23): maleta clara com cruz vermelha no chão antes do
  // deck, halo pulsante como os drops — lê de longe que cura.
  if (s.medkitAvailable) {
    const gx = MEDKIT_X - camX;
    const gy = GROUND_Y;
    if (gx > -90 && gx < CANVAS_W + 90) {
      const pulse = 0.5 + 0.5 * Math.sin(s.time * 6 + 2.2);
      ctx.fillStyle = `rgba(125,255,154,${(0.10 + pulse * 0.14).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(gx, gy + 3, 30 + pulse * 6, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(gx, gy);
      // sombra de contato
      ctx.fillStyle = 'rgba(20,10,6,0.45)';
      ctx.beginPath(); ctx.ellipse(0, 2, 26, 5, 0, 0, Math.PI * 2); ctx.fill();
      // maleta: corpo claro gasto, tampa, alça e fechos
      ctx.strokeStyle = 'rgba(60,44,34,0.9)';
      ctx.lineWidth = 1.2;
      ctx.fillStyle = '#e8e2d4';
      ctx.beginPath(); ctx.rect(-23, -30, 46, 30); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d8d0bc';
      ctx.beginPath(); ctx.rect(-23, -30, 46, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9bfa4'; // sujeira/ferrugem da rua
      ctx.fillRect(-23, -6, 46, 6);
      ctx.fillRect(-19, -18, 5, 4); ctx.fillRect(13, -13, 6, 3);
      ctx.strokeStyle = '#6e5a44';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); // alça
      ctx.moveTo(-10, -30); ctx.lineTo(-10, -37); ctx.lineTo(10, -37); ctx.lineTo(10, -30);
      ctx.stroke();
      ctx.fillStyle = '#8a7a5a'; // fechos
      ctx.fillRect(-17, -24, 6, 6); ctx.fillRect(11, -24, 6, 6);
      // cruz vermelha (a do kit da Fase 2)
      ctx.fillStyle = '#c8102e';
      ctx.fillRect(-4, -22, 8, 18);
      ctx.fillRect(-10, -17, 20, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(-4, -22, 3, 18);
      ctx.restore();
      const r = 6 + pulse * 4;
      ctx.strokeStyle = `rgba(125,255,154,${(0.5 + pulse * 0.5).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 52 - r); ctx.lineTo(gx, gy - 52 + r);
      ctx.moveTo(gx - r, gy - 52); ctx.lineTo(gx + r, gy - 52);
      ctx.stroke();
    }
  }

  // Caixa de munição do sniper morto (Cris, 2026-12-22): caixa
  // piscando onde ele caiu, com mensagem que é munição p/ o
  // Palito (3 cartuchos de 5) — ele passando por cima pega.
  if (s.sniperAmmoBox) {
    const box = s.sniperAmmoBox;
    const gx = box.x - camX;
    const gy = box.y;
    if (gx > -90 && gx < CANVAS_W + 90) {
      const pulse = 0.5 + 0.5 * Math.sin(s.time * 7 + 0.6);
      ctx.fillStyle = `rgba(140,220,255,${(0.12 + pulse * 0.16).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(gx, gy + 3, 30 + pulse * 6, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.globalAlpha = 0.7 + pulse * 0.3; // piscando
      ctx.translate(gx, gy);
      // caixa de munição: corpo, tampa, fecho e cartuchos dentro
      ctx.strokeStyle = 'rgba(190,235,255,0.95)';
      ctx.lineWidth = 1.2;
      ctx.fillStyle = '#3d4a2e';
      ctx.beginPath(); ctx.rect(-20, -16, 40, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4c5c38';
      ctx.beginPath(); ctx.rect(-21, -21, 42, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8a24a';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.rect(i * 11 - 2.5, -27, 5, 7); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#23252c';
      ctx.beginPath(); ctx.rect(-4, -15, 8, 6); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
      const r = 6 + pulse * 4;
      ctx.strokeStyle = `rgba(190,235,255,${(0.5 + pulse * 0.5).toFixed(2)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx, gy - 38 - r); ctx.lineTo(gx, gy - 38 + r);
      ctx.moveTo(gx - r, gy - 38); ctx.lineTo(gx + r, gy - 38);
      ctx.stroke();
      // plaquinha abaixo da caixa: de quem é e o que recarrega
      const label = t('MUNIÇÃO DO PALITO');
      const sub = t('3 cartuchos × 5 tiros');
      ctx.font = 'bold 13px monospace';
      const tw = Math.max(ctx.measureText(label).width, 150);
      const lx = Math.max(tw / 2 + 4, Math.min(CANVAS_W - tw / 2 - 4, gx));
      const ly = gy + 24 + Math.sin(s.time * 5) * 1.5;
      ctx.fillStyle = 'rgba(10,14,22,0.85)';
      ctx.beginPath();
      ctx.roundRect(lx - tw / 2 - 8, ly - 15, tw + 16, 34, 6);
      ctx.fill();
      ctx.strokeStyle = `rgba(140,220,255,${(0.55 + pulse * 0.45).toFixed(2)})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#cdeeff';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx, ly);
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = 'rgba(205,238,255,0.85)';
      ctx.fillText(sub, lx, ly + 14);
      ctx.textAlign = 'left';
    }
  }

  // Caixa de munição MISTA antes do Dente (Cris, 2026-12-25):
  // mesma linguagem da caixa do Palito, dourada, plaquinha
  // Jay+Palito — faz sentido a retaguarda atirar na animação.
  if (s.mixedAmmoBoxAvailable && s.segment === 15 && s.act === 'tiroteio') {
    const gx = MIXED_AMMO_X - camX;
    const gy = GROUND_Y;
    if (gx > -110 && gx < CANVAS_W + 110) {
      const pulse = 0.5 + 0.5 * Math.sin(s.time * 7 + 1.4);
      ctx.fillStyle = `rgba(255,214,120,${(0.12 + pulse * 0.16).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(gx, gy + 3, 34 + pulse * 6, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.globalAlpha = 0.75 + pulse * 0.25;
      ctx.translate(gx, gy);
      ctx.strokeStyle = 'rgba(255,233,168,0.95)'; ctx.lineWidth = 1.2;
      ctx.fillStyle = '#4a3a22';
      ctx.beginPath(); ctx.rect(-24, -18, 48, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c482a';
      ctx.beginPath(); ctx.rect(-25, -24, 50, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c8a24a';
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.rect(i * 10 - 2.5, -31, 5, 8); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#8fd8ff'; ctx.fillRect(-14, -13, 10, 7);
      ctx.fillStyle = '#ffd678'; ctx.fillRect(4, -13, 10, 7);
      ctx.fillStyle = '#23252c'; ctx.beginPath(); ctx.rect(-4, -16, 8, 7); ctx.fill(); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
      const label = t('MUNIÇÃO MISTA'); const sub = 'Jay + Palito';
      ctx.font = 'bold 13px monospace';
      const tw = Math.max(ctx.measureText(label).width, 150);
      const lx = Math.max(tw / 2 + 4, Math.min(CANVAS_W - tw / 2 - 4, gx));
      const ly = gy + 24 + Math.sin(s.time * 5) * 1.5;
      ctx.fillStyle = 'rgba(18,14,8,0.88)';
      ctx.beginPath(); ctx.roundRect(lx - tw / 2 - 8, ly - 15, tw + 16, 34, 6); ctx.fill();
      ctx.strokeStyle = `rgba(255,214,120,${(0.55 + pulse * 0.45).toFixed(2)})`; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.fillText(label, lx, ly);
      ctx.font = 'bold 11px monospace'; ctx.fillStyle = 'rgba(255,233,168,0.9)';
      ctx.fillText(sub, lx, ly + 14); ctx.textAlign = 'left';
    }
  }

  // Faca da Jay (Cris, 2026-12-22): lâmina curva com cabo, a mesma
  // linguagem da Fase 2 — girando no voo, cravada brilhando igual
  // ao drop de munição (halo + estrela pulsante dourados).
  if (s.knife.state !== 'ready') {
    const kn = s.knife;
    const kx = kn.x - camX;
    const ky = kn.y;
    if (kx > -60 && kx < CANVAS_W + 60) {
      if (kn.state === 'stuck') {
        const pulse = 0.5 + 0.5 * Math.sin(s.time * 6 + 1.3);
        ctx.fillStyle = `rgba(255,214,120,${(0.10 + pulse * 0.12).toFixed(2)})`;
        ctx.beginPath(); ctx.ellipse(kx, ky + 3, 20 + pulse * 5, 6, 0, 0, Math.PI * 2); ctx.fill();
        const r = 5 + pulse * 4;
        ctx.strokeStyle = `rgba(255,233,168,${(0.45 + pulse * 0.5).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(kx, ky - 14 - r); ctx.lineTo(kx, ky - 14 + r);
        ctx.moveTo(kx - r, ky - 14); ctx.lineTo(kx + r, ky - 14);
        ctx.stroke();
        ctx.fillStyle = `rgba(255,244,200,${(0.6 + pulse * 0.4).toFixed(2)})`;
        ctx.beginPath(); ctx.arc(kx, ky - 14, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save();
      // cravada em superfície: a PONTA da lâmina (local +19,0)
      // fica exatamente no ponto da superfície, em qualquer
      // inclinação — diagonal baixa finca p/ a frente, íngreme
      // quase na vertical, cabo sempre p/ fora (Cris, 2026-12-22)
      if (kn.state === 'stuck' && kn.enemyId < 0) {
        ctx.translate(kx - Math.cos(kn.angle) * 19, ky - Math.sin(kn.angle) * 19);
      } else {
        ctx.translate(kx, ky);
      }
      ctx.rotate(kn.angle);
      // cabo marrom + lâmina curva clara (Fase 2), ponta p/ a frente
      ctx.fillStyle = '#8a5a34';
      ctx.fillRect(-14, -2.5, 11, 5);
      ctx.fillStyle = '#5d3d22';
      ctx.fillRect(-14, -2.5, 3, 5);
      ctx.fillStyle = '#dfe7f2';
      ctx.strokeStyle = 'rgba(40,46,58,0.8)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3, -3.5);
      ctx.quadraticCurveTo(10, -5, 19, 0);
      ctx.quadraticCurveTo(10, 3.5, -3, 3.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }
  if (s.knifeFloat) {
    const fl = s.knifeFloat;
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.globalAlpha = Math.max(0, 1 - fl.t / 1.1);
    ctx.strokeStyle = 'rgba(10,9,14,0.85)';
    ctx.lineWidth = 3;
    const fy = fl.y - fl.t * 38;
    ctx.strokeText(t('FACA ✓'), fl.x - camX, fy);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(t('FACA ✓'), fl.x - camX, fy);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  // Facada do capanga que bloqueia a passagem (Cris, 2026-12-23:
  // 'o corte de faca... deve ser mais realista pois ta parecendo um
  // sabre de luz'): a lâmina curta de aço fosco vai na folha do
  // capanga (pose 'knife'); aqui só o rastro FINO e fosco do arco
  // — sem glow, sem feixe luminoso, sem cor neon — e o impacto
  // discreto em quem tomou. Por cima das coberturas p/ o golpe ler
  // mesmo atrás de pneus/mureta.
  for (const e of s.enemies) {
    if ((e.knifeT ?? 0) <= 0 || e.phase === 'dead') continue;
    const prog = 1 - (e.knifeT ?? 0) / KNIFE_ANIM; // 0→1 no golpe
    const dir = e.knifeDir ?? e.face;
    const hx = e.x - camX + dir * 30;
    const hy = e.feetY - 82;
    const sweep = Math.max(0, Math.min(1, (prog - 0.3) / 0.4)); // corte no meio do golpe
    ctx.save();
    ctx.lineCap = 'round';
    if (sweep > 0 && sweep < 1) {
      const a0 = dir > 0 ? -1.9 : Math.PI + 1.9;
      const a1 = dir > 0 ? -1.9 + sweep * 1.7 : Math.PI + 1.9 - sweep * 1.7;
      ctx.strokeStyle = `rgba(168,176,184,${(0.22 * (1 - sweep)).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (dir > 0) ctx.arc(hx, hy, 40, a0, a1);
      else ctx.arc(hx, hy, 40, a1, a0);
      ctx.stroke();
    }
    // impacto: três riscos curtos foscos no ponto do corte
    if (prog > 0.42 && prog < 0.85) {
      const ix = e.x - camX + dir * 56;
      const iy = e.feetY - 74;
      const k = 1 - (prog - 0.42) / 0.43;
      ctx.strokeStyle = `rgba(122,52,38,${(0.75 * k).toFixed(2)})`;
      ctx.lineWidth = 2;
      for (const [dx, dy] of [[-7, -5], [0, -9], [7, -4]] as const) {
        ctx.beginPath();
        ctx.moveTo(ix + dx * 0.4, iy + dy * 0.4);
        ctx.lineTo(ix + dx, iy + dy);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Granada: marcador telegrafado + arco (por cima das coberturas,
  // p/ o aviso nunca sumir atrás de uma mureta). Bomba DEIXADA no
  // pulo p/ trás: corpo maior no chão, luz vermelha piscando
  // cada vez mais rápido conforme o pavio acaba + faísca — o
  // marcador é o raio real da explosão, dá p/ ler a fuga.
  for (const g of s.grenades) {
    const pulse = 0.45 + Math.sin(s.time * 14) * 0.3;
    ctx.fillStyle = `rgba(220,60,40,${pulse.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(g.tx - camX, g.ty - 3, 92, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    if (g.dropped) {
      const bx = g.x - camX;
      const remain = Math.max(0, g.dur - g.t);
      const blinkHz = 3 + (1 - remain / g.dur) * 11; // 3Hz -> 14Hz
      const lit = Math.sin(s.time * blinkHz * Math.PI * 2) > 0;
      ctx.fillStyle = '#23261f';
      ctx.beginPath(); ctx.ellipse(bx, g.y + 2, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(220,200,160,0.7)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#3a3d33';
      ctx.fillRect(bx - 3, g.y - 9, 6, 5); // tampa/pavio
      if (lit) {
        ctx.fillStyle = '#ff3b30';
        ctx.beginPath(); ctx.arc(bx, g.y - 1, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,80,60,0.35)';
        ctx.beginPath(); ctx.arc(bx, g.y - 1, 9, 0, Math.PI * 2); ctx.fill();
      }
      // faísca do pavio queimando
      ctx.strokeStyle = '#ffd968'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx + 2, g.y - 9);
      ctx.lineTo(bx + 5 + Math.sin(s.time * 31) * 2, g.y - 14);
      ctx.stroke();
      continue;
    }
    ctx.fillStyle = '#2c2f26';
    ctx.beginPath(); ctx.arc(g.x - camX, g.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c33';
    ctx.fillRect(g.x - camX - 2, g.y - 9, 4, 4);
  }

  // Projéteis (mesmo desenho da Fase 1: rastro + brilho + núcleo laranja)
  for (const b of s.bullets) {
    const dx = b.tx - b.x;
    const dy = b.ty - b.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / dist;
    const uy = dy / dist;
    const sx = b.x - camX;
    // traçante longo do sniper inimigo: lê a linha do tiro
    ctx.strokeStyle = b.sniperShot ? 'rgba(255,80,60,0.55)' : 'rgba(255,106,0,0.35)';
    ctx.lineWidth = b.sniperShot ? 2.5 : 2;
    ctx.beginPath();
    ctx.moveTo(sx - ux * (b.sniperShot ? 64 : 18), b.y - uy * (b.sniperShot ? 64 : 18));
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

  // '+8 balas' subindo de onde a Jay coletou
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  for (const fl of s.ammoFloats) {
    const a = Math.max(0, 1 - fl.t / 1.1);
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(10,9,14,0.85)';
    ctx.lineWidth = 3;
    const fy = fl.y - fl.t * 38;
    const label = t(fl.label ?? `+${JAY_AMMO_DROP} balas`);
    ctx.strokeText(label, fl.x - camX, fy);
    ctx.fillStyle = fl.color ?? '#ffe9a8';
    ctx.fillText(label, fl.x - camX, fy);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';

  // Duelo (Cris, 2026-12-24): escurecida igual à da Fase 2 na
  // faca do drone — vinheta radial forte (centro legível, bordas a
  // 40% de preto), centrada entre Prata e Dente e só durante a
  // barra/impacto. Desenhada depois do mundo e antes de
  // retículas/HUD/barra/diálogo p/ nada importante sumir. No
  // impacto, piscadas brancas curtas dentro da paralizada.
  const duelDark = duelDarkeningAlpha(s);
  if (duelDark > 0) {
    const cx = (s.prata.x + s.dente.x) / 2 - camX;
    const cy = GROUND_Y - 86;
    const vg = ctx.createRadialGradient(cx, cy, 70, cx, cy, 430);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.55, `rgba(0,0,0,${(duelDark * 0.35).toFixed(3)})`);
    vg.addColorStop(1, `rgba(0,0,0,${duelDark})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, -camY, CANVAS_W, CANVAS_H);
  }
  const impactFlash = denteImpactFlashAlpha(s);
  if (impactFlash > 0) {
    ctx.fillStyle = `rgba(255,244,220,${impactFlash.toFixed(3)})`;
    ctx.fillRect(0, -camY, CANVAS_W, CANVAS_H);
  }

  // Aviso do sniper inimigo mirando (1,1s): linha de mira fina
  // vermelha da luneta até o herói ativo + brilho pulsante na
  // luneta — tempo de buscar cobertura ou rolar antes do tiro.
  for (const e of s.enemies) {
    if (!e.sniper || e.phase !== 'aim') continue;
    const heroA = activeActor(s);
    const m = muzzleOf(e);
    const pulse = 0.5 + 0.5 * Math.sin(s.time * 10);
    ctx.strokeStyle = `rgba(255,70,60,${(0.30 + pulse * 0.30).toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.moveTo(m.x - camX, m.y);
    ctx.lineTo(heroA.x - camX, heroA.feetY - 62);
    ctx.stroke();
    ctx.setLineDash([]);
    const gx = e.x - camX + e.face * 58; // luneta da folha v3 inclinada
    const gy = e.feetY - 40;
    const r = 6 + pulse * 6;
    ctx.strokeStyle = `rgba(255,120,100,${(0.55 + pulse * 0.45).toFixed(2)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(gx, gy - r); ctx.lineTo(gx, gy + r);
    ctx.moveTo(gx - r, gy); ctx.lineTo(gx + r, gy);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,200,0.95)';
    ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, Math.PI * 2); ctx.fill();
  }

  // Mira: retícula na direção mirada — Jay manual (frente/cima/
  // diagonal/abaixada/no ar) e Palito deitado; na cena do Dente, a
  // mira do Prata treme e firma conforme ele respira.
  const hero = s.act === 'dente' ? s.prata : activeActor(s);
  const jayAiming = s.act === 'tiroteio' && hero.kind === 'jay'
    && ['aim', 'aimUp', 'aimDiag', 'crouchShoot', 'jumpShoot', 'jumpUp', 'jumpDown'].includes(hero.pose);
  const heroAim = s.act === 'tiroteio'
    && (jayAiming || hero.kind === 'palito');
  if (heroAim || (s.act === 'dente' && s.prata.pose === 'aim' && !s.denteShotFired)) {
    let tx = 0;
    let ty = 0;
    let showReticle = true;
    if (s.act === 'dente') {
      tx = s.dente.x - camX;
      ty = s.dente.feetY - 86;
    } else if (hero.kind === 'jay') {
      // retícula no inimigo mais próximo na linha de mira (Cris,
      // 2026-12-21); sem alvo livre na linha, ela some — nada de
      // flutuar no vazio
      const target = jayAimTarget(s);
      if (target) { tx = target.x - camX; ty = target.y; }
      else showReticle = false;
    } else {
      // mira manual do Palito: retícula no cursor/ponto de mira,
      // com a tremida que firma parado; linha fina do cano até ela
      const ap = palitoAimPoint(s);
      tx = ap.x - camX;
      ty = ap.y;
      const m = muzzleOf(hero);
      ctx.strokeStyle = 'rgba(240,230,210,0.20)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 7]);
      ctx.beginPath();
      ctx.moveTo(m.x - camX, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (showReticle) {
      const amp = s.act === 'dente'
        ? Math.max(2, 15 - (s.denteScene?.aimT ?? 0) * 5) : 0;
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
  }

  // Retícula da FACA da Jay: losango prateado na mira manual,
  // parado no limite do alcance (~460px) quando o cursor passa
  // dele — distinta da retícula da pistola (que assenta no capanga)
  if (s.act === 'tiroteio' && s.activeHero === 'jay'
    && s.knife.state === 'ready' && s.knifeAim.show) {
    const hand = knifeHand(s.jay);
    const tx = s.knifeAim.x - camX;
    const ty = s.knifeAim.y;
    const ka = Math.max(0, Math.min(1, s.knifeAim.alpha));
    ctx.strokeStyle = `rgba(190,215,240,${(0.28 * ka).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.moveTo(hand.x - camX, hand.y);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(205,228,250,${(0.95 * ka).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 11); ctx.lineTo(tx + 11, ty);
    ctx.lineTo(tx, ty + 11); ctx.lineTo(tx - 11, ty);
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = `rgba(205,228,250,${(0.95 * ka).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(tx, ty, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 1;
  }

  ctx.restore(); // fim do mundo (câmera vertical da torre); HUD fixo na tela
  if (s.act !== 'intro') { drawHUD3(ctx, s); drawDialogue3(ctx, s); }


  if (s.act === 'intro') drawIntro3(ctx, s);
  if (s.act === 'fim' || s.act === 'gameover') drawEndPanel(ctx, s);
}

function drawHUD3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  if (s.act === 'dente' && s.denteScene?.phase === 'avanca') {
    // Barra de precisão (Cris, 2026-12-22): embaixo, perto do
    // Prata, sem cobrir a cena — ponto rolando pra lá e pra cá,
    // zona-alvo dourada no meio; o ponto acelera e o alvo
    // estreita conforme o Dente se aproxima (ver updateDente)
    const sc = s.denteScene;
    const BW = 280, BH = 14;
    const cx = Math.max(BW / 2 + 12, Math.min(CANVAS_W - BW / 2 - 12, s.prata.x - s.camera.x));
    const bx = cx - BW / 2, by = GROUND_Y + 30;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,9,14,0.72)';
    const label = t('APERTE C OU ESPAÇO COM O PONTO NO ALVO!');
    const lw = ctx.measureText(label).width + 24;
    ctx.beginPath(); ctx.roundRect(cx - lw / 2, by - 28, lw, 20, 6); ctx.fill();
    ctx.fillStyle = 'rgba(240,230,210,0.95)';
    ctx.fillText(label, cx, by - 14);
    // trilho
    ctx.beginPath(); ctx.roundRect(bx - 4, by - 4, BW + 8, BH + 8, 7);
    ctx.fillStyle = 'rgba(10,9,14,0.82)'; ctx.fill();
    ctx.strokeStyle = 'rgba(200,160,75,0.55)'; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(bx, by, BW, BH, 4);
    ctx.fillStyle = 'rgba(70,58,52,0.95)'; ctx.fill();
    // zona-alvo no meio
    const tw = sc.barHalf * (BW / 2); // meia-largura do alvo em px
    const inTarget = Math.abs(sc.barPos) <= sc.barHalf;
    ctx.fillStyle = inTarget ? '#ffd968' : 'rgba(216,164,65,0.85)';
    ctx.fillRect(cx - tw, by, tw * 2, BH);
    ctx.fillStyle = 'rgba(120,72,16,0.9)';
    ctx.fillRect(cx - 1, by, 2, BH);
    // ponto rolando
    const px = cx + sc.barPos * (BW / 2);
    ctx.fillStyle = inTarget ? '#ffffff' : '#ff5a45';
    ctx.beginPath(); ctx.arc(px, by + BH / 2, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(10,9,14,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.lineWidth = 1;
    ctx.textAlign = 'left';
  }
  if (s.act === 'dente' || s.act === 'fuga') {
    // vidas do grupo visíveis também no duelo (tentativas dele)
    ctx.font = 'bold 11px monospace';
    const vl = `${t('VIDAS')} ${'♥'.repeat(Math.max(0, s.lives))}${'♡'.repeat(Math.max(0, 4 - s.lives))}`;
    const vw = ctx.measureText(vl).width + 24;
    ctx.fillStyle = 'rgba(10,9,14,0.72)';
    ctx.beginPath(); ctx.roundRect(10, 10, vw, 24, 6); ctx.fill();
    ctx.fillStyle = 'rgba(240,230,210,0.92)';
    ctx.fillText(vl, 22, 26);
    // sem painel de combate; só o objetivo no rodapé
    if (s.objective) {
      ctx.font = 'bold 11px monospace';
      const ow = ctx.measureText(t(s.objective)).width + 24;
      ctx.fillStyle = 'rgba(10,9,14,0.72)';
      ctx.beginPath(); ctx.roundRect(10, CANVAS_H - 34, ow, 24, 6); ctx.fill();
      ctx.fillStyle = 'rgba(240,230,210,0.92)';
      ctx.fillText(t(s.objective), 22, CANVAS_H - 18);
    }
    drawCheckpointNotice(ctx, s);
    return;
  }
  // Painel HP/munição — mesma linguagem do HUD das fases 1/2.
  // Como antes (Cris, 2026-12-21): uma barra só, a do personagem
  // ATIVO — os pontos do HP mudam ao alternar. O HP segue
  // individual por baixo (dano só no ativo, troca não cura).
  const PX = 10, PY = 10, PW = 312, PH = 118; // +linha do automático (Cris, 2026-12-25)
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
    const segW = Math.min(30, (PW - 92) / total - 4);
    for (let i = 0; i < total; i++) {
      const x = PX + 74 + i * (segW + 4);
      ctx.beginPath(); ctx.roundRect(x, y, segW, 13, 3);
      if (i < filled) {
        const g = ctx.createLinearGradient(0, y, 0, y + 13);
        g.addColorStop(0, top); g.addColorStop(1, bottom);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = border; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(x + 1.5, y + 1.5, Math.max(2, segW - 3), 5, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();
      }
    }
  };
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,208,200,0.75)';
  ctx.fillText('HP', PX + 14, PY + 19);
  // HP do ativo em BLOCOS INTEIROS (Cris, 2026-12-23): cada
  // bloco é um dano, como nas outras fases — sem fração e sem
  // número. Tiro comum apaga 1, sniper apaga 2.
  const activeHp = Math.max(0, Math.min(HERO_MAX_HP,
    (s.activeHero === 'jay' ? s.jay.hp : s.palito.hp) ?? HERO_MAX_HP));
  segments(PY + 9, HERO_MAX_HP, activeHp,
    '#ff6a55', '#a80f1d', 'rgba(255,130,115,0.55)');
  ctx.fillStyle = 'rgba(216,208,200,0.75)';
  ctx.fillText(t('MUNIÇÃO'), PX + 14, PY + 39);
  // pente de verdade: 12 segmentos da Jay, 5 do Palito sniper;
  // com a 12 na mão, 3 segmentos = balas dela (Cris, 2026-12-22)
  const withShotgunHud = s.activeHero === 'jay' && (s.jay.shotgun ?? 0) > 0;
  const withSmgHud = s.activeHero === 'jay' && !withShotgunHud && (s.jay.smg ?? 0) > 0;
  const magTotal = withShotgunHud || withSmgHud ? 3 : s.activeHero === 'jay' ? 12 : 5;
  const magFilled = withShotgunHud ? (s.jay.shotgun ?? 0)
    : withSmgHud ? (s.jay.smg ?? 0) : s.mag;
  segments(PY + 29, magTotal, Math.min(magTotal, magFilled), '#5ee9ff', '#0d74b8', 'rgba(110,225,255,0.55)');
  ctx.fillStyle = 'rgba(216,208,200,0.75)';
  ctx.fillText(t('VIDAS'), PX + 14, PY + 59);
  // 4 vidas compartilhadas do grupo: segmento cheio = vida restante
  segments(PY + 49, 4, Math.max(0, Math.min(4, s.lives)),
    '#ffd968', '#b8860b', 'rgba(255,217,104,0.55)');
  ctx.beginPath();
  ctx.moveTo(PX + 14, PY + 72); ctx.lineTo(PX + PW - 14, PY + 72);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.stroke();
  ctx.font = '10px monospace';
  ctx.fillStyle = 'rgba(220,210,190,0.8)';
  const heroName = s.activeHero === 'jay' ? 'JAY' : 'PALITO';
  let ammo: string;
  if (s.reloading > 0) {
    ammo = t('recarregando…');
  } else if (s.activeHero === 'palito') {
    // tiros no rifle + cartuchos restantes (Cris, 2026-12-22)
    ammo = `${s.mag} ${t('tiros')} · ${s.palito.reserve ?? 0} ${t('cartuchos')}`;
  } else if (withShotgunHud) {
    ammo = `12 · ${s.jay.shotgun} ${t((s.jay.shotgun ?? 0) > 1 ? 'balas' : 'bala')}`;
  } else if (withSmgHud) {
    ammo = `${t('METRALHADORA')} · ${s.jay.smg} ${t((s.jay.smg ?? 0) > 1 ? 'disparos' : 'disparo')}`;
  } else {
    ammo = `${s.mag} / ${s.reserve} ${t('balas')}`;
  }
  // com a metralhadora a linha é longa: sai a dica da troca p/
  // caber no painel sem encolher a fonte aprovada
  const swapHint = s.act !== 'tiroteio' || withSmgHud ? ''
    : s.activeHero === 'palito' ? ' · X ⇄ JAY' : ' · X ⇄ PALITO ✓';
  // faca pronta ou fora (voando/cravada): simples, no padrão da linha
  const knifeHint = s.act !== 'tiroteio' ? ''
    : withShotgunHud || withSmgHud ? ` · ${t('faca ✕')}` // com a 12/metralhadora na mão ela não joga a faca
    : s.knife.state === 'ready' ? ` · ${t('faca ✓')}` : ` · ${t('faca ✕')}`;
  ctx.fillText(`${heroName} · ${ammo}${swapHint}${knifeHint}`, PX + 14, PY + 88);
  // Munição de quem está automático: o custo da retaguarda fica
  // visível na hora, mesmo com ele fora da tela (Cris, 2026-12-25)
  const auto = s.activeHero === 'jay' ? s.palito : s.jay;
  const autoName = auto.kind === 'jay' ? 'JAY AUTO' : 'PALITO AUTO';
  let autoAmmo: string;
  if ((auto.reloadT ?? 0) > 0) autoAmmo = t('recarregando…');
  else if (auto.kind === 'palito') {
    autoAmmo = `${auto.mag ?? 0} ${t((auto.mag ?? 0) === 1 ? 'tiro' : 'tiros')} · ${auto.reserve ?? 0} ${t((auto.reserve ?? 0) === 1 ? 'cartucho' : 'cartuchos')}`;
  } else if ((auto.shotgun ?? 0) > 0) {
    autoAmmo = `12 · ${auto.shotgun} ${t(auto.shotgun === 1 ? 'bala' : 'balas')} · ${t('não atira')}`;
  } else if ((auto.smg ?? 0) > 0) {
    autoAmmo = `${t('METRALHADORA')} · ${auto.smg} · ${t('não atira')}`;
  } else {
    autoAmmo = `${auto.mag ?? 0} / ${auto.reserve ?? 0} ${t('balas')}`;
  }
  ctx.font = 'bold 10px monospace';
  ctx.fillStyle = 'rgba(255,217,104,0.92)';
  ctx.fillText(`${autoName} · ${autoAmmo}`, PX + 14, PY + 106);

  // Objetivo atual (rodapé, discreto — como na Fase 2)
  if (s.objective) {
    ctx.font = 'bold 11px monospace';
    const ow = ctx.measureText(t(s.objective)).width + 24;
    ctx.fillStyle = 'rgba(10,9,14,0.72)';
    ctx.beginPath(); ctx.roundRect(10, CANVAS_H - 34, ow, 24, 6); ctx.fill();
    ctx.fillStyle = 'rgba(240,230,210,0.92)';
    ctx.fillText(t(s.objective), 22, CANVAS_H - 18);
  }
  drawCheckpointNotice(ctx, s);
}

// Aviso discreto de checkpoint alcançado, some sozinho
function drawCheckpointNotice(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  if (s.checkpointNoticeT <= 0) return;
  const alpha = Math.min(1, s.checkpointNoticeT / 0.5);
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  const label = t('CHECKPOINT');
  const w = ctx.measureText(label).width + 36;
  ctx.fillStyle = `rgba(10,9,14,${0.72 * alpha})`;
  ctx.beginPath(); ctx.roundRect(CANVAS_W / 2 - w / 2, 14, w, 26, 7); ctx.fill();
  ctx.strokeStyle = `rgba(200,160,75,${0.6 * alpha})`; ctx.stroke();
  ctx.fillStyle = `rgba(255,217,104,${alpha})`;
  ctx.fillText(label, CANVAS_W / 2, 32);
  ctx.textAlign = 'left';
}

// FALA: balão navy/dourado junto de quem fala, com cauda.
// COMENTÁRIO: faixa neutra no topo central, fundo roxo e itálico,
// sem cauda e longe de qualquer personagem. AVISO não usa este
// canal (objetivo/checkpoint/placas têm desenho próprio).
function drawDialogue3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  if (s.dialogue) drawOneDialogue3(ctx, s, s.dialogue);
  for (const d of s.enemyDialogues) drawOneDialogue3(ctx, s, d);
  drawInstruction3(ctx, s);
}

// INSTRUÇÃO: faixa própria no topo (verde-escura, selo INSTRUÇÃO),
// separada da fala (navy junto de quem fala) e do comentário (roxo).
function drawInstruction3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  if (!s.instruction) return;
  ctx.font = 'bold 12px monospace';
  const lines = wrapText(ctx, t(s.instruction.text), 460);
  const w = Math.min(CANVAS_W - 40, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30);
  const h = 18 + lines.length * 17 + 14;
  const bx = CANVAS_W / 2 - w / 2;
  const by = s.dialogue?.kind === 'comentario' ? 52 + 62 : 52;
  ctx.fillStyle = 'rgba(13,38,32,0.94)';
  ctx.beginPath(); ctx.roundRect(bx, by, w, h, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(110,231,183,0.75)'; ctx.stroke();
  ctx.fillStyle = 'rgba(167,243,208,0.9)';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(t('INSTRUÇÃO'), CANVAS_W / 2, by + 13);
  ctx.fillStyle = '#ecfdf5';
  ctx.font = 'bold 12px monospace';
  lines.forEach((ln, i) => ctx.fillText(ln, CANVAS_W / 2, by + 32 + i * 17));
  ctx.textAlign = 'left';
}
function drawOneDialogue3(
  ctx: CanvasRenderingContext2D, s: Fase3State, dialogue: Fase3Dialogue,
): void {
  const { kind, who, text, speakerId } = dialogue;
  ctx.font = kind === 'comentario' ? 'italic bold 12px monospace' : 'bold 12px monospace';
  const lines = wrapText(ctx, t(text), 400);
  const w = Math.min(CANVAS_W - 40, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30);
  const h = 18 + lines.length * 17;

  if (kind === 'comentario') {
    const bx = CANVAS_W / 2 - w / 2;
    const by = 52; // neutro: abaixo do checkpoint, acima da ação
    ctx.fillStyle = 'rgba(43,27,66,0.94)';
    ctx.beginPath(); ctx.roundRect(bx, by, w, h + 14, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(196,164,255,0.75)'; ctx.stroke();
    ctx.fillStyle = 'rgba(216,196,255,0.9)';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(t(who === 'Prata' ? 'PENSAMENTO' : 'COMENTÁRIO'), CANVAS_W / 2, by + 13);
    ctx.fillStyle = '#f3edff';
    ctx.font = 'italic bold 12px monospace';
    lines.forEach((ln, i) => ctx.fillText(ln, CANVAS_W / 2, by + 32 + i * 17));
    ctx.textAlign = 'left';
    return;
  }

  const speaker = who.startsWith('Jay') ? s.jay
    : who.startsWith('Palito') ? s.palito
    : who.startsWith('Dente') ? s.dente
    : who.startsWith('Capanga')
      ? s.enemies.find((e) => e.id === speakerId) ?? null
    : s.prata;
  if (!speaker) return;
  const sx = speaker.x - s.camera.x;
  let bx = sx - w / 2;
  bx = Math.max(10, Math.min(CANVAS_W - w - 10, bx));
  const by = Math.max(96, speaker.feetY + s.camera.y - 178 - h);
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


// Caixas de contexto — mesmo cartão/pontos/rodapé das caixas da Fase 2
function drawIntro3(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  const page = INTRO_TEXT[Math.min(s.introPage, INTRO_PAGES - 1)];
  const { y } = drawCard3(ctx, 560, 330);
  drawCardTitle3(ctx, t(page.title), y + 74);
  // Abertura é COMENTÁRIO/contexto: selo roxo, igual à faixa neutra
  ctx.font = 'bold 9px monospace';
  ctx.fillStyle = 'rgba(216,196,255,0.92)';
  ctx.textAlign = 'center';
  ctx.fillText(t('COMENTÁRIO'), CANVAS_W / 2, y + 94);
  ctx.font = '14px monospace';
  ctx.fillStyle = 'rgba(230,235,245,0.94)';
  ctx.textAlign = 'center';
  page.lines.forEach((line, i) => {
    ctx.fillText(t(line), CANVAS_W / 2, y + 128 + i * 24);
  });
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

function drawEndPanel(ctx: CanvasRenderingContext2D, s: Fase3State): void {
  const { y } = drawCard3(ctx, 500, 360);
  const cx = CANVAS_W / 2;
  if (s.act === 'fim') {
    drawCardTitle3(ctx, t('O PESO DO GATILHO'), y + 74);
    ctx.textAlign = 'center';
    ctx.font = '13px monospace';
    ctx.fillStyle = 'rgba(230,235,245,0.92)';
    ctx.fillText(t('O Dente caiu. O beco ficou em silêncio.'), cx, y + 118);
    ctx.fillText(t('O resto dessa história está no livro.'), cx, y + 142);
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#f0e6d2';
    ctx.fillText(`${t('TIROS JAY+PALITO')}  ${s.endStats.shots}   ·   ${t('ACERTOS')}  ${s.endStats.hits}`, cx, y + 178);
    const mm = Math.floor(s.endStats.time / 60);
    const ss = Math.floor(s.endStats.time % 60).toString().padStart(2, '0');
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`${t('TEMPO')}  ${mm}:${ss}`, cx, y + 204);
    ctx.textAlign = 'left';
    drawGlassButton(ctx, t('MENU INICIAL  (Enter)'), cx, y + 252, true);
    drawGlassButton(ctx, t('JOGAR DE NOVO  (R)'), cx, y + 304, false);
  } else {
    // Game over como o da Fase 1 (cartão navy/dourado, olho
    // vermelho pulsante do drawCard3), mas MORTOS — não
    // capturado — com distância/tempo e as duas opções (Cris,
    // 2026-12-23). Só aparece com as 4 vidas acabadas.
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = 'rgba(230,200,160,0.85)';
    ctx.fillText(t('O GRUPO CAIU EM TAMARÉ'), cx, y + 58);
    ctx.font = 'bold 52px monospace';
    ctx.fillStyle = '#e8321e';
    ctx.fillText(t('MORTOS'), cx, y + 112);
    const distM = Math.max(0, Math.round(
      Math.max(s.jay.x, s.palito.x, s.prata.x) / 50));
    const mm = Math.floor(s.tiroteioT / 60);
    const ss = Math.floor(s.tiroteioT % 60).toString().padStart(2, '0');
    ctx.font = 'bold 15px monospace';
    ctx.fillStyle = '#f0e6d2';
    ctx.fillText(`${t('DISTÂNCIA')}  ${distM}m    ·    ${t('TEMPO')}  ${mm}:${ss}`, cx, y + 152);
    ctx.font = '13px monospace';
    ctx.fillStyle = 'rgba(230,235,245,0.92)';
    ctx.fillText(t('As 4 vidas do grupo acabaram.'), cx, y + 182);
    ctx.textAlign = 'left';
    drawGlassButton(ctx, t('REINICIAR A FASE'), cx, y + 232, s.gameOverSel === 0);
    drawGlassButton(ctx, t('MENU PRINCIPAL'), cx, y + 284, s.gameOverSel === 1);
  }
}
