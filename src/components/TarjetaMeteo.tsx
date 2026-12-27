import { ATRIBUCION_METEO, type Meteo } from "@/lib/meteo";

/**
 * «Tiempo y viento ahora» en la parte alta de la ficha.
 *
 * Compacta y pensada para el móvil: cuatro datos en una sola fila de 390 px
 * (temperatura, viento, presión con su tendencia y probabilidad de lluvia).
 * Va en el HTML del servidor, así que no provoca CLS; si Open-Meteo no
 * contesta, `meteo` es `null` y no se pinta nada.
 */

const TENDENCIA = {
  subiendo: { flecha: "↑", texto: "Subiendo" },
  estable: { flecha: "→", texto: "Estable" },
  bajando: { flecha: "↓", texto: "Bajando" },
} as const;

function Dato({
  valor,
  unidad,
  etiqueta,
  extra,
}: {
  valor: string;
  unidad?: string;
  etiqueta: string;
  extra?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col rounded-lg bg-chip-fondo px-2 py-1.5 sm:px-3 sm:py-2">
      <dd className="whitespace-nowrap text-lg font-bold leading-tight tabular-nums sm:text-xl">
        {valor}
        {unidad && <span className="text-xs font-semibold sm:text-sm"> {unidad}</span>}
        {extra && (
          <span className="ml-1 text-xs font-semibold text-texto-suave sm:text-sm">{extra}</span>
        )}
      </dd>
      <dt className="text-[0.68rem] leading-tight text-texto-suave sm:text-xs">{etiqueta}</dt>
    </div>
  );
}

export function TarjetaMeteo({ meteo }: { meteo: Meteo | null }) {
  if (!meteo) return null;
  const t = TENDENCIA[meteo.tendencia];
  const cambio =
    meteo.cambioPresionHPa !== null && meteo.cambioPresionHPa !== 0
      ? ` (${meteo.cambioPresionHPa > 0 ? "+" : "−"}${Math.abs(meteo.cambioPresionHPa).toLocaleString("es-ES")} hPa)`
      : "";

  return (
    <section aria-labelledby="meteo-titulo" className="tarjeta mb-4 p-3 sm:p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h2 id="meteo-titulo" className="text-sm font-bold uppercase tracking-wide text-texto-suave">
          Tiempo y viento ahora
        </h2>
        <p className="text-xs text-texto-suave">
          {meteo.descripcion}
          {meteo.hora && ` · ${meteo.hora}`}
        </p>
      </div>

      <dl className="mt-2 grid grid-cols-2 gap-1.5 min-[360px]:grid-cols-4 sm:gap-2">
        <Dato valor={`${meteo.temperaturaC}°`} etiqueta="Temperatura" />
        <Dato
          valor={`${meteo.vientoKmH}`}
          unidad="km/h"
          extra={meteo.vientoDireccion}
          etiqueta={`Viento del ${meteo.vientoDireccion}`}
        />
        <Dato
          valor={`${meteo.presionHPa}`}
          unidad="hPa"
          extra={t.flecha}
          etiqueta={`Presión ${t.texto.toLowerCase()}`}
        />
        <Dato
          valor={meteo.probabilidadLluviaPct !== null ? `${meteo.probabilidadLluviaPct}` : "—"}
          unidad={meteo.probabilidadLluviaPct !== null ? "%" : undefined}
          etiqueta="Prob. lluvia"
        />
      </dl>

      <p className="mt-1.5 text-[0.68rem] leading-snug text-texto-suave sm:text-xs">
        Presión {t.texto.toLowerCase()}
        {cambio} respecto a hace 3 horas
        {meteo.humedadPct !== null && ` · Humedad ${meteo.humedadPct} %`}. Datos de{" "}
        <a
          href={ATRIBUCION_METEO.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2"
        >
          {ATRIBUCION_METEO.nombre}
        </a>{" "}
        ({ATRIBUCION_METEO.licencia}).
      </p>
    </section>
  );
}
