/**
 * Helpers neutros para Atividade Legislativa (dados brutos oficiais)
 */

import type {
  AutoriaAgente,
  AutorDestaque,
  DistribuicaoTema,
  GrupoVotos,
  TemaResumo,
  VotacaoPorAgente,
  VotacaoResumo,
  VotoBruto,
} from "@/types/legislativo";

export const VOTO_ROTULOS_PT: Record<VotoBruto, string> = {
  favor: "Favor",
  contra: "Contra",
  abstencao: "Abstenção",
  ausente: "Ausente",
  artigo_17: "Art. 17",
  nao_registrado: "Não registrado",
  obstrucao: "Obstrução",
};

export function normalizarVotoBruto(votoOriginal?: string | null): VotoBruto {
  if (!votoOriginal) return "nao_registrado";
  const v = votoOriginal
    .toString()
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (v === "SIM" || v === "S" || v === "FAVOR" || v === "YES") return "favor";
  if (v === "NAO" || v === "NÃO" || v === "N" || v === "CONTRA" || v === "NO") return "contra";
  if (v === "ABSTENCAO" || v === "ABSTENÇÃO" || v === "ABST") return "abstencao";
  if (v === "AUSENTE" || v === "AUS") return "ausente";
  if (v.includes("ARTIGO 17") || v.includes("ART.17") || v.includes("ART 17")) return "artigo_17";
  if (v.includes("OBSTRUCAO") || v.includes("OBSTRUÇÃO")) return "obstrucao";
  if (v === "NAOREGISTRADO" || v === "NAO REGISTRADO") return "nao_registrado";

  return "nao_registrado";
}

export function formatoSiglaProposicao(tipo: string, numero: number, ano: number) {
  return `${tipo} ${numero}/${ano}`;
}

function timestamp(iso?: string | null): number {
  if (!iso) return 0;
  const valor = Date.parse(iso);
  return Number.isFinite(valor) ? valor : 0;
}

/**
 * Agrupa autorias por agente. Cada linha da view representa uma autoria,
 * então um mesmo agente pode aparecer em várias proposições.
 */
export function agruparAutores(
  autorias: AutoriaAgente[],
  limite = 8
): AutorDestaque[] {
  const grupos = new Map<string, AutorDestaque>();

  for (const linha of autorias) {
    const atual = grupos.get(linha.agente_politico_id);
    if (atual) {
      atual.qtd_proposicoes += 1;
      continue;
    }
    grupos.set(linha.agente_politico_id, {
      agente_politico_id: linha.agente_politico_id,
      nome: linha.nome,
      cargo: linha.cargo,
      casa: linha.casa,
      uf: linha.uf ?? null,
      partido_sigla: linha.partido_sigla ?? null,
      qtd_proposicoes: 1,
    });
  }

  return [...grupos.values()]
    .sort(
      (a, b) =>
        b.qtd_proposicoes - a.qtd_proposicoes ||
        a.nome.localeCompare(b.nome, "pt-BR")
    )
    .slice(0, limite);
}

/** Uma votação aparece uma vez por parlamentar; deduplicamos para listagem. */
export function listarVotacoes(
  votacoes: VotacaoPorAgente[],
  limite = 8
): VotacaoResumo[] {
  const grupos = new Map<string, VotacaoResumo>();

  for (const linha of votacoes) {
    const atual = grupos.get(linha.votacao_id);
    if (atual) {
      atual.qtd_votos += 1;
      continue;
    }
    grupos.set(linha.votacao_id, {
      votacao_id: linha.votacao_id,
      casa: linha.votacao_casa,
      data_hora: linha.data_hora ?? null,
      objeto_votacao: linha.objeto_votacao ?? null,
      resumo: linha.resumo ?? null,
      aprovada: linha.aprovada ?? null,
      sigla: linha.sigla ?? null,
      qtd_votos: 1,
    });
  }

  return [...grupos.values()]
    .sort((a, b) => timestamp(b.data_hora) - timestamp(a.data_hora))
    .slice(0, limite);
}

/**
 * Converte linhas da view de distribuição em registros de votação por agente,
 * para reaproveitar a listagem sem duplicar regras.
 */
export function votacoesDaDistribuicao(
  linhas: DistribuicaoTema[]
): VotacaoPorAgente[] {
  return linhas.map((linha) => ({
    agente_politico_id: linha.agente_politico_id,
    cargo: linha.cargo,
    casa: linha.votacao_casa,
    uf: linha.uf ?? null,
    partido_sigla: linha.partido_sigla ?? null,
    votacao_id: linha.votacao_id,
    votacao_casa: linha.votacao_casa,
    data_hora: linha.data_hora ?? null,
    objeto_votacao: linha.objeto_votacao ?? null,
    resumo: linha.resumo ?? null,
    aprovada: linha.aprovada ?? null,
    voto: linha.voto,
    voto_original: null,
    proposicao_id: null,
    sigla: null,
    tipo: null,
    numero: null,
    ano: null,
  }));
}

function adicionarVoto(
  porVoto: Partial<Record<VotoBruto, number>>,
  voto: VotoBruto
): void {
  porVoto[voto] = (porVoto[voto] ?? 0) + 1;
}

/** Chave estável de um voto nominal (uma votação pode ter vários temas). */
export function chaveVoto(
  votacaoId: string,
  agenteId: string
): string {
  return `${votacaoId}:${agenteId}`;
}

/** Conta votos distintos por tema. */
export function agruparTemas(linhas: DistribuicaoTema[]): TemaResumo[] {
  const vistosPorTema = new Map<string, Set<string>>();
  const grupos = new Map<string, TemaResumo>();

  for (const linha of linhas) {
    let vistos = vistosPorTema.get(linha.tema_id);
    if (!vistos) {
      vistos = new Set<string>();
      vistosPorTema.set(linha.tema_id, vistos);
    }
    const chave = chaveVoto(linha.votacao_id, linha.agente_politico_id);
    if (vistos.has(chave)) continue;
    vistos.add(chave);

    let tema = grupos.get(linha.tema_id);
    if (!tema) {
      tema = {
        tema_id: linha.tema_id,
        tema: linha.tema,
        tema_slug: linha.tema_slug,
        qtd_votos: 0,
        por_voto: {},
      };
      grupos.set(linha.tema_id, tema);
    }
    tema.qtd_votos += 1;
    adicionarVoto(tema.por_voto, linha.voto);
  }

  return [...grupos.values()].sort(
    (a, b) =>
      b.qtd_votos - a.qtd_votos ||
      a.tema.localeCompare(b.tema, "pt-BR")
  );
}

/** Totaliza votos distintos por rótulo (favor, contra, etc.). */
export function totalizarVotos(
  linhas: DistribuicaoTema[]
): Partial<Record<VotoBruto, number>> {
  const vistos = new Set<string>();
  const porVoto: Partial<Record<VotoBruto, number>> = {};

  for (const linha of linhas) {
    const chave = chaveVoto(linha.votacao_id, linha.agente_politico_id);
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    adicionarVoto(porVoto, linha.voto);
  }

  return porVoto;
}

/** Agrupa a distribuição por partido, UF ou cargo, sem duplicar votos. */
export function contarVotosPorGrupo(
  linhas: DistribuicaoTema[],
  campo: "partido_sigla" | "uf" | "cargo"
): GrupoVotos[] {
  const vistos = new Set<string>();
  const grupos = new Map<string, GrupoVotos>();

  for (const linha of linhas) {
    const chave = chaveVoto(linha.votacao_id, linha.agente_politico_id);
    if (vistos.has(chave)) continue;
    vistos.add(chave);

    const rotulo = linha[campo]?.trim() || "Não informado";
    let grupo = grupos.get(rotulo);
    if (!grupo) {
      grupo = { rotulo, total: 0, por_voto: {} };
      grupos.set(rotulo, grupo);
    }
    grupo.total += 1;
    adicionarVoto(grupo.por_voto, linha.voto);
  }

  return [...grupos.values()].sort(
    (a, b) => b.total - a.total || a.rotulo.localeCompare(b.rotulo, "pt-BR")
  );
}
