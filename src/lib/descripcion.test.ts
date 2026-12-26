import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LARGO_DESCRIPCION, recortarDescripcion, resumenSitios } from "./descripcion";

const SEVILLA =
  "La provincia de Sevilla tiene doce embalses y tres tramos de río abiertos a la pesca, repartidos entre la Sierra Norte y la campiña. Los de la sierra —El Pintado, José Torán, Huesna, Cala, Retortillo— llevan agua limpia y fría.";

const CANGREJO =
  "Su pesca no está abierta en Andalucía, y llevárselo vivo es otra infracción distinta. Las dos cosas se sancionan por separado, y buena parte de lo que circula por internet viene de cuando las normas eran otras.";

/** Todas las palabras del recorte existen enteras en el original. */
function sinPalabrasPartidas(original: string, recorte: string) {
  const enteras = new Set(original.replace(/[.,;:—()«»¿?¡!…]/g, " ").split(/\s+/));
  for (const p of recorte.replace(/[.,;:—()«»¿?¡!…]/g, " ").split(/\s+/).filter(Boolean)) {
    assert.ok(enteras.has(p), `palabra partida: «${p}»`);
  }
}

describe("recortarDescripcion", () => {
  it("deja igual un texto que ya cabe", () => {
    assert.equal(recortarDescripcion("Guía corta."), "Guía corta.");
  });

  it("nunca pasa del límite", () => {
    for (const t of [SEVILLA, CANGREJO, "palabra ".repeat(80)]) {
      assert.ok(recortarDescripcion(t).length <= LARGO_DESCRIPCION);
    }
  });

  it("no deja «Los de la sier» en Sevilla: corta por frase", () => {
    const r = recortarDescripcion(SEVILLA);
    assert.equal(r, "La provincia de Sevilla tiene doce embalses y tres tramos de río abiertos a la pesca, repartidos entre la Sierra Norte y la campiña.",);
    sinPalabrasPartidas(SEVILLA, r);
  });

  it("no deja «lo que circ» en el cangrejo", () => {
    const r = recortarDescripcion(CANGREJO);
    assert.doesNotMatch(r, /circ$/);
    assert.ok(r.endsWith(".") || r.endsWith("…"));
    sinPalabrasPartidas(CANGREJO, r);
  });

  it("sin puntos, corta por palabra, sin conectores colgando y con «…»", () => {
    const t =
      "Embalses y ríos de Andalucía con las especies de cada sitio y qué hacer con cada pez según la normativa de especies invasoras que publica la Junta cada temporada en el boletín oficial de la comunidad";
    const r = recortarDescripcion(t);
    assert.ok(r.endsWith("…"));
    assert.doesNotMatch(r, /\b(y|de|la|el|en|que|con)…$/);
    sinPalabrasPartidas(t, r);
  });

  it("quita el Markdown", () => {
    assert.equal(recortarDescripcion("**Ojo**: mira [la orden](https://x.es)."), "Ojo: mira la orden.",);
  });
});

describe("resumenSitios", () => {
  it("cuenta embalses y ríos con su plural", () => {
    assert.equal(resumenSitios({ embalse: 12, rio: 3 }), "12 embalses y 3 ríos");
    assert.equal(resumenSitios({ embalse: 1 }), "1 embalse");
    assert.equal(resumenSitios({ rio: 1, embalse: 6 }), "6 embalses y 1 río");
    assert.equal(resumenSitios({}), "");
  });
});
