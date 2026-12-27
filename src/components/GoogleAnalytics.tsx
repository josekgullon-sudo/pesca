import Script from "next/script";
import { ID_GA4 } from "@/lib/google-analytics";
import { scriptCargaGA4 } from "@/lib/ga4-pruebas";

/**
 * La etiqueta oficial de Google Analytics 4 (gtag.js).
 *
 * Va en el layout raíz, así que se carga en todas las páginas, para todos los
 * visitantes. Se usa `afterInteractive`: medir una visita nunca puede retrasar
 * que se vea la página.
 *
 * Lo único que se deja fuera son NUESTRAS pruebas automáticas (Lighthouse,
 * Playwright, capturas del iPhone emulado): llenaban GA4 de sesiones falsas
 * —149 de 165 una semana de diciembre— y no dejaban ver a los visitantes de
 * verdad. Ver `src/lib/ga4-pruebas.ts` para el criterio exacto. A un visitante
 * real no le afecta nada: no hay banner, ni cookie nuestra, ni cambio de ID.
 *
 * gtag.js se inyecta desde el script en vez de con un <Script src>, para que
 * Next no añada un `<link rel="preload">` que compite con la foto de portada.
 *
 * Sin `GA_MEASUREMENT_ID` configurado no se pinta nada.
 */
export function GoogleAnalytics() {
  if (!ID_GA4) return null;

  return (
    <Script id="ga4-init" strategy="afterInteractive">
      {scriptCargaGA4(ID_GA4)}
    </Script>
  );
}
