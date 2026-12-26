import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  autorCorto,
  esDelScript,
  esVersionDe,
  licenciaUsable,
  metaExterna,
  limpiarHtml,
  nombreConHuella,
  queHacer,
} from "./fotos.mjs";

/**
 * El script de fotos.
 *
 * Se prueba porque equivocarse aquí no se deshace: al cambiar la imagen de
 * algo, la anterior se borra del disco. Si --solo no se respetara, una pasada
 * del script se llevaría por delante fotos puestas a mano.
 */

describe("qué hay que bajar", () => {
  it("sin argumentos, todos los tipos y sin rehacer", () => {
    const p = queHacer([]);
    assert.equal(p.todas, false);
    assert.equal(p.comprobar, false);
    assert.deepEqual(p.tipos, ["especies", "sitios", "provincias", "articulos", "aparejos"]);
  });

  it("--solo=especies deja lo demás en paz", () => {
    assert.deepEqual(queHacer(["--solo=especies"]).tipos, ["especies"]);
  });

  it("--solo admite varios tipos separados por comas", () => {
    assert.deepEqual(queHacer(["--solo=sitios,provincias"]).tipos, ["sitios", "provincias"]);
  });

  it("--solo manda aunque venga --todas", () => {
    const p = queHacer(["--todas", "--solo=especies"]);
    assert.equal(p.todas, true);
    assert.deepEqual(p.tipos, ["especies"]);
  });

  it("un --solo mal escrito falla en vez de bajarlo todo", () => {
    assert.throws(() => queHacer(["--solo=embalses"]), /especies/);
    assert.throws(() => queHacer(["--solo="]), /especies/);
  });

  it("--comprobar no descarga", () => {
    assert.equal(queHacer(["--comprobar"]).comprobar, true);
  });
});

describe("huella en el nombre", () => {
  it("el mismo contenido da el mismo nombre y otro contenido, otro", () => {
    const a = nombreConHuella("bornos", Buffer.from("uno"));
    assert.equal(a, nombreConHuella("bornos", Buffer.from("uno")));
    assert.notEqual(a, nombreConHuella("bornos", Buffer.from("dos")));
    assert.match(a, /^bornos-[0-9a-f]{10}\.webp$/);
  });

  it("reconoce las versiones de un slug y no las de otro que empieza igual", () => {
    assert.equal(esVersionDe("cala.webp", "cala"), true);
    assert.equal(esVersionDe("cala-0123456789.webp", "cala"), true);
    // «cala» no puede llevarse por delante las fotos de «cala-de-mijas».
    assert.equal(esVersionDe("cala-de-mijas-0123456789.webp", "cala"), false);
    assert.equal(esVersionDe("cala-de-mijas.webp", "cala"), false);
  });
});

describe("no pisar fotos puestas a mano", () => {
  it("lo que bajó el script se puede sustituir", () => {
    assert.equal(esDelScript("/media/sitios/bornos.webp", "sitios", "bornos"), true);
    assert.equal(esDelScript("/media/sitios/bornos-0123456789.webp", "sitios", "bornos"), true);
    assert.equal(esDelScript(null, "sitios", "bornos"), true);
  });

  it("una subida desde la administración no", () => {
    assert.equal(esDelScript("/media/sitios/lz3k2-a1b2c3d4e5f6.webp", "sitios", "bornos"), false);
    assert.equal(esDelScript("/media/uploads/bornos.webp", "sitios", "bornos"), false);
  });
});

describe("licencias", () => {
  it("acepta CC BY, CC BY-SA, CC0 y dominio público", () => {
    for (const l of ["CC BY 3.0", "CC BY-SA 4.0", "CC0", "Public domain"]) {
      assert.equal(licenciaUsable(l), true, l);
    }
  });

  it("rechaza NC, ND y uso legítimo", () => {
    for (const l of ["CC BY-NC 2.0", "CC BY-ND 4.0", "CC BY-NC-SA 3.0", "Fair use"]) {
      assert.equal(licenciaUsable(l), false, l);
    }
  });
});

describe("limpiar lo que trae Commons", () => {
  it("quita las etiquetas y deja el nombre del autor", () => {
    assert.equal(
      limpiarHtml('<a href="https://commons.wikimedia.org/wiki/User:X">Fulano</a>'),
      "Fulano",
    );
  });

  it("descodifica las entidades", () => {
    assert.equal(limpiarHtml("Juan &amp; Pedro"), "Juan & Pedro");
    assert.equal(limpiarHtml("&quot;foto&quot;"), '"foto"');
  });

  it("lo que se queda en nada devuelve null, no una cadena vacía", () => {
    assert.equal(limpiarHtml("<br/>"), null);
    assert.equal(limpiarHtml(""), null);
    assert.equal(limpiarHtml(null), null);
  });

  it("recorta la coletilla de contacto del autor", () => {
    assert.equal(autorCorto("Dieter Florian (To contact the author, ask on his talk page)"), "Dieter Florian");
    assert.equal(autorCorto(null), "Autor no indicado");
  });
});

describe("fotos externas (Flickr)", () => {
  const buena = {
    url: "https://live.staticflickr.com/2826/33666150872_dd12c7e79d_b.jpg",
    autor: "Nuria (NuriFito)",
    licencia: "Dominio público (Public Domain Mark 1.0)",
    fuente: "https://www.flickr.com/photos/148678034@N08/33666150872",
  };
  it("acepta una foto con todos sus datos", () => {
    const m = metaExterna(buena);
    assert.equal(m.url, buena.url);
    assert.equal(licenciaUsable(m.licencia), true);
  });
  it("rechaza lo que falte o venga de otro servidor", () => {
    assert.equal(metaExterna({ ...buena, autor: "" }), null);
    assert.equal(metaExterna({ ...buena, url: "https://ejemplo.com/foto.jpg" }), null);
    assert.equal(metaExterna({ ...buena, fuente: "http://flickr.com/x" }), null);
    assert.equal(metaExterna(null), null);
  });
  it("la licencia CC BY-SA de Flickr es usable", () => {
    assert.equal(licenciaUsable("CC BY-SA 2.0"), true);
  });
});
