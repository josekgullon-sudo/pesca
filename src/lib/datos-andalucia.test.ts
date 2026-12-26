import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AREAS_DELIMITADAS_EEI_ALMERIA,
  AREAS_DELIMITADAS_EEI_GRANADA,
  AREAS_DELIMITADAS_EEI_JAEN,
  AREAS_DELIMITADAS_EEI_MALAGA,
  ESPECIES_POR_SITIO_ANDALUCIA,
  SITIOS_ANDALUCIA,
} from "../../prisma/andalucia";
import { SITIOS_CADIZ } from "../../prisma/cadiz";

/**
 * Los datos de Málaga, Granada y Almería contra el BOJA.
 *
 * Esto no prueba código: prueba que lo que dice la web coincide con lo que
 * dicen la Resolución de 19 de diciembre de 2019, la Orden de 13 de enero de
 * 2023 y la Resolución de 6 de abril de 2026. Si alguien toca una ficha y
 * marca como «área delimitada» un embalse que no lo es, la web mandaría
 * devolver al agua un pez que hay que sacrificar. Eso tiene que romper aquí.
 */

const porSlug = new Map(SITIOS_ANDALUCIA.map((s) => [s.slug, s]));

// Sevilla vive en seed.ts, que al importarse siembra la base de datos. Sus
// slugs van a mano: solo hacen falta para comprobar que no se repiten.
const SEVILLA = [
  "torre-del-aguila", "jose-toran", "el-pintado", "la-minilla", "cala",
  "gergal", "huesna", "cazalla-de-la-sierra", "los-molinos",
  "puebla-de-cazalla", "agrio", "guadaira-oromana",
  "guadalquivir-cantillana-alcala-del-rio", "viar-melonares-cantillana",
];

describe("áreas delimitadas de Málaga, Granada y Almería (BOJA)", () => {
  it("ningún slug se repite entre provincias", () => {
    const todos = [...SEVILLA, ...SITIOS_CADIZ.map((s) => s.slug), ...SITIOS_ANDALUCIA.map((s) => s.slug)];
    assert.equal(new Set(todos).size, todos.length);
    assert.equal(todos.length, 66);
  });

  it("todas las fichas de las tres provincias están comprobadas", () => {
    for (const s of SITIOS_ANDALUCIA.filter((x) => ["malaga", "granada", "almeria"].includes(x.provincia))) {
      assert.equal(s.eeiComprobado, true, s.slug);
      assert.ok(s.notasLegales.length > 80, s.slug);
    }
  });

  it("Málaga: los siete del black bass, todos dentro", () => {
    for (const slug of ["guadalhorce-guadalteba", "tajo-de-la-encantada", "la-vinuela", "la-concepcion", "casasola", "el-limonero"]) {
      assert.equal(porSlug.get(slug)?.esAreaDelimitadaEEI, true, slug);
      assert.equal(porSlug.get(slug)?.provincia, "malaga", slug);
    }
    assert.match(AREAS_DELIMITADAS_EEI_MALAGA, /Tajo de la Encantada/);
    assert.match(AREAS_DELIMITADAS_EEI_MALAGA, /El Limonero-Agujero/);
  });

  it("Granada: Rules, Canales, Quéntar y El Portillo están FUERA", () => {
    for (const slug of ["negratin", "cubillas", "beznar", "colomera", "bermejales"]) {
      assert.equal(porSlug.get(slug)?.esAreaDelimitadaEEI, true, slug);
    }
    for (const slug of ["rules", "canales", "quentar", "el-portillo"]) {
      assert.equal(porSlug.get(slug)?.esAreaDelimitadaEEI, false, slug);
      assert.match(porSlug.get(slug)!.notasLegales, /^NO está/, slug);
    }
    assert.match(AREAS_DELIMITADAS_EEI_GRANADA, /Lucio: solo el embalse de Cubillas/);
  });

  it("el lucio solo aparece donde está delimitado", () => {
    const conLucio = Object.entries(ESPECIES_POR_SITIO_ANDALUCIA)
      .filter(([slug]) => ["malaga", "granada", "almeria"].includes(porSlug.get(slug)!.provincia))
      .filter(([, filas]) => filas.some(([e]) => e === "lucio"))
      .map(([slug]) => slug)
      .sort();
    assert.deepEqual(conLucio, ["cubillas", "guadalhorce-guadalteba", "la-concepcion", "la-vinuela"]);
  });

  it("Almería: ninguna agua delimitada y Cuevas cerrado salvo el tramo oeste", () => {
    for (const s of SITIOS_ANDALUCIA.filter((x) => x.provincia === "almeria")) {
      assert.equal(s.esAreaDelimitadaEEI, false, s.slug);
    }
    const cuevas = porSlug.get("cuevas-de-almanzora")!;
    assert.match(cuevas.notasLegales, /^CERRADO A LA PESCA/);
    assert.match(cuevas.notasLegales, /6 de abril de 2026/);
    assert.match(cuevas.notasLegales, /1\.970 metros/);
    assert.match(cuevas.notasLegales, /únicamente desde la orilla/);
    assert.match(AREAS_DELIMITADAS_EEI_ALMERIA, /Black bass: NINGUNA/);
  });

  it("Jaén: los cotos de trucha arcoíris del Anexo II, con La Bolera", () => {
    assert.match(AREAS_DELIMITADAS_EEI_JAEN, /embalse de La Bolera/);
    assert.doesNotMatch(AREAS_DELIMITADAS_EEI_JAEN, /no hay ninguno/);
    assert.match(porSlug.get("la-bolera")!.notasLegales, /coto de pesca de trucha arcoíris/);
  });

  it("los embalses añadidos llevan la situación del BOJA", () => {
    const esperado: Record<string, [string, boolean]> = {
      yeguas: ["cordoba", true],
      vadomojon: ["cordoba", true],
      jandula: ["jaen", true],
      guadalmena: ["jaen", true],
      corumbel: ["huelva", true],
      retortillo: ["sevilla", true],
      almodovar: ["cadiz", true],
    };
    for (const [slug, [prov, area]] of Object.entries(esperado)) {
      const s = porSlug.get(slug);
      assert.ok(s, slug);
      assert.equal(s.provincia, prov, slug);
      assert.equal(s.esAreaDelimitadaEEI, area, slug);
      assert.equal(s.eeiComprobado, true, slug);
    }
    assert.match(porSlug.get("retortillo")!.notasLegales, /Refugio de Pesca/);
  });
});
