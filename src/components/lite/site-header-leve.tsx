import Link from "next/link";

const NAV = [
  { href: "/", label: "Início" },
  { href: "/noticias", label: "Notícias" },
  { href: "/politicos", label: "Políticos" },
  { href: "/eleicoes", label: "Eleições" },
  { href: "/atividade-legislativa", label: "Atividade Legislativa" },
  { href: "/tv-camara", label: "TV Câmara" },
  { href: "/podcast", label: "Podcast" },
  { href: "/documentacao", label: "Documentação" },
  { href: "/pitch", label: "O Brasil Transparente" },
] as const;

/**
 * Cabeçalho da versão leve: HTML puro, sem estado, sem MUI e sem JavaScript.
 * No celular os links quebram em linhas em vez de abrir um menu (Drawer).
 */
export function SiteHeaderLeve() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-dark/10 bg-white dark:border-white/10 dark:bg-neutral-night">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-primary dark:text-primary-light"
        >
          <span aria-hidden className="h-2.5 w-2.5 rounded-sm bg-accent" />
          Brasil<span className="text-accent"> Transparente</span>
        </Link>

        <nav
          className="flex flex-wrap items-center gap-x-3 gap-y-1"
          aria-label="Navegação principal"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-2 py-1.5 text-sm font-medium text-neutral-dark/70 hover:bg-neutral-dark/5 hover:text-primary dark:text-neutral-300 dark:hover:bg-white/5 dark:hover:text-primary-light"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <span
          className="chip bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary-light"
          title="Modo leve: página em HTML e CSS, sem JavaScript no navegador"
        >
          Modo leve · sem JavaScript
        </span>
      </div>
    </header>
  );
}
