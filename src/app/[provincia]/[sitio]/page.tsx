import { NOINDEX_FOLLOW, sitioIndexable } from "@/lib/indexacion";
import { PescarEsteMes } from "@/components/PescarEsteMes";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Prisma } from "@/generated/prisma/client";
import { AvisoBorrador } from "@/components/AvisoBorrador";
import { AvisoLegal } from "@/components/AvisoLegal";
import { ResumenSolunar } from "@/components/ResumenSolunar";
import { NivelDelAgua } from "@/components/NivelDelAgua";
import { BarraAbundancia } from "@/components/BarraAbundancia";
import { CapturasDelSitio } from "@/components/CapturasDelSitio";
import { CercaDelSitio } from "@/components/CercaDelSitio";
import { AvisoCierre } from "@/components/AvisoCierre";
import { BandaSitio } from "@/components/BandaSitio";
import { DatosClaveSitio } from "@/components/DatosClaveSitio";
import { TarjetaMeteo } from "@/components/TarjetaMeteo";
import { NormativaSitio } from "@/components/NormativaSitio";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { MejorEpoca } from "@/components/MejorEpoca";
import { color, EtiquetaLegal } from "@/components/SemaforoLegal";
import { SubirFoto } from "@/components/SubirFoto";
import { HuecoAnuncio } from "@/components/HuecoAnuncio";
import {
  ETIQUETA_PROBABILIDAD,
  ETIQUETA_TIPO_APAREJO,
  ETIQUETA_TIPO_SITIO,
  TIPOS_APAREJO,
  type Probabilidad,
  type TipoAparejo,
  type TipoSitio,
} from "@/lib/enums";
import { cierreDe } from "@/lib/cierres";
import { metadatosDePagina } from "@/lib/marca";
import { usuarioOpcional } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cargarProvincia } from "@/lib/provincias";
import { schemaMigas, schemaSitio } from "@/lib/schema";
import { SelectorUbicacion } from "@/components/SelectorUbicacion";
import {
  distanciaKm,
  formatearKm,
  formatearTiempo,
  tiempoEnCocheAprox,
} from "@/lib/ubicacion";
import { ubicacionActual } from "@/lib/ubicacion-servidor";
import { diaLocalDe, medianocheLocal } from "@/lib/fechas-solunar";
import { meteoDe } from "@/lib/meteo";
import { tituloComoLlegar, trozosConCarreteras } from "@/lib/como-llegar";

export const dynamic = "force-dynamic";

/** Lo que se lleva en cualquier embalse de la guía para carpa y barbo. */
const APAREJOS_BASICOS: ReadonlySet<string> = new Set([
  "lombriz-de-tierra",
  "masilla-pan-matalahuva",
  "maiz-dulce",
  "montaje-fondo-corredizo",
]);

/**
 * La ficha. Solo de provincias publicadas, salvo que quien mire sea
 * administrador: entonces se ve en vista previa, igual que la provincia.
 */
async function cargarSitio(provinciaSlug: string, slug: string, esAdmin: boolean) {
  return prisma.sitio.findFirst({
    where: {
      slug,
      provincia: { slug: provinciaSlug, ...(esAdmin ? {} : { publicada: true }) },
    },
    include: {
      especies: {
        include: { especie: true },
        orderBy: { abundancia: "desc" },
      },
      aparejos: {
        where: { recomendado: true },
        include: { aparejo: true },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ provincia: string; sitio: string }>;
}): Promise<Metadata> {
  const { provincia, sitio } = await params;
  const datos = await prisma.sitio.findFirst({
    where: { slug: sitio, provincia: { slug: provincia } },
    select: {
      nombre: true,
      tipo: true,
      municipio: true,
      descripcion: true,
      imagenUrl: true,
      provincia: { select: { nombre: true, publicada: true } },
    },
  });
  if (!datos) return { title: "Sitio" };

  const meta = metadatosDePagina({
    titulo: [
      `${datos.nombre}: qué se pesca y cómo llegar`,
      `${datos.nombre}: qué se pesca`,
      `Pescar en ${datos.nombre}`,
      datos.nombre,
    ],
    descripcion:
      datos.descripcion ||
      `Pesca en ${datos.nombre}, ${datos.municipio} (${datos.provincia.nombre}).`,
    ruta: `/${provincia}/${sitio}`,
    tipo: "article",
    // La foto del embalse es lo que se ve al compartir el enlace. Sin ella,
    // WhatsApp y Twitter enseñan una tarjeta vacía y nadie la abre.
    imagen: datos.imagenUrl ?? `/${provincia}/opengraph-image`,
  });

  // De una provincia sin publicar solo ve la ficha un administrador; a Google
  // le llega un 404. El noindex es el cinturón por si eso cambiara.
  return datos.provincia.publicada
    ? sitioIndexable(provincia, sitio)
      ? meta
      : { ...meta, robots: NOINDEX_FOLLOW }
    : { ...meta, robots: { index: false, follow: false } };
}

const CLASE_PROBABILIDAD: Record<Probabilidad, string> = {
  alta: "bg-verde-fondo text-verde-texto",
  media: "bg-ambar-fondo text-ambar-texto",
  baja: "bg-chip-fondo text-chip-texto",
};

/** Especies que ni siquiera se pueden buscar en esta provincia. */
const NO_SE_PUEDEN_BUSCAR = new Set(["prohibida", "invasora_no_pescable"]);

type FilaEspecieDatos = Prisma.SitioEspecieGetPayload<{
  include: { especie: true };
}>;

function FilaEspecie({
  se,
  atenuada = false,
}: {
  se: FilaEspecieDatos;
  atenuada?: boolean;
}) {
  return (
    <li className="tarjeta p-4">
      <div className="flex items-start justify-between gap-3">
        <Link
          href={`/especies/${se.especie.slug}`}
          className="inline-flex min-h-11 items-center text-lg font-bold leading-tight underline-offset-2 hover:underline"
        >
          {se.especie.nombreComun}
        </Link>
        <BarraAbundancia valor={se.abundancia} />
      </div>

      <p className="mt-1 text-sm italic text-texto-suave">
        {se.especie.nombreCientifico}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {/* En las que no se pueden pescar, la probabilidad va en gris: un
            "probabilidad alta" en verde ahí se lee como una invitación. */}
        <span
          className={`rounded-lg px-2 py-1 text-xs font-bold ${
            atenuada
              ? "bg-chip-fondo text-chip-texto"
              : (CLASE_PROBABILIDAD[se.probabilidadCaptura as Probabilidad] ??
                "bg-chip-fondo text-chip-texto")
          }`}
        >
          {ETIQUETA_PROBABILIDAD[se.probabilidadCaptura as Probabilidad] ??
            se.probabilidadCaptura}
        </span>
        <EtiquetaLegal estado={se.especie.estadoLegal} />
        {!atenuada && se.mejorTecnica && (
          <span className="rounded-lg bg-chip-fondo px-2 py-1 text-xs font-bold text-chip-texto">
            A {se.mejorTecnica}
          </span>
        )}
      </div>

      {se.notas && <p className="mt-3 leading-relaxed">{se.notas}</p>}
    </li>
  );
}

export default async function FichaSitio({
  params,
}: {
  params: Promise<{ provincia: string; sitio: string }>;
}) {
  const { provincia: slugProvincia, sitio: slugSitio } = await params;
  const provincia = await cargarProvincia(slugProvincia);
  const usuario = await usuarioOpcional();
  const [sitio, ubicacion] = await Promise.all([
    cargarSitio(slugProvincia, slugSitio, Boolean(usuario?.esAdmin)),
    ubicacionActual(),
  ]);
  if (!sitio) notFound();

  // El tiempo de ahora (Open-Meteo), cacheado 45 min y con tope de 2,5 s.
  // Si falla, es `null` y la ficha sale igual, sin la tarjeta.
  const meteo = await meteoDe(sitio.latitud, sitio.longitud);

  // Si el visitante ha dicho de dónde sale, el dato de cabecera es el suyo. El
  // de Dos Hermanas solo le sirve a quien vive en Dos Hermanas.
  const desdeMiCasaKm = ubicacion ? distanciaKm(ubicacion, sitio) : null;

  const local = diaLocalDe(new Date());
  const hoy = medianocheLocal(local.anio, local.mes, local.dia);

  const avisoGrave = sitio.avisosSanitarios
    .toUpperCase()
    .includes("AVISO SANITARIO GRAVE");

  // Las especies van en dos bloques. Si se ordenan solo por abundancia, en
  // sitios como el Guadaíra el primero de la lista es el cangrejo rojo, con su
  // "probabilidad alta" en verde, que es exactamente el mensaje contrario al
  // que dice la ley. Las que ni se pueden buscar van aparte y al final.
  const pescables = sitio.especies.filter(
    (se) => !NO_SE_PUEDEN_BUSCAR.has(se.especie.estadoLegal),
  );
  const noPescables = sitio.especies.filter((se) =>
    NO_SE_PUEDEN_BUSCAR.has(se.especie.estadoLegal),
  );

  // Para el bloque legal: primero lo rojo, luego lo ámbar y al final lo verde.
  const ORDEN_SEMAFORO = { rojo: 0, ambar: 1, verde: 2 } as const;
  const especiesPorSemaforo = [...sitio.especies].sort(
    (a, b) =>
      ORDEN_SEMAFORO[color(a.especie.estadoLegal)] -
        ORDEN_SEMAFORO[color(b.especie.estadoLegal)] ||
      a.especie.nombreComun.localeCompare(b.especie.nombreComun, "es"),
  );

  // Los aparejos, agrupados por tipo y en el orden en que se usan: primero con
  // qué pescas, luego con qué lo montas, y al final con qué cebas.
  //
  // Enero de 2027: los cuatro básicos (lombriz, masilla, maíz y montaje de
  // fondo) estaban recomendados en los 82 sitios con la misma nota, y cada
  // ficha repetía cuatro tarjetas idénticas. Van en una sola línea, y las
  // tarjetas quedan para lo que sí cambia de un sitio a otro. Los engodos no se
  // recomiendan en ninguna ficha: cebar el agua está prohibido fuera de las
  // competiciones oficiales (art. 9.4).
  const llevaBasicos = sitio.aparejos.some((a) => APAREJOS_BASICOS.has(a.aparejo.slug));
  const aparejosPorTipo = TIPOS_APAREJO.filter((tipo) => tipo !== "engodo").map((tipo) => ({
    tipo,
    items: sitio.aparejos
      .filter((a) => a.aparejo.tipo === tipo && !APAREJOS_BASICOS.has(a.aparejo.slug))
      .sort((a, b) => a.aparejo.nombre.localeCompare(b.aparejo.nombre, "es")),
  })).filter((g) => g.items.length > 0);

  return (
    <article className="contenedor py-4 md:py-10">
      <DatosEstructurados
        schema={[
          schemaSitio({
            nombre: sitio.nombre,
            descripcion: sitio.descripcion,
            municipio: sitio.municipio,
            latitud: sitio.latitud,
            longitud: sitio.longitud,
            imagenUrl: sitio.imagenUrl,
            ruta: `/${provincia.slug}/${sitio.slug}`,
            provincia: provincia.nombre,
          }),
          schemaMigas([
            { nombre: "Inicio", ruta: "/" },
            { nombre: `Pescar en ${provincia.nombre}`, ruta: `/${provincia.slug}` },
            {
              nombre: sitio.nombre,
              ruta: `/${provincia.slug}/${sitio.slug}`,
            },
          ]),
        ]}
      />

      {/* Cabecera con imagen siempre, no solo cuando hay foto: sin ella la
          ficha empezaba con un título suelto sobre fondo beige y no se
          distinguía un embalse de otro. Si no hay foto entra la ilustración
          con el tono del tipo de agua. */}
      <header className="relative isolate mb-3 overflow-hidden rounded-2xl sm:mb-6">
        <div aria-hidden className="absolute inset-0 -z-10">
          <BandaSitio
            tipo={sitio.tipo}
            imagenUrl={sitio.imagenUrl}
            slug={sitio.slug}
            alt={`${sitio.nombre} (${sitio.municipio}): foto real del lugar de pesca`}
            className="h-full w-full"
            sizes="(min-width: 1152px) 1152px, 100vw"
            prioridad
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
        </div>

        <div className="flex min-h-[9.5rem] flex-col justify-end p-4 sm:min-h-[18rem] sm:p-5 md:p-8">
          {/* Las mismas migas que se declaran en JSON-LD: Google penaliza
              marcar una ruta de navegación que el visitante no ve. */}
          <nav
            aria-label="Migas de pan"
            className="mb-1 flex flex-wrap items-center gap-x-2 text-sm sm:mb-3"
          >
            <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-white/80 underline underline-offset-2">
              Inicio
            </Link>
            <span aria-hidden className="text-white/60">
              ›
            </span>
            <Link
              href={`/${provincia.slug}`}
              className="inline-flex min-h-11 min-w-11 items-center font-semibold text-white underline underline-offset-2"
            >
              Pescar en {provincia.nombre}
            </Link>
          </nav>

          <p className="text-sm font-bold uppercase tracking-wide text-white/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]">
            {ETIQUETA_TIPO_SITIO[sitio.tipo as TipoSitio]}{"\u00a0"}· {sitio.municipio}
          </p>
          <h1 className="titulo-pagina mt-1 font-bold text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.5)]">
            {sitio.nombre}
          </h1>

          {/* El crédito de la foto: las de Commons son Creative Commons y
              obligan a atribuir. */}
          {sitio.imagenUrl && sitio.imagenAutor && (
            <p className="mt-1.5 text-xs text-white/60 sm:mt-3">
              Foto: {sitio.imagenAutor}
              {sitio.imagenLicencia && ` · ${sitio.imagenLicencia}`}
              {sitio.imagenFuente && (
                <>
                  {"\u00a0· "}
                  <a
                    href={sitio.imagenFuente}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    {sitio.imagenFuente.includes("flickr.com") ? "Flickr" : "Wikimedia Commons"} ↗
                  </a>
                </>
              )}
            </p>
          )}
        </div>
      </header>

      {!provincia.publicada && (
        <div className="mb-8">
          <AvisoBorrador provincia={provincia.nombre} slug={provincia.slug} />
        </div>
      )}

      {usuario?.esAdmin && (
        <SubirFoto
          tipo="sitio"
          slug={sitio.slug}
          nombre={sitio.nombre}
          tieneFoto={Boolean(sitio.imagenUrl)}
        />
      )}

      {/* Lo urgente primero: si hay un aviso sanitario grave, se ve antes que
          nada, y a ancho completo en las dos versiones. */}
      {avisoGrave && (
        <section
          role="alert"
          className="mb-8 rounded-xl border-2 border-rojo-texto/40 bg-rojo-fondo p-4 text-rojo-texto"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <span aria-hidden>⚠️</span> Aviso sanitario
          </h2>
          <p className="mt-2 leading-relaxed">{sitio.avisosSanitarios}</p>
        </section>
      )}


      {/* Un cierre por resolución manda sobre todo lo demás: va antes que el
          semáforo, que si no se leería como «aquí se pesca». */}
      {cierreDe(sitio.slug) && (
        <div className="mb-8">
          <AvisoCierre cierre={cierreDe(sitio.slug)!} nombre={sitio.nombre} />
        </div>
      )}

      {/* Primero, lo que la gente viene a mirar: nivel, capacidad, actividad
          de hoy, dónde está y qué especies hay. La normativa —que es lo que
          hace valer la web— va justo debajo, resumida en etiquetas, con el
          texto completo literal en un desplegable. Antes el texto entero, de
          15-20 líneas, ocupaba la primera pantalla del móvil. */}
      <DatosClaveSitio
        sitio={sitio}
        provincia={{ slug: provincia.slug, nombre: provincia.nombre }}
        especies={sitio.especies.map((se) => ({
          slug: se.especie.slug,
          nombre: se.especie.nombreComun,
          estadoLegal: se.especie.estadoLegal,
          abundancia: se.abundancia,
        }))}
        hoy={hoy}
        desdeMiCasa={
          desdeMiCasaKm !== null && ubicacion
            ? {
                etiqueta: ubicacion.etiqueta,
                km: formatearKm(desdeMiCasaKm),
                tiempo: "aprox. " + formatearTiempo(tiempoEnCocheAprox(desdeMiCasaKm)),
              }
            : null
        }
      />

      <TarjetaMeteo meteo={meteo} />

      <NormativaSitio
        sitio={sitio}
        provincia={{
          slug: provincia.slug,
          nombre: provincia.nombre,
          urlOrdenDeVedas: provincia.urlOrdenDeVedas ?? null,
        }}
        especies={especiesPorSemaforo.map((se) => ({
          especieId: se.especieId,
          nombreComun: se.especie.nombreComun,
          slug: se.especie.slug,
          estadoLegal: se.especie.estadoLegal,
        }))}
      />

      <div className="lg:grid lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-10">
      {/* Columna principal */}
      <div className="space-y-8">

      <section>
        <h2 className="mb-2 text-xl font-bold">Qué es</h2>
        <p className="max-w-prose leading-relaxed">{sitio.descripcion}</p>
      </section>

      <NivelDelAgua
        nivel={{
          nivelPorcentaje: sitio.nivelPorcentaje,
          nivelHm3: sitio.nivelHm3,
          capacidadHm3: sitio.capacidadHm3,
          nivelFecha: sitio.nivelFecha,
          nivelFuente: sitio.nivelFuente,
        }}
        nombre={sitio.nombre}
      />

      <ResumenSolunar
        latitud={sitio.latitud}
        longitud={sitio.longitud}
        mejorEpoca={sitio.mejorEpoca}
        nivelPorcentaje={sitio.nivelPorcentaje}
        nivelMedianaHistorica={sitio.nivelMedianaHistorica}
        hoy={hoy}
        enlaceCalendario={`/${provincia.slug}/${sitio.slug}/calendario`}
        titulo={`Cuándo ir a ${sitio.nombre}`}
      />

      <section>
        <h2 id="como-llegar" className="mb-2 text-xl font-bold">{tituloComoLlegar(sitio.nombre)}</h2>
        <p className="max-w-prose leading-relaxed">
          {trozosConCarreteras(sitio.accesoDescripcion).map((t, i) =>
            t.carretera ? (
              <span key={i} className="whitespace-nowrap">
                {t.texto}
              </span>
            ) : (
              t.texto
            ),
          )}
        </p>

        {/* Aquí es donde alguien se pregunta cuánto tarda, así que aquí es
            donde tiene sentido poder decir de dónde sale. Solo se monta una
            vez en la página: el formulario lleva ids y duplicarlo los rompe. */}
        <div className="mt-4">
          <SelectorUbicacion actual={ubicacion} variante="linea" />
          {desdeMiCasaKm !== null && (
            <p className="mt-2 text-sm text-texto-suave">
              Tiempo estimado, no una ruta: por carretera cuenta más.
            </p>
          )}
        </div>
        <p className="mt-3 text-sm text-texto-suave">Coordenadas aproximadas: comprueba el acceso antes de ir.</p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${sitio.latitud},${sitio.longitud}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold"
        >
          Abrir en Google Maps ↗
        </a>
      </section>

      <CercaDelSitio
        sitio={{
          slug: sitio.slug,
          nombre: sitio.nombre,
          latitud: sitio.latitud,
          longitud: sitio.longitud,
          provincia: provincia.slug,
        }}
      />

      <section>
        <h2 className="mb-3 text-xl font-bold">Mejor época</h2>
        <MejorEpoca json={sitio.mejorEpoca} />
      </section>

      <PescarEsteMes
        latitud={sitio.latitud}
        longitud={sitio.longitud}
        hoy={hoy}
        local={local}
        especies={pescables.map((se) => ({
          slug: se.especie.slug,
          nombreComun: se.especie.nombreComun,
          estadoLegal: se.especie.estadoLegal,
        }))}
        area={{ delimitada: sitio.esAreaDelimitadaEEI, comprobado: sitio.eeiComprobado }}
      />

      <section id="especies" className="scroll-mt-20">
        <h2 className="mb-1 text-xl font-bold">Qué hay</h2>
        <p className="text-sm text-texto-suave">Abundancias estimadas por nosotros, no un censo oficial.</p>

        {pescables.length > 0 && (
          <>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
              Lo que puedes pescar
            </h3>
            <ul className="grid gap-3 xl:grid-cols-2">
              {pescables.map((se) => (
                <FilaEspecie key={se.especieId} se={se} />
              ))}
            </ul>
          </>
        )}

        {noPescables.length > 0 && (
          <>
            <h3 className="mt-6 mb-1 text-sm font-bold uppercase tracking-wide text-texto-suave">
              También hay, pero no se pueden pescar
            </h3>
            <ul className="grid gap-3 xl:grid-cols-2">
              {noPescables.map((se) => (
                <FilaEspecie key={se.especieId} se={se} atenuada />
              ))}
            </ul>
          </>
        )}
      </section>

      <CapturasDelSitio sitioId={sitio.id} sitioSlug={sitio.slug} />

      <section>
        <h2 className="mb-3 text-xl font-bold">Qué llevar aquí</h2>
        {llevaBasicos && (
          <p className="leading-relaxed">
            Para carpa y barbo, lo básico:{" "}
            <Link href="/aparejos/lombriz-de-tierra" className="underline underline-offset-2">lombriz</Link>,{" "}
            <Link href="/aparejos/masilla-pan-matalahuva" className="underline underline-offset-2">masilla de pan</Link>,{" "}
            <Link href="/aparejos/maiz-dulce" className="underline underline-offset-2">maíz dulce</Link> y un{" "}
            <Link href="/aparejos/montaje-fondo-corredizo" className="underline underline-offset-2">montaje de fondo corredizo</Link>.
          </p>
        )}
        {aparejosPorTipo.length === 0 && !llevaBasicos ? (
          <p className="text-texto-suave">Sin recomendaciones todavía.</p>
        ) : (
          aparejosPorTipo.length > 0 && (
            <div className="mt-4 space-y-4">
              {aparejosPorTipo.map((g) => (
                <div key={g.tipo}>
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
                    {ETIQUETA_TIPO_APAREJO[g.tipo as TipoAparejo]}
                  </h3>
                  <ul className="flex flex-wrap gap-2">
                    {g.items.map((as) => (
                      <li key={as.aparejoId}>
                        <Link
                          href={`/aparejos/${as.aparejo.slug}`}
                          className="tarjeta inline-flex min-h-11 items-center px-3 font-semibold underline-offset-2 hover:underline"
                        >
                          {as.aparejo.nombre}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )
        )}
      </section>

      <HuecoAnuncio lugar="sitio" />

      </div>

      {/* Columna lateral: los datos duros y todo lo legal, siempre a la vista
          en escritorio mientras se lee el resto. */}
      <aside className="mt-8 space-y-6 lg:mt-0 lg:sticky lg:top-6">

      <section>
        <h2 className="mb-3 text-xl font-bold">Antes de ir</h2>
        <div className="space-y-3">
          <a
            href="#que-hacer"
            className="flex min-h-touch items-center rounded-xl border-2 border-ambar-texto/30 bg-ambar-fondo px-4 font-semibold text-ambar-texto"
          >
            Reglas de pesca en este sitio ↑
          </a>

          {!avisoGrave && sitio.avisosSanitarios && (
            <div className="tarjeta p-4">
              <h3 className="font-bold">Salud y seguridad</h3>
              <p className="mt-1 leading-relaxed">{sitio.avisosSanitarios}</p>
            </div>
          )}

          {sitio.urlNivelAgua && (
            <a
              href={sitio.urlNivelAgua}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold"
            >
              Consultar el nivel del agua en embalses.net ↗
            </a>
          )}

          <AvisoLegal variante="destacado" />

          <nav aria-label="Guías para antes de salir" className="tarjeta p-4">
            <h3 className="font-bold">Guías para antes de salir</h3>
            <ul className="mt-2 space-y-1">
              <li>
                <Link href="/blog/licencia-de-pesca-andalucia" className="inline-flex min-h-11 items-center underline">
                  La licencia y cómo renovarla online
                </Link>
              </li>
              {sitio.tipo === "embalse" && (
                <li>
                  <Link href="/blog/como-leer-un-embalse" className="inline-flex min-h-11 items-center underline">
                    Cómo leer un embalse para encontrar el pez
                  </Link>
                </li>
              )}
              <li>
                <Link href="/blog/pesca-sin-muerte" className="inline-flex min-h-11 items-center underline">
                  Pesca sin muerte: cómo soltar bien
                </Link>
              </li>
              {sitio.dificultadAcceso === "facil" && (
                <li>
                  <Link href="/blog/pescar-con-ninos" className="inline-flex min-h-11 items-center underline">
                    Si vas con niños
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </section>

      <Link
        href={`/capturas/nueva?sitio=${sitio.slug}`}
        className="flex min-h-touch items-center justify-center rounded-xl bg-acento px-6 text-lg font-bold text-acento-texto"
      >
        Registrar captura aquí
      </Link>


      </aside>
      </div>
    </article>
  );
}

