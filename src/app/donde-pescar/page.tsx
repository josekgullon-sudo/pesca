import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { FiltrosSitios } from "@/components/FiltrosSitios";
import { EnlacesCiudades } from "@/components/EnlacesCiudades";
import { HuecoAnuncio } from "@/components/HuecoAnuncio";
import { SelectorUbicacion } from "@/components/SelectorUbicacion";
import { TarjetaSitio } from "@/components/TarjetaSitio";
import { AVISO_ABUNDANCIAS_ESTIMADAS } from "@/lib/avisos";
import {
  construirWhere,
  hayFiltros,
  leerFiltros,
  urlConFiltros,
  type ParamsBusqueda,
} from "@/lib/filtros-sitios";
import { metadatosDePagina } from "@/lib/marca";
import { prisma } from "@/lib/prisma";
import { schemaMigas } from "@/lib/schema";
import { distanciaKm, tiempoEnCocheAprox } from "@/lib/ubicacion";
import { ubicacionActual } from "@/lib/ubicacion-servidor";

/**
 * Todos los sitios, de todas las provincias publicadas.
 *
 * Esta página nació de un fallo que se destapó al publicar la segunda
 * provincia: «Sitios» del menú llevaba a la portada. El destino lo decidía una
 * función que sabía ir a la provincia cuando solo había una, y con dos se
 * rendía y devolvía «/». Con una provincia el listado de la provincia ERA el
 * listado de sitios; con dos hacía falta este, y no existía.
 *
 * Se ordena por cercanía como el de provincia, y el filtro de provincia sirve
 * para volver a acotar. La ficha de cada sitio sigue viviendo bajo su
 * provincia: esto es una vista, no una segunda dirección para lo mismo.
 */

export const dynamic = "force-dynamic";

/** Fichas por página. Con todas a la vez eran 474 KB de HTML y 17.650 px de
 * scroll en un iPhone; de doce en doce se recorre cómodo y pesa un tercio. */
const POR_PAGINA = 12;

function numeroPagina(valor: string | string[] | undefined): number {
  const n = Number(Array.isArray(valor) ? valor[0] : valor);
  return Number.isInteger(n) && n > 1 ? n : 1;
}

function textoBusqueda(valor: string | string[] | undefined): string {
  return (Array.isArray(valor) ? valor[0] : valor)?.trim().slice(0, 60) ?? "";
}

function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<ParamsBusqueda>;
}): Promise<Metadata> {
  const params = await searchParams;
  const pagina = numeroPagina(params.pagina);
  const base = metadatosDePagina({
    titulo:
      pagina > 1
        ? `Dónde pescar en Andalucía: sitios de pesca (página ${pagina})`
        : // «sitios de pesca» y «pantanos para pescar» son, tras la caída de
          // septiembre, las consultas genéricas con más impresiones.
          "Dónde pescar en Andalucía: sitios de pesca, pantanos y ríos",
    descripcion:
      "Sitios de pesca de agua dulce en Andalucía: embalses, pantanos, ríos y " +
      "canales con sus especies, el acceso, el nivel del agua y qué hacer con cada pez.",
    // Cada página del listado es canónica de sí misma; los filtros y la
    // búsqueda no (canónica a la limpia, y sus enlaces van con nofollow).
    ruta: pagina > 1 ? `/donde-pescar?pagina=${pagina}` : "/donde-pescar",
  });
  return base;
}

export default async function PaginaSitios({
  searchParams,
}: {
  searchParams: Promise<ParamsBusqueda>;
}) {
  const params = await searchParams;
  const filtros = leerFiltros(params);
  const q = textoBusqueda(params.q);
  const paginaPedida = numeroPagina(params.pagina);
  const ubicacion = await ubicacionActual();
  // Sin ubicación del visitante no hay desde dónde medir «a cuánto en coche»:
  // el filtro se ignora en vez de medir desde un punto fijo.
  if (!ubicacion) filtros.tiempo = undefined;

  const publicadas = await prisma.provincia.findMany({
    where: { publicada: true },
    orderBy: { nombre: "asc" },
    select: { slug: true, nombre: true },
  });


  const [sitiosBrutos, especies] = await Promise.all([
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
        provincia: { select: { slug: true, nombre: true } },
        especies: {
          select: {
            abundancia: true,
            especie: { select: { nombreComun: true, estadoLegal: true } },
          },
        },
      },
    }),
    prisma.especie.findMany({
      where: { sitios: { some: { sitio: { provincia: { publicada: true } } } } },
      orderBy: { nombreComun: "asc" },
      select: { slug: true, nombreComun: true },
    }),
  ]);

  // Igual que en la provincia: con ubicación manda la distancia a su punto, y
  // el filtro de tiempo se aplica aquí. Ver `construirWhere`.
  const ordenados = ubicacion
    ? sitiosBrutos
        .map((s) => {
          const distanciaUsuarioKm = distanciaKm(ubicacion, s);
          return {
            ...s,
            distanciaUsuarioKm,
            tiempoUsuarioMin: tiempoEnCocheAprox(distanciaUsuarioKm),
          };
        })
        .filter((s) => !filtros.tiempo || s.tiempoUsuarioMin <= filtros.tiempo)
        .sort((a, b) => a.distanciaUsuarioKm - b.distanciaUsuarioKm)
    : sitiosBrutos;

  // La búsqueda de la portada (sin JavaScript llega aquí como ?q=).
  const partes = normalizar(q).split(/\s+/).filter(Boolean);
  const todos = partes.length
    ? ordenados.filter((s) => {
        const clave = normalizar(`${s.nombre} ${s.municipio} ${s.provincia.nombre}`);
        return partes.every((p) => clave.includes(p));
      })
    : ordenados;

  const totalPaginas = Math.max(1, Math.ceil(todos.length / POR_PAGINA));
  const pagina = Math.min(paginaPedida, totalPaginas);
  const sitios = todos.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const conParametros = hayFiltros(filtros) || q !== "";
  const urlPagina = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(filtros)) if (v !== undefined && v !== "") p.set(k, String(v));
    if (q) p.set("q", q);
    if (n > 1) p.set("pagina", String(n));
    const c = p.toString();
    return c ? `/donde-pescar?${c}` : "/donde-pescar";
  };
  return (
    <div className="contenedor space-y-6 py-10 md:py-14">
      <DatosEstructurados
        schema={schemaMigas([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Dónde pescar", ruta: "/donde-pescar" },
        ])}
      />

      <nav aria-label="Migas de pan" className="text-sm">
        <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-texto-suave underline underline-offset-2">
          Inicio
        </Link>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="titulo-pagina font-bold">Todos los sitios de pesca de Andalucía</h1>
          <p className="mt-1 text-lg text-texto-suave">
            {publicadas.length === 1
              ? "Sitios de pesca de agua dulce de la guía de Andalucía."
              : `Sitios de pesca de agua dulce en ${publicadas.length} provincias andaluzas: embalses, pantanos y ríos para pescar. Di de dónde sales y se ordenan por cercanía.`}
          </p>
        </div>
        <Link
          href={urlConFiltros("/mapa", filtros)}
          className="inline-flex min-h-touch shrink-0 items-center rounded-xl border-2 border-borde bg-fondo-elevado px-5 font-semibold hover:border-acento"
        >
          Ver mapa
        </Link>
      </div>

      <SelectorUbicacion actual={ubicacion} variante="barra" />

      <div className="md:grid md:grid-cols-[17rem_1fr] md:items-start md:gap-8">
        <div className="md:sticky md:top-6">
          <FiltrosSitios conUbicacion={Boolean(ubicacion)}
            base="/donde-pescar"
            filtros={filtros}
            especies={especies}
            provincias={publicadas}
          />
        </div>

        <div className="mt-6 md:mt-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="font-semibold text-texto-suave">
              <span className="cifras">
                {todos.length === 1 ? "1 sitio" : `${todos.length} sitios`}
              </span>
              {q && <> con «{q}»</>}
              {ubicacion && ", del más cercano al más lejano"}
              {totalPaginas > 1 && (
                <span className="cifras"> · página {pagina} de {totalPaginas}</span>
              )}
            </p>
            {ubicacion && (
              <p className="text-sm text-texto-suave">
                Los tiempos en coche son estimados desde {ubicacion.etiqueta}.
              </p>
            )}
          </div>

          {todos.length === 0 ? (
            <p className="tarjeta p-4 leading-relaxed">
              No hay ningún sitio que cumpla eso.{" "}
              {conParametros && (
                <Link
                  href="/donde-pescar"
                  className="font-semibold text-acento underline underline-offset-2"
                >
                  Quita los filtros
                </Link>
              )}
            </p>
          ) : (
            <ul className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
              {sitios.map((s) => (
                <TarjetaSitio
                  key={`${s.provincia.slug}-${s.slug}`}
                  sitio={s}
                  provincia={s.provincia.slug}
                  // Solo cuando hay más de una: repetir «Sevilla» en las
                  // cincuenta tarjetas de Sevilla no informa de nada.
                  nombreProvincia={
                    publicadas.length > 1 && !filtros.provincia
                      ? s.provincia.nombre
                      : undefined
                  }
                />
              ))}
            </ul>
          )}

          {totalPaginas > 1 && (
            <nav aria-label="Páginas del listado" className="mt-8">
              <ul className="flex flex-wrap items-center justify-center gap-2">
                {pagina > 1 && (
                  <li>
                    <Link
                      href={urlPagina(pagina - 1)}
                      rel={conParametros ? "nofollow prev" : "prev"}
                      className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                    >
                      ← Anterior
                    </Link>
                  </li>
                )}
                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                  <li key={n}>
                    <Link
                      href={urlPagina(n)}
                      rel={conParametros ? "nofollow" : undefined}
                      aria-current={n === pagina ? "page" : undefined}
                      className={`cifras inline-flex min-h-touch min-w-touch items-center justify-center rounded-xl border-2 px-3 font-semibold ${
                        n === pagina
                          ? "border-acento bg-acento text-acento-texto"
                          : "border-borde bg-fondo-elevado hover:border-acento"
                      }`}
                    >
                      {n}
                    </Link>
                  </li>
                ))}
                {pagina < totalPaginas && (
                  <li>
                    <Link
                      href={urlPagina(pagina + 1)}
                      rel={conParametros ? "nofollow next" : "next"}
                      className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                    >
                      Siguiente →
                    </Link>
                  </li>
                )}
              </ul>
            </nav>
          )}

          <HuecoAnuncio lugar="listado" />

          {/* Las normas cambian de una provincia a otra, y aquí salen
              mezcladas. El sitio donde eso se explica bien es la página de
              cada provincia, así que desde aquí se lleva a ellas. */}
          <EnlacesCiudades className="mt-8 tarjeta p-5" />

          <section className="mt-8 tarjeta p-5">
            <h2 className="text-lg font-bold">Dónde dormir y dónde comprar material</h2>
            <p className="mt-2 max-w-prose leading-relaxed text-texto-suave">
              Campings y alojamientos cerca de los embalses, y tiendas de pesca
              en las ocho provincias. También están en el mapa.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              <li>
                <Link
                  href="/alojamientos"
                  className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                >
                  Alojamientos y campings
                </Link>
              </li>
              <li>
                <Link
                  href="/tiendas"
                  className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                >
                  Tiendas de pesca
                </Link>
              </li>
              <li>
                <Link
                  href="/mapa"
                  className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
                >
                  Verlos en el mapa
                </Link>
              </li>
            </ul>
          </section>

          <section className="mt-8 tarjeta p-5">
            <h2 className="text-lg font-bold">Normas por provincia</h2>
            <p className="mt-2 max-w-prose leading-relaxed text-texto-suave">
              Las vedas, las tallas y las áreas donde se puede pescar black
              bass o lucio las fija cada provincia, y no coinciden. Antes de ir,
              mira la de la tuya.
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {publicadas.map((p) => (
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
          </section>

          <details className="mt-6">
            <summary className="cursor-pointer text-sm font-semibold text-texto-suave">
              De dónde salen las abundancias
            </summary>
            <p className="mt-1 max-w-prose text-sm leading-relaxed text-texto-suave">
              {AVISO_ABUNDANCIAS_ESTIMADAS}
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
