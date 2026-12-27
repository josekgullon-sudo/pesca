import Link from "next/link";
import { actividadDe, ESTILO_ACTIVIDAD } from "@/lib/actividad";
import {
  ETIQUETA_DIFICULTAD,
  ETIQUETA_TIPO_SITIO,
  type DificultadAcceso,
  type TipoSitio,
} from "@/lib/enums";
import { hora } from "@/lib/fechas-solunar";
import { diaSolunar, indiceDePesca } from "@/lib/solunar";

/**
 * Los datos clave de la ficha, justo debajo de la foto.
 *
 * Es lo que la gente viene a mirar —cuánta agua lleva, cómo está el día, qué
 * hay y cómo se llega— y antes quedaba debajo de un bloque de normativa de
 * veinte líneas. Cuatro casillas en rejilla 2×2 en el móvil, las especies en
 * chips y dos botones de acción. Todo sale del servidor, sin JavaScript.
 */

export type EspecieClave = {
  slug: string;
  nombre: string;
  estadoLegal: string;
  abundancia: number;
};

const EEI = new Set(["invasora_area_delimitada", "invasora_no_pescable"]);

const numero = (n: number, decimales = 0) =>
  new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: decimales,
    minimumFractionDigits: 0,
  }).format(n);

function colorNivel(p: number): { barra: string; texto: string } {
  if (p >= 60) return { barra: "bg-verde-texto", texto: "text-verde-texto" };
  if (p >= 30) return { barra: "bg-ambar-texto", texto: "text-ambar-texto" };
  return { barra: "bg-rojo-texto", texto: "text-rojo-texto" };
}

function fechaCorta(fecha: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Madrid",
  }).format(fecha);
}

function Casilla({
  titulo,
  children,
  className = "",
}: {
  titulo: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex min-w-0 flex-col rounded-xl border border-borde bg-fondo-elevado p-3 ${className}`}>
      <p className="text-[0.7rem] font-bold uppercase tracking-wider text-texto-suave">
        {titulo}
      </p>
      {children}
    </div>
  );
}

export function DatosClaveSitio({
  sitio,
  provincia,
  especies,
  hoy,
  desdeMiCasa,
}: {
  sitio: {
    slug: string;
    nombre: string;
    tipo: string;
    municipio: string;
    latitud: number;
    longitud: number;
    capacidadHm3: number | null;
    nivelPorcentaje: number | null;
    nivelHm3: number | null;
    nivelFecha: Date | null;
    nivelMedianaHistorica: number | null;
    dificultadAcceso: string;
    navegable: boolean;
    tieneSombra: boolean;
    mejorEpoca: string;
  };
  provincia: { slug: string; nombre: string };
  especies: EspecieClave[];
  hoy: Date;
  /** Distancia desde donde sale el visitante, si lo ha dicho. */
  desdeMiCasa: { etiqueta: string; km: string; tiempo: string } | null;
}) {
  const esEmbalse = sitio.tipo === "embalse";
  const tipo = ETIQUETA_TIPO_SITIO[sitio.tipo as TipoSitio] ?? sitio.tipo;
  const acceso = (
    ETIQUETA_DIFICULTAD[sitio.dificultadAcceso as DificultadAcceso] ?? ""
  ).replace("Acceso ", "");

  // Actividad de hoy: la misma nota que el bloque «Cuándo ir» de más abajo.
  const d = diaSolunar(hoy, sitio.latitud, sitio.longitud);
  let meses: number[] = [];
  try {
    const v: unknown = JSON.parse(sitio.mejorEpoca);
    if (Array.isArray(v)) meses = v as number[];
  } catch {
    meses = [];
  }
  const mesDeHoy = new Date(hoy.getTime() + 43200000).getUTCMonth() + 1;
  const indice = indiceDePesca(d, {
    enTemporada: meses.includes(mesDeHoy),
    nivelPorcentaje: sitio.nivelPorcentaje,
    nivelMedianaHistorica: sitio.nivelMedianaHistorica,
  });
  const actividad = actividadDe(indice.total);
  const estilo = ESTILO_ACTIVIDAD[actividad.clave];
  const pico = d.mayores[0] ?? null;

  const p = sitio.nivelPorcentaje !== null ? Math.round(sitio.nivelPorcentaje) : null;
  const c = p !== null ? colorNivel(p) : null;

  return (
    <section aria-labelledby="datos-clave-titulo" className="mb-4">
      <h2 id="datos-clave-titulo" className="sr-only">
        Datos clave de {sitio.nombre}
      </h2>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
        {/* Nivel y capacidad */}
        {p !== null && c ? (
          <Casilla titulo="Nivel del agua">
            <p className="mt-0.5 flex items-baseline gap-1.5">
              <span className={`text-3xl font-bold leading-none tabular-nums ${c.texto}`}>
                {p}
                <span className="text-lg">%</span>
              </span>
            </p>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-chip-fondo"
              role="img"
              aria-label={`Al ${p} % de su capacidad`}
            >
              <div
                className={`h-full rounded-full ${c.barra}`}
                style={{ width: `${Math.min(100, p)}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs leading-snug text-texto-suave tabular-nums">
              {sitio.nivelHm3 !== null && sitio.capacidadHm3 !== null ? (
                <>
                  <strong className="text-texto">{numero(Math.round(sitio.nivelHm3))}</strong> de{" "}
                  {numero(Math.round(sitio.capacidadHm3))} hm³
                </>
              ) : sitio.capacidadHm3 !== null ? (
                <>Capacidad {numero(sitio.capacidadHm3, 1)} hm³</>
              ) : null}
              {sitio.nivelFecha && <> · {fechaCorta(sitio.nivelFecha)}</>}
            </p>
          </Casilla>
        ) : esEmbalse ? (
          <Casilla titulo="Capacidad">
            {sitio.capacidadHm3 !== null ? (
              <p className="mt-0.5 text-3xl font-bold leading-none tabular-nums">
                {numero(sitio.capacidadHm3, 1)}
                <span className="text-lg"> hm³</span>
              </p>
            ) : (
              <p className="mt-1 text-xl font-bold leading-tight">{tipo}</p>
            )}
            <p className="mt-1.5 text-xs leading-snug text-texto-suave">
              {sitio.navegable ? "Navegable" : "No navegable"}
            </p>
          </Casilla>
        ) : (
          <Casilla titulo="Tipo de agua">
            <p className="mt-1 text-xl font-bold leading-tight">{tipo}</p>
            <p className="mt-1.5 text-xs leading-snug text-texto-suave">
              {sitio.navegable ? "Navegable" : "No navegable"} · {provincia.nombre}
            </p>
          </Casilla>
        )}

        {/* Actividad hoy */}
        <Casilla titulo="Actividad hoy">
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
            <span className={`text-3xl font-bold leading-none tabular-nums ${estilo.texto}`}>
              {indice.total}
            </span>
            <span className="text-xs text-texto-suave">/100</span>
          </p>
          <p className="mt-1.5">
            <span className={`inline-flex rounded-md px-1.5 py-0.5 text-xs font-bold ${estilo.pastilla}`}>
              {actividad.etiqueta}
            </span>
          </p>
          <p className="mt-1 text-xs leading-snug text-texto-suave tabular-nums">
            {pico ? (
              <>
                Pico {hora(pico.desde)}–{hora(pico.hasta)}
              </>
            ) : (
              "Sin periodo mayor hoy"
            )}
            {"\u00a0· "}
            <Link
              href={`/${provincia.slug}/${sitio.slug}/calendario`}
              className="font-semibold text-acento underline underline-offset-2"
            >
              calendario
            </Link>
          </p>
        </Casilla>

        {/* Ubicación y acceso */}
        <Casilla titulo="Ubicación y acceso">
          <p className="mt-1 text-base font-bold leading-tight">{sitio.municipio}</p>
          <p className="mt-1 text-xs leading-snug text-texto-suave">
            {provincia.nombre} · {tipo.toLowerCase()}
          </p>
          {desdeMiCasa && (
            <p className="mt-1 text-xs leading-snug text-texto-suave tabular-nums">
              Desde {desdeMiCasa.etiqueta}: {desdeMiCasa.tiempo} · {desdeMiCasa.km}
            </p>
          )}
        </Casilla>

        {/* Acceso: lo que antes estaba en «Datos generales» */}
        <Casilla titulo="En la orilla">
          <p className="mt-1 text-xl font-bold leading-tight">
            {sitio.navegable ? "Navegable" : "Sin navegación"}
          </p>
          <p className="mt-1.5 text-xs leading-snug text-texto-suave">
            {sitio.tieneSombra ? "Con sombra" : "Poca sombra"} · acceso {acceso.toLowerCase()}
          </p>
          <p className="mt-1 text-xs leading-snug text-texto-suave tabular-nums">
            {especies.length} especies ·{" "}
            <a href="#especies" className="font-semibold text-acento underline underline-offset-2">
              ver cuáles
            </a>
          </p>
        </Casilla>
      </div>

      {especies.length > 0 && (
        <ul
          aria-label="Especies de este sitio"
          className="-mx-4 mt-2 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [scrollbar-width:none]"
        >
          {especies.map((e) => {
            const invasora = EEI.has(e.estadoLegal);
            return (
              <li key={e.slug} className="shrink-0">
                <Link
                  href={`/especies/${e.slug}`}
                  className={`inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-sm font-semibold ${
                    invasora
                      ? "border-ambar-texto/35 bg-ambar-fondo text-ambar-texto"
                      : "border-borde bg-fondo-elevado text-texto"
                  }`}
                >
                  {invasora && (
                    <span aria-hidden className="text-xs">
                      ◆
                    </span>
                  )}
                  {e.nombre}
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-2 grid grid-cols-2 gap-2 sm:flex">
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${sitio.latitud},${sitio.longitud}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-acento px-4 font-bold text-acento-texto"
        >
          <span aria-hidden>➤</span> Cómo llegar
        </a>
        <Link
          href="/mapa"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-bold"
        >
          <span aria-hidden>◎</span> Ver en mapa
        </Link>
      </div>
    </section>
  );
}
