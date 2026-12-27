/**
 * Límites de las imágenes, en un módulo que puede importar el cliente.
 *
 * `imagenes.ts` usa sharp y el sistema de ficheros, así que no se puede
 * importar desde un componente de cliente. Y el cliente necesita el número
 * para avisar ANTES de enviar: si el fichero se manda y se pasa del cuerpo
 * máximo, Next lo rechaza con un 413 en la capa de transporte y el usuario ve
 * una pantalla de error sin explicación. Comprobar antes es la única forma de
 * dar un mensaje que se entienda.
 */

export const TAMANO_MAXIMO_BYTES = 10 * 1024 * 1024;

export const TAMANO_MAXIMO_MB = Math.round(TAMANO_MAXIMO_BYTES / 1024 / 1024);

/**
 * Tope del envío completo. Una captura admite varias fotos y lo que Next
 * limita es el cuerpo entero de la petición, no cada fichero.
 *
 * Va por debajo del `bodySizeLimit` de next.config.ts (24 MB) para dejar sitio
 * al resto del formulario. Si se toca uno hay que tocar el otro, o vuelve el
 * 413 sin mensaje.
 */
export const TAMANO_TOTAL_MAXIMO_BYTES = 22 * 1024 * 1024;

export const TAMANO_TOTAL_MAXIMO_MB = Math.round(
  TAMANO_TOTAL_MAXIMO_BYTES / 1024 / 1024,
);

/** Mensaje único, para que diga lo mismo en el cliente y en el servidor. */
export function mensajeDemasiadoGrande(nombre?: string): string {
  return `${nombre ? `«${nombre}» pesa` : "La imagen pesa"} más de ${TAMANO_MAXIMO_MB} MB. Reduce el tamaño o elige otra.`;
}

/** Aviso cuando la suma de todas las fotos se pasa. */
export function mensajeEnvioDemasiadoGrande(): string {
  return `Entre todas las fotos suman más de ${TAMANO_TOTAL_MAXIMO_MB} MB. Quita alguna y vuelve a intentarlo.`;
}


/**
 * Variantes de ancho de las fotos de /media.
 *
 * Las fotos se guardan a 1.600 px, que en un iPhone dentro de una tarjeta de
 * 112 px es mandar diez veces más bytes de los que se ven: la portada llegó a
 * pesar 4 MB solo en fotos de provincia. La ruta /media acepta `?w=` con uno
 * de estos anchos y devuelve una copia reducida (WebP), generada una vez y
 * guardada en disco. Solo estos anchos, para que nadie pueda llenar el disco
 * pidiendo `?w=1`, `?w=2`…
 */
export const ANCHOS_VARIANTE = [320, 480, 640, 960, 1280] as const;

export type AnchoVariante = (typeof ANCHOS_VARIANTE)[number];

export function esAnchoVariante(n: number): n is AnchoVariante {
  return (ANCHOS_VARIANTE as readonly number[]).includes(n);
}

/** Solo las fotos que servimos nosotros admiten variantes. */
function esFotoPropia(url: string | null | undefined): url is string {
  return Boolean(url && url.startsWith("/media/") && !url.includes("?"));
}

/** URL de la variante de un ancho, o la original si no es una foto de /media. */
export function urlVariante(url: string, ancho: AnchoVariante): string {
  return esFotoPropia(url) ? `${url}?w=${ancho}` : url;
}

/**
 * `src`, `srcSet` y `sizes` listos para un <img>.
 *
 * `sizes` es lo que el navegador usa para elegir: sin él supone 100vw y en
 * una tarjeta pequeña volvería a pedir la foto grande.
 */
export function atributosFoto(
  url: string,
  sizes: string,
  { maximo = 1280 }: { maximo?: AnchoVariante } = {},
): { src: string; srcSet?: string; sizes?: string } {
  if (!esFotoPropia(url)) return { src: url };
  const anchos = ANCHOS_VARIANTE.filter((a) => a <= maximo);
  return {
    src: urlVariante(url, anchos.includes(960) ? 960 : anchos[anchos.length - 1]),
    srcSet: anchos.map((a) => `${url}?w=${a} ${a}w`).join(", "),
    sizes,
  };
}
