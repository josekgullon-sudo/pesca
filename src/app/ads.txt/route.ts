import { lineaAdsTxt } from "@/lib/adsense";

export const dynamic = "force-dynamic";

/**
 * /ads.txt. Con ID de editor, la línea de Google. Sin él, 404 y no un fichero
 * vacío: un ads.txt vacío declara que nadie está autorizado a vender anuncios
 * aquí, y si se olvida al activar AdSense bloquea todos los ingresos. Un 404
 * solo dice «no hay fichero», que es la verdad.
 */
export function GET() {
  const linea = lineaAdsTxt();
  if (!linea) return new Response("Not found\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(`${linea}\n`, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
