import type { Metadata } from "next";
import { buscarDistribuicaoTema, buscarTema } from "@/lib/legislativo-data";
import {
  contarVotosPorGrupo,
  listarVotacoes,
  totalizarVotos,
  VOTO_ROTULOS_PT,
  votacoesDaDistribuicao,
} from "@/lib/legislativo";
import type { GrupoVotos, VotoBruto } from "@/types/legislativo";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamic = "force-dynamic";

const VOTOS_DESTAQUE: VotoBruto[] = [
  "favor",
  "contra",
  "abstencao",
  "ausente",
  "artigo_17",
  "obstrucao",
  "nao_registrado",
];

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

function TabelaGrupos({ grupos }: { grupos: GrupoVotos[] }) {
  if (grupos.length === 0) {
    return (
      <p className="mt-4 text-sm text-neutral-dark/60 dark:text-neutral-400">
        Sem registros para este tema.
      </p>
    );
  }

  return (
    <div className="mt-4 overflow-x-auto">
      <table className="min-w-full divide-y divide-neutral-dark/10 text-sm dark:divide-white/10">
        <thead className="bg-neutral-50 dark:bg-neutral-900/40">
          <tr>
            <th className="px-3 py-2 text-left font-medium">Grupo</th>
            <th className="px-3 py-2 text-right font-medium">Votos</th>
            <th className="px-3 py-2 text-right font-medium">Favor</th>
            <th className="px-3 py-2 text-right font-medium">Contra</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-dark/10 dark:divide-white/10">
          {grupos.map((grupo) => (
            <tr key={grupo.rotulo}>
              <td className="px-3 py-2">{grupo.rotulo}</td>
              <td className="px-3 py-2 text-right">{numero(grupo.total)}</td>
              <td className="px-3 py-2 text-right">
                {numero(grupo.por_voto.favor ?? 0)}
              </td>
              <td className="px-3 py-2 text-right">
                {numero(grupo.por_voto.contra ?? 0)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tema = await buscarTema(slug);
  return {
    title: `Tema: ${tema?.nome ?? slug}`,
    description:
      "Distribuição neutra de votações nominais por tema, partido e UF a partir de dados oficiais.",
    alternates: { canonical: `/temas/${slug}` },
  };
}

export default async function TemaPage({ params }: Props) {
  const { slug } = await params;
  const [tema, distribuicao] = await Promise.all([
    buscarTema(slug),
    buscarDistribuicaoTema(slug),
  ]);

  const titulo = tema?.nome ?? slug;
  const porVoto = totalizarVotos(distribuicao);
  const porPartido = contarVotosPorGrupo(distribuicao, "partido_sigla");
  const porUf = contarVotosPorGrupo(distribuicao, "uf");
  const votacoes = listarVotacoes(votacoesDaDistribuicao(distribuicao), 20);
  const total = Object.values(porVoto).reduce<number>(
    (soma, valor) => soma + (valor ?? 0),
    0
  );

  return (
    <main className="container-page py-12">
      <h1 className="font-display text-3xl font-bold tracking-tight text-primary dark:text-primary-light">
        Tema: {titulo}
      </h1>
      <p className="mt-2 max-w-3xl text-neutral-dark/70 dark:text-neutral-300">
        {tema?.descricao ??
          "Distribuição de votações nominais classificadas neste tema com base em dados brutos oficiais."}
      </p>
      <p className="mt-1 text-sm text-neutral-dark/60 dark:text-neutral-400">
        Contagens factuais de votos registrados. Nenhum juízo de valor é
        adicionado às informações.
      </p>

      <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        <div className="card p-5">
          <dt className="text-xs uppercase tracking-wide text-neutral-dark/60 dark:text-neutral-400">
            Total
          </dt>
          <dd className="mt-2 font-display text-2xl font-semibold text-primary dark:text-primary-light">
            {numero(total)}
          </dd>
        </div>
        {VOTOS_DESTAQUE.map((voto) => (
          <div key={voto} className="card p-5">
            <dt className="text-xs uppercase tracking-wide text-neutral-dark/60 dark:text-neutral-400">
              {VOTO_ROTULOS_PT[voto]}
            </dt>
            <dd className="mt-2 font-display text-2xl font-semibold text-primary dark:text-primary-light">
              {numero(porVoto[voto] ?? 0)}
            </dd>
          </div>
        ))}
      </dl>

      {distribuicao.length === 0 && (
        <div className="card mt-8 p-6">
          <h2 className="text-lg font-semibold text-primary dark:text-primary-light">
            Sem dados para este tema
          </h2>
          <p className="mt-2 text-sm text-neutral-dark/70 dark:text-neutral-300">
            Ainda não há votações classificadas com este tema, ou os dados
            legislativos não estão disponíveis neste ambiente.
          </p>
        </div>
      )}

      <section className="card mt-8 p-6">
        <h2 className="font-display text-xl font-semibold text-primary dark:text-primary-light">
          Por partido
        </h2>
        <TabelaGrupos grupos={porPartido} />
      </section>

      <section className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold text-primary dark:text-primary-light">
          Por Unidade Federativa
        </h2>
        <TabelaGrupos grupos={porUf} />
      </section>

      <section className="card mt-6 p-6">
        <h2 className="font-display text-xl font-semibold text-primary dark:text-primary-light">
          Votações relacionadas
        </h2>
        {votacoes.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-dark/60 dark:text-neutral-400">
            Nenhuma votação registrada para este tema.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-dark/10 dark:divide-white/10">
            {votacoes.map((votacao) => (
              <li key={votacao.votacao_id} className="py-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-dark/60 dark:text-neutral-400">
                  <time dateTime={votacao.data_hora ?? undefined}>
                    {data(votacao.data_hora)}
                  </time>
                  <span>
                    {votacao.casa === "camara" ? "Câmara" : "Senado"}
                  </span>
                  {votacao.aprovada !== null && (
                    <span>{votacao.aprovada ? "Aprovada" : "Não aprovada"}</span>
                  )}
                </div>
                <h3 className="mt-2 font-medium text-primary dark:text-neutral-100">
                  {votacao.sigla ?? "Votação"}
                </h3>
                {votacao.objeto_votacao && (
                  <p className="mt-1 line-clamp-2 text-sm text-neutral-dark/70 dark:text-neutral-300">
                    {votacao.objeto_votacao}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
