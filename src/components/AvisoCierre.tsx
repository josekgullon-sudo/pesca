import Link from "next/link";
import { urlMapaTramo, type CierrePesca } from "@/lib/cierres";

/**
 * Un agua cerrada a la pesca. Va en rojo y arriba del todo: un cierre manda
 * sobre cualquier otra cosa que diga la ficha, incluida la etiqueta de cada
 * especie.
 *
 * Con `enlace` es la versión de la página de provincia: el mismo aviso, con un
 * enlace a la ficha donde está entero.
 */
export function AvisoCierre({
  cierre,
  nombre,
  enlace,
}: {
  cierre: CierrePesca;
  nombre: string;
  enlace?: string;
}) {
  return (
    <section
      role="alert"
      aria-label={`${nombre}: ${cierre.titulo}`}
      className="rounded-2xl border-2 border-rojo-texto/45 bg-rojo-fondo p-4 text-rojo-texto sm:p-5"
    >
      <p className="text-xs font-bold uppercase tracking-wider">
        Aviso legal{"\u00a0"}· {nombre}
      </p>
      <h2 className="mt-1 text-xl font-bold leading-tight sm:text-2xl">
        ⛔ {cierre.titulo}
      </h2>
      <p className="mt-2 max-w-prose leading-relaxed">{cierre.resumen}</p>
      <p className="mt-2 text-sm font-semibold">{cierre.norma}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {enlace && (
          <Link
            href={enlace}
            className="inline-flex min-h-touch items-center rounded-xl bg-rojo-texto px-4 font-semibold text-rojo-fondo"
          >
            Ver la ficha y las condiciones
          </Link>
        )}
        <a
          href={urlMapaTramo(cierre)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-touch items-center rounded-xl border-2 border-rojo-texto/40 px-4 font-semibold"
        >
          Dónde está el tramo autorizado ↗
        </a>
        <a
          href={cierre.urlNorma}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-touch items-center rounded-xl border-2 border-rojo-texto/40 px-4 font-semibold"
        >
          Leer la resolución (BOJA) ↗
        </a>
      </div>
    </section>
  );
}
