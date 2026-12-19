import { describe, expect, it } from "vitest";
import { avaliarCapacidade, resolverModo } from "./capacidade";

const UA_DESKTOP_MODERNO =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const UA_MOBILE_MODERNO =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

describe("avaliarCapacidade", () => {
  it("mantém modo completo para desktop moderno", () => {
    const resultado = avaliarCapacidade({ "user-agent": UA_DESKTOP_MODERNO });
    expect(resultado.modo).toBe("completo");
    expect(resultado.motivos).toEqual([]);
  });

  it("mantém modo completo para celular moderno com rede boa", () => {
    const resultado = avaliarCapacidade({
      "user-agent": UA_MOBILE_MODERNO,
      "device-memory": "8",
      ect: "4g",
      downlink: "10",
      rtt: "50",
    });
    expect(resultado.modo).toBe("completo");
  });

  it("ativa modo leve com Save-Data", () => {
    const resultado = avaliarCapacidade({
      "user-agent": UA_DESKTOP_MODERNO,
      "save-data": "on",
    });
    expect(resultado.modo).toBe("leve");
    expect(resultado.motivos).toContain("save-data");
  });

  it("ativa modo leve com pouca memória (Device-Memory)", () => {
    const resultado = avaliarCapacidade({
      "user-agent": UA_MOBILE_MODERNO,
      "device-memory": "2",
    });
    expect(resultado.modo).toBe("leve");
    expect(resultado.motivos).toContain("memoria-baixa");

    const comMaisMemoria = avaliarCapacidade({
      "user-agent": UA_MOBILE_MODERNO,
      "device-memory": "4",
    });
    expect(comMaisMemoria.modo).toBe("completo");
  });

  it("ativa modo leve com rede lenta, latência alta ou banda baixa", () => {
    expect(
      avaliarCapacidade({ "user-agent": UA_DESKTOP_MODERNO, ect: "3g" }).modo
    ).toBe("leve");
    expect(
      avaliarCapacidade({ "user-agent": UA_DESKTOP_MODERNO, rtt: "1500" }).modo
    ).toBe("leve");
    expect(
      avaliarCapacidade({ "user-agent": UA_DESKTOP_MODERNO, downlink: "0.4" })
        .modo
    ).toBe("leve");
  });

  it("respeita prefers-reduced-motion", () => {
    const resultado = avaliarCapacidade({
      "user-agent": UA_DESKTOP_MODERNO,
      "sec-ch-prefers-reduced-motion": "reduce",
    });
    expect(resultado.modo).toBe("leve");
    expect(resultado.motivos).toContain("menos-movimento");
  });

  it("serve modo leve para robôs e indexadores", () => {
    const resultado = avaliarCapacidade({
      "user-agent":
        "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    });
    expect(resultado.modo).toBe("leve");
    expect(resultado.motivos).toContain("robo");
  });

  it("serve modo leve para navegadores legados", () => {
    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.1; Trident/4.0)",
      }).modo
    ).toBe("leve");
    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/5.0 (Linux; U; Android 4.4; pt-br; Nokia_X Build/KOT49H) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/30.0.0.0 Mobile Safari/537.36",
      }).modo
    ).toBe("leve");
  });

  it("detecta versões antigas de Chrome, Firefox, Safari, Android e iOS", () => {
    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.93 Safari/537.36",
      }).motivos
    ).toContain("chromium-antigo");

    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; rv:78.0) Gecko/20100101 Firefox/78.0",
      }).motivos
    ).toContain("firefox-antigo");

    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 13_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.1.1 Mobile/15E148 Safari/604.1",
      }).motivos
    ).toEqual(expect.arrayContaining(["ios-antigo", "safari-antigo"]));

    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/5.0 (Linux; Android 7.1.1; Moto G Play) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
      }).motivos
    ).toContain("android-antigo");
  });

  it("detecta versão antiga de Android via Client Hint de plataforma", () => {
    const resultado = avaliarCapacidade({
      "user-agent": UA_MOBILE_MODERNO,
      "sec-ch-ua-platform": '"Android"',
      "sec-ch-ua-platform-version": '"8.0.0"',
    });
    expect(resultado.modo).toBe("leve");
    expect(resultado.motivos).toContain("android-antigo");
  });

  it("mantém modo completo em Safari e Edge modernos", () => {
    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15",
      }).modo
    ).toBe("completo");
    expect(
      avaliarCapacidade({
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0",
      }).modo
    ).toBe("completo");
  });

  it("aceita Headers do padrão Web", () => {
    const headers = new Headers();
    headers.set("user-agent", UA_MOBILE_MODERNO);
    headers.set("device-memory", "1");
    expect(avaliarCapacidade(headers).modo).toBe("leve");
  });
});

describe("resolverModo", () => {
  it("escolha manual por cookie vence a detecção", () => {
    expect(
      resolverModo({ cookie: "completo", cabecalhos: { "save-data": "on" } })
    ).toEqual({ modo: "completo", motivos: ["escolha-manual"] });

    expect(
      resolverModo({
        cookie: "leve",
        cabecalhos: { "user-agent": UA_DESKTOP_MODERNO },
      })
    ).toEqual({ modo: "leve", motivos: ["escolha-manual"] });
  });

  it("ignora cookie inválido e usa a detecção automática", () => {
    expect(
      resolverModo({
        cookie: "qualquer",
        cabecalhos: { "user-agent": UA_DESKTOP_MODERNO },
      }).modo
    ).toBe("completo");
  });

  it("sem cookie e sem cabeçalhos assume modo completo", () => {
    expect(resolverModo({ cookie: null, cabecalhos: {} }).modo).toBe(
      "completo"
    );
  });
});
