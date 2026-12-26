/**
 * Aguas cerradas a la pesca por resolución, con su excepción.
 *
 * Va aparte de las notas legales del sitio porque un cierre manda sobre todo
 * lo demás: tiene que verse en la tarjeta del listado, arriba del todo en la
 * ficha y en la página de la provincia, no en el tercer párrafo de la
 * normativa. El texto largo y literal vive en las notas del propio sitio
 * (prisma/andalucia.ts); aquí solo lo que hace falta para el aviso.
 */

export type CierrePesca = {
  /** Lo que se lee primero, en la ficha y en la provincia. */
  titulo: string;
  /** Una frase para la tarjeta del listado. */
  etiqueta: string;
  resumen: string;
  norma: string;
  urlNorma: string;
  /** Extremos del tramo donde sí se pesca, en WGS84. */
  tramo: [{ latitud: number; longitud: number }, { latitud: number; longitud: number }];
};

export const CIERRES_PESCA: Record<string, CierrePesca> = {
  // Resolución de 6 de abril de 2026 (BOJA nº 73, de 17 de abril de 2026).
  // Extremos del tramo en ETRS89 30N: 595869/4133038 y 596248/4132355,
  // pasados a grados. La resolución avisa de que con el nivel del agua se
  // mueven: valen para orientarse, no para medir.
  "cuevas-de-almanzora": {
    titulo: "Cerrado a la pesca salvo el tramo oeste",
    etiqueta: "Cerrado salvo tramo oeste",
    resumen:
      "Por la presencia de mejillón cebra, todo el embalse está cerrado a la " +
      "pesca para todas las especies, incluidos el canal de remo y la laguna " +
      "litoral de aguas abajo. Solo se puede pescar en el tramo de la zona " +
      "oeste, de unos 1.970 metros, y únicamente desde la orilla, de sol a " +
      "sol, sin rejones y desinfectando el material al terminar.",
    norma: "Resolución de 6 de abril de 2026 (BOJA nº 73, de 17 de abril de 2026)",
    urlNorma:
      "https://www.juntadeandalucia.es/boja/2026/73/BOJA26-073-00004-4929-01_00336165.pdf",
    tramo: [
      { latitud: 37.33908, longitud: -1.91772 },
      { latitud: 37.33289, longitud: -1.91353 },
    ],
  },
};

export function cierreDe(slug: string): CierrePesca | undefined {
  return CIERRES_PESCA[slug];
}

/** Enlace a OpenStreetMap centrado en el tramo, con marcador en su mitad. */
export function urlMapaTramo(c: CierrePesca): string {
  const lat = ((c.tramo[0].latitud + c.tramo[1].latitud) / 2).toFixed(5);
  const lon = ((c.tramo[0].longitud + c.tramo[1].longitud) / 2).toFixed(5);
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`;
}
