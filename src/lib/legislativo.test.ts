import { describe, expect, it } from "vitest";
import {
  agruparAutores,
  agruparTemas,
  contarVotosPorGrupo,
  listarVotacoes,
  normalizarVotoBruto,
  totalizarVotos,
  votacoesDaDistribuicao,
} from "./legislativo";
import type {
  AutoriaAgente,
  DistribuicaoTema,
  VotacaoPorAgente,
} from "@/types/legislativo";

function autoria(sobrescrever: Partial<AutoriaAgente> = {}): AutoriaAgente {
  return {
    agente_politico_id: "a1",
    nome: "Ana Silva",
    cargo: "deputado_federal",
    casa: "camara",
    uf: "SP",
    partido_sigla: "XX",
    proposicao_id: "p1",
    sigla: "PL 1/2026",
    tipo: "PL",
    numero: 1,
    ano: 2026,
    ementa: null,
    papel: "autor",
    situacao: null,
    url_oficial: null,
    data_apresentacao: null,
    ...sobrescrever,
  };
}

function distribuicao(
  sobrescrever: Partial<DistribuicaoTema> = {}
): DistribuicaoTema {
  return {
    tema_id: "t1",
    tema: "Saúde",
    tema_slug: "saude",
    votacao_id: "v1",
    votacao_casa: "camara",
    data_hora: "2026-12-01T12:00:00Z",
    objeto_votacao: "Votação de teste",
    resumo: null,
    aprovada: true,
    voto: "favor",
    qtd_voto: 1,
    agente_politico_id: "a1",
    nome: "Ana Silva",
    cargo: "deputado_federal",
    uf: "SP",
    partido_sigla: "XX",
    ...sobrescrever,
  };
}

describe("agruparAutores", () => {
  it("conta proposições por agente e ordena pelo total", () => {
    const linhas = [
      autoria(),
      autoria({ proposicao_id: "p2", sigla: "PL 2/2026" }),
      autoria({
        agente_politico_id: "a2",
        nome: "Bruno Lima",
        proposicao_id: "p3",
        sigla: "PL 3/2026",
      }),
    ];

    const grupos = agruparAutores(linhas, 2);

    expect(grupos).toHaveLength(2);
    expect(grupos[0]).toMatchObject({
      agente_politico_id: "a1",
      qtd_proposicoes: 2,
    });
    expect(grupos[1]).toMatchObject({
      agente_politico_id: "a2",
      qtd_proposicoes: 1,
    });
  });
});

describe("listarVotacoes", () => {
  it("deduplica por votação e ordena da mais recente", () => {
    const linhas: VotacaoPorAgente[] = [
      {
        agente_politico_id: "a1",
        cargo: "deputado_federal",
        casa: "camara",
        votacao_id: "v1",
        votacao_casa: "camara",
        data_hora: "2026-12-01T12:00:00Z",
        voto: "favor",
      },
      {
        agente_politico_id: "a2",
        cargo: "deputado_federal",
        casa: "camara",
        votacao_id: "v1",
        votacao_casa: "camara",
        data_hora: "2026-12-01T12:00:00Z",
        voto: "contra",
      },
      {
        agente_politico_id: "a1",
        cargo: "deputado_federal",
        casa: "camara",
        votacao_id: "v2",
        votacao_casa: "camara",
        data_hora: "2026-12-05T12:00:00Z",
        voto: "abstencao",
      },
    ];

    const votacoes = listarVotacoes(linhas);

    expect(votacoes.map((v) => v.votacao_id)).toEqual(["v2", "v1"]);
    expect(votacoes[1].qtd_votos).toBe(2);
  });
});

describe("agruparTemas", () => {
  it("conta cada voto uma vez por tema, mesmo em temas diferentes", () => {
    const linhas = [
      distribuicao(),
      distribuicao({ voto: "contra", agente_politico_id: "a2" }),
      distribuicao({
        tema_id: "t2",
        tema: "Economia",
        tema_slug: "economia",
      }),
    ];

    const temas = agruparTemas(linhas);

    expect(temas.map((t) => [t.tema_slug, t.qtd_votos])).toEqual([
      ["saude", 2],
      ["economia", 1],
    ]);
    expect(temas[0].por_voto).toEqual({ favor: 1, contra: 1 });
  });
});

describe("totalizarVotos e contarVotosPorGrupo", () => {
  it("ignora a duplicação trazida pela coluna qtd_voto da view", () => {
    const linhas = [
      distribuicao({ qtd_voto: 40 }),
      distribuicao({ qtd_voto: 40 }),
      distribuicao({
        agente_politico_id: "a2",
        partido_sigla: "YY",
        uf: "RJ",
        voto: "contra",
        qtd_voto: 40,
      }),
    ];

    expect(totalizarVotos(linhas)).toEqual({ favor: 1, contra: 1 });
    expect(contarVotosPorGrupo(linhas, "partido_sigla")).toEqual([
      {
        rotulo: "XX",
        total: 1,
        por_voto: { favor: 1 },
      },
      {
        rotulo: "YY",
        total: 1,
        por_voto: { contra: 1 },
      },
    ]);
  });
});

describe("votacoesDaDistribuicao", () => {
  it("converte linhas da view para o formato de lista", () => {
    const [votacao] = votacoesDaDistribuicao([distribuicao()]);

    expect(votacao).toMatchObject({
      votacao_id: "v1",
      votacao_casa: "camara",
      agente_politico_id: "a1",
      voto: "favor",
    });
  });
});

describe("normalizarVotoBruto", () => {
  it("mapeia rótulos oficiais para valores neutros", () => {
    expect(normalizarVotoBruto("SIM")).toBe("favor");
    expect(normalizarVotoBruto("Não")).toBe("contra");
    expect(normalizarVotoBruto("Abstenção")).toBe("abstencao");
    expect(normalizarVotoBruto(undefined)).toBe("nao_registrado");
  });
});
