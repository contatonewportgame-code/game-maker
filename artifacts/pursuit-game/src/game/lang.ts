// Idioma do jogo: PT (padrão) ou EN, escolhido na tela inicial.
export type Lang = 'pt' | 'en';
let current: Lang = (() => {
  try { return localStorage.getItem('pursuit_lang') === 'en' ? 'en' : 'pt'; }
  catch { return 'pt'; }
})();
export function getLang(): Lang { return current; }
export function setLang(lang: Lang): void {
  current = lang;
  try { localStorage.setItem('pursuit_lang', lang); } catch { /* ignore */ }
}
// Traduz uma string PT -> EN pelo dicionário; sem entrada, mantém o original.
export function t(pt: string): string {
  if (current === 'pt') return pt;
  return EN[pt] ?? pt;
}

const EN: Record<string, string> = {
  // Menu principal
  'MODO HISTÓRIA': 'STORY MODE',
  'LER CAPÍTULO 1': 'READ CHAPTER 1',
  '▶ OUVIR': '▶ LISTEN (PT)',
  '❚❚ PAUSAR': '❚❚ PAUSE',
  'Ouvir a narração do capítulo (em português)': 'Listen to the chapter narration (in Portuguese)',
  'CORRIDA ONLINE 1X1': 'ONLINE RACE 1V1',
  'CORRIDA CONTRA CPU': 'RACE VS CPU',
  'SALA DE TREINO': 'TRAINING ROOM',
  'OPÇÕES': 'OPTIONS',
  'ESPAÇO': 'SPACE',
  'O PREÇO DA ORDEM': 'THE PRICE OF ORDER',
  'de Cristiano Mariano — Newportgame': 'by Cristiano Mariano — Newportgame',
  'Sons da 12/fuzil: Vincent Sevedge (Tabasco) — CC BY 3.0 · OpenGameArt': 'Shotgun/rifle sounds: Vincent Sevedge (Tabasco) — CC BY 3.0 · OpenGameArt',
  '↑ ↓  ESCOLHER   |   ← →  ALTERAR   |   ESPAÇO / ENTER  INICIAR': '↑ ↓  CHOOSE   |   ← →  CHANGE   |   SPACE / ENTER  START',
  // HUD / gameplay
  'VIDAS': 'LIVES',
  '! DRONE PRÓXIMO !': '! DRONE NEARBY !',
  '▲ ZONA DO DRONE ▲': '▲ DRONE ZONE ▲',
  'CORREDOR FECHADO': 'CORRIDOR CLOSED',
  'SEM SAÍDA': 'NO WAY OUT',
  '⏸ PAUSADO': '⏸ PAUSED',
  '↑ ↓ NAVEGAR  |  ENTER / ESPAÇO CONFIRMAR  |  ESC CONTINUAR': '↑ ↓ NAVIGATE  |  ENTER / SPACE CONFIRM  |  ESC RESUME',
  // Opções
  'C O N T R O L E S': 'C O N T R O L S',
  '←→ = CORRER  |  ESPAÇO = PULO  |  ESPAÇO + ESPAÇO = SIDE FLIP': '←→ = RUN  |  SPACE = JUMP  |  SPACE + SPACE = SIDE FLIP',
  '→ + ↓ = ROLAMENTO  |  ↓ + ESPAÇO = DIVE ROLL / KONG VAULT': '→ + ↓ = ROLL  |  ↓ + SPACE = DIVE ROLL / KONG VAULT',
  '→ + ESPAÇO = WALL RUN  |  ↑ ↓ = USAR ESCADA': '→ + SPACE = WALL RUN  |  ↑ ↓ = USE LADDER',
  'encoste no obstáculo + pulo = MONKEY': 'touch the obstacle + jump = MONKEY',
  'FASE 3: JAY C ATIRA, ESPAÇO PULA  |  PALITO NÃO PULA: ESPAÇO/C/CLIQUE ATIRA':
    'LEVEL 3: JAY C SHOOTS, SPACE JUMPS  |  PALITO NO JUMP: SPACE/C/CLICK SHOOTS',
  'MIRA': 'AIM',
  'FASE 3: CAPANGA VIVO BLOQUEIA — ATRAVESSAR = FACADA −2 BLOCOS · HP SEPARADO':
    'LEVEL 3: LIVE HENCHMAN BLOCKS — CROSSING = KNIFE −2 BLOCKS · SEPARATE HP',
  '🎮 ✕ PULO (PALITO: TIRO) · □ ATIRAR · △ TROCAR · ○ VOLTAR · L1/R1 RECARREGAR': '🎮 ✕ JUMP (PALITO: SHOOT) · □ SHOOT · △ SWAP · ○ BACK · L1/R1 RELOAD',
  '🎮 Controle conectado': '🎮 Controller connected',
  '🎮 Controle desconectado': '🎮 Controller disconnected',
  'ESPAÇO / ESC — FECHAR': 'SPACE / ESC — CLOSE',
  'ESC — VOLTAR SEM ESCOLHER': 'ESC — BACK WITHOUT CHOOSING',
  '← →  TROCAR   |   OK CONFIRMA   |   VOLTAR DESCARTA': '← →  CHANGE   |   OK CONFIRMS   |   BACK DISCARDS',
  'M Ú S I C A   D A   F A S E': 'L E V E L   M U S I C',
  'M Ú S I C A   D A   T E L A   I N I C I A L': 'M A I N   S C R E E N   M U S I C',
  'ESPAÇO = ▶/❚❚ prévia · ←→ muda · ↑↓ navega': 'SPACE = ▶/❚❚ preview · ←→ change · ↑↓ navigate',
  // Vitória / derrota
  'MENU INICIAL': 'MAIN MENU',
  'RIVAL VENCIDO': 'RIVAL DEFEATED',
  'VOCÊ PERDEU': 'YOU LOST',
  'O RIVAL ESCAPOU ANTES DE VOCÊ': 'THE RIVAL ESCAPED BEFORE YOU',
  'RESULTADO DA CORRIDA — RIVAL CHEGOU PRIMEIRO': 'RACE RESULT — RIVAL FINISHED FIRST',
  'RETORNE AO MENU COM ESC': 'PRESS ESC TO RETURN TO MENU',
  '[ ESPAÇO — CORRER DE NOVO ]': '[ SPACE — RUN AGAIN ]',
  'CAPTURADO': 'CAPTURED',
  'PROTOCOLO DE RESISTÊNCIA — ALVO NEUTRALIZADO': 'RESISTANCE PROTOCOL — TARGET NEUTRALIZED',
  '"A corrida ainda não acabou."': '"The race is not over yet."',
  '"Desta vez, ele foi mais rápido."': '"This time, he was faster."',
  '"Se eu gritar → quem escuta?"': '"If I scream → who hears?"',
  '"Se eu sumir agora → quem nota?"': '"If I vanish now → who notices?"',
  '— O PREÇO DA ORDEM, Cap. 1': '— THE PRICE OF ORDER, Ch. 1',
  // Treino
  'FIM DA ÁREA DE TREINO': 'END OF TRAINING AREA',
  'ÁREA DE TESTE: PULE NA SUBIDA PARA CORRER NA PAREDE': 'TEST AREA: JUMP ON THE RISE TO WALL-RUN',
  '←→ CORRER  |  ESPAÇO/↑ PULAR  |  PULO SUBINDO + PAREDE = CORRIDA NA PAREDE': '←→ RUN  |  SPACE/↑ JUMP  |  RISING JUMP + WALL = WALL RUN',
  'SHIFT/Z ROLAR  |  ↓+ESPAÇO (correndo) MERGULHO': 'SHIFT/Z ROLL  |  ↓+SPACE (running) DIVE',
  'ESCAPOU': 'ESCAPED',
  'VOCÊ VENCEU': 'YOU WON',
  'CORRER DE NOVO': 'RUN AGAIN',
  'CONTINUAR': 'CONTINUE',
  'INICIAR': 'START',
  '←  VOLTAR': '←  BACK',
  'VOLTAR': 'BACK',
  'MÚSICA': 'MUSIC',
  'DRONES': 'DRONES',
  'SOM': 'SOUND',
  'LIGADO': 'ON',
  'DESLIGADO': 'OFF',
  'PULO': 'JUMP',
  'ROLAMENTO': 'ROLL',
  'MERGULHO': 'DIVE',
  'ESCADA': 'LADDER',
  'CORRIDA NA PAREDE': 'WALL RUN',
  'SUBIDA DE PAREDE': 'WALL CLIMB',
  'MORTAL NA PAREDE': 'WALL FLIP',
  'PULO/QUEDA': 'JUMP/FALL',
  'AGACHADO': 'CROUCHED',
  'CORRENDO': 'RUNNING',
  'PARADO': 'STANDING',
  'LIBERDADE': 'FREEDOM',
  'RESISTÊNCIA': 'RESISTANCE',
  'BRAVUNA MATA': 'BRAVUNA KILLS',
  'NÃO ESQUEÇA': "DON'T FORGET",
  'ONDE ESTÃO?': 'WHERE ARE THEY?',
  'IDENTIFIQUE-SE': 'IDENTIFY YOURSELF',
  'ESTADO': 'STATE',
  'ORDEM': 'ORDER',
  'História': 'Story', 'Corrida': 'Race', 'Melhor de': 'Best of',
  'CRIAR SALA': 'CREATE ROOM', 'ENTRAR COM CÓDIGO': 'JOIN WITH CODE',
  'Código da sala': 'Room code', 'PÚBLICA': 'PUBLIC', 'PRIVADA': 'PRIVATE',
  'SIM': 'YES', 'NÃO': 'NO', 'ATUALIZAR': 'REFRESH', 'FECHAR ✕': 'CLOSE ✕',
  'Carregando salas…': 'Loading rooms…', 'Carregando...': 'Loading...',
  'Placar da série': 'Series score', 'REVANCHE': 'REMATCH',
  'Sair da sala': 'Leave room', 'Sair para o menu': 'Exit to menu',
  'Seu tempo': 'Your time', 'TENTAR NOVAMENTE': 'TRY AGAIN',
  'Ver ranking sem enviar →': 'View ranking without submitting →',
  'Você': 'You', 'Voltar': 'Back', 'RESTAURAR': 'RESTORE',
  'Vire o celular': 'Rotate your phone',
  'O jogo funciona na horizontal': 'The game works in landscape',
  '🏆 VOCÊ VENCEU!': '🏆 YOU WON!', '🏆 RANKING ONLINE': '🏆 ONLINE RANKING',
  'ENVIANDO…': 'SENDING…', 'ENVIAR PARA O RANKING': 'SUBMIT TO RANKING',
  'Ativar som': 'Unmute', 'Desativar som': 'Mute',
  'Digite um apelido para entrar no ranking.': 'Enter a nickname to join the ranking.',
  'Não foi possível enviar. Verifique a conexão e tente novamente.': 'Could not submit. Check your connection and try again.',
  'PARTE I — A QUEDA E O REFÚGIO': 'PART I — THE FALL AND THE REFUGE',
  'CAPÍTULO 1': 'CHAPTER 1', 'Linhas Invisíveis': 'Invisible Lines',
  'De Cristiano Mariano · Livro 1 — “Sobrevivência”': 'By Cristiano Mariano · Book 1 — “Survival”',
  'O PREÇO DA ORDEM — CAPÍTULO 1': 'THE PRICE OF ORDER — CHAPTER 1',
  '— fim do capítulo 1 —': '— end of chapter 1 —',
  'VITÓRIAS P/ VENCER:': 'WINS TO TAKE IT:',
  '1 · MILITAR ANGULAR': '1 · ANGULAR MILITARY',
  '2 · OLHO VOADOR': '2 · FLYING EYE',
  '3 · POLICIAL': '3 · POLICE',
  '4 · FURTIVO': '4 · STEALTH',


  // Fase 3 — caixas de contexto da abertura
  'TAMARÉ — A TROCA': 'TAMARÉ — THE TRADE',
  'Ruínas de Tamaré, fim de tarde. Jay, Palito e Prata': 'Ruins of Tamaré, late afternoon. Jay, Palito and Prata',
  'vieram trocar remédios pela liberdade dos prisioneiros.': 'came to trade medicine for the prisoners\' freedom.',
  'Do outro lado, o Dente. E o capanga dele': 'Across from them, Dente. And his henchman',
  'conferindo a mochila, item por item.': 'checking the backpack, item by item.',
  'REMÉDIO VENCIDO': 'EXPIRED MEDICINE',
  '— Remédio vencido é que nem promessa de político…': '— Expired medicine is like a politician\'s promise…',
  'por dentro só tem veneno.': 'inside, there is only poison.',
  'Um estalo de língua. Jay saca primeiro': 'A click of the tongue. Jay draws first',
  'e derruba o capanga. O beco inteiro acorda em tiros.': 'and drops the henchman. The whole alley wakes in gunfire.',
  'O PESO DO GATILHO': 'THE WEIGHT OF THE TRIGGER',
  'Jay e Palito atiram. O Prata, atrás da cobertura,': 'Jay and Palito shoot. Prata, behind cover,',
  'nunca matou ninguém — e a mão dele treme.': 'has never killed anyone — and his hand shakes.',
  'Sobreviva ao beco. Jay anda atirando (C); X chama': 'Survive the alley. Jay runs and guns (C); X calls',
  'o Palito já no início: rifle que atravessa cobertura,': 'Palito right from the start: a rifle that pierces cover,',
  '5 tiros + 3 cartuchos — só a caixa do sniper repõe.': '5 shots + 3 cartridges — only the sniper box resupplies.',
  'Capanga vivo bloqueia a passagem: tentar atravessar': 'A live henchman blocks the way: trying to cross',
  'rende facada de 2 blocos. Jay e Palito têm HP próprio.': 'earns a knife hit for 2 blocks. Jay and Palito have separate HP.',
  'Sai daqui!': 'Get out of here!',

  // Fase 3 — Jay/Palito jogáveis, Prata seguindo, cena do Dente
  'Jay: ←→ anda atirando (C) · ↑ cima/diagonal · ↓ abaixa · Espaço pula · X Palito · capanga vivo bloqueia: facada −2 blocos':
    'Jay: ←→ run & gun (C) · ↑ up/diagonal · ↓ crouch · Space jumps · X Palito · live henchman blocks: knife −2 blocks',
  'Beco limpo. Avance → até o fim, com o Prata atrás':
    'Alley clear. Advance → to the end, Prata behind you',
  'Prata, fica atrás de mim e não levanta! Palito, retaguarda!':
    'Prata, stay behind me and keep down! Palito, rear guard!',
  'Comigo! Perto e rápido!': 'On me! Close and fast!',
  'Eco na mira… um tiro, um tombo.': 'Eco aiming… one shot, one down.',
  'Recarregando! Cobre aí, Jay!': 'Reloading! Cover me, Jay!',
  'Gasta o pente todo primeiro!': 'Spend the whole magazine first!',
  'Ainda recarregando, Jay!': 'Still reloading, Jay!',
  'GRANADA! Sai daí, Jay!': 'GRENADE! Move, Jay!',
  'GRANADA! Eco, se mexe!': 'GRENADE! Eco, move!',
  'Retaguarda! Alguém vira pra trás!': 'Rear! Someone turn around!',
  'Jay! Carregador! Não desperdiça!': 'Jay! Magazine! Make it count!',
  'Eco! Munição! Faz valer o rifle!': 'Eco! Ammo! Make the rifle count!',
  'Sabia… Sabia que era só pose, garoto.': 'I knew it… Knew it was just a pose, kid.',
  'Você tem o cheiro da dúvida. Vai, então… me mostra que é igual a nós.':
    'You smell of doubt. Go on then… show me you are one of us.',
  '(respira… mira no peito…)': '(breathe… aim for the chest…)',
  'O tiroteio parou. Passos lentos do outro lado da parede…':
    'The shooting stopped. Slow steps on the other side of the wall…',
  'TIROS JAY+PALITO': 'JAY+PALITO SHOTS',
  'ACERTOS': 'HITS',
  'Solte ↓ para levantar e atirar.': 'Release ↓ to stand and shoot.',
  'Nenhum alvo à vista — avance entre as coberturas (→).':
    'No target in sight — advance between cover (→).',

  'Palito sniper: mouse/direcional de cima mira · clique/C/Espaço atira (não pula: rifle pesa; 5 tiros + 3 cartuchos, R recarrega, mata na hora, atravessa cobertura) · ↓ deitado · X Jay · capanga vivo bloqueia: facada −2 blocos':
    'Palito sniper: mouse/top stick aims · click/C/Space shoots (no jump: rifle is heavy; 5 shots + 3 cartridges, R reloads, one-hit kill, pierces cover) · ↓ prone · X Jay · live henchman blocks: knife −2 blocks',

  // Fase 3 — tiroteio em 6 trechos (sem galpão: isso fica no livro)
  'Ruínas: telhado — mire na diagonal · granada: troque de cobertura!':
    'Ruins: rooftop — aim diagonal · grenade: change cover!',
  'Segure a frente — a retaguarda é vigiada por quem segue atrás':
    'Hold the front — whoever follows watches the rear',
  'Ruínas profundas: eles avançam — granada, troque de cobertura!':
    'Deep ruins: they advance — grenade, change cover!',
  'Outro telhado: mire na diagonal · granada: troque de cobertura!':
    'Another rooftop: aim diagonal · grenade: change cover!',
  'Último beco: segure a frente e olhe a retaguarda':
    'Last alley: hold the front and watch the rear',
  'Trecho limpo. Avance → pelas ruínas, com o Prata atrás':
    'Stretch clear. Advance → through the ruins, Prata behind you',
  'Ruínas limpas. Avance →, o Dente está encurralado':
    'Ruins clear. Advance →, Dente is cornered',
  'Retaguarda limpa. Avance → pelas ruínas profundas':
    'Rear clear. Advance → through the deep ruins',
  'Ruínas profundas limpas. Avance →, outro telhado à frente':
    'Deep ruins clear. Advance →, another rooftop ahead',
  'Telhado limpo. Avance →, o Dente está encurralado':
    'Rooftop clear. Advance →, Dente is cornered',
  'Telhado! Resolvo na diagonal!':
    'Rooftop! I\'ll take him diagonal!',
  'Encurralando o Dente… mas olha a retaguarda, Jay!':
    'Cornering Dente… but watch the rear, Jay!',
  'Eles não param de vir! Prata, atrás de mim!':
    'They keep coming! Prata, behind me!',
  'Outro telhado, Jay! Diagonal nele!':
    'Another rooftop, Jay! Diagonal him!',
  'Último beco. O Dente tá logo ali — retaguarda, Palito!':
    'Last alley. Dente is right there — watch the rear, Palito!',
  'Estão vindo por trás! Jay, cobre a retaguarda!':
    'They are coming from behind! Jay, cover the rear!',
  'Beco das ruínas: avance de cobertura em cobertura':
    'Ruins alley: advance cover to cover',
  'Eles avançam e jogam granada: troque de cobertura!':
    'They advance and throw grenades: change cover!',
  'Escada ↑ sobe · capanga no telhado desprotegido: diagonal da Jay (↑+direção) · protegido: Palito sniper (X) · siga pelo chão ou laje a laje':
    'Ladder ↑ climbs · exposed rooftop henchman: Jay diagonal (↑+direction) · covered: Palito sniper (X) · street or roof to roof',
  'Trecho limpo. Avance →, com o Prata atrás':
    'Stretch clear. Advance →, Prata behind you',
  'Escada! Sobe, Jay — telhado a telhado!':
    'Ladder! Up, Jay — roof to roof!',
  'Últimos telhados. Depois é o beco do Dente, no chão.':
    'Last rooftops. Then it is Dente\'s alley, on the ground.',
  'Ele tá vindo!': 'He\'s coming!',
  'Recua! Recua!': 'Fall back! Fall back!',
  'Vem então!': 'Come on, then!',
  'Atrás da cobertura — espera ele levantar!':
    'Behind cover — wait for him to stand!',
  'Corre. Pro beco, agora.': 'Run. To the alley, now.',
  'O Dente caiu. O beco ficou em silêncio.': 'Dente fell. The alley went silent.',
  'O resto dessa história está no livro.': 'The rest of this story is in the book.',

  // Fase 2 — Sangue Frio
  'FASE 1': 'LEVEL 1',
  'FASE 2 — SANGUE FRIO': 'LEVEL 2 — COLD BLOOD',
  'FASE 3 — O PESO DO GATILHO': 'LEVEL 3 — THE WEIGHT OF THE TRIGGER',
  'Tamaré · Cap. 5': 'Tamaré · Ch. 5',
  'MODO HISTÓRIA — ESCOLHA A FASE': 'STORY MODE — CHOOSE LEVEL',
  '↑ ↓  ESCOLHER   |   ESPAÇO / ENTER  JOGAR   |   ESC  VOLTAR': '↑ ↓  CHOOSE   |   SPACE / ENTER  PLAY   |   ESC  BACK',
  'O REFÚGIO': 'THE REFUGE',
  'PRATA': 'PRATA',
  'CINÉRIA — SETOR 8': 'CINÉRIA — SECTOR 8',
  'Horácio acorda num colchão fino, com o corpo moído': 'Horácio wakes on a thin mattress, body wrecked',
  'e a cabeça cheia de sirenes.': 'and his head full of sirens.',
  '— Levanta. Você dormiu demais.': '— Get up. You slept too long.',
  'Jay, Palito e Kadu. Três nomes, um teto de lona,': 'Jay, Palito and Kadu. Three names, a tarp roof,',
  'e nenhuma pergunta sobre o passado.': 'and no questions about the past.',
  'Regras do Refúgio: ninguém rouba de ninguém.': 'Refuge rules: no one steals from anyone.',
  'Ninguém entrega ninguém. Quem sai, volta antes do toque.': 'No one rats anyone out. Whoever leaves, returns before curfew.',
  'Treino no quintal de terra, todo dia, até o corpo obedecer.': 'Training in the dirt yard, every day, until the body obeys.',
  '— Horácio morreu lá fora. Aqui você é o Prata.': '— Horácio died out there. Here you are Prata.',
  '— Galpão do setor 8. Antibióticos e analgésicos.': '— Sector 8 warehouse. Antibiotics and painkillers.',
  'Cinco minutos, e a gente sai.': 'Five minutes, and we are out.',
  'Fábricas mortas, câmeras acordadas.': 'Dead factories, cameras awake.',
  'Ser visto é o que chama o perigo.': 'Being seen is what calls the danger.',
  'ESPAÇO / ENTER / TOQUE — CONTINUAR   |   ESC — PULAR': 'SPACE / ENTER / TAP — CONTINUE   |   ESC — SKIP',
  'Siga a Jay. Abaixe na frente da cobertura quando a luz passar.': 'Follow Jay. Crouch in front of cover when the light passes.',
  'Atravesse o território cinza sem ser visto.': 'Cross the gray territory unseen.',
  'Suba a grade e atravesse o telhado do galpão.': 'Climb the fence and cross the warehouse roof.',
  'Colete os 5 pacotes de remédios.': 'Collect the 5 medicine packages.',
  'Saia pelos fundos com a mochila cheia.': 'Leave through the back with a full backpack.',
  'Atravesse o túnel. Role sob os canos.': 'Cross the tunnel. Roll under the pipes.',
  'Caminhe com a Jay até o fim do viaduto.': 'Walk with Jay to the end of the viaduct.',
  'Cinéria. Setor 8. Fica atrás de mim.': 'Cinéria. Sector 8. Stay behind me.',
  'Abaixa na frente dos pneus e das lixeiras quando a luz passar. Atravessar a luz, nem pensar.': 'Crouch in front of the tires and bins when the light passes. Crossing the light is not an option.',
  'Mais câmeras varrendo. De cobertura em cobertura — e os sensores piscam.': 'More cameras sweeping. Cover to cover — and the sensors blink.',
  'Essa câmera tá de costas. Aqui a gente passa por trás dos objetos.': 'That camera has its back to us. Here we pass behind the objects.',
  'Guardas com lanterna. Atrás dos pneus quando o feixe passar.': 'Guards with flashlights. Behind the tires when the beam passes.',
  'Pela grade. O telhado é o caminho.': 'Over the fence. The roof is the way.',
  'Cinco minutos, e a gente sai. Cinco pacotes.': 'Five minutes, and we are out. Five packages.',
  'Não para. Não olha pra trás.': "Don't stop. Don't look back.",
  'Por aqui. O túnel leva pra fora.': 'This way. The tunnel leads out.',
  'Eu só tô cansada... de só sobreviver.': "I'm just tired... of only surviving.",
  'Abaixa. Não faz barulho.': 'Get down. No noise.',
  'Não, por favor...': 'No, please...',
  'Se continuar olhando, vai ser o próximo.': "Keep looking and you'll be next.",
  'Não se mexa!': "Don't move!",
  'Cinco minutos, cinco pacotes. Cruz dourada eu pego, vermelhos são seus.': 'Five minutes, five packages. Gold crosses are mine, red ones are yours.',
  'Ele chamou reforço. O drone vem logo atrás — CORRE!': 'He called backup. The drone is right behind us — RUN!',
  'CORRE!': 'RUN!',
  'Sem olho, sem caça. Anda.': 'No eye, no hunt. Move.',
  'Mochila cheia. Sai pelos fundos — agora.': 'Backpack full. Out the back — now.',
  'Espera a Jay — é ela quem sabe abrir essa porta.': 'Wait for Jay — she is the one who knows how to open this door.',
  'Acabou o tempo. Eles vão apertar a patrulha.': "Time is up. They will tighten the patrol.",
  'ESCONDERIJO': 'HIDEOUT',
  'SOMBRA': 'SHADOW',
  'SAÍDA': 'EXIT',
  'ALERTA': 'ALERT',
  'DETECTADO — ESCONDA-SE': 'DETECTED — HIDE',
  'REMÉDIOS': 'MEDICINE',
  'PATRULHA AGRESSIVA': 'AGGRESSIVE PATROL',
  'REINICIAR FASE': 'RESTART LEVEL',
  'TENTAR DE NOVO': 'TRY AGAIN',
  'JOGAR DE NOVO': 'PLAY AGAIN',
  'TEMPO': 'TIME',
  'DETECTADO': 'DETECTED',
  'SANGUE FRIO — concluído': 'COLD BLOOD — complete',
  'A mochila chegou. Ninguém viu a gente sair.': 'The backpack made it. Nobody saw us leave.',
  'PACOTES ENTREGUES': 'PACKAGES DELIVERED',
  'VEZES DETECTADO': 'TIMES DETECTED',
  'Protótipo — sem envio ao ranking nesta versão.': 'Prototype — no ranking submission in this version.',
  'O PREÇO DA ORDEM — Cap. 1': 'THE PRICE OF ORDER — Ch. 1',
  'Cinéria, setor 8 · protótipo': 'Cinéria, sector 8 · prototype',
  'Ainda faltam': 'Still missing',
  'pacotes. Não saio sem todos.': 'packages. We are not leaving without all of them.',
};
