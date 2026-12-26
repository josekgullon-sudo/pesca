import {
  consentimientoActual,
  hayQuePreguntar,
  ID_ADSENSE,
} from "@/lib/consentimiento";
import { EmpujarAnuncio } from "./EmpujarAnuncio";

/**
 * Un hueco de anuncio de AdSense con su altura reservada.
 *
 * Reglas:
 *  - **CLS = 0.** El hueco mide siempre lo mismo (`.hueco-anuncio` en
 *    globals.css), llegue el anuncio o no. Un anuncio que empuja el texto al
 *    cargar es lo que más castiga Core Web Vitals.
 *  - **Sin cajas vacías.** Si no hay `ADSENSE_ID`, no hay bloque para este
 *    lugar o el visitante no ha aceptado las cookies, no se pinta nada: ni
 *    marco, ni hueco, ni la palabra «Publicidad» flotando.
 *  - **Lejos de botones y de la normativa.** Se coloca entre secciones de
 *    lectura, nunca pegado a un control (clics accidentales = sanción) ni
 *    dentro del bloque legal.
 */
export type LugarAnuncio = "sitio" | "articulo" | "listado";

function bloqueDe(lugar: LugarAnuncio): string {
  const propio = {
    sitio: process.env.ADSENSE_SLOT_SITIO,
    articulo: process.env.ADSENSE_SLOT_ARTICULO,
    listado: process.env.ADSENSE_SLOT_LISTADO,
  }[lugar];
  return (propio || process.env.ADSENSE_SLOT || "").trim();
}

export async function HuecoAnuncio({
  lugar,
  className = "",
}: {
  lugar: LugarAnuncio;
  className?: string;
}) {
  if (!hayQuePreguntar()) return null;
  const bloque = bloqueDe(lugar);
  if (!bloque) return null;
  if ((await consentimientoActual()) !== "aceptado") return null;

  return (
    <aside aria-label="Publicidad" className={`hueco-anuncio ${className}`}>
      <p className="hueco-anuncio-etiqueta">Publicidad</p>
      <ins
        className="adsbygoogle"
        data-ad-client={ID_ADSENSE}
        data-ad-slot={bloque}
        data-full-width-responsive="false"
      />
      <EmpujarAnuncio />
    </aside>
  );
}
