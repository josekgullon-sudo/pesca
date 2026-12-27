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
export const CALENDARIOS_INDEXABLES: ReadonlySet<string> = new Set([
  "sevilla/jose-toran", // 33 impresiones
  "jaen/guadalen", // 17
  "sevilla/huesna", // 14
  "cadiz/bornos", // 8 impresiones y 1 clic
]);

export function calendarioIndexable(provincia: string, sitio: string): boolean {
  return CALENDARIOS_INDEXABLES.has(`${provincia}/${sitio}`);
}

/** Los rankings provinciales no tuvieron ni una impresión. */
export const RANKING_PROVINCIAL_INDEXABLE = false;

export const NOINDEX_FOLLOW = { index: false, follow: true } as const;
