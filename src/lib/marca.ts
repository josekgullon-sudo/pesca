/**
 * Identidad de la web en un solo sitio: nombre, dominio y textos de marca.
 *
 * El dominio se lee de una variable de entorno porque hace falta al construir
 * URLs absolutas —sitemap, canónicas, Open Graph— y en desarrollo apunta a
 * localhost. Si falta, se usa el de producción: es mejor eso que generar un
 * sitemap con enlaces a localhost.
 *
 * La variable NO lleva prefijo NEXT_PUBLIC_ a propósito. Next sustituye esas
 * por su valor al compilar, así que cambiar el dominio obligaría a reconstruir
 * la imagen entera; así basta con reiniciar el contenedor. Solo se usa en el
 * servidor (metadatos, sitemap, robots, datos estructurados), que es donde se
 * generan las URLs absolutas.
 */

import { recortarDescripcion } from "./descripcion";

export const NOMBRE = "Mapa de Pesca";

export const LEMA = "Guía de pesca continental de Andalucía, embalse a embalse";

export const DESCRIPCION =
  "Guía de pesca continental de Andalucía: embalses y ríos con sus especies, " +
  "el nivel del agua y qué hacer con cada pez según la normativa de invasoras.";

/** Dominio con esquema y sin barra final. */
export const URL_BASE = (
  process.env.URL_BASE ?? "https://mapadepesca.es"
).replace(/\/$/, "");

/** URL absoluta de una ruta interna. Para el sitemap y las canónicas. */
export function urlAbsoluta(ruta: string): string {
  return `${URL_BASE}${ruta.startsWith("/") ? ruta : `/${ruta}`}`;
}

/**
 * Metadatos de una página: canónica y tarjeta de Open Graph.
 *
 * Existe porque Next **no fusiona** el bloque `openGraph` con el del layout: en
 * cuanto una página declara el suyo, pierde el `siteName` y el `locale` y la
 * tarjeta que se ve al compartir el enlace sale a medias. Pasando por aquí eso
 * no puede olvidarse en una página suelta.
 */
/**
 * Largo máximo del <title>, contando « · Mapa de Pesca».
 *
 * Google corta hacia los 600 px (unos 60-65 caracteres). En diciembre de 2026
 * 204 de las 287 páginas pasaban de ahí y en Google se veía «… · Mapa de» o
 * el final de la frase cortado, que es justo la parte que dice qué hay dentro.
 */
export const MAXIMO_TITULO = 65;
export const SUFIJO_TITULO = ` · ${NOMBRE}`;

const SEPARADORES = [" — ", ": ", " (", ", ", " y "];

/** Corta por el último separador que deja el título dentro del máximo. */
function recortarTitulo(texto: string): string {
  let mejor = -1;
  for (const sep of SEPARADORES) {
    let i = texto.indexOf(sep);
    while (i !== -1 && i <= MAXIMO_TITULO) {
      if (i > mejor && i >= 20) mejor = i;
      i = texto.indexOf(sep, i + 1);
    }
  }
  if (mejor > 0) return texto.slice(0, mejor);
  const corte = texto.lastIndexOf(" ", MAXIMO_TITULO);
  return texto.slice(0, corte > 20 ? corte : MAXIMO_TITULO);
}

/**
 * Elige el <title> de una página entre varias versiones, de la más completa a
 * la más corta. Con la marca detrás si cabe; si no, sin ella (`absolute`); y si
 * ni así, se corta por un separador natural, nunca a media palabra.
 */
export function elegirTitulo(opciones: string | readonly string[]): {
  texto: string;
  title: string | { absolute: string };
} {
  const lista = (typeof opciones === "string" ? [opciones] : opciones).filter(Boolean);
  for (const o of lista) {
    if (o.length + SUFIJO_TITULO.length <= MAXIMO_TITULO) return { texto: o, title: o };
    if (o.length <= MAXIMO_TITULO) return { texto: o, title: { absolute: o } };
  }
  const recortado = recortarTitulo(lista[lista.length - 1] ?? NOMBRE);
  return recortado.length + SUFIJO_TITULO.length <= MAXIMO_TITULO
    ? { texto: recortado, title: recortado }
    : { texto: recortado, title: { absolute: recortado } };
}

export function metadatosDePagina({
  titulo,
  descripcion,
  ruta,
  tipo = "website",
  imagen,
}: {
  /** Una o varias versiones, de la más completa a la más corta. Ver `elegirTitulo`. */
  titulo: string | readonly string[];
  descripcion: string;
  ruta: string;
  tipo?: "website" | "article";
  imagen?: string | null;
}) {
  // Recorte limpio aquí y no en cada página: así ninguna vuelve a enseñar en
  // Google una descripción partida a mitad de palabra.
  descripcion = recortarDescripcion(descripcion);
  const elegido = elegirTitulo(titulo);
  // En la tarjeta al compartir sí cabe la versión completa.
  const tituloCompleto = typeof titulo === "string" ? titulo : (titulo[0] ?? elegido.texto);
  return {
    title: elegido.title,
    description: descripcion,
    // Sin canónica, cada variante de la URL —filtros, parámetros de campaña—
    // se indexa como una página distinta con el mismo contenido.
    alternates: { canonical: ruta },
    openGraph: {
      type: tipo,
      url: ruta,
      siteName: NOMBRE,
      locale: "es_ES",
      title: tituloCompleto,
      description: descripcion,
      // Sin foto propia, la tarjeta de marca (app/opengraph-image.tsx). Al
      // declarar `openGraph` aquí se pisa el de la raíz, y sin esto la página
      // se compartía sin imagen.
      images: [{ url: imagen || "/opengraph-image" }] as { url: string }[],
    },
  } as const;
}
