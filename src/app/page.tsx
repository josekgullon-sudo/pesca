import { atributosFoto } from "@/lib/imagenes-comun";
import type { Metadata } from "next";
import Link from "next/link";
import { BandaSitio } from "@/components/BandaSitio";
import { BuscadorSitios } from "@/components/BuscadorSitios";
import { EnlacesCiudades } from "@/components/EnlacesCiudades";
import { FotoEspecie } from "@/components/FotoEspecie";
import { MapaSitios } from "@/components/MapaSitios";
import { Portada } from "@/components/Portada";
import { SelectorUbicacion } from "@/components/SelectorUbicacion";
import { usuarioOpcional } from "@/lib/auth";
import { AVISO_COORDENADAS_APROXIMADAS } from "@/lib/avisos";
import { formatearFechaCorta, formatearPeso } from "@/lib/formato";
import { ETIQUETA_TIPO_SITIO, type TipoSitio } from "@/lib/enums";
import { prisma } from "@/lib/prisma";
import { recortarDescripcion } from "@/lib/descripcion";
import { articulosPublicados } from "@/lib/blog";
import { provinciasPublicadas, rutaDeSitios } from "@/lib/provincias";
import {
  distanciaKm,
  formatearKm,
  formatearTiempo,
  tiempoEnCocheAprox,
} from "@/lib/ubicacion";
import { ubicacionActual } from "@/lib/ubicacion-servidor";

// El título y la descripción los pone el layout —si se repitieran aquí, la
// plantilla «%s · Mapa de Pesca» dejaría el nombre dos veces—, así que solo
// hace falta la canónica, para que las visitas con ?utm_... no cuenten como
// otra portada distinta.
//
// La portada sí lleva título propio (absoluto, sin plantilla): es la URL con
// más impresiones de las genéricas —«sitios de pesca», «mapa de pesca»,
// «pantanos para pescar»— y el título de marca no decía nada de eso. Las
// cifras salen de la base de datos para que nunca mientan.
export async function generateMetadata(): Promise<Metadata> {
  const [sitios, provincias] = await Promise.all([
    prisma.sitio.count({ where: { provincia: { publicada: true } } }),
    prisma.provincia.count({ where: { publicada: true } }),
  ]);
  const titulo = "Mapa de Pesca: sitios y pantanos para pescar en Andalucía";
  const descripcion = recortarDescripcion(
    `Dónde pescar en Andalucía: ${sitios} embalses y ríos en ${provincias} provincias, con sus especies, el nivel del agua y qué hacer con cada pez según el BOJA.`,
  );
  return {
    title: { absolute: titulo },
    description: descripcion,
    alternates: { canonical: "/" },
    openGraph: { url: "/", title: titulo, description: descripcion },
  };
}

export const dynamic = "force-dynamic";

/**
 * Sin ubicación no hay «lo más cercano»: se reparte por turnos entre
 * provincias para que los destacados no salgan todos de la misma.
 */
function porTurnos<T extends { provincia: { slug: string } }>(lista: T[]): T[] {
  const grupos = new Map<string, T[]>();
  for (const s of lista) {
    const g = grupos.get(s.provincia.slug) ?? [];
    g.push(s);
    grupos.set(s.provincia.slug, g);
  }
  const salida: T[] = [];
  const colas = [...grupos.values()];
  for (let i = 0; salida.length < lista.length; i++) {
    for (const cola of colas) if (cola[i]) salida.push(cola[i]);
  }
  return salida;
}

/** Mes actual, para saber qué sitios están en su mejor época. */
function mesActual() {
  return new Date().getMonth() + 1;
}

export default async function Home() {
  const [usuario, ubicacion] = await Promise.all([
    usuarioOpcional(),
    ubicacionActual(),
  ]);
  const mes = mesActual();

  const [
    rutaSitios,
    provincias,
    sitios,
    ultimas,
    totalCapturas,
    especiesDistintas,
    mayor,
    articulos,
  ] = await Promise.all([
      rutaDeSitios(),
      provinciasPublicadas(),
      // Todos los publicados, sin cortar. Aquí había un `take: 20` de cuando
      // solo estaba Sevilla, y con tres provincias se llevaba por delante los
      // siete embalses de Córdoba y tres de Cádiz: al ordenar por el tiempo
      // desde Dos Hermanas, lo que cae fuera del corte es siempre lo de más
      // lejos, o sea la provincia que se acaba de publicar.
      //
      // Rompía dos cosas a la vez. El mapa de la portada no pintaba Córdoba
      // entera, y los tres sitios destacados se elegían entre esos 20 aunque
      // el visitante hubiera dicho de dónde sale: a alguien de Córdoba no le
      // podía salir un embalse de Córdoba. El mismo fallo que el filtro de «a
      // cuánto en coche», que también medía desde Dos Hermanas.
      prisma.sitio.findMany({
        where: { provincia: { publicada: true } },
        orderBy: [{ provincia: { nombre: "asc" } }, { nombre: "asc" }],
        select: {
          slug: true,
          nombre: true,
          tipo: true,
          municipio: true,
          tiempoCocheMin: true,
          mejorEpoca: true,
          latitud: true,
          longitud: true,
          avisosSanitarios: true,
          imagenUrl: true,
          imagenAutor: true,
          imagenLicencia: true,
          provincia: { select: { slug: true, nombre: true } },
        },
      }),
      prisma.captura.findMany({
        orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
        take: 6,
        include: {
          usuario: { select: { nombre: true } },
          especie: { select: { nombreComun: true, estadoLegal: true, imagenUrl: true } },
          sitio: { select: { nombre: true } },
          fotos: { orderBy: { esPrincipal: "desc" }, take: 1 },
        },
      }),
      prisma.captura.count(),
      prisma.captura
        .findMany({ distinct: ["especieId"], select: { especieId: true } })
        .then((r) => r.length),
      prisma.captura.findFirst({
        where: { pesoGramos: { not: null } },
        orderBy: { pesoGramos: "desc" },
        select: {
          id: true,
          pesoGramos: true,
          especie: { select: { nombreComun: true } },
          usuario: { select: { nombre: true } },
        },
      }),
      articulosPublicados(3),
    ]);

  // "En temporada": los que tienen este mes marcado como buena época.
  const enTemporada = sitios.filter((s) => {
    try {
      const meses: unknown = JSON.parse(s.mejorEpoca);
      return Array.isArray(meses) && meses.includes(mes);
    } catch {
      return false;
    }
  });
  // Con ubicación, los tres que se enseñan son los que le pillan más cerca a
  // quien mira, no los más cercanos a Dos Hermanas. Sin ella, el orden que
  // trae la consulta.
  const candidatos = enTemporada.length >= 3 ? enTemporada : sitios;
  const destacados = (
    ubicacion
      ? candidatos
          .map((s) => ({ ...s, distanciaUsuarioKm: distanciaKm(ubicacion, s) }))
          .sort((a, b) => a.distanciaUsuarioKm - b.distanciaUsuarioKm)
      : porTurnos(candidatos).map((s) => ({ ...s, distanciaUsuarioKm: undefined }))
  ).slice(0, 3);

  // Para el buscador de la portada: todo lo publicado, con su provincia.
  const buscables = sitios.map((s) => ({
    nombre: s.nombre,
    municipio: s.municipio,
    provincia: s.provincia.nombre,
    ruta: `/${s.provincia.slug}/${s.slug}`,
  }));
  const totalSitios = sitios.length;
  const totalEspecies = await prisma.especie.count();

  // Los puntos del mapa de la portada. Se pintan todos, no solo los
  // destacados: el mapa vale precisamente para ver el conjunto.
  const puntos = sitios.map((s) => ({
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
  }));

  // Para la portada, la foto de uno de los sitios que están en su mejor época.
  const fotoPortada =
    destacados.find((s) => s.imagenUrl) ?? sitios.find((s) => s.imagenUrl) ?? null;

  return (
    <div>
      {/* --- Portada a sangre: la foto ocupa la pantalla de borde a borde y el
          titular va encima, no debajo. Es lo primero que ve quien llega de
          Google y tiene que decir de qué va esto en dos segundos. --- */}
      {/* La foto va de fondo y el contenido manda en la altura: con altura fija
          y el texto colocado encima en absoluto, en un móvil estrecho el
          titular crecía hacia arriba y se salía por encima de la cabecera. */}
      <section className="relative isolate overflow-hidden bg-ribera-950">
        <div aria-hidden className="absolute inset-0 -z-10">
          {/* La foto real de uno de los sitios en temporada. Si no hubiera
              ninguna, la ilustración: la portada nunca queda vacía. */}
          {fotoPortada ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              // Va de fondo, bajo un degradado oscuro: en móvil basta con una
              // copia algo menor (Lighthouse en Moto G: 640 px en vez de 960 px,
              // 37 KB en vez de 80 KB), que es la imagen del LCP de la portada.
              {...atributosFoto(fotoPortada.imagenUrl ?? "", "(min-width: 768px) 100vw, 75vw")}
              alt=""
              width={1600}
              height={900}
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <Portada className="h-full w-full" />
          )}
          {/* Oscurecido para que el texto cumpla contraste (≥ 4,5:1) sobre
              cualquier foto, más fuerte abajo, donde va el texto. */}
          <div className="absolute inset-0 bg-gradient-to-t from-ribera-950/95 via-ribera-950/60 to-ribera-950/35" />
        </div>

        <div className="contenedor flex min-h-[34rem] flex-col justify-end pt-16 pb-8 sm:min-h-[36rem] md:pb-14 lg:min-h-[40rem]">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-ribera-200">
            {usuario ? `Hola, ${usuario.nombre}` : "Guía de pesca continental\u00a0· Andalucía"}
          </p>
          <h1 className="titulo-hero mt-3 max-w-4xl text-white">
            {usuario ? "¿Nos vamos a pescar?" : "Dónde pescar en Andalucía"}
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90 md:text-xl">
            {totalSitios} embalses y ríos con sus especies, el nivel del agua y
            qué hacer con cada pez según la normativa de especies invasoras.
          </p>

          <div className="mt-6">
            <BuscadorSitios sitios={buscables} />
          </div>

          {/* Acceso directo a cada provincia: un toque y estás en su listado. */}
          <nav aria-label="Provincias" className="mt-5">
            <ul className="flex flex-wrap gap-2">
              {provincias.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/${p.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 font-semibold text-white backdrop-blur-sm hover:bg-white/20"
                  >
                    {p.nombre}
                    <span className="cifras text-sm font-normal text-white/75">
                      {p._count.sitios}
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/especies"
                  className="inline-flex min-h-11 items-center rounded-full bg-white px-4 font-semibold text-ribera-900 hover:bg-ribera-50"
                >
                  Qué hacer con cada pez →
                </Link>
              </li>
            </ul>
          </nav>

          {fotoPortada?.imagenAutor && (
            <p className="mt-6 text-xs text-white/70">
              Foto: {fotoPortada.nombre} · {fotoPortada.imagenAutor}
              {fotoPortada.imagenLicencia && ` · ${fotoPortada.imagenLicencia}`}
            </p>
          )}
        </div>
      </section>

      {/* Lo que tiene cada ficha, en tres líneas. Es lo que distingue esta guía
          de un listado de embalses. */}
      <section aria-label="Qué encontrarás" className="border-b border-borde bg-fondo-elevado">
        <ul className="contenedor grid gap-px py-0 sm:grid-cols-3">
          <li className="flex gap-3 py-4 sm:py-6">
            <span aria-hidden className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ambar-fondo font-bold text-ambar-texto">!</span>
            <p className="leading-snug">
              <strong className="block">Qué hacer con el pez</strong>
              <span className="text-texto-suave">Devolver, sacrificar o área delimitada, sitio a sitio.</span>
            </p>
          </li>
          <li className="flex gap-3 py-4 sm:py-6">
            <span aria-hidden className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-agua-100 font-bold text-agua-800">%</span>
            <p className="leading-snug">
              <strong className="block">Nivel del agua con fecha</strong>
              <span className="text-texto-suave">Del boletín hidrológico, con el día en que se midió.</span>
            </p>
          </li>
          <li className="flex gap-3 py-4 sm:py-6">
            <span aria-hidden className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-verde-fondo font-bold text-verde-texto">✓</span>
            <p className="leading-snug">
              <strong className="block">{totalEspecies} especies, con foto</strong>
              <span className="text-texto-suave">Para identificarlas antes de decidir.</span>
            </p>
          </li>
        </ul>
      </section>

      {/* --- De dónde sale quien mira: con eso se ordenan las fichas por
          cercanía. Voluntario: sin él no se enseñan distancias. --- */}
      <div className="contenedor pt-8">
        <SelectorUbicacion actual={ubicacion} variante="barra" />
      </div>

      <div className="contenedor space-y-16 py-12 md:py-16">
        {/* --- Provincias --- */}
        <section id="provincias" className="scroll-mt-20">
          <h2 className="titulo-seccion mb-5 font-bold">Elige provincia</h2>

          {/* La rejilla se ajusta a cuántas hay. Con una sola provincia, tres
              columnas dejaban la única tarjeta encogida en una esquina y la
              sección parecía rota en vez de recién empezada. */}
          <ul
            className={`grid gap-5 ${
              provincias.length >= 3
                ? "sm:grid-cols-2 lg:grid-cols-3"
                : provincias.length === 2
                  ? "sm:grid-cols-2"
                  : "max-w-3xl"
            }`}
          >
            {provincias.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/${p.slug}`}
                  className="tarjeta tarjeta-enlace group flex h-full min-h-28 flex-row overflow-hidden sm:flex-col"
                >
                  {/* En el móvil, foto a la izquierda y texto al lado: cinco
                      tarjetas a pantalla completa eran 2.400 px de scroll. */}
                  <div className="relative w-28 shrink-0 overflow-hidden sm:aspect-[16/9] sm:w-auto">
                    <BandaSitio
                      tipo="embalse"
                      imagenUrl={p.imagenUrl}
                      slug={`provincia-${p.slug}`}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 112px"
                      alt={`Paisaje de agua para pescar en la provincia de ${p.nombre}`}
                      credito={
                        p.imagenAutor
                          ? `${p.imagenAutor}${p.imagenLicencia ? ` · ${p.imagenLicencia}` : ""}`
                          : null
                      }
                      className="foto-zoom absolute inset-0 h-full w-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-center p-4 sm:justify-start sm:p-6">
                  <h3 className="text-xl font-semibold leading-tight">
                    Pescar en {p.nombre}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-acento">
                    {p.comunidad} ·{" "}
                    {p._count.sitios === 1
                      ? "1 sitio"
                      : `${p._count.sitios} sitios`}
                  </p>
                  {p.descripcion && (
                    <p
                      // `line-clamp` necesita display: -webkit-box, y un `sm:block`
                      // al lado lo pisaba: en escritorio salía el texto entero.
                      className={`mt-3 hidden leading-relaxed text-texto-suave ${
                        provincias.length > 1 ? "sm:line-clamp-4" : "sm:block"
                      }`}
                    >
                      {p.descripcion}
                    </p>
                  )}
                  <span className="mt-4 hidden font-semibold text-acento underline underline-offset-4 sm:inline">
                    Ver los sitios de {p.nombre}
                  </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {/* Las páginas por ciudad: «cerca de Marbella», «cerca de Jerez».
              Un bloque compacto debajo de las provincias, que es donde se
              decide por dónde empezar. */}
          <EnlacesCiudades className="mt-8" />
        </section>

        {/* --- El mapa, en la portada. Buscar dónde pescar es una pregunta
            geográfica: la mayoría quiere ver qué tiene cerca antes que leer
            una lista ordenada por minutos en coche. --- */}
        {puntos.length > 0 && (
          <section>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="titulo-seccion font-bold">Dónde están</h2>
                <p className="mt-1 text-lg text-texto-suave">
                  {puntos.length === 1 ? "1 sitio" : `${puntos.length} sitios`}.
                  Pulsa un punto para abrir su ficha.
                </p>
              </div>
              {rutaSitios !== "/" && (
                <Link
                  // Con varias provincias, rutaSitios es «/donde-pescar» y el mapa
                  // de todas está en «/mapa»: «/donde-pescar/mapa» daba un 404.
                  // Es el mismo criterio que el botón «Mapa» de la navegación.
                  href={
                    rutaSitios === "/donde-pescar" ? "/mapa" : `${rutaSitios}/mapa`
                  }
                  className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-4"
                >
                  Abrir el mapa completo
                </Link>
              )}
            </div>

            <div className="h-[18rem] overflow-hidden rounded-2xl border border-borde sm:h-[24rem] md:h-[32rem]">
              <MapaSitios sitios={puntos} />
            </div>

            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold text-texto-suave">
                Sobre el mapa
              </summary>
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-texto-suave">
                {AVISO_COORDENADAS_APROXIMADAS} Necesita conexión: las teselas
                vienen de OpenStreetMap.
              </p>
            </details>
          </section>
        )}

        {/* --- Sitios destacados de la provincia con datos --- */}
        {destacados.length > 0 && (
          <section>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="titulo-seccion font-bold">
                  {enTemporada.length >= 3 ? "Ahora mismo" : "Para empezar"}
                </h2>
                <p className="mt-1 text-lg text-texto-suave">
                  {enTemporada.length >= 3
                    ? "Sitios que están en su mejor época este mes."
                    : "Algunos de los sitios de la guía."}
                </p>
              </div>
              <Link
                href={rutaSitios}
                className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-4"
              >
                Verlos todos
              </Link>
            </div>

            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {destacados.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/${s.provincia.slug}/${s.slug}`}
                    className="tarjeta tarjeta-enlace flex h-full flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <BandaSitio
                        tipo={s.tipo}
                        imagenUrl={s.imagenUrl}
                        slug={s.slug}
                        alt={`${s.nombre}, lugar de pesca destacado`}
                        className="foto-zoom absolute inset-0 h-full w-full"
                      />
                      <div
                        aria-hidden
                        className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <h3 className="text-lg font-bold leading-tight text-white [text-shadow:0_1px_4px_rgb(0_0_0/0.5)]">
                          {s.nombre}
                        </h3>
                        <p className="text-sm text-white/80">
                          {ETIQUETA_TIPO_SITIO[s.tipo as TipoSitio]} ·{" "}
                          {s.municipio}
                        </p>
                      </div>
                    </div>
                    {s.distanciaUsuarioKm !== undefined && (
                      <p className="px-4 pb-4 font-bold tabular-nums text-acento">
                        A aprox.{" "}
                        {formatearTiempo(tiempoEnCocheAprox(s.distanciaUsuarioKm))}{" "}
                        <span className="font-normal text-texto-suave">
                          ({formatearKm(s.distanciaUsuarioKm)} en línea recta)
                        </span>
                      </p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* --- Últimas capturas --- */}
        {ultimas.length > 0 && (
          <section>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="titulo-seccion font-bold">Lo último que ha caído</h2>
                {totalCapturas > 0 && (
                  <p className="mt-1 text-texto-suave">
                    {totalCapturas} capturas de {especiesDistintas} especies
                    {mayor?.pesoGramos
                      ? `. La más gorda, ${formatearPeso(mayor.pesoGramos)} de ${mayor.especie.nombreComun}.`
                      : "."}
                  </p>
                )}
              </div>
              <Link
                href="/capturas"
                className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-4"
              >
                Ver el ranking
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {ultimas.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/capturas/${c.id}`}
                    className="tarjeta tarjeta-enlace block overflow-hidden"
                  >
                    <div className="aspect-square overflow-hidden">
                      {c.fotos[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          {...atributosFoto(c.fotos[0].url, "(min-width: 1024px) 16vw, (min-width: 640px) 25vw, 50vw", { maximo: 640 })}
                          loading="lazy"
                          decoding="async"
                          alt={c.especie.nombreComun}
                          className="foto-zoom h-full w-full object-cover"
                        />
                      ) : (
                        <FotoEspecie
                          nombre={c.especie.nombreComun}
                          imagenUrl={c.especie.imagenUrl}
                          estadoLegal={c.especie.estadoLegal}
                          className="h-full w-full"
                        />
                      )}
                    </div>
                    <p className="truncate px-3 pt-2 font-semibold">
                      {c.especie.nombreComun}
                    </p>
                    <p className="truncate px-3 pb-3 text-sm text-texto-suave">
                      {c.usuario.nombre} · {formatearFechaCorta(c.fecha)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* --- Blog: las preguntas que no responde una ficha de embalse. --- */}
        {articulos.length > 0 && (
          <section>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <h2 className="titulo-seccion font-bold">Antes de salir</h2>
                <p className="mt-1 text-lg text-texto-suave">
                  Licencias, normativa y lo que conviene saber.
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-4"
              >
                Ver el blog
              </Link>
            </div>

            <ul className="grid gap-5 lg:grid-cols-3">
              {articulos.map((a) => (
                <li key={a.slug}>
                  <Link
                    href={`/blog/${a.slug}`}
                    className="tarjeta tarjeta-enlace flex h-full flex-col p-6"
                  >
                    <h3 className="text-lg font-bold leading-tight">
                      {a.titulo}
                    </h3>
                    <p className="mt-2 flex-auto leading-relaxed text-texto-suave">
                      {a.entradilla}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* --- Empezar --- */}
        <section className="tarjeta overflow-hidden bg-ribera-800 p-8 text-center text-ribera-50 md:p-12">
          <h2 className="titulo-seccion font-bold">
            {usuario ? "¿Has pescado algo?" : "Apunta lo que pesques"}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-ribera-100">
            Foto, peso y sitio. Con eso entras en el ranking y la guía se va
            afinando: las abundancias que trae de fábrica son estimaciones
            nuestras, y lo que de verdad cae lo dicen las capturas.
          </p>
          <Link
            href={usuario ? "/capturas/nueva" : "/registro"}
            className="mt-6 inline-flex min-h-touch items-center justify-center rounded-xl bg-ribera-50 px-8 text-lg font-bold text-ribera-900 hover:bg-white"
          >
            {usuario ? "Registrar captura" : "Crear cuenta y empezar"}
          </Link>
        </section>
      </div>
    </div>
  );
}
