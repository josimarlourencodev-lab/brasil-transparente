import type { Metadata } from "next";
import { cookies } from "next/headers";
import { isAdminCookie } from "@/lib/admin-auth";
import { estaEmModoLeve } from "@/lib/modo";
import { AdminLogin } from "@/components/admin-login";
import { AdminPanel } from "@/components/admin-panel";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPage() {
  const [store, leve] = await Promise.all([cookies(), estaEmModoLeve()]);

  if (leve) {
    return (
      <div className="min-h-screen bg-neutral-dark text-white">
        <div className="mx-auto mt-16 max-w-md rounded-xl border border-white/10 bg-white/5 p-8">
          <h1 className="text-2xl font-bold text-accent-light">
            Painel do Administrador
          </h1>
          <p className="mt-3 text-sm text-white/70">
            O painel administrativo precisa de JavaScript e não funciona no
            modo leve.
          </p>
          <a
            href="/api/modo?modo=completo&voltar=%2Fadmin"
            className="btn-accent mt-6"
          >
            Abrir versão completa
          </a>
        </div>
      </div>
    );
  }

  const autenticado = isAdminCookie(store.get("bt_admin")?.value);

  if (!autenticado) {
    return (
      <div className="min-h-screen bg-neutral-dark text-white">
        <AdminLogin />
      </div>
    );
  }

  return <AdminPanel />;
}