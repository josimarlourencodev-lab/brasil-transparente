import { cookies, headers } from "next/headers";
import {
  COOKIE_MODO,
  HEADER_MODO,
  HEADER_MODO_MOTIVOS,
  resolverModo,
  type Modo,
} from "./capacidade";

export type ContextoModo = {
  modo: Modo;
  motivos: string[];
  temaEscuro: boolean;
};

/**
 * Lê o modo resolvido pelo proxy (src/proxy.ts) para a requisição atual.
 * Se o proxy não tiver rodado (ex.: execução isolada), refaz a detecção
 * automaticamente a partir dos cabeçalhos e do cookie.
 */
export async function obterContextoModo(): Promise<ContextoModo> {
  const [storeHeaders, storeCookies] = await Promise.all([
    headers(),
    cookies(),
  ]);

  const temaEscuro =
    (storeHeaders.get("sec-ch-prefers-color-scheme") ?? "").toLowerCase() ===
    "dark";

  const aplicado = storeHeaders.get(HEADER_MODO);
  if (aplicado === "leve" || aplicado === "completo") {
    const motivos = (storeHeaders.get(HEADER_MODO_MOTIVOS) ?? "")
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    return { modo: aplicado, motivos, temaEscuro };
  }

  const { modo, motivos } = resolverModo({
    cookie: storeCookies.get(COOKIE_MODO)?.value ?? null,
    cabecalhos: storeHeaders,
  });
  return { modo, motivos, temaEscuro };
}

export async function obterModo(): Promise<Modo> {
  return (await obterContextoModo()).modo;
}

export async function estaEmModoLeve(): Promise<boolean> {
  return (await obterModo()) === "leve";
}
