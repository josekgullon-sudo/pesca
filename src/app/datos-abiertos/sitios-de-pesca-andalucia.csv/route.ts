import { csvDatosAbiertos } from "@/lib/datos-abiertos";
import { cargarFilasDatosAbiertos } from "@/lib/datos-abiertos-servidor";

export const dynamic = "force-dynamic";

/**
 * Descarga del conjunto de datos (CC BY 4.0). Sin cookies ni seguimiento:
 * es un fichero, y así lo puede cachear nginx como cualquier página pública.
 */
export async function GET() {
  const { filas } = await cargarFilasDatosAbiertos();
  return new Response(csvDatosAbiertos(filas), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'inline; filename="sitios-de-pesca-andalucia.csv"',
      "Cache-Control": "public, max-age=3600",
      Link: '<https://creativecommons.org/licenses/by/4.0/>; rel="license"',
    },
  });
}
