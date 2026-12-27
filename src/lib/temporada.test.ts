import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { consejoDe, estacionDe, reglaDelDia } from "./temporada";

describe("temporada", () => {
  it("el barbo está abierto el 25 de febrero y en veda el 26", () => {
    assert.equal(reglaDelDia("barbo", "devolucion_obligatoria", 2, 25)?.estado, "abierta");
    assert.equal(reglaDelDia("barbo", "devolucion_obligatoria", 2, 26)?.estado, "veda");
    assert.equal(reglaDelDia("barbo", "devolucion_obligatoria", 6, 30)?.estado, "veda");
    assert.equal(reglaDelDia("barbo", "devolucion_obligatoria", 7, 1)?.estado, "abierta");
    assert.equal(reglaDelDia("barbo", "devolucion_obligatoria", 1, 10)?.estado, "abierta");
  });

  it("la boga cierra el 1 de febrero y abre el 1 de mayo", () => {
    assert.equal(reglaDelDia("boga-de-rio", "devolucion_obligatoria", 1, 31)?.estado, "abierta");
    assert.equal(reglaDelDia("boga-de-rio", "devolucion_obligatoria", 2, 1)?.estado, "veda");
    assert.equal(reglaDelDia("boga-de-rio", "devolucion_obligatoria", 5, 1)?.estado, "abierta");
  });

  it("las invasoras de área delimitada no tienen veda y las truchas remiten a la orden", () => {
    const dentro = { delimitada: true, comprobado: true };
    assert.equal(reglaDelDia("black-bass", "invasora_area_delimitada", 1, 15, dentro)?.estado, "abierta");
    assert.equal(reglaDelDia("black-bass", "invasora_area_delimitada", 1, 15, { delimitada: false, comprobado: true })?.estado, "fuera");
    assert.equal(reglaDelDia("carpa-comun", "invasora_area_delimitada", 1, 15, { delimitada: false, comprobado: false })?.estado, "consultar");
    assert.equal(reglaDelDia("trucha-arcoiris", "invasora_area_delimitada", 1, 15)?.estado, "consultar");
    assert.equal(reglaDelDia("cangrejo-rojo-americano", "invasora_no_pescable", 1, 15), null);
  });

  it("enero es invierno y hay consejo de invierno para el black bass", () => {
    assert.equal(estacionDe(1), "invierno");
    assert.equal(estacionDe(12), "invierno");
    assert.equal(estacionDe(3), "primavera");
    assert.ok(consejoDe("black-bass", 1)?.includes("fría"));
  });

  it("ningún consejo anima a cebar el agua", () => {
    for (const mes of [1, 4, 7, 10]) {
      for (const slug of ["black-bass", "carpa-comun", "barbo", "lucio"]) {
        const c = consejoDe(slug, mes) ?? "";
        assert.ok(!/cebar|engod|echa .* al agua/i.test(c), `${slug} ${mes}: ${c}`);
      }
    }
  });
});
