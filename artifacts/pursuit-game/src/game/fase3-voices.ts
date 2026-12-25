// Catálogo das vozes aprovadas da Fase 3 (Cris, 2026-12-25):
// Jay 6 grave/agressiva, Palito 1 jovem/debochado e capangas
// A/B/C em rodízio, todos em tom de conflito/desespero.
// Só balões FALA entram aqui; comentário/pensamento/aviso não.
export interface Fase3VoiceClip { src: string; duration: number }
export const FASE3_HERO_VOICES: Record<string, Fase3VoiceClip> = {
  "Jay|Prata, fica atrás de mim e não levanta! Palito, retaguarda!": { src: "/sounds/voices/fase3/jay/jay-01-prata-fica-atras-de-mim.mp3", duration: 3.59 },
  "Jay|Telhado! Resolvo na diagonal!": { src: "/sounds/voices/fase3/jay/jay-02-telhado-diagonal.mp3", duration: 1.553 },
  "Jay|Eles não param de vir! Prata, atrás de mim!": { src: "/sounds/voices/fase3/jay/jay-03-eles-nao-param-de-vir.mp3", duration: 2.47 },
  "Jay|Ferro-velho! Não dá pra passar por dentro — por cima ou no tiro!": { src: "/sounds/voices/fase3/jay/jay-04-ferro-velho-por-cima-ou-no-tiro.mp3", duration: 2.978 },
  "Jay|Último beco. O Dente tá logo ali — retaguarda, Palito!": { src: "/sounds/voices/fase3/jay/jay-05-ultimo-beco-dente-retaguarda.mp3", duration: 2.913 },
  "Jay|Sem bala! Ainda tenho a faca — e a dos de pistola serve!": { src: "/sounds/voices/fase3/jay/jay-06-sem-bala-faca.mp3", duration: 2.987 },
  "Jay|Acabou a 12! Volto pra pistola!": { src: "/sounds/voices/fase3/jay/jay-07-acabou-a-12.mp3", duration: 1.822 },
  "Jay|Acabou a metralhadora! Volto pra pistola!": { src: "/sounds/voices/fase3/jay/jay-08-acabou-a-metralhadora.mp3", duration: 2.104 },
  "Jay|Minha faca! Pego de volta passando por cima!": { src: "/sounds/voices/fase3/jay/jay-09-minha-faca-pego-de-volta.mp3", duration: 2.103 },
  "Jay|Peguei a metralhadora! 1 disparo de 6 tiros — mata na hora!": { src: "/sounds/voices/fase3/jay/jay-10-peguei-metralhadora-1-disparo.mp3", duration: 3.318 },
  "Jay|Peguei a metralhadora! 2 disparos de 6 tiros — mata na hora!": { src: "/sounds/voices/fase3/jay/jay-11-peguei-metralhadora-2-disparos.mp3", duration: 3.356 },
  "Jay|Peguei a metralhadora! 3 disparos de 6 tiros — mata na hora!": { src: "/sounds/voices/fase3/jay/jay-12-peguei-metralhadora-3-disparos.mp3", duration: 3.371 },
  "Jay|Peguei a 12! 1 bala — mata com um tiro!": { src: "/sounds/voices/fase3/jay/jay-13-peguei-12-1-bala.mp3", duration: 2.432 },
  "Jay|Peguei a 12! 2 balas — mata com um tiro!": { src: "/sounds/voices/fase3/jay/jay-14-peguei-12-2-balas.mp3", duration: 2.445 },
  "Jay|Peguei a 12! 3 balas — mata com um tiro!": { src: "/sounds/voices/fase3/jay/jay-15-peguei-12-3-balas.mp3", duration: 2.3 },
  "Jay|Comigo! Perto e rápido!": { src: "/sounds/voices/fase3/jay/jay-16-comigo-perto-e-rapido.mp3", duration: 1.65 },
  "Jay|Sem bala na retaguarda! É contigo!": { src: "/sounds/voices/fase3/jay/jay-17-sem-bala-na-retaguarda.mp3", duration: 1.93 },
  "Jay|Cobrindo a retaguarda — gastando minhas balas!": { src: "/sounds/voices/fase3/jay/jay-18-cobrindo-a-retaguarda.mp3", duration: 2.182 },
  "Jay|Kit de primeiros socorros! HP cheio pra continuar!": { src: "/sounds/voices/fase3/jay/jay-19-kit-primeiros-socorros-hp-cheio.mp3", duration: 2.357 },
  "Jay|GRANADA! Eco, se mexe!": { src: "/sounds/voices/fase3/jay/jay-20-granada-eco-se-mexe.mp3", duration: 1.746 },
  "Jay|Eu falei pra sair daí!": { src: "/sounds/voices/fase3/jay/jay-21-eu-falei-pra-sair-dai.mp3", duration: 1.269 },
  "Jay|Cuidado! Sniper mirando — cobertura!": { src: "/sounds/voices/fase3/jay/jay-22-cuidado-sniper-cobertura.mp3", duration: 1.885 },
  "Jay|Corre. Pro beco, agora.": { src: "/sounds/voices/fase3/jay/jay-23-corre-pro-beco-agora.mp3", duration: 1.49 },
  "Jay|A 12 dele! Ponho pra baixo em cima dela pra pegar!": { src: "/sounds/voices/fase3/jay/jay-24-a-12-dele-pegar.mp3", duration: 2.283 },
  "Jay|A metralhadora dele! Ponho pra baixo em cima dela pra pegar!": { src: "/sounds/voices/fase3/jay/jay-25-a-metralhadora-dele-pegar.mp3", duration: 2.848 },
  "Jay|A munição dele serve pra mim. Pego passando por cima!": { src: "/sounds/voices/fase3/jay/jay-26-municao-dele-serve-pra-mim.mp3", duration: 2.268 },
  "Palito|Alguém me lembra por que eu não virei vendedor de pastel?!": { src: "/sounds/voices/fase3/palito/palito-01-pastel.mp3", duration: 2.771 },
  "Palito|Encurralando o Dente… mas olha a retaguarda, Jay!": { src: "/sounds/voices/fase3/palito/palito-02-encurralando-dente-retaguarda.mp3", duration: 3.338 },
  "Palito|Dois na laje, Jay! Diagonal neles!": { src: "/sounds/voices/fase3/palito/palito-03-dois-na-laje-diagonal.mp3", duration: 2.365 },
  "Palito|Ponte sem cobertura, Jay! E sniper na torre depois dela!": { src: "/sounds/voices/fase3/palito/palito-04-ponte-sem-cobertura-sniper.mp3", duration: 3.536 },
  "Palito|A caixa de munição do sniper caiu na base da torre! Preciso passar por cima dela!": { src: "/sounds/voices/fase3/palito/palito-05-caixa-municao-sniper-base-torre.mp3", duration: 4.501 },
  "Palito|Escada! Sobe, Jay — telhado a telhado!": { src: "/sounds/voices/fase3/palito/palito-06-escada-telhado.mp3", duration: 2.507 },
  "Palito|Cartucho novo! Cobre aí, Jay!": { src: "/sounds/voices/fase3/palito/palito-07-cartucho-novo.mp3", duration: 2.029 },
  "Palito|Acabou meu rifle, Jay! É contigo!": { src: "/sounds/voices/fase3/palito/palito-08-acabou-rifle.mp3", duration: 2.203 },
  "Palito|Sem cartucho! Jay, assume!": { src: "/sounds/voices/fase3/palito/palito-09-sem-cartucho-assume.mp3", duration: 2.298 },
  "Palito|Eco na mira… um tiro, um tombo.": { src: "/sounds/voices/fase3/palito/palito-10-eco-na-mira.mp3", duration: 2.497 },
  "Palito|Sem cartucho! Retaguarda descoberta!": { src: "/sounds/voices/fase3/palito/palito-11-sem-cartucho-retaguarda-descoberta.mp3", duration: 2.524 },
  "Palito|Cobrindo a retaguarda — gastando meus tiros!": { src: "/sounds/voices/fase3/palito/palito-12-cobrindo-retaguarda.mp3", duration: 2.801 },
  "Palito|Peguei a munição dele! 3 cartuchos de 5 — rifle cheio de novo!": { src: "/sounds/voices/fase3/palito/palito-13-peguei-municao-rifle-cheio.mp3", duration: 3.939 },
  "Palito|Kit de primeiros socorros! HP cheio pra continuar!": { src: "/sounds/voices/fase3/palito/palito-14-kit-primeiros-socorros.mp3", duration: 2.777 },
  "Palito|GRANADA! Sai daí, Jay!": { src: "/sounds/voices/fase3/palito/palito-15-granada.mp3", duration: 1.781 },
  "Palito|Estão vindo por trás! Jay, cobre a retaguarda!": { src: "/sounds/voices/fase3/palito/palito-16-vindo-por-tras.mp3", duration: 2.287 },
  "Palito|Eu falei pra sair daí!": { src: "/sounds/voices/fase3/palito/palito-17-eu-falei-pra-sair.mp3", duration: 1.77 },
  "Palito|A caixa dele caiu na base da torre! É pra mim — passo por cima pra pegar!": { src: "/sounds/voices/fase3/palito/palito-18-caixa-dele-base-torre.mp3", duration: 3.952 },
};
export const FASE3_CAPANGA_VOICES: Record<string, Record<'A'|'B'|'C', Fase3VoiceClip>> = {
  "Sai daqui!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-sai-daqui.mp3", duration: 0.634 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-sai-daqui.mp3", duration: 0.709 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-sai-daqui.mp3", duration: 0.557 },
  },
  "Recua! Recua!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-recua-recua.mp3", duration: 1.0 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-recua-recua.mp3", duration: 0.706 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-recua-recua.mp3", duration: 0.92 },
  },
  "Vem então!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-vem-entao.mp3", duration: 0.624 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-vem-entao.mp3", duration: 0.693 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-vem-entao.mp3", duration: 0.587 },
  },
  "Ele tá vindo!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-ele-ta-vindo.mp3", duration: 0.847 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-ele-ta-vindo.mp3", duration: 0.741 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-ele-ta-vindo.mp3", duration: 0.714 },
  },
  "Tá embaixo!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-ta-embaixo.mp3", duration: 0.795 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-ta-embaixo.mp3", duration: 0.635 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-ta-embaixo.mp3", duration: 0.615 },
  },
  "Não foge!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-nao-foge.mp3", duration: 0.9 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-nao-foge.mp3", duration: 1.171 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-nao-foge.mp3", duration: 0.618 },
  },
  "Pra caixa!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-pra-caixa.mp3", duration: 0.8 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-pra-caixa.mp3", duration: 0.621 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-pra-caixa.mp3", duration: 0.637 },
  },
};
export function heroVoiceClip(who: string, text: string): Fase3VoiceClip | undefined {
  return FASE3_HERO_VOICES[`${who}|${text}`];
}
export function capangaVoiceVariant(speakerId: number): 'A' | 'B' | 'C' {
  return (['A', 'B', 'C'] as const)[((speakerId % 3) + 3) % 3];
}
export function capangaVoiceClip(text: string, speakerId: number): Fase3VoiceClip | undefined {
  return FASE3_CAPANGA_VOICES[text]?.[capangaVoiceVariant(speakerId)];
}
export const FASE3_VOICE_SRCS: string[] = [
  ...Object.values(FASE3_HERO_VOICES).map((c) => c.src),
  ...Object.values(FASE3_CAPANGA_VOICES).flatMap((v) => Object.values(v).map((c) => c.src)),
];
