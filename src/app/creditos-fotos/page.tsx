import type { Metadata } from "next";
import Link from "next/link";
import { metadatosDePagina } from "@/lib/marca";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...metadatosDePagina({
    titulo: "Créditos de las fotografías",
    descripcion:
      "Autoría y licencia de cada fotografía de la guía. Casi todas vienen de Wikimedia Commons con licencia libre.",
    ruta: "/creditos-fotos",
  }),
  // Es una página de servicio: se enlaza desde el pie para cumplir con la
  // atribución, pero no tiene por qué competir en Google.
  robots: { index: false, follow: true },
};

type Foto = {
  nombre: string;
  ruta: string;
  imagenUrl: string | null;
  imagenAutor: string | null;
  imagenLicencia: string | null;
  imagenFuente: string | null;
};

const CAMPOS = {
  imagenUrl: true,
  imagenAutor: true,
  imagenLicencia: true,
  imagenFuente: true,
} as const;

/**
 * Créditos de todas las fotos.
 *
 * Las de Commons son Creative Commons y obligan a atribuir. En las fichas el
 * crédito va debajo de la foto, pero en las tarjetas de los listados no hay
 * sitio para él sin ensuciarlas: esta página es donde queda todo completo.
 */
export default async function CreditosFotos() {
  const conFoto = { imagenUrl: { not: null } };
  const [provincias, sitios, especies, articulos, aparejos] = await Promise.all([
    prisma.provincia.findMany({
      where: { ...conFoto, publicada: true },
      orderBy: { nombre: "asc" },
      select: { slug: true, nombre: true, ...CAMPOS },
    }),
    prisma.sitio.findMany({
      where: { ...conFoto, provincia: { publicada: true } },
      orderBy: { nombre: "asc" },
      select: { slug: true, nombre: true, provincia: { select: { slug: true } }, ...CAMPOS },
    }),
    prisma.especie.findMany({
      where: conFoto,
      orderBy: { nombreComun: "asc" },
      select: { slug: true, nombreComun: true, ...CAMPOS },
    }),
    prisma.articulo.findMany({
      where: { ...conFoto, publicada: true },
      orderBy: { titulo: "asc" },
      select: { slug: true, titulo: true, ...CAMPOS },
    }),
    prisma.aparejo.findMany({
      where: conFoto,
      orderBy: { nombre: "asc" },
      select: { slug: true, nombre: true, ...CAMPOS },
    }),
  ]);

  const grupos: { titulo: string; fotos: Foto[] }[] = [
    {
      titulo: "Provincias",
      fotos: provincias.map((p) => ({ ...p, ruta: `/${p.slug}` })),
    },
    {
      titulo: "Embalses y ríos",
      fotos: sitios.map((s) => ({ ...s, ruta: `/${s.provincia.slug}/${s.slug}` })),
    },
    {
      titulo: "Especies",
      fotos: especies.map((e) => ({ ...e, nombre: e.nombreComun, ruta: `/especies/${e.slug}` })),
    },
    {
      titulo: "Artículos",
      fotos: articulos.map((a) => ({ ...a, nombre: a.titulo, ruta: `/blog/${a.slug}` })),
    },
    {
      titulo: "Aparejos y cebos",
      fotos: aparejos.map((a) => ({ ...a, ruta: `/aparejos/${a.slug}` })),
    },
  ].filter((g) => g.fotos.length > 0);

  return (
    <div className="contenedor max-w-3xl py-10">
      <h1 className="titulo-pagina font-bold">Créditos de las fotografías</h1>
      <p className="mt-3 text-lg leading-relaxed text-texto-suave">
        Las fotos de la guía son reales y casi todas vienen de{" "}
        <a
          href="https://commons.wikimedia.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          Wikimedia Commons
        </a>
        , y algunas de Flickr, siempre con licencias libres (Creative Commons
        o dominio público) que permiten usarlas citando a su autor. Gracias a
        quienes las hicieron y las compartieron.
      </p>

      {grupos.map((g) => (
        <section key={g.titulo} className="mt-10">
          <h2 className="titulo-seccion font-bold">{g.titulo}</h2>
          <ul className="mt-4 divide-y divide-borde">
            {g.fotos.map((f) => (
              <li key={f.ruta} className="flex gap-4 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={f.imagenUrl ?? ""}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={96}
                  height={64}
                  className="h-16 w-24 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 text-sm">
                  <Link href={f.ruta} className="font-semibold hover:text-acento">
                    {f.nombre}
                  </Link>
                  <p className="mt-0.5 text-texto-suave">
                    {f.imagenAutor ?? "Autor no indicado"}
                    {f.imagenLicencia && ` · ${f.imagenLicencia}`}
                    {f.imagenFuente && (
                      <>
                        {"\u00a0· "}
                        <a
                          href={f.imagenFuente}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline underline-offset-2"
                        >
                          Original ↗
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
