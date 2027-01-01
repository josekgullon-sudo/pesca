import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticulosRelacionados } from "@/components/ArticulosRelacionados";
import { AvisoLegal } from "@/components/AvisoLegal";
import { BarraAbundancia } from "@/components/BarraAbundancia";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { FotoEspecie } from "@/components/FotoEspecie";
import { SubirFoto } from "@/components/SubirFoto";
import { SemaforoLegal } from "@/components/SemaforoLegal";
import { AVISO_ABUNDANCIAS_ESTIMADAS } from "@/lib/avisos";
import {
  ETIQUETA_COMESTIBILIDAD,
  ETIQUETA_PROBABILIDAD,
  ETIQUETA_TIPO_APAREJO,
  ETIQUETA_TIPO_SITIO,
  type Comestibilidad,
  type Probabilidad,
  type TipoAparejo,
  type TipoSitio,
} from "@/lib/enums";
import { metadatosDePagina } from "@/lib/marca";
import { usuarioOpcional } from "@/lib/auth";
import { articulosDe } from "@/lib/blog";
import { prisma } from "@/lib/prisma";
import { tamanosDe } from "@/lib/tamanos-especies";
import { schemaEspecie, schemaMigas } from "@/lib/schema";
import { IDENTIFICACION } from "@/lib/identificacion";
import { consejosPorEstacion } from "@/lib/temporada";

export const dynamic = "force-dynamic";

async function cargarEspecie(slug: string) {
  return prisma.especie.findUnique({
    where: { slug },
    include: {
      sitios: {
        where: { sitio: { provincia: { publicada: true } } },
        include: { sitio: { include: { provincia: true } } },
        orderBy: { abundancia: "desc" },
      },
      aparejos: {
        include: { aparejo: true },
        orderBy: { efectividad: "desc" },
      },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const especie = await prisma.especie.findUnique({
    where: { slug },
    select: {
      nombreComun: true,
      nombreCientifico: true,
      descripcion: true,
      imagenUrl: true,
      estadoLegal: true,
    },
  });
  if (!especie) return { title: "Especie" };

  // El título prometía «cómo pescarla» en TODAS las fichas, incluidas las de
  // las especies cuya pesca está prohibida. En el cangrejo rojo eso es decir
  // en el propio resultado de Google lo contrario de lo que dice la página, y
  // atrae justo a quien viene buscando cómo cogerlos.
  const noSePuede = NO_SE_PUEDEN_BUSCAR.has(especie.estadoLegal);

  return metadatosDePagina({
    // Quien busca "carpa" quiere saber si se puede pescar y cómo, no leer una
    // enciclopedia: el título lo dice y así compite con las fichas genéricas.
    titulo: noSePuede
      ? [
          `${especie.nombreComun}: por qué no se puede pescar y qué hacer si cae`,
          `${especie.nombreComun}: por qué no se puede pescar`,
          `${especie.nombreComun}: qué hacer si cae`,
        ]
      : [
          // Fórmula neutra: «cómo pescarla» salía también en «Barbo» o «Lucio».
          `${especie.nombreComun}: dónde y cómo se pesca y qué dice la ley`,
          `${especie.nombreComun}: cómo se pesca y qué dice la ley`,
          `${especie.nombreComun}: cómo se pesca`,
        ],
    descripcion: noSePuede
      ? `${especie.nombreComun} (${especie.nombreCientifico}): su pesca no está autorizada. Qué dice la ley, por qué, y qué hacer si pica.`
      : especie.descripcion ||
        `${especie.nombreComun} (${especie.nombreCientifico}): dónde está, cómo se pesca y su situación legal.`,
    ruta: `/especies/${slug}`,
    tipo: "article",
    imagen: especie.imagenUrl,
  });
}

/** Con estas no se puede ni salir a buscarlas, así que no se recomiendan aparejos. */
const NO_SE_PUEDEN_BUSCAR = new Set(["prohibida", "invasora_no_pescable"]);

const CLASE_COMESTIBLE: Record<Comestibilidad, string> = {
  si: "bg-verde-fondo text-verde-texto",
  desaconsejado: "bg-ambar-fondo text-ambar-texto",
  no: "bg-rojo-fondo text-rojo-texto",
};

export default async function FichaEspecie({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [especie, usuario, articulos] = await Promise.all([
    cargarEspecie(slug),
    usuarioOpcional(),
    articulosDe({ especieSlug: slug }),
  ]);
  if (!especie) notFound();

  const noSeBusca = NO_SE_PUEDEN_BUSCAR.has(especie.estadoLegal);
  const tamanos = tamanosDe(especie.slug);
  const comestible = especie.comestible as Comestibilidad;

  return (
    <article className="contenedor py-10 md:py-14">
      <DatosEstructurados
        schema={[
          schemaEspecie({
            nombreComun: especie.nombreComun,
            nombreCientifico: especie.nombreCientifico,
            descripcion: especie.descripcion,
            imagenUrl: especie.imagenUrl,
            ruta: `/especies/${especie.slug}`,
          }),
          schemaMigas([
            { nombre: "Inicio", ruta: "/" },
            { nombre: "Especies", ruta: "/especies" },
            {
              nombre: especie.nombreComun,
              ruta: `/especies/${especie.slug}`,
            },
          ]),
        ]}
      />

      <nav
        aria-label="Migas de pan"
        className="mb-4 flex flex-wrap items-center gap-x-2 text-sm"
      >
        <Link href="/" className="inline-flex min-h-11 min-w-11 items-center text-texto-suave underline underline-offset-2">
          Inicio
        </Link>
        <span aria-hidden className="text-texto-suave">
          ›
        </span>
        <Link
          href="/especies"
          className="inline-flex min-h-11 min-w-11 items-center font-semibold text-acento underline underline-offset-2"
        >
          Especies
        </Link>
      </nav>

      {/* Con foto, cabecera grande; sin ella, la silueta pequeña al lado del
          título, que ocupando media pantalla quedaría ridícula. */}
      {especie.imagenUrl && (
        <figure className="mb-6">
          <FotoEspecie
            nombre={especie.nombreComun}
            imagenUrl={especie.imagenUrl}
            estadoLegal={especie.estadoLegal}
            className="h-56 w-full rounded-xl sm:h-72"
            prioridad
          />
          {(especie.imagenAutor || especie.imagenLicencia) && (
            <figcaption className="mt-2 text-xs text-texto-suave">
              Foto: {especie.imagenAutor ?? "autor no indicado"}
              {especie.imagenLicencia && ` · ${especie.imagenLicencia}`}
              {especie.imagenFuente && (
                <>
                  {"\u00a0· "}
                  <a
                    href={especie.imagenFuente}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                  >
                    Wikimedia Commons ↗
                  </a>
                </>
              )}
            </figcaption>
          )}
        </figure>
      )}

      <header className="mb-6 flex items-center gap-4">
        {!especie.imagenUrl && (
          <FotoEspecie
            nombre={especie.nombreComun}
            imagenUrl={null}
            estadoLegal={especie.estadoLegal}
            className="h-24 w-24 shrink-0 rounded-xl"
          />
        )}
        <div className="min-w-0">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            {especie.nombreComun}
          </h1>
          <p className="mt-1 text-lg italic text-texto-suave">
            {especie.nombreCientifico}
          </p>
          <p className="mt-1 text-sm font-semibold text-texto-suave">
            {especie.esAutoctona ? "Especie autóctona" : "Especie introducida"}
          </p>
        </div>
      </header>

      {/* Al lado de la foto, no en la columna lateral: quien viene a cambiar
          una imagen la está mirando, y ahí abajo no lo encontraba nadie. */}
      {usuario?.esAdmin && (
        <SubirFoto
          tipo="especie"
          slug={especie.slug}
          nombre={especie.nombreComun}
          tieneFoto={Boolean(especie.imagenUrl)}
        />
      )}

      {/* El semáforo va lo primero y a ancho completo: es el dato que decide
          qué haces con el pez que tienes en la mano. */}
      <div className="mb-8">
        <SemaforoLegal estado={especie.estadoLegal} />
      </div>

      <div className="lg:grid lg:grid-cols-[1fr_20rem] lg:items-start lg:gap-10">
        <div className="space-y-8">
          <section>
            <h2 className="mb-2 text-xl font-bold">Cómo es</h2>
            <p className="max-w-prose leading-relaxed">{especie.descripcion}</p>
            {IDENTIFICACION[especie.slug]?.origen && (
              <p className="mt-3 max-w-prose leading-relaxed">{IDENTIFICACION[especie.slug]!.origen}</p>
            )}
          </section>

          {IDENTIFICACION[especie.slug] && (
            <section aria-labelledby="no-confundir">
              <h2 id="no-confundir" className="mb-2 text-xl font-bold">
                Cómo no confundirla
              </h2>
              <ul className="max-w-prose space-y-3">
                {IDENTIFICACION[especie.slug]!.confusiones.map((c) => (
                  <li key={c.con} className="tarjeta p-4 leading-relaxed">
                    <p className="font-bold">
                      Con{" "}
                      {c.slugCon ? (
                        <Link href={`/especies/${c.slugCon}`} className="underline underline-offset-2">
                          {c.con.toLowerCase()}
                        </Link>
                      ) : (
                        c.con.toLowerCase()
                      )}
                    </p>
                    <p className="mt-1">{c.clave}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="mb-2 text-xl font-bold">
              {noSeBusca ? "Cómo suele caer" : "Cómo se pesca"}
            </h2>
            <p className="max-w-prose leading-relaxed">
              {especie.comoPescarla}
            </p>
          </section>

          {IDENTIFICACION[especie.slug]?.siCae && (
            <section aria-labelledby="si-cae">
              <h2 id="si-cae" className="mb-2 text-xl font-bold">
                Si cae por accidente
              </h2>
              <ol className="max-w-prose list-decimal space-y-1 pl-6 leading-relaxed">
                {IDENTIFICACION[especie.slug]!.siCae!.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ol>
            </section>
          )}

          {consejosPorEstacion(especie.slug).length > 0 && (
            <section aria-labelledby="por-estaciones">
              <h2 id="por-estaciones" className="mb-2 text-xl font-bold">
                Cómo come en cada estación
              </h2>
              <dl className="max-w-prose space-y-2 leading-relaxed">
                {consejosPorEstacion(especie.slug).map((c) => (
                  <div key={c.estacion}>
                    <dt className="inline font-semibold">En {c.estacion}: </dt>
                    <dd className="inline">{c.texto}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-sm text-texto-suave">
                Con el cebo solo en el anzuelo: cebar el agua está prohibido fuera de las competiciones oficiales (artículo 9.4 de la Orden de 13 de enero de 2023).
              </p>
            </section>
          )}

          {tamanos && (
            <section aria-labelledby="tamano-y-records">
              <h2 id="tamano-y-records" className="mb-2 text-xl font-bold">
                Tamaño y récords
              </h2>
              <ul className="max-w-prose space-y-3 leading-relaxed">
                {[...tamanos.tamano, ...tamanos.records].map((d) => (
                  <li key={d.fuente.url + d.texto.slice(0, 20)}>
                    {d.texto}{" "}
                    <span className="text-sm text-texto-suave">
                      (Fuente:{" "}
                      <a
                        href={d.fuente.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-2"
                      >
                        {d.fuente.nombre}
                      </a>
                      , {d.fuente.fecha})
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-texto-suave">
                {tamanos.nota}
              </p>
            </section>
          )}

          <section>
            <h2 className="mb-1 text-xl font-bold">Dónde se encuentra</h2>
            {especie.sitios.length === 0 ? (
              <p className="text-texto-suave">
                No está anotada en ningún sitio de la guía.
              </p>
            ) : (
              <>
                <p className="mb-3 max-w-prose text-sm leading-relaxed text-texto-suave">
                  {AVISO_ABUNDANCIAS_ESTIMADAS}
                </p>
                <ul className="grid gap-3 xl:grid-cols-2">
                  {especie.sitios.map((se) => (
                    <li key={se.sitioId}>
                      <Link
                        href={`/${se.sitio.provincia.slug}/${se.sitio.slug}`}
                        className="flex h-full flex-col tarjeta p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold leading-tight">
                              {se.sitio.nombre}
                            </h3>
                            <p className="text-sm text-texto-suave">
                              {ETIQUETA_TIPO_SITIO[se.sitio.tipo as TipoSitio]}
                            </p>
                          </div>
                          <BarraAbundancia valor={se.abundancia} />
                        </div>

                        <p className="mt-2 text-sm font-semibold text-texto-suave">
                          {ETIQUETA_PROBABILIDAD[
                            se.probabilidadCaptura as Probabilidad
                          ] ?? se.probabilidadCaptura}
                          {se.mejorTecnica && ` · a ${se.mejorTecnica}`}
                        </p>

                        {se.notas && (
                          <p className="mt-2 text-[0.95rem] leading-relaxed">
                            {se.notas}
                          </p>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {!noSeBusca && especie.aparejos.length > 0 && (
            <section>
              <h2 className="mb-3 text-xl font-bold">Con qué</h2>
              <ul className="space-y-2">
                {especie.aparejos.map((ae) => (
                  <li
                    key={ae.aparejoId}
                    className="tarjeta p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-bold leading-tight">
                          {ae.aparejo.nombre}
                        </p>
                        <p className="text-sm text-texto-suave">
                          {ETIQUETA_TIPO_APAREJO[
                            ae.aparejo.tipo as TipoAparejo
                          ] ?? ae.aparejo.tipo}
                          {ae.aparejo.precioAproxEur !== null &&
                            ` · unos ${ae.aparejo.precioAproxEur} €`}
                        </p>
                      </div>
                      <BarraAbundancia
                        valor={ae.efectividad}
                        etiqueta="Efectividad"
                      />
                    </div>
                    {ae.notas && (
                      <p className="mt-2 text-[0.95rem] leading-relaxed">
                        {ae.notas}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ArticulosRelacionados articulos={articulos} />
        </div>

        <aside className="mt-8 space-y-6 lg:mt-0 lg:sticky lg:top-6">
          <section>
            <h2 className="mb-2 text-xl font-bold">¿Se come?</h2>
            <div
              className={`rounded-xl p-4 ${CLASE_COMESTIBLE[comestible] ?? "bg-chip-fondo text-chip-texto"}`}
            >
              <p className="font-bold">
                {ETIQUETA_COMESTIBILIDAD[comestible] ?? especie.comestible}
              </p>
              {especie.notasComestibilidad && (
                <p className="mt-1 leading-relaxed">
                  {especie.notasComestibilidad}
                </p>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-bold">Qué dice la ley</h2>
            <div className="rounded-xl border-2 border-ambar-texto/25 bg-ambar-fondo p-4 text-ambar-texto">
              <p className="leading-relaxed">{especie.notasLegales}</p>
            </div>
          </section>

          {especie.tallaMinimaCm !== null && (
            <section>
              <h2 className="mb-2 text-xl font-bold">Talla mínima</h2>
              <p className="tarjeta p-4 text-2xl font-bold">
                {especie.tallaMinimaCm} cm
              </p>
            </section>
          )}

          <AvisoLegal variante="destacado" />
        </aside>
      </div>
    </article>
  );
}
