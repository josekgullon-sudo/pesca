import Link from "next/link";
import { hora } from "@/lib/fechas-solunar";
import { diaSolunar } from "@/lib/solunar";
import { consejoDe, estacionDe, NOMBRE_ESTACION, reglaDelDia } from "@/lib/temporada";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const CLASE_ESTADO = {
  abierta: "bg-verde-fondo text-verde-texto",
  veda: "bg-rojo-fondo text-rojo-texto",
  consultar: "bg-ambar-fondo text-ambar-texto",
  fuera: "bg-rojo-fondo text-rojo-texto",
} as const;

const ETIQUETA_ESTADO = { abierta: "Abierta", veda: "En veda", consultar: "Compruébalo", fuera: "Aquí no se busca" } as const;

/**
 * «Pescar aquí en enero»: lo que cambia con la fecha en este sitio.
 *
 * El horario hábil de hoy, calculado con la salida y la puesta del sol de sus
 * coordenadas, y para cada especie que se puede pescar aquí, si está abierta
 * o en veda hoy y cómo suele comer en esta época. Va debajo de los datos clave
 * y de las reglas, nunca encima: en el iPhone lo primero sigue siendo lo legal.
 */
export function PescarEsteMes({
  latitud,
  longitud,
  hoy,
  local,
  especies,
  area,
}: {
  latitud: number;
  longitud: number;
  /** Medianoche local de hoy. */
  hoy: Date;
  local: { anio: number; mes: number; dia: number };
  especies: { slug: string; nombreComun: string; estadoLegal: string }[];
  area: { delimitada: boolean; comprobado: boolean };
}) {
  const dia = diaSolunar(hoy, latitud, longitud);
  const desde = dia.amanecer ? new Date(dia.amanecer.getTime() - 3600000) : null;
  const hasta = dia.atardecer ? new Date(dia.atardecer.getTime() + 3600000) : null;
  const mes = MESES[local.mes - 1];
  const estacion = NOMBRE_ESTACION[estacionDe(local.mes)];

  const filas = especies
    .map((e) => {
      const regla = reglaDelDia(e.slug, e.estadoLegal, local.mes, local.dia, area);
      // Ni consejos de cómo pescarla donde no se puede, ni en veda.
      const sinConsejo = regla?.estado === "fuera" || regla?.estado === "veda";
      return { ...e, regla, consejo: sinConsejo ? null : consejoDe(e.slug, local.mes) };
    })
    .filter((f) => f.regla || f.consejo);

  return (
    <section aria-labelledby="pescar-este-mes">
      <h2 id="pescar-este-mes" className="mb-3 text-xl font-bold">
        Pescar aquí en {mes}
      </h2>

      {desde && hasta && (
        <p className="tarjeta p-4 leading-relaxed">
          <strong>Horario hábil hoy:</strong>{" "}
          <span className="tabular-nums">
            de {hora(desde)} a {hora(hasta)}
          </span>
          . Es de una hora antes de la salida del sol a una hora después de la
          puesta, y no hay pesca nocturna fuera de competiciones oficiales
          (artículo 4 de la Orden de 13 de enero de 2023).
        </p>
      )}

      {filas.length > 0 && (
        <ul className="mt-3 space-y-3">
          {filas.map((f) => (
            <li key={f.slug} className="tarjeta p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/especies/${f.slug}`} className="font-bold underline-offset-2 hover:underline">
                  {f.nombreComun}
                </Link>
                {f.regla && (
                  <span className={`rounded-lg px-2 py-1 text-xs font-bold ${CLASE_ESTADO[f.regla.estado]}`}>
                    {ETIQUETA_ESTADO[f.regla.estado]}
                  </span>
                )}
              </div>
              {f.regla && <p className="mt-2 text-[0.95rem] leading-relaxed">{f.regla.texto}</p>}
              {f.consejo && (
                <p className="mt-2 text-[0.95rem] leading-relaxed text-texto-suave">
                  <span className="font-semibold">En {estacion}:</span> {f.consejo}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-3 text-sm leading-relaxed text-texto-suave">
        Los consejos de época son orientativos. Cebar el agua está prohibido
        fuera de las competiciones oficiales (artículo 9.4): el cebo va solo en
        el anzuelo. Más en{" "}
        <Link href="/blog/pescar-en-invierno-andalucia" className="underline">
          pescar en invierno en Andalucía
        </Link>{" "}
        y en{" "}
        <Link href="/blog/como-leer-un-embalse" className="underline">
          cómo leer un embalse
        </Link>
        .
      </p>
    </section>
  );
}
