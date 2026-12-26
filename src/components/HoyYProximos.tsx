import Link from "next/link";
import { IconoLuna } from "./IconoLuna";
import { actividadDe, ESTILO_ACTIVIDAD } from "@/lib/actividad";
import { fechaLarga, hora } from "@/lib/fechas-solunar";
import { diaSolunar, indiceDePesca, type Periodo } from "@/lib/solunar";

/**
 * Lo primero que ve quien abre el calendario: cómo pinta hoy y qué día de las
 * dos próximas semanas conviene elegir para salir.
 *
 * Todo sale del punto de referencia (el embalse elegido, la ubicación del
 * visitante o la provincia por defecto). Es la nota general —luz y luna—, sin
 * temporada ni nivel, que dependen de cada embalse y van en sus tarjetas.
 */

type Punto = { latitud: number; longitud: number };

const fmtDiaSemana = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  weekday: "short",
});
const fmtDia = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  day: "numeric",
});
const fmtDiaLargo = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  weekday: "long",
  day: "numeric",
  month: "long",
});

function estadoPeriodo(p: Periodo, ahora: Date): "ahora" | "pasado" | "futuro" {
  if (ahora >= p.desde && ahora <= p.hasta) return "ahora";
  return ahora > p.hasta ? "pasado" : "futuro";
}

function FranjaHoras({
  titulo,
  explicacion,
  lista,
  ahora,
  fuerte,
}: {
  titulo: string;
  explicacion: string;
  lista: Periodo[];
  ahora: Date;
  fuerte: boolean;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-texto-suave">
        {titulo} <span className="font-normal normal-case tracking-normal">· {explicacion}</span>
      </p>
      {lista.length === 0 ? (
        <p className="mt-2 text-sm text-texto-suave">Hoy no hay.</p>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-2">
          {lista.map((p) => {
            const estado = estadoPeriodo(p, ahora);
            return (
              <li
                key={p.desde.getTime()}
                className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-base font-bold tabular-nums ${
                  fuerte ? "bg-acento/12 text-texto ring-1 ring-acento/35" : "bg-chip-fondo text-chip-texto"
                } ${estado === "pasado" ? "opacity-55" : ""}`}
              >
                {hora(p.desde)}–{hora(p.hasta)}
                {estado === "ahora" && (
                  <span className="rounded-md bg-acento px-1.5 py-0.5 text-[0.7rem] font-bold uppercase text-acento-texto">
                    ahora
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function HoyYProximos({
  punto,
  hoy,
  referencia,
  dias = 14,
}: {
  punto: Punto;
  /** Medianoche local de hoy. */
  hoy: Date;
  /** Para quién están calculadas las horas («Sevilla», «Embalse de Zufre»). */
  referencia: string;
  dias?: number;
}) {
  const ahora = new Date();
  const lista = Array.from({ length: dias }, (_, k) => {
    const fecha = new Date(hoy.getTime() + k * 86400000);
    const d = diaSolunar(fecha, punto.latitud, punto.longitud);
    const i = indiceDePesca(d);
    return { fecha, d, i, act: actividadDe(i.total) };
  });
  const deHoy = lista[0];
  const mejor = lista.slice(1, 8).reduce((a, b) => (b.i.total > a.i.total ? b : a), lista[1]);
  const creciente = deHoy.d.fase.fraccion < 0.5;
  const estilo = ESTILO_ACTIVIDAD[deHoy.act.clave];

  return (
    <section aria-labelledby="titulo-hoy" className="grid gap-5 lg:grid-cols-12">
      {/* --- Hoy --- */}
      <div className="tarjeta relative overflow-hidden p-5 md:p-6 lg:col-span-5">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-acento/10 blur-2xl"
        />
        <p className="text-sm font-semibold text-texto-suave first-letter:uppercase">
          {fechaLarga(deHoy.d.fecha)}
        </p>
        <div className="mt-3 flex items-center gap-4">
          <IconoLuna
            iluminacion={deHoy.d.fase.iluminacion}
            creciente={creciente}
            className="h-20 w-20 shrink-0 drop-shadow-sm"
            titulo={`${deHoy.d.fase.nombre}, ${deHoy.d.fase.iluminacion} % iluminada`}
          />
          <div className="min-w-0">
            <h2 id="titulo-hoy" className="text-2xl font-bold leading-tight">
              {deHoy.d.fase.nombre}
            </h2>
            <p className="text-sm text-texto-suave">
              {deHoy.d.fase.iluminacion} % iluminada · {creciente ? "creciendo" : "menguando"}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${estilo.pastilla}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full ${estilo.punto}`} />
                Actividad {deHoy.act.etiqueta.toLowerCase()}
              </span>
              <span className="text-sm tabular-nums text-texto-suave">
                {deHoy.i.total}/100
              </span>
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <FranjaHoras
            titulo="Horas pico mayores"
            explicacion="2 h, luna en lo alto o en lo bajo"
            lista={deHoy.d.mayores}
            ahora={ahora}
            fuerte
          />
          <FranjaHoras
            titulo="Horas pico menores"
            explicacion="1 h, salida y puesta de luna"
            lista={deHoy.d.menores}
            ahora={ahora}
            fuerte={false}
          />
        </div>

        <dl className="mt-5 grid grid-cols-4 gap-2 border-t border-borde pt-4 text-center">
          {[
            ["Amanecer", hora(deHoy.d.amanecer)],
            ["Atardecer", hora(deHoy.d.atardecer)],
            ["Sale luna", hora(deHoy.d.salidaLuna)],
            ["Se pone", hora(deHoy.d.puestaLuna)],
          ].map(([k, v]) => (
            <div key={k}>
              <dd className="text-base font-bold tabular-nums">{v}</dd>
              <dt className="text-[0.72rem] leading-tight text-texto-suave">{k}</dt>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-texto-suave">
          Hora peninsular de España, calculada para {referencia}.
        </p>
      </div>

      {/* --- Las dos próximas semanas --- */}
      <div className="tarjeta p-5 md:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold leading-tight">Elige día de salida</h2>
            <p className="text-sm text-texto-suave">
              Próximos {dias} días. Lo mejor de esta semana:{" "}
              <strong className="text-texto">{fmtDiaLargo.format(mejor.fecha)}</strong>{" "}
              ({mejor.act.etiqueta.toLowerCase()}, {mejor.i.total}/100).
            </p>
          </div>
        </div>

        <ol className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
          {lista.map((x, k) => {
            const e = ESTILO_ACTIVIDAD[x.act.clave];
            const esMejor = x === mejor;
            return (
              <li
                key={k}
                className={`relative flex flex-col items-center rounded-xl border-2 px-0.5 py-2 text-center ${e.borde} ${
                  k === 0 ? "bg-acento/8" : "bg-fondo-elevado"
                } ${esMejor ? "ring-2 ring-acento ring-offset-1 ring-offset-fondo-elevado" : ""}`}
              >
                <span className="text-[0.68rem] font-bold uppercase text-texto-suave sm:text-xs">
                  {k === 0 ? "Hoy" : fmtDiaSemana.format(x.fecha).replace(".", "")}
                </span>
                <span className="text-lg font-bold leading-tight tabular-nums sm:text-xl">
                  {fmtDia.format(x.fecha)}
                </span>
                <IconoLuna
                  iluminacion={x.d.fase.iluminacion}
                  creciente={x.d.fase.fraccion < 0.5}
                  className="my-1 h-5 w-5 sm:h-6 sm:w-6"
                />
                <span className={`text-xs font-bold tabular-nums sm:text-sm ${e.texto}`}>
                  {x.i.total}
                </span>
                <span className="sr-only">
                  {fmtDiaLargo.format(x.fecha)}: actividad {x.act.etiqueta.toLowerCase()}, {x.d.fase.nombre}
                </span>
                <span aria-hidden className={`mt-1 h-1 w-6 rounded-full ${e.punto}`} />
              </li>
            );
          })}
        </ol>

        <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-texto-suave" aria-label="Leyenda">
          {(["excelente", "buena", "moderada", "floja"] as const).map((c) => (
            <li key={c} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${ESTILO_ACTIVIDAD[c].punto}`} />
              {c === "excelente" ? "Excelente (70+)" : c === "buena" ? "Buena (55-69)" : c === "moderada" ? "Moderada (40-54)" : "Floja (<40)"}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-texto-suave">
          La nota combina la luz del alba y el ocaso con la fase lunar. Es una
          estimación, no una predicción:{" "}
          <Link href="#que-es-esto" className="font-semibold text-acento underline-offset-2 hover:underline">
            de dónde sale
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
