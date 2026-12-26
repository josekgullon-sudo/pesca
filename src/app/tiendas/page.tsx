import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { DirectorioTiendas } from "@/components/DirectorioTiendas";
import { TIENDAS, nombreProvincia, provinciasCon } from "@/lib/directorio";
import { metadatosDePagina } from "@/lib/marca";
import { schemaMigas } from "@/lib/schema";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return metadatosDePagina({
    titulo: "Tiendas de pesca en Andalucía",
    descripcion:
      "Tiendas de pesca en las ocho provincias de Andalucía: dirección, especialidades, " +
      "cómo llegar y web, junto al mapa de embalses y ríos.",
    ruta: "/tiendas",
  });
}

export default function PaginaTiendas() {
  const tiendas = TIENDAS.map((t) => ({
    slug: t.slug,
    nombre: t.nombre,
    provincia: t.provincia,
    municipio: t.municipio,
    direccion: t.direccion,
    lat: t.lat,
    lng: t.lng,
    web: t.web,
    especialidades: t.especialidades,
    descripcion: t.descripcion,
  })).sort(
    (a, b) =>
      nombreProvincia(a.provincia).localeCompare(nombreProvincia(b.provincia), "es") ||
      a.nombre.localeCompare(b.nombre, "es"),
  );

  return (
    <div className="contenedor py-8 md:py-12">
      <DatosEstructurados
        schema={schemaMigas([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Tiendas de pesca", ruta: "/tiendas" },
        ])}
      />
      <nav aria-label="Migas de pan" className="text-sm">
        <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-texto-suave underline underline-offset-2">
          Inicio
        </Link>
      </nav>

      <div className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="titulo-pagina font-bold">Tiendas de pesca en Andalucía</h1>
          <p className="mt-2 max-w-prose text-lg text-texto-suave">
            <span className="tabular-nums">{TIENDAS.length}</span> tiendas de pesca en las{" "}
            <span className="tabular-nums">{provinciasCon(TIENDAS).length}</span> provincias andaluzas, con su dirección y
            especialidades.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/mapa?capa=tiendas"
            className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
          >
            Verlas en el mapa
          </Link>
          <Link
            href="/alojamientos"
            className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
          >
            Alojamientos y campings
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <DirectorioTiendas tiendas={tiendas} provincias={provinciasCon(TIENDAS)} />
      </div>
    </div>
  );
}
