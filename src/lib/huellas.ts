import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Fecha real del último cambio de contenido de cada URL, para el <lastmod>
 * del sitemap.
 *
 * El seed se ejecuta en cada arranque del contenedor y reescribe todas las
 * filas, así que `updatedAt` es la hora del último despliegue en TODAS las
 * páginas: el sitemap decía que las 287 habían cambiado a la vez, y Google
 * aprende pronto a no hacer caso a un lastmod así.
 *
 * Aquí se guarda una huella (SHA-1) del contenido que se ve en cada página. Si
 * la huella cambia, la fecha pasa a ser la de ese momento; si no, se conserva
 * la que había. Vive en `datos/`, que es el volumen que sobrevive a los
 * despliegues.
 */

const FICHERO = path.join(process.cwd(), "datos", "huellas-sitemap.json");

type Registro = Record<string, { h: string; f: string }>;

export function huella(contenido: unknown): string {
  return createHash("sha1").update(JSON.stringify(contenido)).digest("hex").slice(0, 16);
}

/** Puro, para poder probarlo: devuelve el registro nuevo y si ha cambiado algo. */
export function actualizarRegistro(
  previo: Registro,
  entradas: { ruta: string; contenido: unknown }[],
  ahora: Date,
): { registro: Registro; cambiado: boolean } {
  const registro: Registro = { ...previo };
  let cambiado = false;
  for (const e of entradas) {
    const h = huella(e.contenido);
    const antes = registro[e.ruta];
    if (!antes || antes.h !== h) {
      registro[e.ruta] = { h, f: ahora.toISOString() };
      cambiado = true;
    }
  }
  return { registro, cambiado };
}

let escribiendo: Promise<void> | null = null;

/** Fecha del último cambio de cada ruta. Nunca lanza: sin disco, devuelve vacío. */
export async function fechasDeCambio(
  entradas: { ruta: string; contenido: unknown }[],
): Promise<Map<string, Date>> {
  let previo: Registro = {};
  try {
    previo = JSON.parse(await readFile(FICHERO, "utf8")) as Registro;
  } catch {
    // Primera vez o fichero ilegible: se empieza de cero.
  }

  const { registro, cambiado } = actualizarRegistro(previo, entradas, new Date());

  if (cambiado && !escribiendo) {
    escribiendo = (async () => {
      try {
        await mkdir(path.dirname(FICHERO), { recursive: true });
        const tmp = `${FICHERO}.tmp`;
        await writeFile(tmp, JSON.stringify(registro));
        await rename(tmp, FICHERO);
      } catch {
        // Sin escritura no se rompe el sitemap: solo se pierde la memoria.
      } finally {
        escribiendo = null;
      }
    })();
    await escribiendo;
  }

  return new Map(Object.entries(registro).map(([ruta, v]) => [ruta, new Date(v.f)]));
}

/**
 * Fecha del último cambio de contenido de una ruta, sin tocar el registro.
 * La usa la ficha del artículo para su dateModified: el registro lo mantiene
 * el sitemap, que es quien calcula las huellas.
 */
export async function fechaRegistrada(ruta: string): Promise<Date | null> {
  try {
    const r = JSON.parse(await readFile(FICHERO, "utf8")) as Registro;
    return r[ruta] ? new Date(r[ruta].f) : null;
  } catch {
    return null;
  }
}

/** La más reciente de varias fechas, ignorando las que falten. */
export function masReciente(...fechas: (Date | null | undefined)[]): Date | undefined {
  const validas = fechas.filter((f): f is Date => f instanceof Date && !Number.isNaN(f.getTime()));
  if (validas.length === 0) return undefined;
  return new Date(Math.max(...validas.map((f) => f.getTime())));
}
