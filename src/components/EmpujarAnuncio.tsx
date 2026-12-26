"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/** Pide a AdSense que rellene el `<ins>` de al lado. Una vez por hueco. */
export function EmpujarAnuncio() {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Si el script de AdSense no ha cargado (bloqueador, sin red), el hueco
      // se queda con su altura reservada y nada más.
    }
  }, []);
  return null;
}
