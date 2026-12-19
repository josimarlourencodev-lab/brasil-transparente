import type { CandidatoTSE, ResumoTotalizacao } from "@/lib/tse";

/**
 * Gráficos da página de Eleições para a versão leve.
 * Tudo é HTML/CSS/SVG renderizado no servidor: nenhum MUI, nenhum JS de
 * gráfico e nenhum polling no navegador.
 */

export function DonutVotosLeve({
  votos,
}: {
  votos: ResumoTotalizacao["votos"];
}) {
  const total =
    votos.total > 0
      ? votos.total
      : votos.validos + votos.brancos + votos.nulos;

  const partes = [
    { id: "validos", label: "Válidos", value: votos.validos, cor: "#007b5d" },
    { id: "brancos", label: "Brancos", value: votos.brancos, cor: "#f59e0b" },
    { id: "nulos", label: "Nulos", value: votos.nulos, cor: "#dc2626" },
  ];

  let acumulado = 0;
  const paradas = partes.map((p) => {
    const inicio = total > 0 ? (acumulado / total) * 100 : 0;
    acumulado += p.value;
    const fim = total > 0 ? (acumulado / total) * 100 : 0;
    return `${p.cor} ${inicio.toFixed(3)}% ${fim.toFixed(3)}%`;
  });
  const anel =
    total > 0
      ? `conic-gradient(${paradas.join(", ")})`
      : "conic-gradient(#e5e7eb 0 100%)";

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-10">
      <div
        role="img"
        aria-label={`Distribuição dos votos: ${partes
          .map((p) => `${p.label} ${p.value.toLocaleString("pt-BR")}`)
          .join(", ")}`}
        className="relative h-44 w-44 shrink-0 rounded-full"
        style={{ background: anel }}
      >
        <div className="absolute inset-[22%] flex flex-col items-center justify-center rounded-full bg-white text-center dark:bg-neutral-panel">
          <span className="text-[11px] uppercase tracking-wide text-neutral-dark/50 dark:text-neutral-400">
            Total
          </span>
          <span className="font-display text-lg font-semibold text-primary dark:text-primary-light">
            {total.toLocaleString("pt-BR")}
          </span>
        </div>
      </div>

      <ul className="space-y-1.5 text-sm">
        {partes.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: p.cor }}
            />
            <span className="w-24 text-neutral-dark/70 dark:text-neutral-300">
              {p.label}
            </span>
            <strong className="font-display font-semibold text-neutral-dark dark:text-neutral-100">
              {p.value.toLocaleString("pt-BR")}
            </strong>
            <span className="text-neutral-dark/50 dark:text-neutral-400">
              {votos.total > 0
                ? `${((p.value / votos.total) * 100).toLocaleString("pt-BR", {
                    maximumFractionDigits: 1,
                  })}%`
                : "—"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarraVotosLeve({
  candidatos,
}: {
  candidatos: CandidatoTSE[];
}) {
  const validos = candidatos.filter((c) => !c.anulado);
  const maior = validos.reduce(
    (max, c) => (c.votos > max ? c.votos : max),
    1
  );

  return (
    <div className="space-y-4">
      {validos.map((c) => {
        const largura = Math.max((c.votos / maior) * 100, 2);
        return (
          <div key={c.sq}>
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate font-semibold text-neutral-dark dark:text-neutral-100">
                  {c.nome_urna}
                </span>
                <span className="chip hidden shrink-0 bg-neutral-dark/5 text-neutral-dark/70 dark:bg-white/10 dark:text-neutral-300 sm:inline-flex">
                  {c.partido}
                </span>
              </span>
              <span className="shrink-0 text-neutral-dark/80 dark:text-neutral-300">
                <strong>{c.votos.toLocaleString("pt-BR")}</strong>
                <span className="ml-2 text-xs text-neutral-dark/50 dark:text-neutral-400">
                  {c.pct_votos_validos !== null
                    ? `${c.pct_votos_validos.toLocaleString("pt-BR", {
                        maximumFractionDigits: 2,
                      })}%`
                    : "—"}
                </span>
              </span>
            </div>
            <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-neutral-dark/10 dark:bg-white/10">
              <div
                className="h-full rounded-full"
                style={{ width: `${largura}%`, backgroundColor: "#007b5d" }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LinhaApuracaoLeve({
  inicial,
  atualizacaoAutomatica,
}: {
  inicial: { pct: number | null; gerado_em: string | null };
  atualizacaoAutomatica: boolean;
}) {
  const pct = inicial.pct;
  const largura = pct !== null ? Math.min(Math.max(pct, 0), 100) : 0;

  return (
    <div>
      <p className="font-display text-4xl font-semibold text-primary dark:text-primary-light">
        {pct !== null
          ? `${pct.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`
          : "—"}
      </p>
      <p className="mt-1 text-xs text-neutral-dark/60 dark:text-neutral-400">
        {inicial.gerado_em
          ? `Último dado oficial do TSE: ${inicial.gerado_em}`
          : "Aguardando atualização oficial do TSE."}
      </p>
      <div
        role="img"
        aria-label={`${pct ?? 0}% das seções totalizadas`}
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-neutral-dark/10 dark:bg-white/10"
      >
        <div
          className="h-full rounded-full"
          style={{ width: `${largura}%`, backgroundColor: "#0e7490" }}
        />
      </div>
      <p className="mt-3 text-xs leading-relaxed text-neutral-dark/50 dark:text-neutral-400">
        {atualizacaoAutomatica
          ? "No modo leve, a página é recarregada automaticamente a cada 60 segundos para atualizar a apuração, sem JavaScript."
          : "A apuração oficial foi finalizada."}
      </p>
    </div>
  );
}
