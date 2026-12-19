import { NextResponse, type NextRequest } from "next/server";
import {
  ACCEPT_CH,
  COOKIE_MODO,
  HEADER_MODO,
  HEADER_MODO_MOTIVOS,
  resolverModo,
} from "@/lib/capacidade";

/**
 * Proxy (antigo middleware) da detecção de capacidade.
 *
 * - Resolve o modo (leve x completo) no servidor, sem JavaScript no cliente.
 * - Propaga o modo para os Server Components pelos cabeçalhos da requisição.
 * - Solicita os Client Hints (Accept-CH) para as próximas navegações.
 * - No modo leve, envia CSP `script-src 'none'`, bloqueando de fato qualquer
 *   script no navegador (inclusive o runtime do Next.js).
 */
export function proxy(request: NextRequest) {
  const { modo, motivos } = resolverModo({
    cookie: request.cookies.get(COOKIE_MODO)?.value ?? null,
    cabecalhos: request.headers,
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(HEADER_MODO, modo);
  requestHeaders.set(HEADER_MODO_MOTIVOS, motivos.join(","));

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.headers.set("Accept-CH", ACCEPT_CH);
  response.headers.set(
    "Vary",
    "User-Agent, Save-Data, Sec-CH-UA-Mobile, Sec-CH-UA-Platform, Sec-CH-UA-Platform-Version, Device-Memory, ECT, RTT, Downlink, Sec-CH-Prefers-Reduced-Motion, Sec-CH-Prefers-Color-Scheme"
  );
  response.headers.set("X-BT-Modo", modo);

  if (modo === "leve") {
    response.headers.set(
      "Content-Security-Policy",
      "script-src 'none'; object-src 'none'; base-uri 'self'"
    );
  }

  return response;
}

export const config = {
  // Tudo, exceto API, assets estáticos do Next e arquivos com extensão.
  matcher: ["/((?!api|_next/static|_next/image|.*\\.[^/]+$).*)"],
};
