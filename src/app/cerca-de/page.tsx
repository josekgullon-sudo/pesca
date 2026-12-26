import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { CIUDADES, sitiosCercanos } from "@/lib/ciudades";
import { metadatosDePagina } from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { schemaMigas } from "@/lib/schema";
import { formatearKm } from "@/lib/ubicacion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Dónde pescar cerca de tu ciudad en Andalucía",
  descripcion:
    "Los embalses y ríos más cercanos a Málaga, Granada, Almería, Jerez, " +
    "Marbella, Algeciras, Antequera, Ronda, Dos Hermanas, Úbeda, Linares, " +
    "Écija y Lucena, ordenados por distancia y con qué hacer con cada pez.",
  ruta: "/cerca-de",
});

export default async function PaginaCiudades() {
  const sitios = await prisma.sitio.findMany({
    where: { provincia: { publicada: true } },
    select: {
      slug: true,
      nombre: true,
      latitud: true,
      longitud: true,
      provincia: { select: { slug: true } },
    },
  });

  // Agrupadas por la provincia de la ciudad, en el orden en que aparecen.
  const grupos = new Map<string, typeof CIUDADES>();
  for (const c of CIUDADES) {
    grupos.set(c.nombreProvincia, [...(grupos.get(c.nombreProvincia) ?? []), c]);
  }

  return (
    <div className="contenedor space-y-8 py-6 md:py-12">
      <DatosEstructurados
        schema={schemaMigas([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Cerca de tu ciudad", ruta: "/cerca-de" },
        ])}
      />
      <nav aria-label="Migas de pan" className="text-sm">
        <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-texto-suave underline underline-offset-2">
          Inicio
        </Link>
      </nav>

      <header>
        <h1 className="titulo-pagina font-bold">Dónde pescar cerca de tu ciudad</h1>
        <p className="mt-3 max-w-prose text-lg leading-relaxed text-texto-suave">
          Los embalses y ríos que le pillan más cerca a cada ciudad, sean de la
          provincia que sean, ordenados por distancia y con lo que dice la ley
          de cada uno. Si tu ciudad no está, la{" "}
          <Link href="/donde-pescar" className="font-semibold text-acento underline underline-offset-2">
            lista completa
          </Link>{" "}
          se ordena por cercanía con tu código postal.
        </p>
      </header>

      {[...grupos.entries()].map(([provincia, ciudades]) => (
        <section key={provincia} aria-labelledby={`p-${provincia}`}>
          <h2 id={`p-${provincia}`} className="titulo-seccion mb-4 font-bold">
            {provincia}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ciudades.map((c) => {
              const [primero] = sitiosCercanos(c, sitios, 1);
              return (
                <li key={c.slug}>
                  <Link
                    href={`/cerca-de/${c.slug}`}
                    className="tarjeta tarjeta-enlace flex min-h-touch flex-col p-4"
                  >
                    <span className="text-lg font-bold leading-tight">
                      Cerca de {c.nombre}
                    </span>
                    {primero && (
                      <span className="mt-1 text-sm tabular-nums text-texto-suave">
                        El más cercano: {primero.nombre}, a{" "}
                        {formatearKm(primero.distanciaKm)}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
