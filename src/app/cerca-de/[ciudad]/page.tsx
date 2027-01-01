import { cercaDeIndexable, NOINDEX_FOLLOW } from "@/lib/indexacion";
import { atributosFoto } from "@/lib/imagenes-comun";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvisoCierre } from "@/components/AvisoCierre";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { HuecoAnuncio } from "@/components/HuecoAnuncio";
import { TarjetaSitio } from "@/components/TarjetaSitio";
import { AVISO_ABUNDANCIAS_ESTIMADAS } from "@/lib/avisos";
import { cierreDe } from "@/lib/cierres";
import {
  ciudadPorSlug,
  ciudadesVecinas,
  sitiosCercanos,
  type Ciudad,
} from "@/lib/ciudades";
import { metadatosDePagina, urlAbsoluta } from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { schemaMigas, type Schema } from "@/lib/schema";
import { formatearKm, formatearTiempo } from "@/lib/ubicacion";

export const dynamic = "force-dynamic";

/** Cuántos sitios se enseñan: los más cercanos, de la provincia que sean. */
const CUANTOS = 10;

/** Las que ni se buscan: no entran en «lo que más cae». */
const NO_SE_PUEDEN_BUSCAR = new Set(["prohibida", "invasora_no_pescable"]);

async function cercanosA(ciudad: Ciudad) {
  const sitios = await prisma.sitio.findMany({
    where: { provincia: { publicada: true } },
    select: {
      slug: true,
      nombre: true,
      tipo: true,
      municipio: true,
      dificultadAcceso: true,
      tiempoCocheMin: true,
      distanciaDesdeDosHermanasKm: true,
      tieneSombra: true,
      latitud: true,
      longitud: true,
      avisosSanitarios: true,
      esAreaDelimitadaEEI: true,
      eeiComprobado: true,
      nivelPorcentaje: true,
      nivelHm3: true,
      capacidadHm3: true,
      nivelFecha: true,
      nivelFuente: true,
      imagenUrl: true,
      imagenAutor: true,
      imagenLicencia: true,
      imagenFuente: true,
      provincia: { select: { slug: true, nombre: true } },
      especies: {
        select: {
          abundancia: true,
          especie: { select: { slug: true, nombreComun: true, estadoLegal: true } },
        },
      },
    },
  });
  return sitiosCercanos(ciudad, sitios, CUANTOS);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ ciudad: string }>;
}): Promise<Metadata> {
  const { ciudad: slug } = await params;
  const ciudad = ciudadPorSlug(slug);
  if (!ciudad) return { title: "Ciudad" };

  const cercanos = await cercanosA(ciudad);
  const primero = cercanos[0];
  const conFoto = cercanos.find((s) => s.imagenUrl);

  const meta = metadatosDePagina({
    titulo: [
      `Dónde pescar cerca de ${ciudad.nombre}: los embalses más cercanos`,
      `Dónde pescar cerca de ${ciudad.nombre}: embalses cercanos`,
      `Dónde pescar cerca de ${ciudad.nombre}`,
    ],
    descripcion: primero
      ? `Los ${cercanos.length} embalses y ríos más cercanos a ${ciudad.nombre}, por distancia —el primero, ${primero.nombre}, a unos ${Math.round(primero.distanciaKm)} km—, con lo que se pesca en cada uno y qué hacer con un black bass según la ley.`
      : `Dónde pescar cerca de ${ciudad.nombre}.`,
    ruta: `/cerca-de/${ciudad.slug}`,
    imagen: conFoto?.imagenUrl ?? null,
  });
  // Ver lib/indexacion.ts: las ciudades satélite van con noindex, follow.
  return cercaDeIndexable(ciudad.slug) ? meta : { ...meta, robots: NOINDEX_FOLLOW };
}

export default async function PaginaCiudad({
  params,
}: {
  params: Promise<{ ciudad: string }>;
}) {
  const { ciudad: slug } = await params;
  const ciudad = ciudadPorSlug(slug);
  if (!ciudad) notFound();

  const cercanos = await cercanosA(ciudad);
  const portada = cercanos.find((s) => s.imagenUrl);
  const enUnaHora = cercanos.filter((s) => s.tiempoMin <= 60).length;
  const cierres = cercanos
    .map((s) => ({ s, c: cierreDe(s.slug) }))
    .filter((x) => x.c !== undefined);

  // Qué especies hay en lo cercano y en cuántos sitios, de más a menos.
  const especies = new Map<string, { slug: string; nombre: string; sitios: number }>();
  for (const s of cercanos) {
    for (const e of s.especies) {
      if (NO_SE_PUEDEN_BUSCAR.has(e.especie.estadoLegal)) continue;
      const actual = especies.get(e.especie.slug);
      if (actual) actual.sitios += 1;
      else
        especies.set(e.especie.slug, {
          slug: e.especie.slug,
          nombre: e.especie.nombreComun,
          sitios: 1,
        });
    }
  }
  const especiesOrdenadas = [...especies.values()]
    .sort((a, b) => b.sitios - a.sitios || a.nombre.localeCompare(b.nombre, "es"))
    .slice(0, 8);

  const provinciasCercanas = [
    ...new Map(cercanos.map((s) => [s.provincia.slug, s.provincia])).values(),
  ];
  const vecinas = ciudadesVecinas(ciudad);

  const lista: Schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Dónde pescar cerca de ${ciudad.nombre}`,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: cercanos.length,
    itemListElement: cercanos.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.nombre,
      url: urlAbsoluta(`/${s.provincia.slug}/${s.slug}`),
    })),
  };

  return (
    <div className="contenedor space-y-8 py-6 md:py-12">
      <DatosEstructurados
        schema={[
          schemaMigas([
            { nombre: "Inicio", ruta: "/" },
            { nombre: "Cerca de tu ciudad", ruta: "/cerca-de" },
            { nombre: `Cerca de ${ciudad.nombre}`, ruta: `/cerca-de/${ciudad.slug}` },
          ]),
          lista,
        ]}
      />

      <nav aria-label="Migas de pan" className="flex flex-wrap items-center gap-x-2 text-sm">
        <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-texto-suave underline underline-offset-2">
          Inicio
        </Link>
        <span aria-hidden className="text-texto-suave">›</span>
        <Link href="/cerca-de" className="inline-flex min-h-11 items-center text-texto-suave underline underline-offset-2">
          Cerca de tu ciudad
        </Link>
      </nav>

      <header className="space-y-4">
        {portada?.imagenUrl && (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              {...atributosFoto(portada.imagenUrl, "(min-width: 1152px) 1152px, 100vw")}
              alt={`${portada.nombre}, el embalse con foto más cercano a ${ciudad.nombre}`}
              fetchPriority="high"
              decoding="async"
              width={1600}
              height={900}
              className="aspect-[16/9] w-full rounded-2xl object-cover sm:aspect-[21/8]"
            />
            <figcaption className="mt-2 text-xs text-texto-suave">
              {portada.nombre}
              {portada.imagenAutor && ` · Foto: ${portada.imagenAutor}`}
              {portada.imagenLicencia && ` · ${portada.imagenLicencia}`}
              {portada.imagenFuente && (
                <>
                  {"\u00a0· "}
                  <a
                    href={portada.imagenFuente}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    Wikimedia Commons ↗
                  </a>
                </>
              )}
            </figcaption>
          </figure>
        )}

        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-acento">
            {ciudad.nombreProvincia}{"\u00a0"}· Andalucía
          </p>
          <h1 className="titulo-pagina mt-1 font-bold">
            Dónde pescar cerca de {ciudad.nombre}
          </h1>
          <p className="mt-3 max-w-prose text-lg leading-relaxed text-texto-suave">
            {ciudad.intro}
          </p>
          <p className="mt-2">
            <Link
              href={`/${ciudad.provincia}`}
              className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-2"
            >
              Todos los sitios de pesca de agua dulce de {ciudad.nombreProvincia} →
            </Link>
          </p>
        </div>

        <ul aria-label="Resumen" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <li className="tarjeta p-3">
            <p className="text-2xl font-bold tabular-nums">{cercanos.length}</p>
            <p className="text-sm text-texto-suave">sitios más cercanos</p>
          </li>
          <li className="tarjeta p-3">
            <p className="text-2xl font-bold tabular-nums">{enUnaHora}</p>
            <p className="text-sm text-texto-suave">a una hora o menos</p>
          </li>
          <li className="tarjeta p-3">
            <p className="text-2xl font-bold tabular-nums">
              {cercanos[0] ? formatearKm(cercanos[0].distanciaKm) : "—"}
            </p>
            <p className="text-sm text-texto-suave">al más cercano, en línea recta</p>
          </li>
          <li className="tarjeta p-3">
            <p className="text-2xl font-bold tabular-nums">
              {cercanos.filter((s) => s.eeiComprobado && s.esAreaDelimitadaEEI).length}
            </p>
            <p className="text-sm text-texto-suave">en área delimitada de black bass</p>
          </li>
        </ul>
      </header>

      {cierres.map(({ s, c }) =>
        c ? (
          <AvisoCierre
            key={s.slug}
            cierre={c}
            nombre={s.nombre}
            enlace={`/${s.provincia.slug}/${s.slug}`}
          />
        ) : null,
      )}

      {/* Lo legal, de un vistazo y antes que las fotos: qué hacer con un black
          bass en cada uno. Sale del campo comprobado de cada ficha; aquí no se
          deduce nada. */}
      <section aria-labelledby="ley-cerca" className="overflow-hidden rounded-2xl border border-borde bg-fondo-elevado">
        <div className="border-b border-borde bg-ambar-fondo px-4 py-3 text-ambar-texto sm:px-5">
          <h2 id="ley-cerca" className="text-xl font-semibold leading-tight">
            Qué hacer con un black bass en cada uno
          </h2>
          <p className="mt-1 text-sm">
            Del más cercano al más lejano. El lucio, la carpa y la trucha
            arcoíris van en la ficha de cada sitio.
          </p>
        </div>
        <ol className="divide-y divide-borde">
          {cercanos.map((s) => {
            const cierre = cierreDe(s.slug);
            return (
              <li key={s.slug}>
                <Link
                  href={`/${s.provincia.slug}/${s.slug}#que-hacer`}
                  className="flex min-h-touch flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 hover:bg-chip-fondo sm:px-5"
                >
                  <span className="min-w-0">
                    <span className="block font-semibold leading-tight">{s.nombre}</span>
                    <span className="block text-sm tabular-nums text-texto-suave">
                      {formatearKm(s.distanciaKm)} en línea recta · aprox.{" "}
                      {formatearTiempo(s.tiempoMin)} · {s.provincia.nombre}
                    </span>
                  </span>
                  {cierre ? (
                    <span className="rounded-lg bg-rojo-fondo px-2.5 py-1 text-sm font-bold text-rojo-texto">
                      ⛔ {cierre.etiqueta}
                    </span>
                  ) : !s.eeiComprobado ? (
                    <span className="rounded-lg bg-chip-fondo px-2.5 py-1 text-sm font-bold text-chip-texto">
                      Sin comprobar
                    </span>
                  ) : s.esAreaDelimitadaEEI ? (
                    <span className="rounded-lg bg-verde-fondo px-2.5 py-1 text-sm font-bold text-verde-texto">
                      Área delimitada: se devuelve*
                    </span>
                  ) : (
                    <span className="rounded-lg bg-rojo-fondo px-2.5 py-1 text-sm font-bold text-rojo-texto">
                      Fuera de área: se sacrifica
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="border-t border-borde px-4 py-3 text-sm leading-relaxed text-texto-suave sm:px-5">
          * Dentro del área delimitada el black bass se puede devolver al agua,
          pero algunas aguas tienen condiciones propias —refugios de pesca,
          tramos autorizados por mejillón cebra—: están en cada ficha. Las
          distancias son en línea recta desde el centro de {ciudad.nombre} y el
          tiempo en coche es una estimación, no una ruta.
        </p>
      </section>

      <section aria-labelledby="consejo" className="tarjeta p-4 sm:p-5">
        <h2 id="consejo" className="text-lg font-bold">
          Antes de salir desde {ciudad.nombre}
        </h2>
        <p className="mt-2 max-w-prose leading-relaxed">{ciudad.consejo}</p>
      </section>

      {especiesOrdenadas.length > 0 && (
        <section aria-labelledby="especies-cerca">
          <h2 id="especies-cerca" className="titulo-seccion font-bold">
            Qué se pesca cerca de {ciudad.nombre}
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {especiesOrdenadas.map((e) => (
              <li key={e.slug}>
                <Link
                  href={`/especies/${e.slug}`}
                  className="inline-flex min-h-touch items-center gap-2 rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                >
                  {e.nombre}
                  <span className="text-sm font-normal tabular-nums text-texto-suave">
                    en {e.sitios} {e.sitios === 1 ? "sitio" : "sitios"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="sitios-cerca">
        <h2 id="sitios-cerca" className="titulo-seccion mb-5 font-bold">
          Los {cercanos.length} más cercanos
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cercanos.map((s) => (
            <TarjetaSitio
              key={s.slug}
              sitio={{ ...s, distanciaUsuarioKm: s.distanciaKm }}
              provincia={s.provincia.slug}
              nombreProvincia={s.provincia.nombre}
            />
          ))}
        </ul>
        <details className="mt-6">
          <summary className="cursor-pointer text-sm font-semibold text-texto-suave">
            De dónde salen las abundancias
          </summary>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-texto-suave">
            {AVISO_ABUNDANCIAS_ESTIMADAS}
          </p>
        </details>
      </section>

      <HuecoAnuncio lugar="listado" />

      <section aria-labelledby="mas" className="grid gap-6 md:grid-cols-2">
        <div>
          <h2 id="mas" className="text-lg font-bold">Guías de provincia</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {provinciasCercanas.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/${p.slug}`}
                  className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                >
                  Pescar en {p.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-bold">Otras ciudades cerca</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {vecinas.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/cerca-de/${c.slug}`}
                  className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                >
                  Cerca de {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
