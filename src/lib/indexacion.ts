/**
 * Qué páginas de plantilla se ofrecen a Google y cuáles no.
 *
 * En diciembre de 2026 había unas 100 URLs casi iguales entre sí: 82
 * calendarios solunares por sitio (mediana de 593 palabras, cambiando solo el
 * nombre y las horas) y 8 rankings provinciales con 73 palabras y ningún
 * enlace hacia ellos. Es el perfil de «contenido a escala» que Google
 * desindexa, y arrastra la valoración del resto de la web.
 *
 * Ninguna se borra ni deja de funcionar: siguen respondiendo 200 y enlazadas
 * desde su ficha. Solo llevan `noindex, follow` y salen del sitemap.
 *
 * Excepciones, sacadas del histórico de Search Console (agosto-diciembre de
 * 2026): se quedan indexables los calendarios que tuvieron algún clic o al
 * menos 10 impresiones. El calendario general (/calendario), el ranking
 * general (/ranking) y los mapas provinciales (/x/mapa) siguen indexables.
 */
export const CALENDARIOS_INDEXABLES: ReadonlySet<string> = new Set<string>([
  // Enero de 2027: los cuatro que quedaban (josé-torán, guadalén, huesna y
  // bornos) salieron en Search Console como «Rastreada: actualmente sin
  // indexar» y compartían un 55 % de su texto con los demás calendarios.
  // Google ya había decidido no indexarlos: pasan a noindex, follow.
]);

export function calendarioIndexable(provincia: string, sitio: string): boolean {
  return CALENDARIOS_INDEXABLES.has(`${provincia}/${sitio}`);
}

/** Los rankings provinciales no tuvieron ni una impresión. */
export const RANKING_PROVINCIAL_INDEXABLE = false;

export const NOINDEX_FOLLOW = { index: false, follow: true } as const;

/**
 * Auditoría de contenido a escala, enero de 2027 (ver TRASPASO.md, apartado
 * «Páginas de plantilla con noindex»). Se midió con tejas de 5 palabras el
 * texto que comparte cada página con sus hermanas y se cruzó con las
 * impresiones de Search Console de agosto a diciembre de 2026.
 *
 * Nada se borra ni cambia de URL: siguen respondiendo 200, enlazadas desde su
 * índice, con canónica propia y `noindex, follow`, y fuera del sitemap. Para
 * volver a indexar una, basta con añadirla a su lista.
 */

/**
 * «Cerca de…»: se quedan indexables las ocho capitales, Jerez (la única con
 * impresiones fuera de las capitales) y Dos Hermanas (desde donde está medida
 * la guía de Sevilla). Las otras 16 son ciudades satélite cuya lista de
 * embalses coincide casi entera con la de su vecina (Jaccard de hasta el 46 %)
 * y no tuvieron ni una impresión.
 */
export const CERCA_DE_INDEXABLES: ReadonlySet<string> = new Set([
  "sevilla", "cadiz", "cordoba", "huelva", "jaen", "granada", "malaga", "almeria",
  "jerez-de-la-frontera", "dos-hermanas",
]);

export function cercaDeIndexable(ciudad: string): boolean {
  return CERCA_DE_INDEXABLES.has(ciudad);
}

/**
 * Mapas provinciales: repiten la lista de la página de la provincia con menos
 * texto (375-601 palabras). Solo Sevilla (55 impresiones, 4 clics) y Cádiz
 * (33 impresiones, 2 clics) tuvieron búsquedas.
 */
export const MAPAS_INDEXABLES: ReadonlySet<string> = new Set(["sevilla", "cadiz"]);

export function mapaIndexable(provincia: string): boolean {
  return MAPAS_INDEXABLES.has(provincia);
}

/**
 * Fichas de señuelo y cebo que no se ofrecen a Google:
 * - variantes de color de un mismo vinilo (el montaje y el texto son los del
 *   vinilo base; solo cambia cuándo se usa), y
 * - engodos puros: echarlos al agua está prohibido fuera de las competiciones
 *   oficiales (art. 9.4 de la Orden de 13 de enero de 2023). La ficha se queda
 *   para quien compite, pero la web no la promociona en buscadores.
 */
export const APAREJOS_NO_INDEXABLES: ReadonlySet<string> = new Set([
  "vinilo-shad-blanco",
  "vinilo-shad-chartreuse",
  "vinilo-senko-negro",
  "engodo-de-barbo",
  "canamo-tostado",
]);

export function aparejoIndexable(slug: string): boolean {
  return !APAREJOS_NO_INDEXABLES.has(slug);
}

/**
 * Fichas de sitio casi iguales a su vecina y sin datos propios que añadir:
 * Calabazar y Campofrío son dos embalses mineros pequeños de Huelva (2 y
 * 4,3 hm³, sin dato de nivel en el boletín) con la misma normativa, el mismo
 * aviso y la misma época; compartían el 62-67 % del texto y no tuvieron
 * ninguna impresión. Vuelven a ser indexables en cuanto tengan fotos o notas
 * propias.
 */
export const SITIOS_NO_INDEXABLES: ReadonlySet<string> = new Set(["huelva/calabazar", "huelva/campofrio"]);

export function sitioIndexable(provincia: string, sitio: string): boolean {
  return !SITIOS_NO_INDEXABLES.has(`${provincia}/${sitio}`);
}
