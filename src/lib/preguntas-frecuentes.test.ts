import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { preguntasFrecuentes, schemaPreguntas } from "./preguntas-frecuentes";
import { ARTICULOS } from "../../prisma/articulos";

const MD = [
  "Intro.",
  "",
  "## Preguntas frecuentes",
  "",
  "### ¿Hay examen?",
  "",
  "No. Mira la [guía](/blog/x) y **el BOJA**.",
  "",
  "### ¿Y los niños?",
  "",
  "También necesitan licencia.",
  "",
  "> Aviso: compruébalo antes de salir.",
  "",
  "## Otra sección",
  "",
  "### No es una pregunta frecuente",
  "",
  "Texto.",
].join("\n");

describe("preguntas frecuentes", () => {
  it("lee solo las del bloque, en texto plano y sin las citas", () => {
    const p = preguntasFrecuentes(MD);
    assert.equal(p.length, 2);
    assert.deepEqual(p[0], { pregunta: "¿Hay examen?", respuesta: "No. Mira la guía y el BOJA." });
    assert.equal(p[1].respuesta, "También necesitan licencia.");
  });
  it("sin sección no hay marcado", () => {
    assert.deepEqual(preguntasFrecuentes("## Algo\n\n### ¿Qué?\n\nNada."), []);
    assert.equal(schemaPreguntas([]), null);
  });
  it("la guía de la licencia responde a Sevilla y a pescar sin licencia", () => {
    const licencia = ARTICULOS.find((a) => a.slug === "licencia-de-pesca-andalucia");
    assert.ok(licencia);
    const preguntas = preguntasFrecuentes(licencia.contenido).map((p) => p.pregunta);
    assert.ok(preguntas.includes("¿Dónde se saca la licencia de pesca en Sevilla?"));
    assert.ok(preguntas.includes("¿Se puede pescar sin licencia en Andalucía?"));
    // Regla del proyecto: las multas no se cifran.
    assert.doesNotMatch(licencia.contenido, /\d[\d.]*\s*(€|euros)[^\n]*multa|multa[^\n]*\d[\d.]*\s*(€|euros)/i);
  });
});
