import Link from "next/link";
import { especiesDelDia } from "@/lib/actividad";

/**
 * Qué se puede pescar hoy y qué está en veda, con la condición de cada una.
 *
 * Solo entran especies cuyo periodo está escrito en la orden de vedas: no se
 * deduce nada. Lo que la orden no fija aquí (trucha en cotos, refugios) se
 * remite a la ficha de cada embalse, que es donde cambia.
 */
export function EspeciesHoy({
  anio,
  mes,
  dia,
}: {
  anio: number;
  mes: number;
  dia: number;
}) {
  const lista = especiesDelDia(anio, mes, dia);
  const abiertas = lista.filter((e) => e.abierta);
  const enVeda = lista.filter((e) => !e.abierta);

  return (
    <section aria-labelledby="titulo-especies" className="tarjeta p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="titulo-especies" className="titulo-seccion font-bold">
          Qué se puede pescar hoy
        </h2>
        <p className="text-sm text-texto-suave">
          {abiertas.length} abiertas · {enVeda.length} en veda
        </p>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {lista.map((e) => (
          <li key={e.slug}>
            <Link
              href={`/especies/${e.slug}`}
              className={`flex h-full min-h-touch flex-col rounded-xl border-2 p-3 transition-colors hover:border-acento ${
                e.abierta ? "border-verde-texto/25 bg-verde-fondo/40" : "border-rojo-texto/30 bg-rojo-fondo/50"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                <span className="font-bold leading-tight">{e.nombre}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-bold uppercase ${
                    e.abierta ? "bg-verde-fondo text-verde-texto" : "bg-rojo-fondo text-rojo-texto"
                  }`}
                >
                  {e.abierta ? "Abierta" : "En veda"}
                </span>
              </span>
              <span className="mt-1 text-sm font-semibold tabular-nums">{e.detalle}</span>
              <span className="mt-1 text-xs leading-snug text-texto-suave">{e.regimen}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-relaxed text-texto-suave">
        Según la Orden de 13 de enero de 2023 de la Junta de Andalucía (BOJA),
        artículos 7 y 8. Barbo gitano, boga y trucha común se devuelven siempre
        al agua; las exóticas se pescan solo donde la ficha de cada embalse lo
        permite. Comprueba siempre la orden vigente antes de salir.
      </p>
    </section>
  );
}
