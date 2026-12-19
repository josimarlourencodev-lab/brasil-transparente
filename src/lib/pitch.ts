export const PITCH_SLIDES = Array.from(
  { length: 10 },
  (_, i) => `/pitch/slides/slide-${String(i + 1).padStart(2, "0")}.png`
);

export const PITCH_CAPTIONS = [
  "Abertura",
  "O problema",
  "A proposta",
  "Autonomia e IA",
  "Transparência e verificação",
  "Um projeto multiplataforma",
  "Princípios do projeto",
  "Visão de futuro",
  "Participe",
  "Encerramento",
];

export const PITCH_FALAS = [
  "O Brasil Transparente é um portal autônomo, neutro e independente de monitoramento político. Ele reúne o que cada político disse e fez — e as contradições da trajetória — sempre com referência às fontes. A verdade da política, com transparência.",
  "A informação política no Brasil é fragmentada, reativa e sem memória. Milhões de declarações em entrevistas, redes sociais e discursos. Sem uma linha do tempo consolidada, as contradições passam despercebidas fora dos períodos eleitorais. E o cidadão fica sem ferramenta para separar fato de versão.",
  "Nossa proposta é um portal que monitora, organiza e conecta. Criamos um histórico contextualizado dos políticos do Brasil, apresentando fontes oficiais e de oposição lado a lado, e apontando contradições de forma factual e referenciada — sempre com postura neutra e sem viés partidário.",
  "Tudo é automatizado. Um robô coleta notícias quatro vezes ao dia, todos os dias. Uma inteligência artificial sintetiza o conteúdo em resumo, categorias, envolvidos e contradições. E o motor da IA tem uma regra absoluta: sintetizar, nunca opinar. Nada de adjetivos valorativos; apenas o que as fontes dizem.",
  "Cada fato aponta para a sua fonte. Toda matéria leva às referências primárias. Quando há contradição, mostramos o que foi dito, quando, e a nova posição. O código é aberto e os dados são auditáveis, com revisão humana opcional no painel interno.",
  "O Brasil Transparente está em todas as telas. Um site responsivo e leve, com suporte a instalação como aplicativo. Um app mobile para Android. E um podcast semanal narrado por inteligência artificial. Todos consumindo a mesma base unificada.",
  "Quatro princípios guiam cada decisão. Neutralidade: fontes de origem e oposição equilibradas. Autonomia: o pipeline roda sozinho, com auditoria opcional. Acessibilidade: gratuito e aberto. Verificabilidade: transparência total nas referências.",
  "A jornada continua. Queremos busca histórica profunda de posições antigas, sugestões automáticas de contradições e um verdadeiro banco de memória política de longo prazo — tudo em colaboração aberta com a comunidade.",
  "Acompanhe o portal e conheça o histórico dos políticos. Ouça o podcast semanal. E, se quiser, contribua no GitHub — o projeto é aberto. Juntos, construímos a memória política do Brasil.",
  "Brasil Transparente — a verdade da política, com referência às fontes. Acesse brasiltransparente.com.br e veja como a transparência pode ser automatizada, neutra e acessível a todos.",
];
