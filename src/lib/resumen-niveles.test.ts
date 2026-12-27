import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { diferenciaConLoNormal, ordenarPorNivel, resumirNiveles, type EmbalseConNivel } from "./resumen-niveles";

const e = (p: Partial<EmbalseConNivel>): EmbalseConNivel => ({
  slug: "x", nombre: "X", nivelHm3: null, nivelPorcentaje: null, capacidadHm3: null,
  nivelFecha: null, nivelMedianaHistorica: null, ...p,
});

describe("resumirNiveles", () => {
  it("pondera por capacidad, no promedia porcentajes", () => {
    const r = resumirNiveles([
      e({ nivelHm3: 90, capacidadHm3: 100, nivelPorcentaje: 90 }),
      e({ nivelHm3: 10, capacidadHm3: 900, nivelPorcentaje: 1.1 }),
    ]);
    assert.ok(r.porcentaje !== null && Math.abs(r.porcentaje - 10) < 1e-9);
    assert.equal(r.conDatos, 2);
  });
  it("ignora los que no tienen volumen o capacidad y no inventa un total", () => {
    const r = resumirNiveles([e({ nivelPorcentaje: 50 }), e({ nivelHm3: 5 })]);
    assert.equal(r.porcentaje, null);
    assert.equal(r.conDatos, 0);
  });
  it("devuelve la fecha más reciente", () => {
    const r = resumirNiveles([
      e({ nivelFecha: new Date("2026-12-15") }),
      e({ nivelFecha: new Date("2026-12-22") }),
    ]);
    assert.equal(r.ultimaFecha?.toISOString().slice(0, 10), "2026-12-22");
  });
});

describe("diferenciaConLoNormal", () => {
  it("resta en puntos y redondea", () => {
    assert.equal(diferenciaConLoNormal({ nivelPorcentaje: 62.4, nivelMedianaHistorica: 50 }), 12);
  });
  it("sin mediana no compara", () => {
    assert.equal(diferenciaConLoNormal({ nivelPorcentaje: 62, nivelMedianaHistorica: null }), null);
  });
});

describe("ordenarPorNivel", () => {
  it("pone primero los que tienen dato, de más a menos", () => {
    const r = ordenarPorNivel([
      { nombre: "B", nivelPorcentaje: null },
      { nombre: "A", nivelPorcentaje: 20 },
      { nombre: "C", nivelPorcentaje: 80 },
    ]);
    assert.deepEqual(r.map((x) => x.nombre), ["C", "A", "B"]);
  });
});
