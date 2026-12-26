import type { Metadata } from "next";
import Link from "next/link";
import { FiltrosSitios } from "@/components/FiltrosSitios";
import { MapaCapas } from "@/components/MapaCapas";
import { ALOJAMIENTOS, TIENDAS, distanciaKm as distanciaDirectorio } from "@/lib/directorio";
import { SelectorUbicacion } from "@/components/SelectorUbicacion";
import { AVISO_COORDENADAS_APROXIMADAS } from "@/lib/avisos";
import {
  construirWhere,
  leerFiltros,
  urlConFiltros,
  type ParamsBusqueda,
} from "@/lib/filtros-sitios";
import { metadatosDePagina } from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { distanciaKm, tiempoEnCocheAprox } from "@/lib/ubicacion";
import { ubicacionActual } from "@/lib/ubicacion-servidor";

/**
 * El mapa de todo lo publicado. El hermano de `/donde-pescar`, y por el mismo
 * motivo: con dos provincias, «Mapa» del menú acababa en la portada.
 */

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return metadatosDePagina({
    titulo: "Mapa de pesca: embalses y ríos",
    descripcion:
      "Dónde están los embalses, ríos y canales de la guía, con los " +
      "alojamientos, campings y tiendas de pesca cercanos.",
    ruta: "/mapa",
  });
}

export default async function PaginaMapaGeneral({
  searchParams,
}: {
  searchParams: Promise<ParamsBusqueda & { capa?: string }>;
}) {
  const parametros = await searchParams;
  const filtros = leerFiltros(parametros);
  const capaInicial = typeof parametros.capa === "string" ? parametros.capa : undefined;
  const ubicacion = await ubicacionActual();
  // Sin ubicación del visitante no hay desde dónde medir «a cuánto en coche»:
  // el filtro se ignora en vez de medir desde un punto fijo.
  if (!ubicacion) filtros.tiempo = undefined;

  const [publicadas, sitios, especies, todosLosSitios] = await Promise.all([
    prisma.provincia.findMany({
      where: { publicada: true },
      orderBy: { nombre: "asc" },
      select: { slug: true, nombre: true },
    }),
    prisma.sitio.findMany({
      // Solo lo publicado. Los borradores los ve un administrador entrando en
      // la provincia, que es donde sale el aviso de que aún no está
      // terminada; aquí se colarían mezclados con lo bueno y sin distinguirse.
      where: construirWhere(filtros, {
        tiempoAparte: Boolean(ubicacion),
        soloPublicadas: true,
      }),
      // Sin ubicación, orden alfabético por provincia y nombre: ordenar por
      // minutos desde un punto fijo favorecía siempre lo cercano a Sevilla.
      orderBy: [{ provincia: { nombre: "asc" } }, { nombre: "asc" }],
      select: {
        slug: true,
        nombre: true,
        tipo: true,
        municipio: true,
        tiempoCocheMin: true,
        latitud: true,
        longitud: true,
        avisosSanitarios: true,
        provincia: { select: { slug: true } },
      },
    }),
    prisma.especie.findMany({
      where: { sitios: { some: { sitio: { provincia: { publicada: true } } } } },
      orderBy: { nombreComun: "asc" },
      select: { slug: true, nombreComun: true },
    }),
    // Para enlazar cada alojamiento con sus embalses, aunque los filtros del
    // mapa estén ocultando alguno.
    prisma.sitio.findMany({
      where: { provincia: { publicada: true } },
      select: {
        slug: true,
        nombre: true,
        latitud: true,
        longitud: true,
        provincia: { select: { slug: true } },
      },
    }),
  ]);

  const porSlug = new Map(todosLosSitios.map((s) => [s.slug, s]));
  const alojamientosMapa = ALOJAMIENTOS.map((a) => ({
    slug: a.slug,
    nombre: a.nombre,
    tipo: a.tipo,
    provincia: a.provincia,
    municipio: a.municipio,
    lat: a.lat,
    lng: a.lng,
    web: a.web,
    aPieDeAgua: a.aPieDeAgua,
    servicios: a.servicios,
    sitios: a.sitiosCercanos.flatMap((slug) => {
      const s = porSlug.get(slug);
      if (!s) return [];
      return [
        {
          slug: s.slug,
          nombre: s.nombre,
          provincia: s.provincia.slug,
          distanciaKm: distanciaDirectorio(a, { lat: s.latitud, lng: s.longitud }),
        },
      ];
    }),
  }));
  const tiendasMapa = TIENDAS.map((t) => ({
    slug: t.slug,
    nombre: t.nombre,
    provincia: t.provincia,
    municipio: t.municipio,
    direccion: t.direccion,
    lat: t.lat,
    lng: t.lng,
    web: t.web,
    especialidades: t.especialidades,
  }));

  const puntos = sitios
    .map((s) => ({
      slug: s.slug,
      nombre: s.nombre,
      tipo: s.tipo,
      municipio: s.municipio,
      tiempoCocheMin: s.tiempoCocheMin,
      tiempoUsuarioMin: ubicacion
        ? tiempoEnCocheAprox(distanciaKm(ubicacion, s))
        : undefined,
      latitud: s.latitud,
      longitud: s.longitud,
      avisoGrave: s.avisosSanitarios
        .toUpperCase()
        .includes("AVISO SANITARIO GRAVE"),
      provincia: s.provincia.slug,
    }))
    .filter(
      (p) =>
        !ubicacion ||
        !filtros.tiempo ||
        (p.tiempoUsuarioMin ?? 0) <= filtros.tiempo,
    );

  return (
    <div className="contenedor space-y-6 py-10 md:py-14">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mapa de pesca</h1>
          <p className="mt-1 text-texto-suave">
            {puntos.length === 1 ? "1 sitio" : `${puntos.length} sitios`}
            {publicadas.length > 1 && ` en ${publicadas.length} provincias`}.
          </p>
        </div>
        <Link
          href={urlConFiltros("/donde-pescar", filtros)}
          className="inline-flex min-h-touch shrink-0 items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold"
        >
          Ver lista
        </Link>
      </div>

      <SelectorUbicacion actual={ubicacion} variante="barra" />

      <div className="md:grid md:grid-cols-[17rem_1fr] md:items-start md:gap-8">
        <div className="order-2 mt-6 md:order-1 md:mt-0 md:sticky md:top-6">
          <FiltrosSitios conUbicacion={Boolean(ubicacion)}
            base="/mapa"
            filtros={filtros}
            especies={especies}
            provincias={publicadas}
          />
        </div>

        <div className="order-1 md:order-2">
          <MapaCapas
            sitios={puntos}
            alojamientos={alojamientosMapa}
            tiendas={tiendasMapa}
            capaInicial={capaInicial}
          />
        </div>
      </div>

      <p className="max-w-prose text-sm leading-relaxed text-texto-suave">
        {AVISO_COORDENADAS_APROXIMADAS} El mapa necesita conexión: las teselas
        vienen de OpenStreetMap.
      </p>
    </div>
  );
}
