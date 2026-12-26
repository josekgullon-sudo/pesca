import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALOJAMIENTOS,
  TIENDAS,
  PROVINCIAS_DIRECTORIO,
  alojamientosCercanos,
  tiendasCercanas,
  distanciaKm,
  filtrarAlojamientos,
  filtrarTiendas,
  formatearKmDirectorio,
  provinciasCon,
} from "./directorio";

// Coordenadas de los sitios, sacadas de los datos de la guía (prisma).
const SITIOS: Record<string, { lat: number; lng: number; prov: string }> = {
  iznajar: { lat: 37.27, lng: -4.3, prov: "cordoba" },
  "cuevas-de-almanzora": { lat: 37.3, lng: -1.88, prov: "almeria" },
};

describe("directorio: integridad de los datos", () => {
  it("tiene 33 alojamientos y 34 tiendas", () => {
    assert.equal(ALOJAMIENTOS.length, 33);
    assert.equal(TIENDAS.length, 34);
    assert.equal(ALOJAMIENTOS.filter((a) => a.aPieDeAgua).length, 8);
  });

  it("no repite slugs", () => {
    const slugs = [...ALOJAMIENTOS, ...TIENDAS].map((x) => x.slug);
    assert.equal(new Set(slugs).size, slugs.length);
  });

  it("todas las coordenadas caen en Andalucía y las provincias existen", () => {
    for (const x of [...ALOJAMIENTOS, ...TIENDAS]) {
      assert.ok(x.lat > 35.9 && x.lat < 38.8, x.slug);
      assert.ok(x.lng > -7.6 && x.lng < -1.6, x.slug);
      assert.ok(PROVINCIAS_DIRECTORIO[x.provincia], x.slug + " " + x.provincia);
      assert.ok(x.nombre.length > 1 && x.municipio.length > 1, x.slug);
      assert.ok(x.web === null || /^https?:\/\//.test(x.web), x.slug);
    }
  });

  it("cubre las 8 provincias", () => {
    assert.equal(provinciasCon(ALOJAMIENTOS).length, 8);
    assert.equal(provinciasCon(TIENDAS).length, 8);
  });

  it("cada alojamiento tiene al menos un sitio cercano y servicios", () => {
    for (const a of ALOJAMIENTOS) {
      assert.ok(a.sitiosCercanos.length > 0, a.slug);
      assert.ok(a.servicios.length > 0, a.slug);
    }
  });
});

describe("directorio: distancias y cercanía", () => {
  it("calcula la distancia Haversine", () => {
    assert.equal(distanciaKm({ lat: 37, lng: -5 }, { lat: 37, lng: -5 }), 0);
    // Sevilla–Córdoba: unos 120 km en línea recta.
    const d = distanciaKm({ lat: 37.3886, lng: -5.9823 }, { lat: 37.8882, lng: -4.7794 });
    assert.ok(d > 115 && d < 125, String(d));
  });

  it("formatea los kilómetros con coma decimal", () => {
    assert.equal(formatearKmDirectorio(1.64), "1,6 km");
    assert.equal(formatearKmDirectorio(2), "2 km");
    assert.equal(formatearKmDirectorio(12.4), "12 km");
  });

  it("en Iznájar salen primero los alojamientos vinculados, del más cercano al más lejano", () => {
    const s = SITIOS.iznajar;
    const cerca = alojamientosCercanos(s.lat, s.lng, "iznajar", 4);
    assert.equal(cerca.length, 4);
    assert.ok(cerca.every((a) => a.vinculado && a.sitiosCercanos.includes("iznajar")));
    for (let i = 1; i < cerca.length; i++) assert.ok(cerca[i - 1].distanciaKm <= cerca[i].distanciaKm);
    assert.equal(cerca[0].slug, "complejo-las-majadillas");
    assert.ok(cerca.some((a) => a.slug === "camping-nuevo-valdearenas" && a.aPieDeAgua));
  });

  it("sin sitio, ordena solo por distancia", () => {
    const cerca = alojamientosCercanos(37.27, -4.3, undefined, 6);
    for (let i = 1; i < cerca.length; i++) assert.ok(cerca[i - 1].distanciaKm <= cerca[i].distanciaKm);
  });

  it("las tiendas salen por distancia real", () => {
    const cerca = tiendasCercanas(37.27, -4.3, "cordoba", 4);
    assert.equal(cerca.length, 4);
    for (let i = 1; i < cerca.length; i++) assert.ok(cerca[i - 1].distanciaKm <= cerca[i].distanciaKm);
    const todas = tiendasCercanas(37.27, -4.3, undefined, 34);
    assert.equal(todas[0].slug, cerca[0].slug);
  });

  it("respeta el límite", () => {
    assert.equal(alojamientosCercanos(37.3, -5, undefined, 3).length, 3);
    assert.equal(tiendasCercanas(37.3, -5, undefined, 0).length, 0);
  });
});

describe("directorio: filtros", () => {
  it("filtra alojamientos por provincia, tipo, pie de agua y sitio", () => {
    assert.equal(filtrarAlojamientos({ soloPieDeAgua: true }).length, 8);
    assert.ok(filtrarAlojamientos({ provincia: "cordoba" }).every((a) => a.provincia === "cordoba"));
    assert.ok(filtrarAlojamientos({ tipo: "camping" }).every((a) => a.tipo === "camping"));
    assert.ok(filtrarAlojamientos({ sitio: "iznajar" }).length >= 4);
  });

  it("filtra tiendas por provincia, especialidad y texto sin tildes", () => {
    assert.equal(filtrarTiendas({ provincia: "almeria" }).length, 4);
    assert.ok(filtrarTiendas({ especialidad: "Spinning" }).every((t) => t.especialidades.includes("Spinning")));
    assert.ok(filtrarTiendas({ q: "ubeda" }).some((t) => t.slug === "no8-tackle-ubeda"));
  });
});
