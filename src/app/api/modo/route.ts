import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_MODO } from "@/lib/capacidade";

export const dynamic = "force-dynamic";

function voltarSeguro(request: NextRequest): string {
  const voltar = request.nextUrl.searchParams.get("voltar");
  if (voltar && voltar.startsWith("/") && !voltar.startsWith("//")) {
    return voltar;
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const url = new URL(referer);
      if (url.origin === request.nextUrl.origin) {
        return `${url.pathname}${url.search}`;
      }
    } catch {
      // referer inválido: volta para a home
    }
  }
  return "/";
}

/**
 * Alterna manualmente entre versão completa e versão leve sem usar JS:
 * link comum para /api/modo?modo=leve ou /api/modo?modo=completo.
 */
export function GET(request: NextRequest) {
  const modo = request.nextUrl.searchParams.get("modo");
  if (modo !== "leve" && modo !== "completo") {
    return NextResponse.json(
      { erro: "modo inválido; use 'leve' ou 'completo'" },
      { status: 400 }
    );
  }

  const destino = new URL(voltarSeguro(request), request.url);
  const response = NextResponse.redirect(destino, 303);
  response.cookies.set(COOKIE_MODO, modo, {
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
    sameSite: "lax",
    httpOnly: true,
  });
  return response;
}
