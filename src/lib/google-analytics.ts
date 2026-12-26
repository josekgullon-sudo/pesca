/**
 * Google Analytics 4.
 *
 * El identificador de medición (G-XXXXXXXXXX) se lee del entorno al arrancar,
 * no al compilar, igual que `UMAMI_URL` o `ADSENSE_ID`: así cambiarlo o
 * apagarlo no obliga a reconstruir la imagen, basta con recrear el contenedor.
 * Por eso la variable NO lleva el prefijo NEXT_PUBLIC_, que Next incrusta en
 * el momento del build (y el `.env` ni siquiera entra en la imagen, ver
 * `.dockerignore`). Se acepta también `NEXT_PUBLIC_GA_MEASUREMENT_ID` por si
 * alguien la define con ese nombre, leyéndola de forma que no se incruste.
 *
 * Sin identificador no se envía nada al navegador, que es lo normal en
 * desarrollo: así nadie mete visitas falsas en las estadísticas de verdad.
 */

const FORMATO_ID = /^G-[A-Z0-9]{4,20}$/;

export function idMedicionGA4(
  entorno: Record<string, string | undefined>,
): string | null {
  const candidatos = [
    entorno["GA_MEASUREMENT_ID"],
    entorno["NEXT_PUBLIC_GA_MEASUREMENT_ID"],
  ];
  for (const bruto of candidatos) {
    const id = (bruto ?? "").trim().toUpperCase();
    // Solo se acepta el formato de GA4: el valor acaba dentro de un <script>,
    // así que cualquier otra cosa se descarta en vez de escribirla ahí.
    if (FORMATO_ID.test(id)) return id;
  }
  return null;
}

export const ID_GA4: string | null = idMedicionGA4(process.env);

/** Si hay GA4, el aviso legal tiene que contarlo: usa cookies y envía datos a Google. */
export const HAY_GA4 = ID_GA4 !== null;
