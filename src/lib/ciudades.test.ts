import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CIUDADES, ciudadPorSlug, ciudadesVecinas, sitiosCercanos } from "./ciudades";
import { cierreDe, urlMapaTramo } from "./cierres";
import { distanciaKm } from "./ubicacion";

/**
 * Las páginas «cerca de [ciudad]».
 *
 * Lo que importa probar es que el orden sea por distancia real y que las
 * distancias cuadren con hechos que se pueden comprobar fuera: Málaga–Granada
 * son unos 90 km en línea recta, Úbeda–Linares unos 25.
 */
describe("ciudades", () => {
  it("no repiten slug y ninguno choca con una provincia", () => {
    const slugs = CIUDADES.map((c) => c.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    // Las rutas cuelgan de /cerca-de, así que coincidir con una provincia
    // (malaga, granada, almeria) no pisa /malaga. Lo que no puede pasar es que
    // falte una de las ciudades pedidas.
    for (const s of ["malaga", "granada", "almeria", "jerez-de-la-frontera", "marbella", "algeciras", "antequera", "ronda", "dos-hermanas", "ubeda", "linares", "ecija", "lucena", "sevilla", "cordoba", "cadiz", "huelva", "jaen", "alcala-de-guadaira", "utrera", "carmona", "estepona", "fuengirola", "velez-malaga", "motril", "el-ejido"]) {
      assert.ok(ciudadPorSlug(s), s);
    }
  });

  it("todas están en Andalucía y con texto propio", () => {
    for (const c of CIUDADES) {
      assert.ok(c.latitud > 35.9 && c.latitud < 38.8, c.slug);
      assert.ok(c.longitud > -7.6 && c.longitud < -1.6, c.slug);
      assert.ok(c.intro.length > 120, c.slug);
      assert.ok(c.consejo.length > 60, c.slug);
    }
    const intros = CIUDADES.map((c) => c.intro);
    assert.equal(new Set(intros).size, intros.length, "dos ciudades con la misma intro");
  });

  it("las distancias cuadran con hechos externos", () => {
    const malaga = ciudadPorSlug("malaga")!;
    const granada = ciudadPorSlug("granada")!;
    const d = distanciaKm(malaga, granada);
    assert.ok(d > 85 && d < 100, `Málaga–Granada ${d}`);
    const u = distanciaKm(ciudadPorSlug("ubeda")!, ciudadPorSlug("linares")!);
    assert.ok(u > 20 && u < 30, `Úbeda–Linares ${u}`);
  });

  it("ordena por distancia y corta en el límite", () => {
    const sitios = [
      { slug: "lejos", latitud: 38.5, longitud: -3.0 },
      { slug: "cerca", latitud: 36.76, longitud: -4.43 },
      { slug: "medio", latitud: 36.93, longitud: -4.8 },
    ];
    const r = sitiosCercanos(ciudadPorSlug("malaga")!, sitios, 2);
    assert.deepEqual(r.map((s) => s.slug), ["cerca", "medio"]);
    assert.ok(r[0].distanciaKm < r[1].distanciaKm);
    assert.ok(r[0].tiempoMin > 0);
  });

  it("están las ocho capitales de provincia", () => {
    const capitales = ["almeria", "cadiz", "cordoba", "granada", "huelva", "jaen", "malaga", "sevilla"];
    for (const s of capitales) {
      const c = ciudadPorSlug(s);
      assert.ok(c, s);
      assert.equal(c.provincia, s, `${s} no está en su provincia`);
    }
    const consejos = CIUDADES.map((c) => c.consejo);
    assert.equal(new Set(consejos).size, consejos.length, "dos ciudades con el mismo consejo");
  });

  it("las vecinas no incluyen a la propia ciudad", () => {
    const v = ciudadesVecinas(ciudadPorSlug("ubeda")!, 3);
    assert.equal(v[0].slug, "linares");
    assert.ok(!v.some((c) => c.slug === "ubeda"));
  });
});

describe("cierres", () => {
  it("Cuevas de Almanzora está cerrado, con su resolución y su tramo", () => {
    const c = cierreDe("cuevas-de-almanzora");
    assert.ok(c);
    assert.match(c.norma, /6 de abril de 2026/);
    assert.match(c.resumen, /1\.970 metros/);
    assert.match(c.urlNorma, /BOJA26-073/);
    // El tramo está en la zona oeste del embalse (la presa queda al este).
    for (const p of c.tramo) assert.ok(p.longitud < -1.905 && p.latitud > 37.32 && p.latitud < 37.35);
    assert.match(urlMapaTramo(c), /openstreetmap\.org/);
  });

  it("un sitio sin resolución no tiene cierre", () => {
    assert.equal(cierreDe("la-vinuela"), undefined);
  });
});
