import { NOINDEX_FOLLOW, RANKING_PROVINCIAL_INDEXABLE } from "@/lib/indexacion";
import type { Metadata } from "next";
import { Ranking } from "@/components/Ranking";
import { metadatosDePagina } from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { cargarProvincia } from "@/lib/provincias";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ provincia: string }>;
}): Promise<Metadata> {
  const { provincia } = await params;
  const p = await prisma.provincia.findUnique({
    where: { slug: provincia },
    select: { nombre: true },
  });
  const nombre = p?.nombre ?? "la provincia";

  const meta = metadatosDePagina({
    titulo: [`Ranking de pesca de ${nombre}: las capturas más grandes`, `Ranking de pesca de ${nombre}`],
    descripcion: `Las piezas más grandes pescadas en ${nombre}, el récord de cada especie y quién va ganando.`,
    ruta: `/${provincia}/ranking`,
    imagen: `/${provincia}/opengraph-image`,
  });
  // Sin contenido propio todavía (ver lib/indexacion.ts): abierta, pero fuera de Google.
  return RANKING_PROVINCIAL_INDEXABLE ? meta : { ...meta, robots: NOINDEX_FOLLOW };
}

export default async function RankingProvincia({
  params,
}: {
  params: Promise<{ provincia: string }>;
}) {
  const { provincia: slug } = await params;
  const provincia = await cargarProvincia(slug);

  return (
    <Ranking
      ambito={{ provinciaId: provincia.id }}
      titulo={`Ranking de pesca de ${provincia.nombre}`}
      entradilla={`Las piezas más grandes pescadas en ${provincia.nombre}, el récord de cada especie y quién va ganando. Sale de lo que la gente apunta en el diario.`}
    />
  );
}
