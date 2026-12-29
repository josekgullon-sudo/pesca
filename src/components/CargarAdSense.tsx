"use client";

import { useEffect } from "react";

/**
 * Carga adsbygoogle.js (con el CMP de Google, que viene dentro) DESPUÉS de que
 * React haya hidratado la página, y sin competir con ella.
 *
 * Por qué no va como <script> en el HTML: AdSense mete sus propios <script>
 * en el <head> en cuanto se ejecuta; si eso pasa antes de que React hidrate,
 * el árbol ya no coincide con el del servidor (error #418) y React repinta la
 * página entera en el cliente. Medido en producción el 29/12/2026: 7 de 8
 * cargas con error con el script en el HTML, y además Lighthouse móvil de la
 * portada bajaba de 90-96 a 57-86 por el JavaScript de anuncios en la carga.
 *
 * Se carga a la primera interacción (toque, scroll, tecla) o, si no la hay,
 * 3 s después del evento load. La verificación del sitio no depende de esto:
 * va por la meta google-adsense-account y por /ads.txt.
 */
export function CargarAdSense({ src }: { src: string }) {
  useEffect(() => {
    if (!src || document.querySelector('script[data-mdp-adsense]')) return;
    let hecho = false;
    let temporizador: number | undefined;
    const eventos = ["pointerdown", "touchstart", "scroll", "keydown"] as const;

    const cargar = () => {
      if (hecho) return;
      hecho = true;
      quitar();
      const s = document.createElement("script");
      s.async = true;
      s.src = src;
      s.crossOrigin = "anonymous";
      s.setAttribute("data-mdp-adsense", "");
      document.head.appendChild(s);
    };
    const quitar = () => {
      for (const e of eventos) window.removeEventListener(e, cargar);
      window.removeEventListener("load", programar);
      if (temporizador) window.clearTimeout(temporizador);
    };
    const programar = () => {
      temporizador = window.setTimeout(cargar, 3000);
    };

    for (const e of eventos) window.addEventListener(e, cargar, { once: true, passive: true });
    if (document.readyState === "complete") programar();
    else window.addEventListener("load", programar, { once: true });
    return quitar;
  }, [src]);

  return null;
}
