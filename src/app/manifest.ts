import type { MetadataRoute } from "next";
import { DESCRIPCION, NOMBRE } from "@/lib/marca";

/**
 * El manifiesto de la aplicación web: nombre e iconos cuando alguien añade la
 * web a la pantalla de inicio. Los iconos son el logotipo «Pin + pez» sobre el
 * verde bosque de la marca.
 *
 * Next.js lo sirve en /manifest.webmanifest y añade solo el
 * <link rel="manifest"> en todas las páginas.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NOMBRE,
    short_name: "Mapa de Pesca",
    description: DESCRIPCION,
    start_url: "/",
    lang: "es",
    display: "standalone",
    theme_color: "#0b1710",
    background_color: "#0b1710",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
