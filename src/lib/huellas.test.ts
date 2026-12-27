import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { actualizarRegistro, masReciente } from "./huellas";

describe("lastmod por huella de contenido", () => {
  const ayer = new Date("2026-12-26T10:00:00Z");
  const hoy = new Date("2026-12-27T10:00:00Z");

  it("una página nueva toma la fecha de ahora", () => {
    const { registro, cambiado } = actualizarRegistro({}, [{ ruta: "/a", contenido: { x: 1 } }], ayer);
    assert.equal(cambiado, true);
    assert.equal(registro["/a"].f, ayer.toISOString());
  });

  it("si el contenido no cambia, conserva la fecha anterior aunque se redespliegue", () => {
    const r1 = actualizarRegistro({}, [{ ruta: "/a", contenido: { x: 1 } }], ayer).registro;
    const { registro, cambiado } = actualizarRegistro(r1, [{ ruta: "/a", contenido: { x: 1 } }], hoy);
    assert.equal(cambiado, false);
    assert.equal(registro["/a"].f, ayer.toISOString());
  });

  it("si el contenido cambia, la fecha pasa a ser la nueva", () => {
    const r1 = actualizarRegistro({}, [{ ruta: "/a", contenido: { x: 1 } }], ayer).registro;
    const { registro } = actualizarRegistro(r1, [{ ruta: "/a", contenido: { x: 2 } }], hoy);
    assert.equal(registro["/a"].f, hoy.toISOString());
  });

  it("masReciente ignora nulos", () => {
    assert.equal(masReciente(null, ayer, undefined, hoy)?.toISOString(), hoy.toISOString());
    assert.equal(masReciente(null), undefined);
  });
});
