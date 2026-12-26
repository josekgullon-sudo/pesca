
import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { DirectorioAlojamientos } from "@/components/DirectorioAlojamientos";
import { ALOJAMIENTOS, distanciaKm, provinciasCon } from "@/lib/directorio";
import { metadatosDePagina } from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { schemaMigas } from "@/lib/schema";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return metadatosDePagina({
    titulo: "Alojamientos y campings de pesca en Andalucía",
    descripcion:
      "Campings, casas y hoteles rurales cerca de los embalses de pesca de Andalucía, " +
      "con los que están a pie de embalse, servicios y cómo llegar.",
    ruta: "/alojamientos",
  });
}

export default async function PaginaAlojamientos() {
  const sitios = await prisma.sitio.findMany({
    where: { provincia: { publicada: true } },
    select: { slug: true, nombre: true, latitud: true, longitud: true, provincia: { select: { slug: true } } },
  });
  const porSlug = new Map(sitios.map((s) => [s.slug, s]));

  const alojamientos = ALOJAMIENTOS.map((a) => ({
    slug: a.slug,
    nombre: a.nombre,
    tipo: a.tipo,
    provincia: a.provincia,
    municipio: a.municipio,
    direccion: a.direccion,
    lat: a.lat,
    lng: a.lng,
    web: a.web,
    aPieDeAgua: a.aPieDeAgua,
    servicios: a.servicios,
    descripcion: a.descripcion,
    sitios: a.sitiosCercanos.flatMap((slug) => {
      const s = porSlug.get(slug);
      if (!s) return [];
      return [{ slug: s.slug, nombre: s.nombre, provincia: s.provincia.slug, distanciaKm: distanciaKm(a, { lat: s.latitud, lng: s.longitud }) }];
    }),
  })).sort(
    (a, b) =>
      Number(b.aPieDeAgua) - Number(a.aPieDeAgua) ||
      nombreProv(a.provincia).localeCompare(nombreProv(b.provincia), "es") ||
      a.nombre.localeCompare(b.nombre, "es"),
  );
  const pie = ALOJAMIENTOS.filter((a) => a.aPieDeAgua).length;

  return (
    <div className="contenedor py-8 md:py-12">
      <DatosEstructurados
        schema={schemaMigas([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Alojamientos y campings", ruta: "/alojamientos" },
        ])}
      />
      <nav aria-label="Migas de pan" className="text-sm">
        <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-texto-suave underline underline-offset-2">
          Inicio
        </Link>
      </nav>

      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titulo-pagina font-bold">Alojamientos y campings de pesca en Andalucía</h1>
          <p className="mt-2 max-w-prose text-lg text-texto-suave">
            <span className="tabular-nums">{ALOJAMIENTOS.length}</span> campings y alojamientos cerca de los embalses de la
            guía, <span className="tabular-nums">{pie}</span> de ellos a pie de embalse.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/mapa?capa=alojamientos"
            className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
          >
            Verlos en el mapa
          </Link>
          <Link
            href="/tiendas"
            className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
          >
            Tiendas de pesca
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <DirectorioAlojamientos alojamientos={alojamientos} provincias={provinciasCon(ALOJAMIENTOS)} />
      </div>

      <p className="mt-8 max-w-prose text-sm leading-relaxed text-texto-suave">
        Las distancias a cada embalse son en línea recta desde el alojamiento. Antes de ir, confirma
        disponibilidad y condiciones directamente con el alojamiento.
      </p>
    </div>
  );
}

function nombreProv(slug: string) {
  return provinciasCon(ALOJAMIENTOS).find((p) => p.slug === slug)?.nombre ?? slug;
}
