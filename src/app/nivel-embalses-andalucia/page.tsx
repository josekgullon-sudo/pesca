import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { prisma } from "@/lib/prisma";
import { metadatosDePagina } from "@/lib/marca";
import { schemaMigas } from "@/lib/schema";
import {
  diferenciaConLoNormal,
  ordenarPorNivel,
  resumirNiveles,
  type EmbalseConNivel,
} from "@/lib/resumen-niveles";

export const dynamic = "force-dynamic";

const RUTA = "/nivel-embalses-andalucia";
const BOLETIN_URL =
  "https://www.miteco.gob.es/es/agua/temas/evaluacion-de-los-recursos-hidricos/boletin-hidrologico.html";

export const metadata: Metadata = metadatosDePagina({
  titulo: [
    "Nivel de los embalses de Andalucía esta semana, por provincia",
    "Nivel de los embalses de Andalucía, por provincia",
  ],
  descripcion:
    "Cuánta agua llevan esta semana los embalses de pesca de Andalucía, provincia a provincia: porcentaje, hectómetros y comparación con lo normal, según el MITECO.",
  ruta: RUTA,
});

const numero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0, useGrouping: "always" });
const fechaLarga = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Madrid",
});
const fechaCorta = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Madrid",
});

/** Los mismos umbrales que la ficha de cada embalse. */
function color(p: number) {
  if (p >= 60) return { barra: "bg-verde-texto", texto: "text-verde-texto" };
  if (p >= 30) return { barra: "bg-ambar-texto", texto: "text-ambar-texto" };
  return { barra: "bg-rojo-texto", texto: "text-rojo-texto" };
}

function Barra({ porcentaje, alta = false }: { porcentaje: number; alta?: boolean }) {
  const c = color(porcentaje);
  return (
    <div className={`${alta ? "h-3" : "h-2"} overflow-hidden rounded-full bg-chip-fondo`} aria-hidden="true">
      <div className={`h-full rounded-full ${c.barra}`} style={{ width: `${Math.min(100, Math.max(0, porcentaje))}%` }} />
    </div>
  );
}

function Diferencia({ puntos }: { puntos: number | null }) {
  if (puntos === null) return null;
  if (puntos === 0) return <span className="text-texto-suave">como suele estar</span>;
  return (
    <span className={puntos > 0 ? "text-verde-texto" : "text-rojo-texto"}>
      {Math.abs(puntos)} {Math.abs(puntos) === 1 ? "punto" : "puntos"} {puntos > 0 ? "por encima" : "por debajo"} de lo normal
    </span>
  );
}

type Provincia = { slug: string; nombre: string; embalses: EmbalseConNivel[] };

async function cargar(): Promise<Provincia[]> {
  const sitios = await prisma.sitio.findMany({
    where: { tipo: "embalse", provincia: { publicada: true } },
    select: {
      slug: true,
      nombre: true,
      nivelHm3: true,
      nivelPorcentaje: true,
      capacidadHm3: true,
      nivelFecha: true,
      nivelMedianaHistorica: true,
      provincia: { select: { slug: true, nombre: true } },
    },
  });
  const porProvincia = new Map<string, Provincia>();
  for (const { provincia, ...s } of sitios) {
    const p = porProvincia.get(provincia.slug) ?? { ...provincia, embalses: [] };
    p.embalses.push(s);
    porProvincia.set(provincia.slug, p);
  }
  return [...porProvincia.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

/**
 * El nivel de todos los embalses de la guía en una sola página. Lo que se
 * busca es «cómo están los embalses», y la respuesta tiene que estar arriba,
 * sin bajar: el total, la fecha del boletín y el salto a cada provincia.
 *
 * El dato es el del Boletín Hidrológico semanal. Por eso dice «esta semana» y
 * enseña la fecha: llamarlo «hoy» o «en tiempo real» sería mentir.
 */
export default async function PaginaNivelEmbalses() {
  const provincias = await cargar();
  const todos = provincias.flatMap((p) => p.embalses);
  const total = resumirNiveles(todos);

  return (
    <div className="contenedor space-y-10 py-8 md:py-14">
      <DatosEstructurados
        schema={schemaMigas([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Nivel de los embalses", ruta: RUTA },
        ])}
      />

      <header className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-acento">Boletín semanal del MITECO</p>
        <h1 className="titulo-pagina mt-1 font-bold">Nivel de los embalses de Andalucía esta semana</h1>

        {total.porcentaje !== null ? (
          <div className="tarjeta mt-5 p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className={`cifras text-5xl font-bold ${color(total.porcentaje).texto}`}>
                {Math.round(total.porcentaje)}%
              </p>
              <p className="cifras text-texto-suave">
                {numero.format(total.volumenHm3)} de {numero.format(total.capacidadHm3)} hm³
              </p>
            </div>
            <div className="mt-3">
              <Barra porcentaje={total.porcentaje} alta />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-texto-suave">
              Suma del agua embalsada en los {total.conDatos} embalses de pesca de esta guía que tienen dato
              {total.ultimaFecha && (
                <>
                  , según el boletín del <strong className="text-texto">{fechaLarga.format(total.ultimaFecha)}</strong>
                </>
              )}
              . No es el total de Andalucía ni tiempo real: el boletín sale cada semana.
            </p>
          </div>
        ) : (
          <p className="mt-4 text-lg text-texto-suave">Ahora mismo no hay datos del boletín cargados.</p>
        )}

        <nav aria-label="Provincias" className="mt-5">
          <ul className="flex flex-wrap gap-2">
            {provincias.map((p) => {
              const r = resumirNiveles(p.embalses);
              return (
                <li key={p.slug}>
                  <a
                    href={`#${p.slug}`}
                    className="inline-flex min-h-touch items-center gap-2 rounded-xl border-2 border-borde bg-fondo-elevado px-3 font-semibold hover:border-acento"
                  >
                    {p.nombre}
                    {r.porcentaje !== null && (
                      <span className={`cifras text-sm ${color(r.porcentaje).texto}`}>{Math.round(r.porcentaje)}%</span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {provincias.map((p) => {
        const r = resumirNiveles(p.embalses);
        const ordenados = ordenarPorNivel(p.embalses);
        const conDato = ordenados.filter((e) => e.nivelPorcentaje !== null);
        const sinDato = ordenados.filter((e) => e.nivelPorcentaje === null);
        return (
          <section key={p.slug} id={p.slug} aria-labelledby={`t-${p.slug}`} className="max-w-3xl scroll-mt-24">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={`t-${p.slug}`} className="text-2xl font-bold">
                Embalses de {p.nombre}
              </h2>
              {r.porcentaje !== null && (
                <p className="cifras text-texto-suave">
                  <span className={`font-bold ${color(r.porcentaje).texto}`}>{Math.round(r.porcentaje)}%</span>{" "}
                  · {numero.format(r.volumenHm3)} de {numero.format(r.capacidadHm3)} hm³
                </p>
              )}
            </div>

            {conDato.length > 0 && (
              <ul className="mt-3 divide-y divide-borde rounded-xl border-2 border-borde">
                {conDato.map((e) => {
                  const pct = e.nivelPorcentaje as number;
                  return (
                    <li key={e.slug} className="p-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <Link
                          href={`/${p.slug}/${e.slug}`}
                          className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-2"
                        >
                          {e.nombre}
                        </Link>
                        <span className={`cifras text-lg font-bold ${color(pct).texto}`}>{Math.round(pct)}%</span>
                      </div>
                      <Barra porcentaje={pct} />
                      <p className="cifras mt-1.5 flex flex-wrap gap-x-3 text-sm text-texto-suave">
                        {e.nivelHm3 !== null && e.capacidadHm3 !== null && (
                          <span>
                            {numero.format(e.nivelHm3)} de {numero.format(e.capacidadHm3)} hm³
                          </span>
                        )}
                        <Diferencia puntos={diferenciaConLoNormal(e)} />
                        {e.nivelFecha && <span>{fechaCorta.format(e.nivelFecha)}</span>}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}

            {sinDato.length > 0 && (
              <p className="mt-3 text-sm leading-relaxed text-texto-suave">
                Sin dato en el boletín:{" "}
                {sinDato.map((e, i) => (
                  <span key={e.slug}>
                    {i > 0 && ", "}
                    <Link href={`/${p.slug}/${e.slug}`} className="underline underline-offset-2">
                      {e.nombre}
                    </Link>
                  </span>
                ))}
                .
              </p>
            )}

            <p className="mt-3">
              <Link
                href={`/${p.slug}`}
                className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-2"
              >
                Dónde pescar en {p.nombre} →
              </Link>
            </p>
          </section>
        );
      })}

      <section aria-labelledby="pesca" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="pesca" className="text-2xl font-bold">Qué significa el nivel para pescar</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Por encima del 60 %</strong>, verde: las orillas de siempre suelen estar en el agua y la
            vegetación y la estructura sumergida quedan a tiro desde la orilla.
          </li>
          <li>
            <strong>Entre el 30 y el 60 %</strong>, ámbar: el agua se retira y deja playas de barro o piedra.
            Cuenta con caminar más y con que algunos accesos queden lejos del agua.
          </li>
          <li>
            <strong>Por debajo del 30 %</strong>, rojo: el pez se concentra en el canal viejo del río y en las
            zonas hondas cerca de la presa. Hay menos agua para buscar, pero los accesos son peores.
          </li>
          <li>
            <strong>Lo normal</strong> es la mediana del porcentaje de ese embalse en estas mismas semanas de
            años anteriores, sacada del propio boletín. Solo aparece cuando hay histórico suficiente.
          </li>
        </ul>
        <p>
          Lo que no cambia con el nivel son las normas: las vedas, las áreas delimitadas de las especies
          invasoras y la prohibición de cebar el agua. Están en{" "}
          <Link href="/blog/vedas-de-pesca-andalucia" className="font-semibold text-acento underline underline-offset-2">
            vedas y normas de pesca en Andalucía
          </Link>
          .
        </p>
      </section>

      <section aria-labelledby="fuente" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="fuente" className="text-2xl font-bold">De dónde sale el dato</h2>
        <p>
          Del{" "}
          <a href={BOLETIN_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-acento underline underline-offset-2">
            Boletín Hidrológico del MITECO
          </a>
          , que publica cada semana el volumen de cada embalse. Lo emparejamos con cada ficha de la guía y, si
          el emparejamiento no es seguro, preferimos dejar el embalse sin dato antes que enseñar el de otro.
        </p>
        <p>
          ¿Quieres este dato en tu web? Usa el{" "}
          <Link href="/widget" className="font-semibold text-acento underline underline-offset-2">widget del nivel</Link>, o descarga los
          embalses en los{" "}
          <Link href="/datos-abiertos" className="font-semibold text-acento underline underline-offset-2">datos abiertos</Link>.
          Para buscar sitio, empieza por{" "}
          <Link href="/donde-pescar" className="font-semibold text-acento underline underline-offset-2">dónde pescar</Link>.
        </p>
      </section>
    </div>
  );
}
