/**
 * Detecção de capacidade do aparelho/rede feita inteiramente no servidor.
 *
 * Não usamos JavaScript no cliente para medir hardware: a decisão vem dos
 * cabeçalhos da requisição (User-Agent e User-Agent Client Hints), que o
 * navegador envia mesmo com JavaScript desligado.
 *
 * Quando o aparelho não tem capacidade para a experiência moderna (ou pediu
 * economia de dados / menos animação, ou é um robô), servimos o "modo leve":
 * HTML/CSS puro, sem nenhum componente de cliente e com CSP bloqueando todos
 * os scripts da página.
 */
export type Modo = "completo" | "leve";

export const COOKIE_MODO = "bt_modo";
export const HEADER_MODO = "x-bt-modo";
export const HEADER_MODO_MOTIVOS = "x-bt-modo-motivos";

/** Client Hints solicitados ao navegador via Accept-CH (sem JS). */
export const ACCEPT_CH = [
  "Sec-CH-UA-Mobile",
  "Sec-CH-UA-Platform",
  "Sec-CH-UA-Platform-Version",
  "Sec-CH-UA-Model",
  "Device-Memory",
  "Save-Data",
  "ECT",
  "RTT",
  "Downlink",
  "Sec-CH-Prefers-Reduced-Motion",
  "Sec-CH-Prefers-Color-Scheme",
].join(", ");

export type Cabecalhos =
  | Headers
  | ReadonlyHeadersLike
  | Record<string, string | null | undefined>;

type ReadonlyHeadersLike = {
  get(nome: string): string | null;
};

function ler(cabecalhos: Cabecalhos, nome: string): string | null {
  const getter = (cabecalhos as ReadonlyHeadersLike).get;
  if (typeof getter === "function") {
    const valor = getter.call(cabecalhos, nome);
    return valor ? valor.trim() : null;
  }

  const alvo = nome.toLowerCase();
  const registro = cabecalhos as Record<string, string | null | undefined>;
  for (const chave of Object.keys(registro)) {
    if (chave.toLowerCase() === alvo) {
      const valor = registro[chave];
      return typeof valor === "string" ? valor.trim() : null;
    }
  }
  return null;
}

function numero(valor: string | null): number | null {
  if (!valor) return null;
  const n = Number.parseFloat(valor.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

function versao(texto: string, padrao: RegExp): number | null {
  const match = texto.match(padrao);
  if (!match) return null;
  const n = Number.parseInt(match[1], 10);
  return Number.isFinite(n) ? n : null;
}

export type AvaliacaoCapacidade = {
  modo: Modo;
  motivos: string[];
};

/**
 * Classifica a requisição como "leve" quando o aparelho/rede não comporta
 * bem a experiência moderna ou quando uma versão sem JS é claramente melhor.
 */
export function avaliarCapacidade(cabecalhos: Cabecalhos): AvaliacaoCapacidade {
  const ua = ler(cabecalhos, "user-agent") ?? "";
  const motivos: string[] = [];
  const adicionar = (motivo: string) => {
    if (!motivos.includes(motivo)) motivos.push(motivo);
  };

  // Pedido explícito de economia de dados.
  if ((ler(cabecalhos, "save-data") ?? "").toLowerCase() === "on") {
    adicionar("save-data");
  }

  // Usuário pediu menos movimento: a versão sem animações é a mais adequada.
  if (
    (ler(cabecalhos, "sec-ch-prefers-reduced-motion") ?? "").toLowerCase() ===
    "reduce"
  ) {
    adicionar("menos-movimento");
  }

  // Memória do aparelho (Client Hint Device-Memory, em GB).
  const memoria = numero(ler(cabecalhos, "device-memory"));
  if (memoria !== null && memoria > 0 && memoria <= 2) {
    adicionar("memoria-baixa");
  }

  // Qualidade da rede (Client Hints).
  const ect = (ler(cabecalhos, "ect") ?? "").toLowerCase();
  if (["slow-2g", "2g", "3g"].includes(ect)) {
    adicionar("rede-lenta");
  }
  const rtt = numero(ler(cabecalhos, "rtt"));
  if (rtt !== null && rtt >= 1000) {
    adicionar("latencia-alta");
  }
  const downlink = numero(ler(cabecalhos, "downlink"));
  if (downlink !== null && downlink > 0 && downlink <= 0.5) {
    adicionar("banda-baixa");
  }

  // Robôs e indexadores: HTML puro é suficiente, mais leve e melhor indexado.
  if (
    /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|ia_archiver/i.test(
      ua
    )
  ) {
    adicionar("robo");
  }

  // Navegadores legados ou limitados (sem recursos modernos de CSS/JS).
  if (
    /msie|trident|iemobile|opera mini|windows phone|blackberry|bb10|kaios|symbian|nokia/i.test(
      ua
    ) ||
    /ucbrowser/i.test(ua)
  ) {
    adicionar("navegador-legado");
  }

  // Versões antigas de sistema operacional.
  const android = versao(ua, /Android\s+(\d+)/i);
  if (android !== null && android < 9) adicionar("android-antigo");

  const plataforma = (ler(cabecalhos, "sec-ch-ua-platform") ?? "")
    .toLowerCase()
    .replace(/"/g, "");
  const plataformaVersao = versao(
    ler(cabecalhos, "sec-ch-ua-platform-version") ?? "",
    /(\d+)/
  );
  if (
    plataforma === "android" &&
    plataformaVersao !== null &&
    plataformaVersao < 9
  ) {
    adicionar("android-antigo");
  }

  const ios = versao(ua, /(?:iPhone|iPad|iPod).*OS\s+(\d+)[_.]/i);
  if (ios !== null && ios < 15) adicionar("ios-antigo");

  // Motores de navegador antigos que não rodam a experiência moderna.
  const safari = versao(ua, /Version\/(\d+)(?:\.\d+)?.*Safari\//i);
  if (safari !== null && safari < 15) adicionar("safari-antigo");

  const chrome = versao(ua, /(?:Chrome|Chromium)\/(\d+)/i);
  if (chrome !== null && chrome < 100) adicionar("chromium-antigo");

  const edge = versao(ua, /Edg\/(\d+)/i);
  if (edge !== null && edge < 100) adicionar("edge-antigo");

  const firefox = versao(ua, /Firefox\/(\d+)/i);
  if (firefox !== null && firefox < 100) adicionar("firefox-antigo");

  return {
    modo: motivos.length > 0 ? "leve" : "completo",
    motivos,
  };
}

/**
 * Resolve o modo final: uma escolha manual salva em cookie sempre vence a
 * detecção automática; sem cookie, vale a avaliação dos cabeçalhos.
 */
export function resolverModo(opcoes: {
  cookie?: string | null;
  cabecalhos: Cabecalhos;
}): AvaliacaoCapacidade {
  const escolha = opcoes.cookie;
  if (escolha === "leve" || escolha === "completo") {
    return { modo: escolha, motivos: ["escolha-manual"] };
  }
  return avaliarCapacidade(opcoes.cabecalhos);
}
