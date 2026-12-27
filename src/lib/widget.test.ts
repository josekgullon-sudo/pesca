import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { escaparHtml, htmlWidget } from "./widget";

describe("widget de nivel", () => {
  const base = {
    nombre: "Embalse José Torán",
    municipio: "La Puebla de los Infantes",
    provincia: "Sevilla",
    urlFicha: "https://mapadepesca.es/sevilla/jose-toran",
    tipo: "embalse",
    nivelPorcentaje: 61.4,
    nivelFecha: new Date("2026-12-22T00:00:00Z"),
    nivelMedianaHistorica: 55,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    tema: "claro" as const,
  };

  it("muestra el nivel con su fecha y sin scripts", () => {
    const h = htmlWidget(base);
    assert.ok(h.includes("61 %"));
    assert.ok(h.includes("Medido el 22 de diciembre de 2026"));
    assert.ok(!h.includes("<script"));
    assert.ok(h.includes("noindex"));
  });

  it("sin comprobar el área de invasoras lo dice en vez de callarlo", () => {
    const h = htmlWidget({ ...base, eeiComprobado: false });
    assert.ok(h.includes("sin comprobar"));
  });

  it("escapa el HTML", () => {
    assert.equal(escaparHtml('<a href="x">'), "&lt;a href=&quot;x&quot;&gt;");
  });
});
