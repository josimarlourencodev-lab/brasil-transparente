/**
 * Busca da versão leve: formulário GET nativo, funciona sem JavaScript e
 * recarrega a página de notícias com ?q=... (o servidor faz a filtragem).
 */
export function NoticiasSearchLeve({ termo = "" }: { termo?: string }) {
  return (
    <form
      className="mt-6 flex max-w-xl gap-2"
      method="get"
      action="/noticias"
      role="search"
    >
      <input
        type="search"
        name="q"
        defaultValue={termo}
        placeholder="Buscar por político ou assunto…"
        aria-label="Buscar por político ou assunto"
        className="flex-1 rounded-lg border border-neutral-dark/15 bg-white px-4 py-2 text-sm outline-none focus:border-primary dark:border-white/15 dark:bg-neutral-panel dark:text-neutral-100 dark:focus:border-primary-light"
      />
      <button
        type="submit"
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        Buscar
      </button>
    </form>
  );
}
