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
import { AvisoCierre } from "@/components/AvisoCierre";
import { BandaSitio } from "@/components/BandaSitio";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { MejorEpoca } from "@/components/MejorEpoca";
import { color, EtiquetaLegal } from "@/components/SemaforoLegal";
import { SubirFoto } from "@/components/SubirFoto";
import { HuecoAnuncio } from "@/components/HuecoAnuncio";
import {
  AVISO_ABUNDANCIAS_ESTIMADAS,
  AVISO_COORDENADAS_APROXIMADAS,
  AVISO_EEI_SIN_COMPROBAR,
} from "@/lib/avisos";
import {
  ETIQUETA_DIFICULTAD,
  ETIQUETA_PROBABILIDAD,
  ETIQUETA_TIPO_APAREJO,
  ETIQUETA_TIPO_SITIO,
  TIPOS_APAREJO,
  type DificultadAcceso,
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

export const dynamic = "force-dynamic";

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
    titulo: `${datos.nombre}: qué se pesca y cómo llegar`,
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
    ? meta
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
  const aparejosPorTipo = TIPOS_APAREJO.map((tipo) => ({
    tipo,
    items: sitio.aparejos
      .filter((a) => a.aparejo.tipo === tipo)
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
      <header className="relative isolate mb-8 overflow-hidden rounded-2xl">
        <div aria-hidden className="absolute inset-0 -z-10">
          <BandaSitio
            tipo={sitio.tipo}
            imagenUrl={sitio.imagenUrl}
            slug={sitio.slug}
            alt={`${sitio.nombre} (${sitio.municipio}): foto real del lugar de pesca`}
            className="h-full w-full"
            prioridad
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/20" />
        </div>

        <div className="flex min-h-[14rem] flex-col justify-end p-5 sm:min-h-[20rem] md:p-8">
          {/* Las mismas migas que se declaran en JSON-LD: Google penaliza
              marcar una ruta de navegación que el visitante no ve. */}
          <nav
            aria-label="Migas de pan"
            className="mb-3 flex flex-wrap items-center gap-x-2 text-sm"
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
            {ETIQUETA_TIPO_SITIO[sitio.tipo as TipoSitio]} · {sitio.municipio}
          </p>
          <h1 className="titulo-pagina mt-1 font-bold text-white [text-shadow:0_2px_10px_rgb(0_0_0/0.5)]">
            {sitio.nombre}
          </h1>

          {/* El crédito de la foto: las de Commons son Creative Commons y
              obligan a atribuir. */}
          {sitio.imagenUrl && sitio.imagenAutor && (
            <p className="mt-3 text-xs text-white/60">
              Foto: {sitio.imagenAutor}
              {sitio.imagenLicencia && ` · ${sitio.imagenLicencia}`}
              {sitio.imagenFuente && (
                <>
                  {" · "}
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

      {/* Qué hacer con este pez. Es lo que hace valer la web —la respuesta
          equivocada manda a alguien a sacrificar un pez protegido o a devolver
          uno invasor— y en el móvil estaba a seis pantallas, detrás de la nota
          solunar y de los aparejos. Ahora va justo debajo de la cabecera.
          Los textos son los mismos de siempre: las notas legales del sitio,
          tal cual, y la etiqueta legal de cada especie. Aquí no se deduce nada. */}
      <section
        id="que-hacer"
        aria-labelledby="que-hacer-titulo"
        className="mb-8 scroll-mt-20 overflow-hidden rounded-2xl border border-borde bg-fondo-elevado shadow-tarjeta"
      >
        <div className="border-b border-borde bg-ambar-fondo px-4 py-3 text-ambar-texto sm:px-5">
          <p className="text-xs font-bold uppercase tracking-wider">
            Normativa de este sitio
          </p>
          <h2 id="que-hacer-titulo" className="text-xl font-semibold leading-tight sm:text-2xl">
            Qué hacer con este pez aquí
          </h2>
        </div>

        <div className="space-y-3 px-4 py-4 sm:px-5">
          {/* El «no lo sabemos» va delante de todo lo demás y con esas
              palabras. Callarlo dejaría que se leyera el silencio como un
              «no está en el área», que es la respuesta que manda matar. */}
          {!sitio.eeiComprobado && (
            <p className="rounded-xl border-2 border-rojo-texto/30 bg-rojo-fondo p-3 font-semibold leading-relaxed text-rojo-texto">
              {AVISO_EEI_SIN_COMPROBAR}
            </p>
          )}
          {sitio.eeiComprobado && !sitio.esAreaDelimitadaEEI && (
            <p className="inline-flex rounded-lg bg-ambar-fondo px-2.5 py-1 text-sm font-bold text-ambar-texto">
              Fuera de área EEI
            </p>
          )}
          {sitio.notasLegales && (
            <p className="max-w-prose leading-relaxed">{sitio.notasLegales}</p>
          )}

          {especiesPorSemaforo.length > 0 && (
            <ul aria-label="Situación legal de cada especie" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {especiesPorSemaforo.map((se) => (
                <li key={se.especieId}>
                  <Link
                    href={`/especies/${se.especie.slug}`}
                    className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-borde px-3 py-2 hover:border-acento"
                  >
                    <span className="font-semibold">{se.especie.nombreComun}</span>
                    <EtiquetaLegal estado={se.especie.estadoLegal} />
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <p className="text-sm leading-relaxed text-texto-suave">
            Las etiquetas son la situación general de cada especie; lo que
            manda en este sitio es lo que dicen las notas de arriba.{" "}
            <Link
              href={`/${provincia.slug}`}
              className="font-semibold text-acento underline underline-offset-2"
            >
              Normativa de {provincia.nombre}
            </Link>
          </p>
        </div>
      </section>

      <div className="lg:grid lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-10">
      {/* Columna principal */}
      <div className="space-y-8">

      <section className="lg:hidden">
        <h2 className="sr-only">Datos generales</h2>
        <dl className="grid grid-cols-2 gap-3">
        {desdeMiCasaKm !== null ? (
          <Dato titulo={`Desde ${ubicacion!.etiqueta}`}>
            aprox. {formatearTiempo(tiempoEnCocheAprox(desdeMiCasaKm))} ·{" "}
            {formatearKm(desdeMiCasaKm)}
          </Dato>
        ) : (
          <Dato titulo="Municipio">{sitio.municipio}</Dato>
        )}
        <Dato titulo="Acceso">
          {ETIQUETA_DIFICULTAD[sitio.dificultadAcceso as DificultadAcceso].replace(
            "Acceso ",
            "",
          )}
        </Dato>
        <Dato titulo="Sombra">{sitio.tieneSombra ? "Sí" : "No"}</Dato>
        <Dato titulo="Navegable">{sitio.navegable ? "Sí" : "No"}</Dato>
        {sitio.capacidadHm3 !== null && (
          <Dato titulo="Capacidad">{sitio.capacidadHm3} hm³</Dato>
        )}
        </dl>
      </section>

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
        <h2 className="mb-2 text-xl font-bold">Cómo se llega</h2>
        <p className="max-w-prose leading-relaxed">{sitio.accesoDescripcion}</p>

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
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-texto-suave">
            Sobre las coordenadas
          </summary>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-texto-suave">
            {AVISO_COORDENADAS_APROXIMADAS}
          </p>
        </details>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${sitio.latitud},${sitio.longitud}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold"
        >
          Abrir en Google Maps ↗
        </a>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Mejor época</h2>
        <MejorEpoca json={sitio.mejorEpoca} />
      </section>

      <section>
        <h2 className="mb-1 text-xl font-bold">Qué hay</h2>
        <details className="mb-4">
          <summary className="cursor-pointer text-sm font-semibold text-texto-suave">
            De dónde salen estas abundancias
          </summary>
          <p className="mt-1 max-w-prose text-sm leading-relaxed text-texto-suave">
            {AVISO_ABUNDANCIAS_ESTIMADAS}
          </p>
        </details>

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
            <p className="mb-2 text-sm leading-relaxed text-texto-suave">
              No se pueden buscar. Van aquí para que sepas identificarlas y qué
              hacer si caen por accidente.
            </p>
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
        {aparejosPorTipo.length === 0 ? (
          <p className="text-texto-suave">Sin recomendaciones todavía.</p>
        ) : (
          <div className="space-y-5">
            {aparejosPorTipo.map((g) => (
              <div key={g.tipo}>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
                  {ETIQUETA_TIPO_APAREJO[g.tipo as TipoAparejo]}
                </h3>
                <ul className="space-y-2">
                  {g.items.map((as) => (
                    <li
                      key={as.aparejoId}
                      className="tarjeta p-3"
                    >
                      <p className="font-semibold">{as.aparejo.nombre}</p>
                      {as.notas && (
                        <p className="mt-1 text-[0.95rem] leading-relaxed text-texto-suave">
                          {as.notas}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <HuecoAnuncio lugar="sitio" />

      </div>

      {/* Columna lateral: los datos duros y todo lo legal, siempre a la vista
          en escritorio mientras se lee el resto. */}
      <aside className="mt-8 space-y-6 lg:mt-0 lg:sticky lg:top-6">

      <section className="hidden lg:block">
        <h2 className="sr-only">Datos generales</h2>
        <dl className="grid grid-cols-2 gap-3">
          {desdeMiCasaKm !== null ? (
            <Dato titulo={`Desde ${ubicacion!.etiqueta}`}>
              aprox. {formatearTiempo(tiempoEnCocheAprox(desdeMiCasaKm))} ·{" "}
              {formatearKm(desdeMiCasaKm)}
            </Dato>
          ) : (
          <Dato titulo="Municipio">{sitio.municipio}</Dato>
        )}
          <Dato titulo="Acceso">
            {ETIQUETA_DIFICULTAD[
              sitio.dificultadAcceso as DificultadAcceso
            ].replace("Acceso ", "")}
          </Dato>
          <Dato titulo="Sombra">{sitio.tieneSombra ? "Sí" : "No"}</Dato>
          <Dato titulo="Navegable">{sitio.navegable ? "Sí" : "No"}</Dato>
          {sitio.capacidadHm3 !== null && (
            <Dato titulo="Capacidad">{sitio.capacidadHm3} hm³</Dato>
          )}
        </dl>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Antes de ir</h2>
        <div className="space-y-3">
          <a
            href="#que-hacer"
            className="flex min-h-touch items-center rounded-xl border-2 border-ambar-texto/30 bg-ambar-fondo px-4 font-semibold text-ambar-texto"
          >
            Qué hacer con este pez aquí ↑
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

function Dato({
  titulo,
  children,
}: {
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="tarjeta p-3">
      <dt className="text-xs font-bold uppercase tracking-wide text-texto-suave">
        {titulo}
      </dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  );
}
