import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import {
  descripcionTiempo,
  direccionCardinal,
  interpretarMeteo,
  MAX_ENTRADAS_CACHE,
  meteoDe,
  presionHace3Horas,
  tamanoCacheMeteo,
  tendenciaPresion,
  TTL_CACHE_MS,
  urlMeteo,
  vaciarCacheMeteo,
} from "./meteo";

describe("dirección cardinal del viento", () => {
  it("da los ocho rumbos en español", () => {
    assert.equal(direccionCardinal(0), "N");
    assert.equal(direccionCardinal(45), "NE");
    assert.equal(direccionCardinal(90), "E");
    assert.equal(direccionCardinal(135), "SE");
    assert.equal(direccionCardinal(180), "S");
    assert.equal(direccionCardinal(225), "SO");
    assert.equal(direccionCardinal(270), "O");
    assert.equal(direccionCardinal(315), "NO");
  });

  it("cierra el círculo: 350° y 360° son norte", () => {
    assert.equal(direccionCardinal(350), "N");
    assert.equal(direccionCardinal(360), "N");
    assert.equal(direccionCardinal(-90), "O");
  });
});

describe("descripción del código WMO", () => {
  it("traduce los códigos habituales", () => {
    assert.equal(descripcionTiempo(0), "Despejado");
    assert.equal(descripcionTiempo(3), "Nublado");
    assert.equal(descripcionTiempo(61), "Lluvia débil");
    assert.equal(descripcionTiempo(95), "Tormenta");
  });

  it("no rompe con un código desconocido", () => {
    assert.equal(descripcionTiempo(42), "Tiempo variable");
  });
});

describe("tendencia barométrica", () => {
  it("sube, baja o se queda estable según el umbral de 1 hPa", () => {
    assert.equal(tendenciaPresion(1.5), "subiendo");
    assert.equal(tendenciaPresion(-2), "bajando");
    assert.equal(tendenciaPresion(0.4), "estable");
    assert.equal(tendenciaPresion(null), "estable");
  });
});

const HORAS = [
  "2026-12-26T21:00",
  "2026-12-26T22:00",
  "2026-12-26T23:00",
  "2026-12-27T00:00",
  "2026-12-27T01:00",
];
const PRESIONES = [980, 979, 978, 977, 976];

describe("presión de hace 3 horas", () => {
  it("cruza la medianoche gracias al día anterior", () => {
    assert.equal(presionHace3Horas("2026-12-27T01:45", HORAS, PRESIONES), 978);
  });

  it("devuelve null si no hay horas anteriores", () => {
    assert.equal(presionHace3Horas("2026-12-26T21:10", HORAS, PRESIONES), null);
    assert.equal(presionHace3Horas(undefined, HORAS, PRESIONES), null);
  });
});

const RESPUESTA = {
  current: {
    time: "2026-12-27T01:45",
    temperature_2m: 11.4,
    relative_humidity_2m: 41,
    precipitation_probability: 0,
    weather_code: 0,
    wind_speed_10m: 4.1,
    wind_direction_10m: 135,
    surface_pressure: 974.6,
  },
  hourly: { time: HORAS, surface_pressure: PRESIONES },
};

describe("interpretar la respuesta de Open-Meteo", () => {
  it("saca temperatura, viento, presión y tendencia", () => {
    const m = interpretarMeteo(RESPUESTA);
    assert.ok(m);
    assert.equal(m.temperaturaC, 11);
    assert.equal(m.vientoKmH, 4);
    assert.equal(m.vientoDireccion, "SE");
    assert.equal(m.presionHPa, 975);
    assert.equal(m.cambioPresionHPa, -3.4);
    assert.equal(m.tendencia, "bajando");
    assert.equal(m.descripcion, "Despejado");
    assert.equal(m.probabilidadLluviaPct, 0);
    assert.equal(m.hora, "01:45");
  });

  it("devuelve null si faltan datos básicos o la respuesta es rara", () => {
    assert.equal(interpretarMeteo(null), null);
    assert.equal(interpretarMeteo({}), null);
    assert.equal(interpretarMeteo({ current: { temperature_2m: 10 } }), null);
    assert.equal(interpretarMeteo("texto"), null);
  });
});

describe("URL de Open-Meteo", () => {
  it("pide lo necesario, sin clave y en hora de Madrid", () => {
    const u = urlMeteo(37.2612, -4.8349);
    assert.ok(u.startsWith("https://api.open-meteo.com/v1/forecast?latitude=37.26&longitude=-4.83"));
    for (const campo of [
      "temperature_2m",
      "relative_humidity_2m",
      "precipitation_probability",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
      "surface_pressure",
      "hourly=surface_pressure",
      "timezone=Europe%2FMadrid",
    ]) {
      assert.ok(u.includes(campo), campo);
    }
    assert.ok(!u.includes("apikey"));
  });
});

describe("caché y resiliencia", () => {
  const fetchOriginal = globalThis.fetch;
  let llamadas: string[] = [];

  beforeEach(() => {
    vaciarCacheMeteo();
    llamadas = [];
  });
  afterEach(() => {
    globalThis.fetch = fetchOriginal;
    vaciarCacheMeteo();
  });

  function simular(fn: (url: string) => Promise<Response> | Response) {
    globalThis.fetch = (async (entrada: RequestInfo | URL) => {
      const url = String(entrada);
      llamadas.push(url);
      return fn(url);
    }) as typeof fetch;
  }

  it("guarda 45 minutos y redondea a 2 decimales", async () => {
    simular(() => Response.json(RESPUESTA));
    let t = 1_000_000;
    const reloj = () => t;
    const a = await meteoDe(37.2612, -4.8349, reloj);
    assert.equal(a?.temperaturaC, 11);
    // Un punto a menos de ~1 km cae en la misma entrada.
    await meteoDe(37.2641, -4.8302, reloj);
    assert.equal(llamadas.length, 1);
    t += TTL_CACHE_MS - 1;
    await meteoDe(37.26, -4.83, reloj);
    assert.equal(llamadas.length, 1);
    t += 2;
    await meteoDe(37.26, -4.83, reloj);
    assert.equal(llamadas.length, 2);
  });

  it("comparte una sola llamada entre peticiones simultáneas", async () => {
    simular(async () => {
      await new Promise((r) => setTimeout(r, 20));
      return Response.json(RESPUESTA);
    });
    const [a, b] = await Promise.all([meteoDe(37.26, -4.83), meteoDe(37.26, -4.83)]);
    assert.equal(a?.presionHPa, 975);
    assert.equal(b?.presionHPa, 975);
    assert.equal(llamadas.length, 1);
  });

  it("devuelve null sin lanzar si la red falla o hay error HTTP", async () => {
    simular(() => {
      throw new TypeError("fetch failed");
    });
    assert.equal(await meteoDe(37.26, -4.83), null);

    vaciarCacheMeteo();
    simular(() => new Response("no", { status: 503 }));
    assert.equal(await meteoDe(38, -5), null);

    vaciarCacheMeteo();
    simular(() => new Response("{no es json", { status: 200 }));
    assert.equal(await meteoDe(39, -5), null);
  });

  it("corta a los 2,5 s si Open-Meteo no contesta", async () => {
    globalThis.fetch = ((_url: unknown, init?: RequestInit) =>
      new Promise<Response>((_resolver, rechazar) => {
        init?.signal?.addEventListener("abort", () => rechazar(init.signal?.reason));
      })) as typeof fetch;
    const inicio = Date.now();
    assert.equal(await meteoDe(37.26, -4.83), null);
    const tarda = Date.now() - inicio;
    assert.ok(tarda >= 2400 && tarda < 4000, `tardó ${tarda} ms`);
  });

  it("limita el número de entradas", async () => {
    simular(() => Response.json(RESPUESTA));
    for (let i = 0; i < MAX_ENTRADAS_CACHE + 20; i++) {
      await meteoDe(30 + i * 0.1, -5);
    }
    assert.equal(tamanoCacheMeteo(), MAX_ENTRADAS_CACHE);
  });

  it("con coordenadas inválidas devuelve null sin llamar", async () => {
    simular(() => Response.json(RESPUESTA));
    assert.equal(await meteoDe(Number.NaN, -5), null);
    assert.equal(llamadas.length, 0);
  });
});
