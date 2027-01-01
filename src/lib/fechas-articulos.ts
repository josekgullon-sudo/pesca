/**
 * Fecha real de publicación de cada artículo.
 *
 * Hasta enero de 2027 la fecha salía de `publicadaEl`, que el seed calculaba
 * como «hoy menos N días» la primera vez que creaba la fila. Al montar la base
 * de datos nueva en el servidor, en diciembre de 2026, artículos publicados
 * en julio y agosto pasaron a decir que eran de diciembre: una fecha falsa,
 * justo lo que Google pide no hacer.
 *
 * Aquí va la fecha del primer commit que añadió cada artículo al repositorio
 * (`git log --reverse -S'"<slug>"' -- prisma/`), que es comprobable. Un
 * artículo nuevo se añade con la fecha del día en que se publica.
 */
export const FECHAS_PUBLICACION: Record<string, string> = {
  "black-bass-sevilla": "2026-08-05",
  "cangrejo-rojo-americano": "2026-07-27",
  "como-leer-un-embalse": "2026-08-05",
  "cuando-pescar-sevilla": "2026-07-28",
  "cuevas-de-almanzora-mejillon-cebra-2026": "2026-12-26",
  "devolver-un-pez-al-agua": "2026-07-28",
  "donde-pescar-black-bass-en-andalucia": "2026-12-26",
  "donde-pescar-carpa-en-andalucia": "2026-12-26",
  "donde-pescar-en-almeria": "2026-12-26",
  "donde-pescar-en-cadiz": "2026-08-05",
  "donde-pescar-en-cordoba": "2026-08-11",
  "donde-pescar-en-granada": "2026-12-26",
  "donde-pescar-en-huelva": "2026-08-11",
  "donde-pescar-en-jaen": "2026-08-11",
  "donde-pescar-en-malaga": "2026-12-26",
  "donde-pescar-lucio-en-andalucia": "2026-12-26",
  "empezar-a-pescar-equipo-basico": "2026-07-28",
  "especies-invasoras-que-hacer": "2026-07-28",
  "licencia-de-pesca-andalucia": "2026-07-28",
  "mejores-senuelos-y-cebos-embalses-andalucia": "2026-12-26",
  "pesca-sin-muerte": "2026-08-05",
  "pescar-barbo-gitano-en-andalucia": "2026-12-26",
  "pescar-con-ninos": "2026-08-05",
  "pescar-en-invierno-andalucia": "2026-12-27",
  "que-cebo-para-carpa": "2026-08-05",
  "se-puede-comer-el-barbo": "2026-08-11",
  "vedas-de-pesca-andalucia": "2026-12-27",
};

/** La fecha de publicación comprobable; si el artículo no está en la lista, la de la base de datos. */
export function fechaPublicacion(slug: string, enBase: Date | null): Date | null {
  const f = FECHAS_PUBLICACION[slug];
  return f ? new Date(`${f}T09:00:00+02:00`) : enBase;
}
