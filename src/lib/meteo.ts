/**
 * El tiempo, el viento y la presión que hace ahora en un sitio de pesca.
 *
 * Datos de Open-Meteo (https://open-meteo.com/, CC BY 4.0): gratuito, sin
 * clave y con uso comercial permitido siempre que se atribuya.
 *
 * Reglas, las mismas que en `clima.ts`:
 *
 *  - **Nunca puede tumbar la ficha.** Si Open-Meteo falla, tarda más de
 *    2,5 s o devuelve algo raro, esto devuelve `null` y la ficha se pinta
 *    exactamente igual, sin la tarjeta del tiempo.
 *  - **Caché en memoria** de 45 minutos por punto, con las coordenadas
 *    redondeadas a dos decimales (≈1 km) para que sitios cercanos compartan
 *    llamada, y con un tope de entradas para que no crezca sin límite.
 *  - **No entra en la nota de actividad**, que sigue siendo astronómica.
 */

export const ATRIBUCION_METEO = {
  nombre: "Open-Meteo",
  url: "https://open-meteo.com/",
  licencia: "CC BY 4.0",
} as const;

export type TendenciaPresion = "subiendo" | "estable" | "bajando";

export type Meteo = {
  /** Temperatura del aire a 2 m, en °C, redondeada. */
  temperaturaC: number;
  /** Humedad relativa, en %, o `null` si no viene. */
  humedadPct: number | null;
  /** Probabilidad de precipitación de la hora en curso, en %, o `null`. */
  probabilidadLluviaPct: number | null;
  codigoTiempo: number;
  /** Descripción breve en español del código WMO. */
  descripcion: string;
  vientoKmH: number;
  vientoGrados: number;
  /** Cardinal en español: N, NE, E, SE, S, SO, O, NO. */
  vientoDireccion: string;
  presionHPa: number;
  /** Cómo va la presión respecto a 3 horas antes. */
  tendencia: TendenciaPresion;
  /** Diferencia en hPa con la presión de hace 3 horas, o `null` si no se sabe. */
  cambioPresionHPa: number | null;
  /** Hora local (Europe/Madrid) de la lectura, «HH:MM». */
  hora: string;
};

const ROSA = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"] as const;

/** Dirección cardinal en español a partir de grados (0 = norte, sentido horario). */
export function direccionCardinal(grados: number): string {
  if (!Number.isFinite(grados)) return "N";
  const g = ((grados % 360) + 360) % 360;
  return ROSA[Math.round(g / 45) % 8];
}

/** Códigos WMO 4677 que usa Open-Meteo, en español y en pocas palabras. */
const WMO: Record<number, string> = {
  0: "Despejado",
  1: "Casi despejado",
  2: "Parcialmente nuboso",
  3: "Nublado",
  45: "Niebla",
  48: "Niebla con escarcha",
  51: "Llovizna débil",
  53: "Llovizna",
  55: "Llovizna intensa",
  56: "Llovizna helada",
  57: "Llovizna helada intensa",
  61: "Lluvia débil",
  63: "Lluvia",
  65: "Lluvia fuerte",
  66: "Lluvia helada",
  67: "Lluvia helada fuerte",
  71: "Nevada débil",
  73: "Nevada",
  75: "Nevada fuerte",
  77: "Cinarra",
  80: "Chubascos débiles",
  81: "Chubascos",
  82: "Chubascos fuertes",
  85: "Chubascos de nieve",
  86: "Chubascos de nieve fuertes",
  95: "Tormenta",
  96: "Tormenta con granizo",
  99: "Tormenta con granizo fuerte",
};

export function descripcionTiempo(codigo: number): string {
  return WMO[codigo] ?? "Tiempo variable";
}

/**
 * Umbral en hPa en 3 horas a partir del cual se considera que la presión
 * sube o baja. Por debajo, las oscilaciones son ruido del modelo.
 */
export const UMBRAL_TENDENCIA_HPA = 1;

export function tendenciaPresion(cambioHPa: number | null): TendenciaPresion {
  if (cambioHPa === null || !Number.isFinite(cambioHPa)) return "estable";
  if (cambioHPa >= UMBRAL_TENDENCIA_HPA) return "subiendo";
  if (cambioHPa <= -UMBRAL_TENDENCIA_HPA) return "bajando";
  return "estable";
}

type RespuestaOpenMeteo = {
  current?: {
    time?: string;
    temperature_2m?: number | null;
    relative_humidity_2m?: number | null;
    precipitation_probability?: number | null;
    weather_code?: number | null;
    wind_speed_10m?: number | null;
    wind_direction_10m?: number | null;
    surface_pressure?: number | null;
  };
  hourly?: {
    time?: string[];
    surface_pressure?: (number | null)[];
  };
};

const esNumero = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

/** «2026-12-27T01:45» menos 3 horas → «2026-12-26T22:45», sin depender de la zona del servidor. */
function restarHoras(horaLocal: string, horas: number): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(horaLocal);
  if (!m) return null;
  const t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - horas * 3_600_000;
  return new Date(t).toISOString().slice(0, 16);
}

/**
 * Presión de hace unas 3 horas según la serie horaria. Se busca la hora en
 * punto más cercana a «ahora − 3 h»; si no está (p. ej. falta el día
 * anterior), se usa la más antigua disponible siempre que sea anterior.
 */
export function presionHace3Horas(
  horaActual: string | undefined,
  horas: string[] | undefined,
  presiones: (number | null)[] | undefined,
): number | null {
  if (!horaActual || !horas || !presiones || horas.length === 0) return null;
  const objetivo = restarHoras(horaActual, 3);
  if (!objetivo) return null;
  // Redondeo a la hora más cercana.
  const objetivoMs = Date.parse(objetivo + ":00Z");
  let mejor: { dist: number; valor: number } | null = null;
  for (let i = 0; i < horas.length; i++) {
    const p = presiones[i];
    if (!esNumero(p)) continue;
    const t = Date.parse(horas[i] + ":00Z");
    if (!Number.isFinite(t)) continue;
    // Solo horas anteriores a la actual.
    if (t >= Date.parse(horaActual.slice(0, 16) + ":00Z")) continue;
    const dist = Math.abs(t - objetivoMs);
    if (dist > 90 * 60_000) continue;
    if (!mejor || dist < mejor.dist) mejor = { dist, valor: p };
  }
  return mejor ? mejor.valor : null;
}

/** Convierte la respuesta de Open-Meteo en `Meteo`, o `null` si faltan datos básicos. */
export function interpretarMeteo(datos: unknown): Meteo | null {
  if (!datos || typeof datos !== "object") return null;
  const d = datos as RespuestaOpenMeteo;
  const a = d.current;
  if (
    !a ||
    !esNumero(a.temperature_2m) ||
    !esNumero(a.surface_pressure) ||
    !esNumero(a.wind_speed_10m)
  ) {
    return null;
  }
  const grados = esNumero(a.wind_direction_10m) ? a.wind_direction_10m : 0;
  const codigo = esNumero(a.weather_code) ? a.weather_code : -1;
  const antes = presionHace3Horas(a.time, d.hourly?.time, d.hourly?.surface_pressure);
  const cambio = antes === null ? null : Math.round((a.surface_pressure - antes) * 10) / 10;
  const hora = typeof a.time === "string" && a.time.length >= 16 ? a.time.slice(11, 16) : "";

  return {
    temperaturaC: Math.round(a.temperature_2m),
    humedadPct: esNumero(a.relative_humidity_2m) ? Math.round(a.relative_humidity_2m) : null,
    probabilidadLluviaPct: esNumero(a.precipitation_probability)
      ? Math.round(a.precipitation_probability)
      : null,
    codigoTiempo: codigo,
    descripcion: descripcionTiempo(codigo),
    vientoKmH: Math.round(a.wind_speed_10m),
    vientoGrados: Math.round(grados),
    vientoDireccion: direccionCardinal(grados),
    presionHPa: Math.round(a.surface_pressure),
    tendencia: tendenciaPresion(cambio),
    cambioPresionHPa: cambio,
    hora,
  };
}

export function urlMeteo(latitud: number, longitud: number): string {
  return (
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${latitud.toFixed(2)}&longitude=${longitud.toFixed(2)}` +
    "&current=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure" +
    "&hourly=surface_pressure" +
    // El día anterior hace falta para saber la presión de hace 3 horas
    // cuando son menos de las 03:00.
    "&past_days=1&forecast_days=1&timezone=Europe%2FMadrid"
  );
}

export const TTL_CACHE_MS = 45 * 60 * 1000;
/** Si Open-Meteo falla, no se reintenta en ese punto durante este tiempo. */
export const TTL_FALLO_MS = 5 * 60 * 1000;
export const MAX_ENTRADAS_CACHE = 500;
export const ESPERA_MAX_MS = 2500;

type Entrada = { valor: Meteo | null; caduca: number };

const cache = new Map<string, Entrada>();
const enCurso = new Map<string, Promise<Meteo | null>>();

function claveDe(latitud: number, longitud: number): string {
  return `${latitud.toFixed(2)},${longitud.toFixed(2)}`;
}

function guardar(clave: string, valor: Meteo | null, ahora: number) {
  cache.delete(clave);
  cache.set(clave, {
    valor,
    caduca: ahora + (valor ? TTL_CACHE_MS : TTL_FALLO_MS),
  });
  // Map conserva el orden de inserción: la primera es la más antigua.
  while (cache.size > MAX_ENTRADAS_CACHE) {
    const primera = cache.keys().next().value;
    if (primera === undefined) break;
    cache.delete(primera);
  }
}

/** Solo para los tests. */
export function vaciarCacheMeteo() {
  cache.clear();
  enCurso.clear();
}

/** Solo para los tests. */
export function tamanoCacheMeteo() {
  return cache.size;
}

async function pedir(latitud: number, longitud: number): Promise<Meteo | null> {
  try {
    const respuesta = await fetch(urlMeteo(latitud, longitud), {
      signal: AbortSignal.timeout(ESPERA_MAX_MS),
      // La caché la llevamos nosotros, en memoria.
      cache: "no-store",
    });
    if (!respuesta.ok) return null;
    return interpretarMeteo(await respuesta.json());
  } catch {
    // Tiempo agotado, sin red, JSON inválido… La ficha sale sin el tiempo.
    return null;
  }
}

/**
 * El tiempo ahora en un punto, o `null` si no se ha podido saber.
 * Nunca lanza.
 */
export async function meteoDe(
  latitud: number,
  longitud: number,
  ahora: () => number = Date.now,
): Promise<Meteo | null> {
  if (!esNumero(latitud) || !esNumero(longitud)) return null;
  const clave = claveDe(latitud, longitud);
  const t = ahora();

  const guardada = cache.get(clave);
  if (guardada && guardada.caduca > t) return guardada.valor;
  if (guardada) cache.delete(clave);

  const pendiente = enCurso.get(clave);
  if (pendiente) return pendiente;

  const promesa = pedir(latitud, longitud)
    .then((valor) => {
      guardar(clave, valor, ahora());
      return valor;
    })
    .catch(() => null)
    .finally(() => {
      enCurso.delete(clave);
    });
  enCurso.set(clave, promesa);
  return promesa;
}
