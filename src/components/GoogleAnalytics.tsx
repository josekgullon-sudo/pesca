import Script from "next/script";
import { ID_GA4 } from "@/lib/google-analytics";

/**
 * La etiqueta oficial de Google Analytics 4 (gtag.js).
 *
 * Va en el layout raíz, así que se carga en todas las páginas. Se usa
 * `afterInteractive`: medir una visita nunca puede retrasar que se vea la
 * página.
 *
 * Sin `GA_MEASUREMENT_ID` configurado no se pinta nada.
 */
export function GoogleAnalytics() {
  if (!ID_GA4) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${ID_GA4}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ID_GA4}');`}
      </Script>
    </>
  );
}
