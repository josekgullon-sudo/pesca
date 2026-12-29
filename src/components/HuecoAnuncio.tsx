import { bloqueDe, CLIENTE_ADSENSE, type LugarAnuncio } from "@/lib/adsense";
import { EmpujarAnuncio } from "./EmpujarAnuncio";

/**
 * Un hueco de anuncio manual de AdSense con su altura reservada (CLS = 0).
 *
 *  - **Sin cajas vacías.** Sin ID de editor o sin ID de bloque para este
 *    lugar no se pinta nada: ni marco, ni altura, ni «Publicidad».
 *  - **El consentimiento no se mira aquí**: lo gestiona el CMP de Google, y
 *    AdSense sirve personalizado, no personalizado o limitado según lo que
 *    haya decidido el visitante.
 *  - **Lejos de botones y de la normativa.** Siempre debajo de los datos clave
 *    de la ficha, entre secciones de lectura.
 */
export type { LugarAnuncio };

export function HuecoAnuncio({ lugar, className = "" }: { lugar: LugarAnuncio; className?: string }) {
  if (!CLIENTE_ADSENSE) return null;
  const bloque = bloqueDe(lugar);
  if (!bloque) return null;

  return (
    <aside aria-label="Publicidad" className={`hueco-anuncio ${className}`}>
      <p className="hueco-anuncio-etiqueta">Publicidad</p>
      <ins
        className="adsbygoogle"
        data-ad-client={CLIENTE_ADSENSE}
        data-ad-slot={bloque}
        data-full-width-responsive="false"
      />
      <EmpujarAnuncio />
    </aside>
  );
}
