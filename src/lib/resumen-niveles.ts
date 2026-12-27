/**
 * Resumen del agua embalsada a partir de las fichas de la guía.
 *
 * Solo suma los embalses que tienen a la vez volumen y capacidad del Boletín
 * Hidrológico: un porcentaje medio de porcentajes pesaría igual una charca que
 * Iznájar, y eso no es «cuánta agua hay». El total es siempre **de los
 * embalses de esta guía**, no de toda Andalucía, y la página lo dice así.
 */

export type EmbalseConNivel = {
  slug: string;
  nombre: string;
  nivelHm3: number | null;
  nivelPorcentaje: number | null;
  capacidadHm3: number | null;
  nivelFecha: Date | null;
  nivelMedianaHistorica: number | null;
};

export type Resumen = {
  volumenHm3: number;
  capacidadHm3: number;
  porcentaje: number | null;
  conDatos: number;
  ultimaFecha: Date | null;
};

export function resumirNiveles(embalses: readonly EmbalseConNivel[]): Resumen {
  let volumenHm3 = 0;
  let capacidadHm3 = 0;
  let conDatos = 0;
  let ultimaFecha: Date | null = null;
  for (const e of embalses) {
    if (e.nivelFecha && (!ultimaFecha || e.nivelFecha > ultimaFecha)) ultimaFecha = e.nivelFecha;
    if (e.nivelHm3 === null || e.capacidadHm3 === null || e.capacidadHm3 <= 0) continue;
    volumenHm3 += e.nivelHm3;
    capacidadHm3 += e.capacidadHm3;
    conDatos++;
  }
  return {
    volumenHm3,
    capacidadHm3,
    porcentaje: capacidadHm3 > 0 ? (volumenHm3 / capacidadHm3) * 100 : null,
    conDatos,
    ultimaFecha,
  };
}

/**
 * Puntos por encima o por debajo de lo normal para estas fechas. En `null`
 * si falta cualquiera de los dos datos: sin mediana no hay comparación.
 */
export function diferenciaConLoNormal(e: Pick<EmbalseConNivel, "nivelPorcentaje" | "nivelMedianaHistorica">): number | null {
  if (e.nivelPorcentaje === null || e.nivelMedianaHistorica === null) return null;
  return Math.round(e.nivelPorcentaje - e.nivelMedianaHistorica);
}

/** Con datos primero y, dentro, del más lleno al más vacío. */
export function ordenarPorNivel<T extends Pick<EmbalseConNivel, "nivelPorcentaje" | "nombre">>(lista: readonly T[]): T[] {
  return [...lista].sort((a, b) => {
    if (a.nivelPorcentaje === null && b.nivelPorcentaje === null) return a.nombre.localeCompare(b.nombre, "es");
    if (a.nivelPorcentaje === null) return 1;
    if (b.nivelPorcentaje === null) return -1;
    return b.nivelPorcentaje - a.nivelPorcentaje;
  });
}
