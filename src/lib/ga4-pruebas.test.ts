import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { esPruebaAutomatica, scriptCargaGA4 } from "./ga4-pruebas";

describe("exclusión de pruebas automáticas en GA4", () => {
  const SAFARI_IPHONE =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1";

  it("un visitante normal se mide", () => {
    assert.equal(esPruebaAutomatica({ webdriver: false, userAgent: SAFARI_IPHONE, marcaQa: null }), false);
  });

  it("Playwright, Lighthouse y Chrome sin cabeza no se miden", () => {
    assert.equal(esPruebaAutomatica({ webdriver: true, userAgent: SAFARI_IPHONE }), true);
    assert.equal(esPruebaAutomatica({ userAgent: "Mozilla/5.0 (Linux) HeadlessChrome/131.0" }), true);
    assert.equal(esPruebaAutomatica({ userAgent: "Mozilla/5.0 Chrome/131 Safari/537.36 Chrome-Lighthouse" }), true);
  });

  it("la marca manual mdp_qa=1 excluye y la 0 no", () => {
    assert.equal(esPruebaAutomatica({ userAgent: SAFARI_IPHONE, marcaQa: "1" }), true);
    assert.equal(esPruebaAutomatica({ userAgent: SAFARI_IPHONE, marcaQa: "0" }), false);
  });

  it("el script inyecta gtag con el ID y comprueba webdriver", () => {
    const s = scriptCargaGA4("G-1X9X0TWV6Y");
    assert.ok(s.includes("gtag/js?id=G-1X9X0TWV6Y"));
    assert.ok(s.includes("n.webdriver"));
    assert.ok(s.includes("HeadlessChrome"));
    assert.ok(s.includes("gtag('config','G-1X9X0TWV6Y')"));
  });
});
