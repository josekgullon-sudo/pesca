import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { tituloComoLlegar, trozosConCarreteras } from "./como-llegar";

describe("tituloComoLlegar", () => {
  it("contrae el artículo y pasa el tipo a minúscula", () => {
    assert.equal(tituloComoLlegar("Embalse del Agrio"), "Cómo llegar al embalse del Agrio");
    assert.equal(tituloComoLlegar("Embalse de Guadalcacín"), "Cómo llegar al embalse de Guadalcacín");
    assert.equal(tituloComoLlegar("Río Guadaíra — Oromana"), "Cómo llegar al río Guadaíra — Oromana");
    assert.equal(tituloComoLlegar("Laguna de Zóñar"), "Cómo llegar a la laguna de Zóñar");
  });
  it("sin tipo reconocible, usa «a»", () => {
    assert.equal(tituloComoLlegar("Cazalla de la Sierra"), "Cómo llegar a Cazalla de la Sierra");
  });
});

describe("trozosConCarreteras", () => {
  it("separa las matrículas de carretera sin perder texto", () => {
    const t = "Por la SE-6102 y la A-431, o la CA-6103.";
    const trozos = trozosConCarreteras(t);
    assert.equal(trozos.map((x) => x.texto).join(""), t);
    assert.deepEqual(trozos.filter((x) => x.carretera).map((x) => x.texto), ["SE-6102", "A-431", "CA-6103"]);
  });
  it("sin carreteras, un solo trozo", () => {
    assert.deepEqual(trozosConCarreteras("Desde el pueblo."), [{ texto: "Desde el pueblo.", carretera: false }]);
  });
});
