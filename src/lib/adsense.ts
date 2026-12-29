/**
 * Configuración de Google AdSense. Todo lo de anuncios sale de aquí.
 *
 * El ID de editor no es un secreto (va en el HTML de cada página), por eso
 * tiene un valor por defecto en el código. `ADSENSE_ID` en el `.env` lo
 * sustituye sin recompilar; `ADSENSE_ID=desactivado` apaga todo: ni script,
 * ni meta, ni huecos, y `/ads.txt` pasa a dar 404.
 *
 * Los huecos manuales solo aparecen si además hay ID de bloque
 * (`ADSENSE_SLOT` o `ADSENSE_SLOT_SITIO` / `_ARTICULO` / `_LISTADO`).
 * Sin bloque no se pinta nada: con el script cargado ya funcionan la revisión
 * de la cuenta y los anuncios automáticos.
 */

export const ID_EDITOR_PREDETERMINADO = "ca-pub-5547030544454057";

const APAGADO = /^(desactivado|off|no|0|false)$/i;

/** Acepta «ca-pub-123…» o «pub-123…» y devuelve siempre «ca-pub-123…», o "" si no vale. */
export function normalizarCliente(valor: string | undefined | null): string {
  const v = (valor ?? "").trim().replace(/^(["'])(.*)\1$/, "$2").trim();
  if (v === "") return ID_EDITOR_PREDETERMINADO;
  if (APAGADO.test(v)) return "";
  const m = v.match(/^(?:ca-)?pub-(\d{10,20})$/);
  return m ? `ca-pub-${m[1]}` : "";
}

export const CLIENTE_ADSENSE = normalizarCliente(process.env.ADSENSE_ID);

export const URL_SCRIPT_ADSENSE = CLIENTE_ADSENSE
  ? `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENTE_ADSENSE}`
  : "";

/** La línea de ads.txt (TAG-ID f08c47fec0942fa0 es el de Google, fijo). */
export function lineaAdsTxt(cliente: string = CLIENTE_ADSENSE): string | null {
  if (!cliente) return null;
  return `google.com, ${cliente.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0`;
}

export type LugarAnuncio = "sitio" | "articulo" | "listado";

export function bloqueDe(lugar: LugarAnuncio, entorno: NodeJS.ProcessEnv = process.env): string {
  const propio = {
    sitio: entorno.ADSENSE_SLOT_SITIO,
    articulo: entorno.ADSENSE_SLOT_ARTICULO,
    listado: entorno.ADSENSE_SLOT_LISTADO,
  }[lugar];
  const v = (propio || entorno.ADSENSE_SLOT || "").trim();
  return /^\d{6,12}$/.test(v) ? v : "";
}
