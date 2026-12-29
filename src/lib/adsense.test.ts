import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bloqueDe, ID_EDITOR_PREDETERMINADO, lineaAdsTxt, normalizarCliente } from "./adsense";
import { limpiarValor } from "./titular";
import { SCRIPT_CONSENTIMIENTO_PREDETERMINADO } from "./consentimiento";

describe("AdSense", () => {
  it("usa el ID por defecto si la variable falta o está vacía", () => {
    assert.equal(normalizarCliente(undefined), ID_EDITOR_PREDETERMINADO);
    assert.equal(normalizarCliente(""), ID_EDITOR_PREDETERMINADO);
  });
  it("acepta pub- y ca-pub-, y se puede apagar", () => {
    assert.equal(normalizarCliente("pub-1234567890123456"), "ca-pub-1234567890123456");
    assert.equal(normalizarCliente('"ca-pub-1234567890123456"'), "ca-pub-1234567890123456");
    assert.equal(normalizarCliente("desactivado"), "");
    assert.equal(normalizarCliente("ca-pub-XXXX"), "");
  });
  it("ads.txt lleva exactamente la línea de Google", () => {
    assert.equal(lineaAdsTxt("ca-pub-5547030544454057"), "google.com, pub-5547030544454057, DIRECT, f08c47fec0942fa0");
    assert.equal(lineaAdsTxt(""), null);
  });
  it("sin bloque no hay hueco", () => {
    assert.equal(bloqueDe("sitio", {} as NodeJS.ProcessEnv), "");
    assert.equal(bloqueDe("sitio", { ADSENSE_SLOT: "1234567890" } as unknown as NodeJS.ProcessEnv), "1234567890");
    assert.equal(bloqueDe("articulo", { ADSENSE_SLOT: "x", ADSENSE_SLOT_ARTICULO: "9876543210" } as unknown as NodeJS.ProcessEnv), "9876543210");
  });
});

describe("Titular", () => {
  it("quita comillas y omite vacíos", () => {
    assert.equal(limpiarValor('"José"'), "José");
    assert.equal(limpiarValor("  "), null);
    assert.equal(limpiarValor(undefined), null);
  });
});

describe("Consent Mode v2", () => {
  it("todo denegado por defecto antes de cualquier etiqueta", () => {
    for (const k of ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage"]) {
      assert.match(SCRIPT_CONSENTIMIENTO_PREDETERMINADO, new RegExp(k + ":'denied'"));
    }
  });
});
