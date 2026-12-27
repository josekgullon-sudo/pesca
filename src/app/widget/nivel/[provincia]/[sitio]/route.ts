import { urlAbsoluta } from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { htmlWidget } from "@/lib/widget";

export const dynamic = "force-dynamic";

/**
 * /widget/nivel/sevilla/jose-toran → tarjeta HTML para un <iframe>.
 * `?tema=oscuro` para webs con fondo oscuro. Ver src/lib/widget.ts.
 */
export async function GET(
  peticion: Request,
  { params }: { params: Promise<{ provincia: string; sitio: string }> },
) {
  const { provincia, sitio } = await params;
  const s = await prisma.sitio.findFirst({
    where: { slug: sitio, provincia: { slug: provincia, publicada: true } },
    select: {
      nombre: true,
      municipio: true,
      tipo: true,
      nivelPorcentaje: true,
      nivelFecha: true,
      nivelMedianaHistorica: true,
      esAreaDelimitadaEEI: true,
      eeiComprobado: true,
      provincia: { select: { nombre: true } },
    },
  });

  const cabecerasComunes = {
    "X-Robots-Tag": "noindex, follow",
    // Se puede insertar en cualquier web: es justo para lo que existe.
    "Content-Security-Policy": "frame-ancestors *; default-src 'none'; style-src 'unsafe-inline'",
  };

  if (!s) {
    return new Response("No encontrado", { status: 404, headers: cabecerasComunes });
  }

  const tema = new URL(peticion.url).searchParams.get("tema") === "oscuro" ? "oscuro" : "claro";
  const html = htmlWidget({
    nombre: s.nombre,
    municipio: s.municipio,
    provincia: s.provincia.nombre,
    urlFicha: urlAbsoluta(`/${provincia}/${sitio}`),
    tipo: s.tipo,
    nivelPorcentaje: s.nivelPorcentaje,
    nivelFecha: s.nivelFecha,
    nivelMedianaHistorica: s.nivelMedianaHistorica,
    esAreaDelimitadaEEI: s.esAreaDelimitadaEEI,
    eeiComprobado: s.eeiComprobado,
    tema,
  });

  return new Response(html, {
    headers: {
      ...cabecerasComunes,
      "Content-Type": "text/html; charset=utf-8",
      // El nivel es semanal: una hora de caché sobra.
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
