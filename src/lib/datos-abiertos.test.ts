import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { csvDatosAbiertos, filasDatosAbiertos, type SitioParaDatos } from "./datos-abiertos";

const base: SitioParaDatos = {
  slug: "jose-toran",
  nombre: "Embalse José Torán",
  tipo: "embalse",
  municipio: "La Puebla de los Infantes",
  latitud: 37.7936000001,
  longitud: -5.4283,
  capacidadHm3: 113.125,
  nivelFuente: "Boletín Hidrológico Semanal (MITECO)",
  esAreaDelimitadaEEI: true,
  eeiComprobado: true,
  provincia: { slug: "sevilla", nombre: "Sevilla" },
};

describe("datos abiertos", () => {
  it("solo publica la capacidad cuando viene del boletín", () => {
    const [con] = filasDatosAbiertos([base], "https://mapadepesca.es");
    assert.equal(con.capacidad_hm3, "113.13");
    assert.equal(con.fuente_capacidad, "Boletín Hidrológico Semanal (MITECO)");
    const [sin] = filasDatosAbiertos([{ ...base, nivelFuente: null }], "https://mapadepesca.es");
    assert.equal(sin.capacidad_hm3, "");
    assert.equal(sin.fuente_capacidad, "");
  });
  it("distingue «no está» de «no se ha comprobado»", () => {
    const filas = filasDatosAbiertos(
      [
        { ...base, slug: "a", esAreaDelimitadaEEI: false },
        { ...base, slug: "b", eeiComprobado: false },
      ],
      "https://x",
    );
    assert.deepEqual(filas.map((f) => f.area_delimitada_black_bass), ["no", "sin_comprobar"]);
    assert.equal(filas[1].fuente_area_delimitada, "");
  });
  it("genera un CSV RFC 4180 con BOM y comillas donde hacen falta", () => {
    const csv = csvDatosAbiertos(
      filasDatosAbiertos([{ ...base, municipio: 'Jerez, "San José"' }], "https://mapadepesca.es"),
    );
    assert.ok(csv.startsWith("\ufeffid,nombre,tipo,provincia,municipio,latitud,longitud,"));
    assert.ok(csv.includes('"Jerez, ""San José"""'));
    assert.ok(csv.includes("37.7936,-5.4283"));
    assert.ok(csv.endsWith("\r\n"));
    assert.equal(csv.trim().split("\r\n").length, 2);
  });
});
