/**
 * Leitura de dados legislativos brutos via PostgREST.
 *
 * As tabelas/views da Fase 1 nem sempre estão presentes no ambiente de
 * produção; toda consulta é defensiva e retorna listas vazias em vez de
 * derrubar a página. Nenhuma interpretação política é feita aqui.
 */

import { supabase } from "@/lib/supabase";
import type {
  AutoriaAgente,
  DistribuicaoTema,
  VotacaoPorAgente,
} from "@/types/legislativo";

const AUTORIA_COLS =
  "agente_politico_id, nome, cargo, casa, uf, partido_sigla, " +
  "proposicao_id, sigla, tipo, numero, ano, ementa, papel, situacao, " +
  "url_oficial, data_apresentacao";

const VOTACAO_COLS =
  "agente_politico_id, cargo, casa, uf, partido_sigla, votacao_id, " +
  "votacao_casa, data_hora, objeto_votacao, resumo, aprovada, voto, " +
  "voto_original, proposicao_id, sigla, tipo, numero, ano";

const DISTRIBUICAO_COLS =
  "tema_id, tema, tema_slug, votacao_id, votacao_casa, data_hora, " +
  "objeto_votacao, resumo, aprovada, voto, qtd_voto, agente_politico_id, " +
  "nome, cargo, uf, partido_sigla";

interface Resultado<T> {
  linhas: T[];
  falhou: boolean;
}

interface Filtro {
  coluna: string;
  valores: string[];
}

async function buscar<T>(
  tabela: string,
  select: string,
  limite: number,
  filtro?: Filtro
): Promise<Resultado<T>> {
  try {
    let query = supabase().from(tabela).select(select).limit(limite);
    if (filtro) query = query.in(filtro.coluna, filtro.valores);
    const { data, error } = await query;
    if (error) {
      console.warn(`[legislativo] falha ao consultar ${tabela}: ${error.message}`);
      return { linhas: [], falhou: true };
    }
    return { linhas: (data as T[]) ?? [], falhou: false };
  } catch (erro) {
    console.warn(
      `[legislativo] ${tabela} indisponível: ${
        erro instanceof Error ? erro.message : String(erro)
      }`
    );
    return { linhas: [], falhou: true };
  }
}

async function buscarMapaPoliticosPorAgente(): Promise<Record<string, number>> {
  const resultado = await buscar<{ id: string; politico_id: number | null }>(
    "agentes_politicos",
    "id, politico_id",
    1000
  );
  const mapa: Record<string, number> = {};
  for (const agente of resultado.linhas) {
    if (agente.politico_id) mapa[agente.id] = agente.politico_id;
  }
  return mapa;
}

export interface DadosLegislativos {
  disponivel: boolean;
  autorias: AutoriaAgente[];
  votacoes: VotacaoPorAgente[];
  distribuicao: DistribuicaoTema[];
  politicosPorAgente: Record<string, number>;
}

export async function buscarDadosLegislativos(): Promise<DadosLegislativos> {
  const [autorias, votacoes, distribuicao, politicosPorAgente] =
    await Promise.all([
      buscar<AutoriaAgente>("vw_autoria_agente", AUTORIA_COLS, 1000),
      buscar<VotacaoPorAgente>("vw_votacoes_por_agente", VOTACAO_COLS, 1000),
      buscar<DistribuicaoTema>("vw_distribuicao_tema", DISTRIBUICAO_COLS, 1500),
      buscarMapaPoliticosPorAgente(),
    ]);

  return {
    disponivel:
      !autorias.falhou || !votacoes.falhou || !distribuicao.falhou,
    autorias: autorias.linhas,
    votacoes: votacoes.linhas,
    distribuicao: distribuicao.linhas,
    politicosPorAgente,
  };
}

async function buscarIdsAgentes(politicoId: number): Promise<string[]> {
  try {
    const { data, error } = await supabase()
      .from("agentes_politicos")
      .select("id")
      .eq("politico_id", politicoId)
      .limit(20);
    if (error) {
      console.warn(`[legislativo] falha ao buscar agentes: ${error.message}`);
      return [];
    }
    return ((data as { id: string }[]) ?? []).map((a) => a.id);
  } catch {
    return [];
  }
}

export async function buscarAtividadeDoPolitico(
  politicoId: number
): Promise<{ autorias: AutoriaAgente[]; votacoes: VotacaoPorAgente[] }> {
  const ids = await buscarIdsAgentes(politicoId);
  if (ids.length === 0) return { autorias: [], votacoes: [] };

  const [autorias, votacoes] = await Promise.all([
    buscar<AutoriaAgente>("vw_autoria_agente", AUTORIA_COLS, 200, {
      coluna: "agente_politico_id",
      valores: ids,
    }),
    buscar<VotacaoPorAgente>("vw_votacoes_por_agente", VOTACAO_COLS, 300, {
      coluna: "agente_politico_id",
      valores: ids,
    }),
  ]);

  return { autorias: autorias.linhas, votacoes: votacoes.linhas };
}

export async function buscarDistribuicaoTema(
  slug: string
): Promise<DistribuicaoTema[]> {
  const resultado = await buscar<DistribuicaoTema>(
    "vw_distribuicao_tema",
    DISTRIBUICAO_COLS,
    1500,
    { coluna: "tema_slug", valores: [slug] }
  );
  return resultado.linhas;
}

export interface TemaCatalogo {
  slug: string;
  nome: string;
  descricao: string | null;
}

export async function buscarTema(slug: string): Promise<TemaCatalogo | null> {
  try {
    const { data, error } = await supabase()
      .from("temas")
      .select("slug, nome, descricao")
      .eq("slug", slug)
      .maybeSingle();
    if (error) return null;
    return (data as TemaCatalogo | null) ?? null;
  } catch {
    return null;
  }
}
