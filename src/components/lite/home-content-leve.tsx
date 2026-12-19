import Link from "next/link";

const PILARES = [
  {
    titulo: "Neutralidade",
    descricao:
      "Sem alinhamento partidário. Cada fato é apresentado com fontes oficiais e de oposição lado a lado.",
  },
  {
    titulo: "Memória",
    descricao:
      "Casos e contradições não somem após o ciclo eleitoral. O histórico fica acessível e pesquisável.",
  },
  {
    titulo: "Verificação",
    descricao:
      "Toda matéria aponta para fontes primárias. O conteúdo é coletado de forma automatizada e auditável.",
  },
];

const ETAPAS = [
  { etapa: "01", texto: "Coleta diária de fontes oficiais e de oposição via RSS." },
  { etapa: "02", texto: "Síntese e categorização automática por IA." },
  { etapa: "03", texto: "Cruzamento com o histórico anterior dos políticos." },
  { etapa: "04", texto: "Publicação com links para todas as fontes primárias." },
];

const NUMEROS = [
  { valor: "13", rotulo: "Políticos monitorados" },
  { valor: "600", rotulo: "Notícias em arquivo" },
  { valor: "4", rotulo: "Coletas por dia" },
];

/**
 * Home da versão leve: mesmo conteúdo da home moderna, sem animações
 * (motion/gsap), sem contadores animados e sem nenhum componente de cliente.
 */
export function HomeContentLeve() {
  return (
    <>
      <section className="relative overflow-hidden bg-white dark:bg-neutral-night">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0,transparent_40%,#0F4C81_40%,#0F4C81_100%)] opacity-[0.04]" />

        <div className="container-page relative py-20 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <span className="chip bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-light">
              Projeto autônomo, neutro e independente
            </span>

            <h1 className="mt-6 font-display text-4xl leading-tight font-semibold tracking-tight text-primary dark:text-primary-light sm:text-6xl">
              O histórico político do Brasil, reunido e verificado.
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-lg text-neutral-dark/70 dark:text-neutral-300">
              O Brasil Transparente monitora, contextualiza e preserva o
              histórico de políticos brasileiros — incluindo casos antigos e
              contradições passadas — comparando fontes oficiais e canais de
              oposição, sem ligação com qualquer partido ou mandato.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/noticias" className="btn-accent">
                Acompanhar cobertura →
              </Link>
              <Link href="/politicos" className="btn-ghost">
                Ver políticos monitorados
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4 border-t border-neutral-dark/10 pt-8 dark:border-white/10">
            {NUMEROS.map((item) => (
              <div key={item.rotulo} className="text-center">
                <p className="font-display text-3xl font-semibold text-primary dark:text-primary-light sm:text-4xl">
                  {item.valor}
                </p>
                <p className="mt-1 text-xs text-neutral-dark/60 dark:text-neutral-400 sm:text-sm">
                  {item.rotulo}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="sobre"
        className="border-t border-neutral-dark/10 bg-white dark:border-white/10 dark:bg-neutral-night"
      >
        <div className="container-page py-16 sm:py-20">
          <h2 className="sr-only">Pilares do projeto</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {PILARES.map((p, index) => (
              <article key={p.titulo} className="card h-full p-6 shadow-soft">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 font-display text-lg font-semibold text-primary dark:bg-primary/20 dark:text-primary-light">
                  {index + 1}
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-primary dark:text-primary-light">
                  {p.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-dark/70 dark:text-neutral-300">
                  {p.descricao}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="metodologia" className="container-page py-16 sm:py-20">
        <h2 className="prose-title">Como funciona</h2>
        <p className="mt-2 max-w-readable text-neutral-dark/60 dark:text-neutral-400">
          Um ciclo contínuo e auditável, do monitoramento à publicação.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {ETAPAS.map((item) => (
            <div key={item.etapa} className="card h-full p-6">
              <span className="font-display text-3xl font-semibold text-accent/40">
                {item.etapa}
              </span>
              <p className="mt-3 text-sm leading-relaxed text-neutral-dark/70 dark:text-neutral-300">
                {item.texto}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
