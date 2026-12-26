import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { RUTAS_MIDDLEWARE } from "./auth.config";

/**
 * El middleware de Auth.js pone cookies (csrf y callback-url) en todo lo que
 * toca. Si vuelve a cubrir las páginas públicas, Googlebot recibe cookies en
 * cada rastreo. Esta prueba lo impide.
 */
const fuente = readFileSync(path.join(process.cwd(), "src", "middleware.ts"), "utf8");
const matcher = [...fuente.matchAll(/^\s+"(\/[^"]*)",?$/gm)].map((m) => m[1]);

/** Convierte un patrón de Next (`/admin/:path*`) en una expresión regular. */
function aRegex(patron: string) {
  const cuerpo = patron
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace("/:path*", "(?:/.*)?");
  return new RegExp(`^${cuerpo}$`);
}
const cubre = (ruta: string) => matcher.some((p) => aRegex(p).test(ruta));

describe("middleware", () => {
  it("el matcher de middleware.ts es el de RUTAS_MIDDLEWARE", () => {
    assert.deepEqual(matcher, [...RUTAS_MIDDLEWARE]);
  });

  it("no toca ninguna ruta pública", () => {
    for (const r of [
      "/",
      "/sevilla",
      "/cadiz/guadalcacin",
      "/blog",
      "/blog/licencia-de-pesca-andalucia",
      "/cerca-de",
      "/cerca-de/malaga",
      "/especies/black-bass",
      "/donde-pescar",
      "/robots.txt",
      "/sitemap.xml",
      "/media/sitios/guadalcacin-1a2b3c4d5e.webp",
      "/capturas",
      "/administracion-publica",
    ]) {
      assert.equal(cubre(r), false, r);
    }
  });

  it("sigue cubriendo las rutas privadas y de acceso", () => {
    for (const r of ["/admin", "/admin/articulos/nuevo", "/cuenta", "/capturas/nueva", "/entrar", "/registro"]) {
      assert.equal(cubre(r), true, r);
    }
  });
});
