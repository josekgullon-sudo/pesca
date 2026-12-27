import Link from "next/link";
import { EtiquetaLegal } from "@/components/SemaforoLegal";
import { AVISO_EEI_SIN_COMPROBAR } from "@/lib/avisos";
import {
  resumirNormativa,
  type TonoEtiqueta,
} from "@/lib/resumen-normativa";

/**
 * La normativa del sitio, compacta.
 *
 * Antes era el texto legal entero en un párrafo de 15-20 líneas justo debajo
 * de la foto. Ahora se lee en dos segundos con etiquetas de estado, y el texto
 * completo —literal, el mismo de siempre— sigue en el HTML dentro de un
 * <details> nativo: sin JavaScript, sin saltos de maquetación y presente para
 * Google aunque esté cerrado.
 */

const TONO: Record<TonoEtiqueta, { caja: string; simbolo: string }> = {
  verde: { caja: "border-verde-texto/30 bg-verde-fondo text-verde-texto", simbolo: "✓" },
  ambar: { caja: "border-ambar-texto/30 bg-ambar-fondo text-ambar-texto", simbolo: "!" },
  rojo: { caja: "border-rojo-texto/30 bg-rojo-fondo text-rojo-texto", simbolo: "✕" },
  neutro: { caja: "border-borde bg-chip-fondo text-chip-texto", simbolo: "·" },
};

export function NormativaSitio({
  sitio,
  provincia,
  especies,
}: {
  sitio: {
    notasLegales: string;
    eeiComprobado: boolean;
    esAreaDelimitadaEEI: boolean;
  };
  provincia: { slug: string; nombre: string; urlOrdenDeVedas: string | null };
  especies: { especieId: string; nombreComun: string; slug: string; estadoLegal: string }[];
}) {
  const resumen = resumirNormativa(sitio);
  // Si no se ha sabido resumir alguna especie, el texto completo va abierto:
  // mejor largo que un resumen al que le falta justo lo que decide.
  const abierto = !resumen.completo;

  return (
    <section
      id="que-hacer"
      aria-labelledby="que-hacer-titulo"
      className="mb-8 scroll-mt-20 overflow-hidden rounded-2xl border border-borde bg-fondo-elevado shadow-tarjeta"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-borde px-4 py-2.5 sm:px-5">
        <h2 id="que-hacer-titulo" className="text-base font-bold leading-tight sm:text-lg">
          Reglas de pesca en este sitio
        </h2>
        <p className="text-[0.7rem] font-bold uppercase tracking-wider text-texto-suave">
          Normativa de este sitio
        </p>
      </div>

      <div className="px-4 py-3 sm:px-5">
        {/* El «no lo sabemos» va delante de todo lo demás y con esas
            palabras. Callarlo dejaría que se leyera el silencio como un
            «no está en el área», que es la respuesta que manda matar. */}
        {!sitio.eeiComprobado && (
          <p className="mb-3 rounded-xl border-2 border-rojo-texto/30 bg-rojo-fondo p-3 font-semibold leading-relaxed text-rojo-texto">
            {AVISO_EEI_SIN_COMPROBAR}
          </p>
        )}

        {resumen.etiquetas.length > 0 && (
          <ul aria-label="Resumen de la normativa" className="grid gap-1.5 sm:grid-cols-2 xl:grid-cols-3">
            {resumen.etiquetas.map((e) => {
              const t = TONO[e.tono];
              return (
                <li
                  key={e.clave + e.valor}
                  className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-sm leading-snug ${t.caja}`}
                >
                  <span aria-hidden className="mt-px w-3 shrink-0 text-center text-xs font-bold">
                    {t.simbolo}
                  </span>
                  <span>
                    <strong className="font-bold">{e.clave}:</strong> {e.valor}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <details className="group mt-1" open={abierto || undefined}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-sm font-bold text-acento">
            <span>
              <span className="group-open:hidden">Leer normativa completa (BOJA)</span>
              <span className="hidden group-open:inline">Ocultar normativa completa</span>
            </span>
            <span aria-hidden className="text-lg transition-transform group-open:rotate-180">
              ⌄
            </span>
          </summary>

          <div className="space-y-3 border-t border-borde pt-3">
            {sitio.eeiComprobado && !sitio.esAreaDelimitadaEEI && (
              <p className="inline-flex rounded-lg bg-ambar-fondo px-2.5 py-1 text-sm font-bold text-ambar-texto">
                Fuera de área EEI
              </p>
            )}
            {sitio.notasLegales && (
              <p className="max-w-prose leading-relaxed">{sitio.notasLegales}</p>
            )}

            {especies.length > 0 && (
              <ul aria-label="Situación legal de cada especie" className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {especies.map((e) => (
                  <li key={e.especieId}>
                    <Link
                      href={`/especies/${e.slug}`}
                      className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-borde px-3 py-2 hover:border-acento"
                    >
                      <span className="font-semibold">{e.nombreComun}</span>
                      <EtiquetaLegal estado={e.estadoLegal} />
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
              {provincia.urlOrdenDeVedas && (
                <>
                  {"\u00a0· "}
                  <a
                    href={provincia.urlOrdenDeVedas}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-acento underline underline-offset-2"
                  >
                    Orden de vedas en la Junta de Andalucía ↗
                  </a>
                </>
              )}
            </p>
          </div>
        </details>
      </div>
    </section>
  );
}
