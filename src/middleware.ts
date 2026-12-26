import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export const { auth: middleware } = NextAuth(authConfig);

/**
 * Solo las rutas que piden sesión (o la gestionan) pasan por el middleware.
 *
 * Antes pasaba todo menos los assets, y eso tenía un coste que no se veía:
 * Auth.js respondía a CADA página pública —portada, provincias, fichas, blog,
 * robots.txt, sitemap.xml, fotos de /media— con dos `Set-Cookie` (csrf y
 * callback-url). Googlebot recibía cookies en cada rastreo y ninguna caché
 * intermedia podía guardar esas respuestas.
 *
 * Lo público no necesita el middleware: quién ve qué se decide igual en el
 * servidor. El layout de /admin y las acciones de servidor comprueban la
 * sesión por su cuenta, y la cabecera lee la cookie con `auth()` sin pasar
 * por aquí.
 *
 * La lista vive en `RUTAS_MIDDLEWARE` (auth.config.ts) para poder probarla;
 * Next exige que `matcher` sea un literal, así que se repite aquí y una
 * prueba comprueba que las dos coinciden.
 */
export const config = {
  matcher: [
    "/admin/:path*",
    "/cuenta/:path*",
    "/capturas/nueva",
    "/entrar",
    "/registro",
  ],
};
