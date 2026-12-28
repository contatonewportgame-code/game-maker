// Catálogo das vozes aprovadas da Fase 3 (Cris, 2026-12-25):
// Jay ElevenLabs "Bia - Confident - Professional" (Cris aprovou a voz B em 2026-12-28),
// Palito ElevenLabs "Caio - Conversational, Witty, Brazilian" (Cris aprovou a voz A em 2026-12-28) e capangas
// A/B/C em rodízio, todos em tom de conflito/desespero.
// Só balões FALA entram aqui; comentário/pensamento/aviso não.
export interface Fase3VoiceClip { src: string; duration: number }
export const FASE3_HERO_VOICES: Record<string, Fase3VoiceClip> = {
  "Jay|Prata, fica atrás de mim e não levanta! Palito, retaguarda!": { src: "/sounds/voices/fase3/jay/jay-01-prata-fica-atras-de-mim-elevenlabs-v1.mp3", duration: 3.769 },
  "Jay|Telhado! Resolvo na diagonal!": { src: "/sounds/voices/fase3/jay/jay-02-telhado-diagonal-elevenlabs-v1.mp3", duration: 2.181 },
  "Jay|Eles não param de vir! Prata, atrás de mim!": { src: "/sounds/voices/fase3/jay/jay-03-eles-nao-param-de-vir-elevenlabs-v1.mp3", duration: 2.992 },
  "Jay|Último beco. O Dente tá logo ali — retaguarda, Palito!": { src: "/sounds/voices/fase3/jay/jay-05-ultimo-beco-dente-retaguarda-elevenlabs-v1.mp3", duration: 3.709 },
  "Jay|Sem bala! Ainda tenho a faca — e a dos de pistola serve!": { src: "/sounds/voices/fase3/jay/jay-06-sem-bala-faca-elevenlabs-v1.mp3", duration: 3.583 },
  "Jay|Acabou a 12! Volto pra pistola!": { src: "/sounds/voices/fase3/jay/jay-07-acabou-a-12-elevenlabs-v1.mp3", duration: 2.417 },
  "Jay|Acabou a metralhadora! Volto pra pistola!": { src: "/sounds/voices/fase3/jay/jay-08-acabou-a-metralhadora-elevenlabs-v1.mp3", duration: 2.545 },
  "Jay|Minha faca! Pego de volta passando por cima!": { src: "/sounds/voices/fase3/jay/jay-09-minha-faca-pego-de-volta-elevenlabs-v1.mp3", duration: 2.878 },
  "Jay|Comigo! Perto e rápido!": { src: "/sounds/voices/fase3/jay/jay-16-comigo-perto-e-rapido-elevenlabs-v1.mp3", duration: 1.992 },
  "Jay|Sem bala na retaguarda! É contigo!": { src: "/sounds/voices/fase3/jay/jay-17-sem-bala-na-retaguarda-elevenlabs-v1.mp3", duration: 2.464 },
  "Jay|Cobrindo a retaguarda — gastando minhas balas!": { src: "/sounds/voices/fase3/jay/jay-18-cobrindo-a-retaguarda-elevenlabs-v1.mp3", duration: 2.833 },
  "Jay|Kit de primeiros socorros! HP cheio pra continuar!": { src: "/sounds/voices/fase3/jay/jay-19-kit-primeiros-socorros-hp-cheio-elevenlabs-v1.mp3", duration: 3.315 },
  "Jay|GRANADA! Eco, se mexe!": { src: "/sounds/voices/fase3/jay/jay-20-granada-eco-se-mexe-elevenlabs-v1.mp3", duration: 2.303 },
  "Jay|Eu falei pra sair daí!": { src: "/sounds/voices/fase3/jay/jay-21-eu-falei-pra-sair-dai-elevenlabs-v1.mp3", duration: 1.694 },
  "Jay|Cuidado! Sniper mirando — cobertura!": { src: "/sounds/voices/fase3/jay/jay-22-cuidado-sniper-cobertura-elevenlabs-v1.mp3", duration: 2.739 },
  "Jay|Corre. Pro beco, agora.": { src: "/sounds/voices/fase3/jay/jay-23-corre-pro-beco-agora-elevenlabs-v1.mp3", duration: 2.268 },
  "Jay|A munição dele serve pra mim. Pego passando por cima!": { src: "/sounds/voices/fase3/jay/jay-26-municao-dele-serve-pra-mim-elevenlabs-v1.mp3", duration: 3.124 },
  "Palito|Alguém me lembra por que eu não virei vendedor de pastel?!": { src: "/sounds/voices/fase3/palito/palito-01-pastel-elevenlabs-v1.mp3", duration: 2.651 },
  "Palito|Encurralando o Dente… mas olha a retaguarda, Jay!": { src: "/sounds/voices/fase3/palito/palito-02-encurralando-dente-retaguarda-elevenlabs-v1.mp3", duration: 2.674 },
  "Palito|Dois na laje, Jay! Diagonal neles!": { src: "/sounds/voices/fase3/palito/palito-03-dois-na-laje-diagonal-elevenlabs-v1.mp3", duration: 2.263 },
  "Palito|Ponte sem cobertura, Jay! E sniper na torre depois dela!": { src: "/sounds/voices/fase3/palito/palito-04-ponte-sem-cobertura-sniper-elevenlabs-v1.mp3", duration: 3.253 },
  "Palito|Escada! Sobe, Jay — telhado a telhado!": { src: "/sounds/voices/fase3/palito/palito-06-escada-telhado-elevenlabs-v1.mp3", duration: 2.454 },
  "Palito|Cartucho novo! Cobre aí, Jay!": { src: "/sounds/voices/fase3/palito/palito-07-cartucho-novo-elevenlabs-v1.mp3", duration: 1.853 },
  "Palito|Acabou meu rifle, Jay! É contigo!": { src: "/sounds/voices/fase3/palito/palito-08-acabou-rifle-elevenlabs-v1.mp3", duration: 2.042 },
  "Palito|Sem cartucho! Jay, assume!": { src: "/sounds/voices/fase3/palito/palito-09-sem-cartucho-assume-elevenlabs-v1.mp3", duration: 1.983 },
  "Palito|Eco na mira… um tiro, um tombo.": { src: "/sounds/voices/fase3/palito/palito-10-eco-na-mira-elevenlabs-v1.mp3", duration: 2.579 },
  "Palito|Sem cartucho! Retaguarda descoberta!": { src: "/sounds/voices/fase3/palito/palito-11-sem-cartucho-retaguarda-descoberta-elevenlabs-v1.mp3", duration: 2.216 },
  "Palito|Cobrindo a retaguarda — gastando meus tiros!": { src: "/sounds/voices/fase3/palito/palito-12-cobrindo-retaguarda-elevenlabs-v1.mp3", duration: 2.394 },
  "Palito|Peguei a munição dele! 3 cartuchos de 5 — rifle cheio de novo!": { src: "/sounds/voices/fase3/palito/palito-13-peguei-municao-rifle-cheio-elevenlabs-v1.mp3", duration: 3.912 },
  "Palito|Kit de primeiros socorros! HP cheio pra continuar!": { src: "/sounds/voices/fase3/palito/palito-14-kit-primeiros-socorros-elevenlabs-v1.mp3", duration: 2.969 },
  "Palito|GRANADA! Sai daí, Jay!": { src: "/sounds/voices/fase3/palito/palito-15-granada-elevenlabs-v1.mp3", duration: 1.818 },
  "Palito|Estão vindo por trás! Jay, cobre a retaguarda!": { src: "/sounds/voices/fase3/palito/palito-16-vindo-por-tras-elevenlabs-v1.mp3", duration: 2.755 },
  "Palito|Eu falei pra sair daí!": { src: "/sounds/voices/fase3/palito/palito-17-eu-falei-pra-sair-elevenlabs-v1.mp3", duration: 1.448 },
  "Jay|Minha vez. Atrás de mim!": { src: "/sounds/voices/fase3/jay/jay-troca-01-minha-vez-atras-de-mim-elevenlabs-v1.mp3", duration: 1.9 },
  "Jay|Perto, rápido e sem parar!": { src: "/sounds/voices/fase3/jay/jay-troca-02-perto-rapido-sem-parar-elevenlabs-v1.mp3", duration: 2.16 },
  "Jay|Eco, cobre! Prata, comigo!": { src: "/sounds/voices/fase3/jay/jay-troca-03-eco-cobre-prata-comigo-elevenlabs-v1.mp3", duration: 2.24 },
  "Jay|Eu abro caminho, vocês vêm atrás!": { src: "/sounds/voices/fase3/jay/jay-troca-04-eu-abro-caminho-elevenlabs-v1.mp3", duration: 2.347 },
  "Palito|Mira firme, dedo leve...": { src: "/sounds/voices/fase3/palito/palito-troca-01-mira-firme-dedo-leve-elevenlabs-v1.mp3", duration: 1.795 },
  "Palito|Deixa comigo, um por vez!": { src: "/sounds/voices/fase3/palito/palito-troca-02-deixa-comigo-um-por-vez-elevenlabs-v1.mp3", duration: 1.755 },
  "Palito|Jay, me dá só um respiro!": { src: "/sounds/voices/fase3/palito/palito-troca-03-jay-me-da-um-respiro-elevenlabs-v1.mp3", duration: 1.937 },
  "Palito|Se mexer, cai. Simples assim!": { src: "/sounds/voices/fase3/palito/palito-troca-04-se-mexer-cai-elevenlabs-v1.mp3", duration: 2.086 },
  "Palito|A caixa de munição do sniper caiu na base da torre! É pra mim, preciso dela!": { src: "/sounds/voices/fase3/palito/palito-05-caixa-municao-sniper-base-torre-elevenlabs-v1.mp3", duration: 4.102 },
  "Palito|A caixa dele caiu na base da torre! É pra mim, preciso dela!": { src: "/sounds/voices/fase3/palito/palito-18-caixa-dele-base-torre-elevenlabs-v1.mp3", duration: 3.435 },
  "Palito|Agora o bicho vai pegar!": { src: "/sounds/voices/fase3/palito/palito-19-agora-o-bicho-vai-pegar-elevenlabs-v1.mp3", duration: 1.856 },
  "Jay|Ele deixou a 12 com 1 bala! Essa mata na hora!": { src: "/sounds/voices/fase3/jay/jay-primeira-12-1-bala-elevenlabs-v1.mp3", duration: 3.36 },
  "Jay|Ele deixou a 12 com 2 balas! Essa mata na hora!": { src: "/sounds/voices/fase3/jay/jay-primeira-12-2-balas-elevenlabs-v1.mp3", duration: 3.44 },
  "Jay|Ele deixou a 12 com 3 balas! Essa mata na hora!": { src: "/sounds/voices/fase3/jay/jay-primeira-12-3-balas-elevenlabs-v1.mp3", duration: 3.425 },
  "Jay|Ele deixou a metralhadora com 1 disparo! Um tiro atravessa os inimigos!": { src: "/sounds/voices/fase3/jay/jay-primeira-metralhadora-1-disparo-elevenlabs-v1.mp3", duration: 4.16 },
  "Jay|Ele deixou a metralhadora com 2 disparos! Um tiro atravessa os inimigos!": { src: "/sounds/voices/fase3/jay/jay-primeira-metralhadora-2-disparos-elevenlabs-v1.mp3", duration: 4.328 },
  "Jay|Ele deixou a metralhadora com 3 disparos! Um tiro atravessa os inimigos!": { src: "/sounds/voices/fase3/jay/jay-primeira-metralhadora-3-disparos-elevenlabs-v1.mp3", duration: 4.4 },
};
export const FASE3_CAPANGA_VOICES: Record<string, Record<'A'|'B'|'C', Fase3VoiceClip>> = {
  "Sai daqui!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-sai-daqui-v2.mp3", duration: 0.613 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-sai-daqui-v2.mp3", duration: 0.693 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-sai-daqui-v3.mp3", duration: 0.538 },
  },
  "Recua! Recua!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-recua-recua-v2.mp3", duration: 0.981 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-recua-recua-v2.mp3", duration: 0.675 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-recua-recua-v3.mp3", duration: 0.907 },
  },
  "Vem então!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-vem-entao-v2.mp3", duration: 0.611 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-vem-entao-v2.mp3", duration: 0.679 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-vem-entao-v3.mp3", duration: 0.59 },
  },
  "Eles tão vindo!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-eles-tao-vindo-v2.mp3", duration: 0.631 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-eles-tao-vindo-v2.mp3", duration: 0.727 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-eles-tao-vindo-v3.mp3", duration: 0.689 },
  },
  "Tá embaixo!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-ta-embaixo-v2.mp3", duration: 0.786 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-ta-embaixo-v2.mp3", duration: 0.628 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-ta-embaixo-v3.mp3", duration: 0.616 },
  },
  "Não foge!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-nao-foge-v2.mp3", duration: 0.883 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-nao-foge-v2.mp3", duration: 1.157 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-nao-foge-v3.mp3", duration: 0.594 },
  },
  "Pra caixa!": {
    A: { src: "/sounds/voices/fase3/capangas/capanga-a-pra-caixa-v2.mp3", duration: 0.795 },
    B: { src: "/sounds/voices/fase3/capangas/capanga-b-pra-caixa-v2.mp3", duration: 0.622 },
    C: { src: "/sounds/voices/fase3/capangas/capanga-c-pra-caixa-v3.mp3", duration: 0.64 },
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
