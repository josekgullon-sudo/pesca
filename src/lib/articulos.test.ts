import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ARTICULOS } from "../../prisma/articulos";
import { SITIOS_ANDALUCIA } from "../../prisma/andalucia";
import { SITIOS_CADIZ } from "../../prisma/cadiz";
import { CIUDADES } from "./ciudades";
import { LARGO_DESCRIPCION, recortarDescripcion } from "./descripcion";

/**
 * El blog: que no se pierda ninguna URL que ya estaba en Google, que las
 * entradillas quepan enteras como meta description y que ningún enlace
 * interno de un artículo lleve a un 404.
 */

// Sevilla vive en seed.ts, que al importarse siembra la base de datos.
const SEVILLA = [
  "torre-del-aguila", "jose-toran", "el-pintado", "la-minilla", "cala",
  "gergal", "huesna", "cazalla-de-la-sierra", "los-molinos",
  "puebla-de-cazalla", "agrio", "guadaira-oromana",
  "guadalquivir-cantillana-alcala-del-rio", "viar-melonares-cantillana",
  "retortillo",
];
const PROVINCIAS = ["almeria", "cadiz", "cordoba", "granada", "huelva", "jaen", "malaga", "sevilla"];

const sitios = new Set([
  ...SITIOS_ANDALUCIA.map((s) => `/${s.provincia}/${s.slug}`),
  ...SITIOS_CADIZ.map((s) => `/${s.provincia}/${s.slug}`),
  ...SEVILLA.map((s) => `/sevilla/${s}`),
]);
const blog = new Set(ARTICULOS.map((a) => `/blog/${a.slug}`));
const ciudades = new Set(CIUDADES.map((c) => `/cerca-de/${c.slug}`));

/** Las URLs del blog que ya tenía Google antes de 2026. No se tocan. */
const SLUGS_HISTORICOS = [
  "licencia-de-pesca-andalucia", "especies-invasoras-que-hacer",
  "empezar-a-pescar-equipo-basico", "devolver-un-pez-al-agua",
  "cuando-pescar-sevilla", "que-cebo-para-carpa", "como-leer-un-embalse",
  "pesca-sin-muerte", "black-bass-sevilla", "pescar-con-ninos",
  "donde-pescar-en-cadiz", "cangrejo-rojo-americano",
  "donde-pescar-en-cordoba", "donde-pescar-en-jaen", "donde-pescar-en-huelva",
  "se-puede-comer-el-barbo",
];

describe("artículos", () => {
  it("no repiten slug", () => {
    assert.equal(new Set(ARTICULOS.map((a) => a.slug)).size, ARTICULOS.length);
  });

  it("conservan todos los slugs históricos", () => {
    for (const s of SLUGS_HISTORICOS) assert.ok(blog.has(`/blog/${s}`), s);
  });

  it("incluyen las guías de 2026", () => {
    for (const s of ["cuevas-de-almanzora-mejillon-cebra-2026", "donde-pescar-en-malaga", "donde-pescar-en-granada"]) {
      assert.ok(blog.has(`/blog/${s}`), s);
    }
  });

  it("las entradillas de los nuevos y ampliados caben enteras en la meta description", () => {
    for (const s of [
      "cuevas-de-almanzora-mejillon-cebra-2026", "donde-pescar-en-malaga", "donde-pescar-en-granada",
      "licencia-de-pesca-andalucia", "cangrejo-rojo-americano", "especies-invasoras-que-hacer",
    ]) {
      const a = ARTICULOS.find((x) => x.slug === s)!;
      assert.ok(a.entradilla.length <= LARGO_DESCRIPCION, `${s}: ${a.entradilla.length}`);
      assert.equal(recortarDescripcion(a.entradilla), a.entradilla);
    }
  });

  it("ninguna meta description acaba a mitad de palabra", () => {
    for (const a of ARTICULOS) {
      const d = recortarDescripcion(a.entradilla);
      assert.ok(d.length <= LARGO_DESCRIPCION, a.slug);
      assert.match(d, /[.…!?»)]$/, `${a.slug}: «${d}»`);
    }
  });

  it("los enlaces internos llevan a páginas que existen", () => {
    const fijas = new Set(["/", "/especies", "/blog", "/cerca-de", "/donde-pescar", "/calendario", "/mapa", "/aparejos"]);
    for (const a of ARTICULOS) {
      for (const m of a.contenido.matchAll(/\]\((\/[^)#?\s]*)/g)) {
        const ruta = m[1];
        const ok =
          fijas.has(ruta) ||
          PROVINCIAS.includes(ruta.slice(1)) ||
          sitios.has(ruta) ||
          blog.has(ruta) ||
          ciudades.has(ruta) ||
          ruta.startsWith("/especies/") ||
          ruta.startsWith("/aparejos/");
        assert.ok(ok, `${a.slug} enlaza a ${ruta}`);
      }
    }
  });

  it("lo legal de las guías nuevas coincide con el BOJA", () => {
    const granada = ARTICULOS.find((x) => x.slug === "donde-pescar-en-granada")!.contenido;
    assert.match(granada, /Lucio\.\*\* Solo en \*\*Cubillas\*\*/);
    const malaga = ARTICULOS.find((x) => x.slug === "donde-pescar-en-malaga")!.contenido;
    assert.match(malaga, /Conde de Guadalhorce, Guadalhorce-Guadalteba, La Viñuela y La Concepción/);
    const cuevas = ARTICULOS.find((x) => x.slug === "cuevas-de-almanzora-mejillon-cebra-2026")!.contenido;
    for (const t of ["1.970 metros", "595869", "4132355", "canal de remo", "1,25 ml de lejía", "salida y la puesta del sol"]) {
      assert.ok(cuevas.includes(t), t);
    }
  });
});
