import type { Metadata } from "next";
import Link from "next/link";
import { buscarDadosLegislativos } from "@/lib/legislativo-data";
import {
  agruparAutores,
  agruparTemas,
  listarVotacoes,
  VOTO_ROTULOS_PT,
} from "@/lib/legislativo";
import type { VotoBruto } from "@/types/legislativo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Atividade Legislativa",
  description:
    "Visão agregada da atividade legislativa com dados brutos oficiais. Sem juízo de valor.",
  alternates: { canonical: "/atividade-legislativa" },
};

const VOTOS_DESTAQUE: VotoBruto[] = ["favor", "contra", "abstencao", "ausente"];

function numero(valor: number): string {
  return valor.toLocaleString("pt-BR");
}

function data(iso?: string | null): string {
  if (!iso) return "—";
  const valor = Date.parse(iso);
  return Number.isFinite(valor)
    ? new Date(valor).toLocaleDateString("pt-BR")
    : "—";
}

export default async function AtividadeLegislativaPage() {
  const { disponivel, autorias, votacoes, distribuicao, politicosPorAgente } =
    await buscarDadosLegislativos();

  const destaques = agruparAutores(autorias, 8);
  const recentes = listarVotacoes(votacoes, 8);
  const temas = agruparTemas(distribuicao).slice(0, 10);
  const totalProposicoes = new Set(
    autorias.map((a) => `${a.casa}:${a.sigla}`)
  ).size;
  const totalVotacoes = new Set(votacoes.map((v) => v.votacao_id)).size;
  const totalAgentes = new Set([
    ...autorias.map((a) => a.agente_politico_id),
    ...votacoes.map((v) => v.agente_politico_id),
  ]).size;
  const temasComVotos = new Set(distribuicao.map((d) => d.tema_id)).size;

  return (
    <main className="container-page py-12">
      <h1 className="font-display text-3xl font-bold tracking-tight text-primary dark:text-primary-light">
        Atividade Legislativa
      </h1>
      <p className="mt-2 max-w-3xl text-neutral-dark/70 dark:text-neutral-300">
        Autoria de proposições e votações nominais registradas nas fontes
        oficiais da Câmara dos Deputados e do Senado Federal. Os dados são
        apresentados como foram publicados, sem juízo de valor.
      </p>

      {!disponivel && (
        <div className="card mt-8 border-l-4 border-accent p-6">
          <h2 className="text-lg font-semibold text-primary dark:text-primary-light">
            Dados em preparação
          </h2>
          <p className="mt-2 text-sm text-neutral-dark/70 dark:text-neutral-300">
            As tabelas de atividade legislativa ainda não estão disponíveis
            neste ambiente. A estrutura de ingestão já está pronta; quando a
            migration e a coleta forem aplicadas, os números abaixo passam a
            ser preenchidos automaticamente.
          </p>
        </div>
      )}

      <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          ["Proposições", totalProposicoes],
          ["Votações", totalVotacoes],
          ["Agentes", totalAgentes],
          ["Temas", temasComVotos],
        ].map(([rotulo, valor]) => (
          <div key={String(rotulo)} className="card p-5">
            <dt className="text-xs uppercase tracking-wide text-neutral-dark/60 dark:text-neutral-400">
              {rotulo}
            </dt>
            <dd className="mt-2 font-display text-2xl font-semibold text-primary dark:text-primary-light">
              {numero(Number(valor))}
            </dd>
          </div>
        ))}
      </dl>

      <section className="card mt-8 p-6">
        <h2 className="font-display text-xl font-semibold text-primary dark:text-primary-light">
          Autores com mais proposições
        </h2>
        <p className="mt-1 text-sm text-neutral-dark/60 dark:text-neutral-400">
          Contagem de proposições por autor, sem ordenamento por relevância
          política.
        </p>
        {destaques.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-dark/60 dark:text-neutral-400">
            Nenhuma autoria registrada até o momento.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-dark/10 dark:divide-white/10">
            {destaques.map((autor) => {
              const politicoId = politicosPorAgente[autor.agente_politico_id];
              return (
                <li
                  key={autor.agente_politico_id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    {politicoId ? (
                      <Link
                        href={`/politicos/${politicoId}`}
                        className="font-medium text-primary hover:underline dark:text-primary-light"
                      >
                        {autor.nome}
                      </Link>
                    ) : (
                      <span className="font-medium text-primary dark:text-primary-light">
                        {autor.nome}
                      </span>
                    )}
                    <p className="text-xs text-neutral-dark/60 dark:text-neutral-400">
                      {autor.casa === "camara" ? "Câmara" : "Senado"}
                      {autor.partido_sigla ? ` · ${autor.partido_sigla}` : ""}
                      {autor.uf ? ` · ${autor.uf}` : ""}
                    </p>
                  </div>
                  <span className="chip bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-light">
                    {numero(autor.qtd_proposicoes)} proposições
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold text-primary dark:text-primary-light">
          Votações recentes
        </h2>
        <p className="mt-1 text-sm text-neutral-dark/60 dark:text-neutral-400">
          Votações nominais com data de registro, resultado e quantidade de
          votos disponíveis.
        </p>
        {recentes.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-dark/60 dark:text-neutral-400">
            Nenhuma votação registrada até o momento.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-dark/10 dark:divide-white/10">
            {recentes.map((votacao) => (
              <li key={votacao.votacao_id} className="py-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-dark/60 dark:text-neutral-400">
                  <span className="chip bg-neutral-dark/5 text-neutral-dark/80 dark:bg-white/10 dark:text-neutral-300">
                    {votacao.casa === "camara" ? "Câmara" : "Senado"}
                  </span>
                  <time dateTime={votacao.data_hora ?? undefined}>
                    {data(votacao.data_hora)}
                  </time>
                  {votacao.aprovada !== null && (
                    <span>{votacao.aprovada ? "Aprovada" : "Não aprovada"}</span>
                  )}
                  <span>{numero(votacao.qtd_votos)} votos</span>
                </div>
                <h3 className="mt-2 font-medium text-primary dark:text-neutral-100">
                  {votacao.sigla ?? "Votação"}
                </h3>
                {(votacao.objeto_votacao ?? votacao.resumo) && (
                  <p className="mt-1 line-clamp-2 text-sm text-neutral-dark/70 dark:text-neutral-300">
                    {votacao.objeto_votacao ?? votacao.resumo}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold text-primary dark:text-primary-light">
          Distribuição por tema
        </h2>
        <p className="mt-1 text-sm text-neutral-dark/60 dark:text-neutral-400">
          Votos nominais classificados pelos temas cadastrados. A mesma votação
          pode constar em mais de um tema.
        </p>
        {temas.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-dark/60 dark:text-neutral-400">
            Nenhuma votação classificada por tema até o momento.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-dark/10 dark:divide-white/10">
            {temas.map((tema) => (
              <li key={tema.tema_id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/temas/${tema.tema_slug}`}
                    className="font-medium text-primary hover:underline dark:text-primary-light"
                  >
                    {tema.tema}
                  </Link>
                  <span className="text-sm text-neutral-dark/60 dark:text-neutral-400">
                    {numero(tema.qtd_votos)} votos
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-neutral-dark/60 dark:text-neutral-400">
                  {VOTOS_DESTAQUE.map((voto) => (
                    <span key={voto}>
                      {VOTO_ROTULOS_PT[voto]}: {numero(tema.por_voto[voto] ?? 0)}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
