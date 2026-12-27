import Link from "next/link";
import {
  ETIQUETA_TIPO_ALOJAMIENTO,
  alojamientosCercanos,
  formatearKmDirectorio,
  nombreProvincia,
  tiendasCercanas,
  urlComoLlegar,
} from "@/lib/directorio";

/**
 * «Dónde dormir y tiendas cerca», en la ficha de cada sitio.
 *
 * Dos bloques cortos con los alojamientos y las tiendas más cercanos, con la
 * distancia real en línea recta. Todo sale del directorio verificado; si un
 * sitio no tiene web, no se enseña el botón.
 */

const BOTON =
  "inline-flex min-h-11 items-center rounded-lg border-2 border-borde bg-fondo-elevado px-3 text-sm font-bold hover:border-acento";

function Etiquetas({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {items.slice(0, 4).map((s) => (
        <li key={s} className="rounded-md bg-chip-fondo px-2 py-0.5 text-xs font-semibold text-chip-texto">
          {s}
        </li>
      ))}
    </ul>
  );
}

export function CercaDelSitio({
  sitio,
}: {
  sitio: { slug: string; nombre: string; latitud: number; longitud: number; provincia: string };
}) {
  const alojamientos = alojamientosCercanos(sitio.latitud, sitio.longitud, sitio.slug, 4);
  const tiendas = tiendasCercanas(sitio.latitud, sitio.longitud, sitio.provincia, 3);
  if (alojamientos.length === 0 && tiendas.length === 0) return null;

  return (
    <section id="cerca" aria-labelledby="cerca-titulo" className="scroll-mt-20">
      <h2 id="cerca-titulo" className="mb-1 text-xl font-bold">
        Dónde dormir y tiendas cerca
      </h2>
      <p className="mb-4 text-sm text-texto-suave">
        Distancias en línea recta desde {sitio.nombre}.
      </p>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
            <span aria-hidden className="inline-block h-3 w-3 rounded-[4px] bg-[#b45309]" />
            Alojamientos cerca
          </h3>
          <ul className="space-y-2.5">
            {alojamientos.map((a) => {
              const pie = a.aPieDeAgua && a.sitiosCercanos.includes(sitio.slug);
              return (
                <li key={a.slug} className="tarjeta p-3.5">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#92400e]">
                    {ETIQUETA_TIPO_ALOJAMIENTO[a.tipo]}
                  </p>
                  <p className="font-bold leading-snug">{a.nombre}</p>
                  <p className="mt-0.5 text-sm text-texto-suave">
                    <span className="font-semibold tabular-nums text-texto">
                      a {formatearKmDirectorio(a.distanciaKm)}
                    </span>
                    {pie && (
                      <span className="ml-1.5 rounded-md bg-[#e3f1f7] px-1.5 py-0.5 text-xs font-bold text-[#155e7a]">
                        A pie de agua
                      </span>
                    )}
                    {"\u00a0· "}
                    {a.municipio} ({nombreProvincia(a.provincia)})
                  </p>
                  <Etiquetas items={a.servicios} />
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <a href={urlComoLlegar(a)} target="_blank" rel="noopener noreferrer" className={BOTON}>
                      Cómo llegar ↗
                    </a>
                    {a.web && (
                      <a href={a.web} target="_blank" rel="noopener noreferrer" className={BOTON}>
                        Web ↗
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <Link
            href="/alojamientos"
            className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-acento underline underline-offset-2"
          >
            Todos los alojamientos y campings →
          </Link>
        </div>

        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-texto-suave">
            <span aria-hidden className="inline-block h-3 w-3 rounded-full bg-[#1f4e6b]" />
            Tiendas de pesca cerca
          </h3>
          <ul className="space-y-2.5">
            {tiendas.map((t) => (
              <li key={t.slug} className="tarjeta p-3.5">
                <p className="font-bold leading-snug">{t.nombre}</p>
                <p className="mt-0.5 text-sm text-texto-suave">
                  <span className="font-semibold tabular-nums text-texto">
                    a {formatearKmDirectorio(t.distanciaKm)}
                  </span>
                  {"\u00a0· "}
                  {t.municipio} ({nombreProvincia(t.provincia)})
                </p>
                <Etiquetas items={t.especialidades} />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <a href={urlComoLlegar(t)} target="_blank" rel="noopener noreferrer" className={BOTON}>
                    Cómo llegar ↗
                  </a>
                  {t.web && (
                    <a href={t.web} target="_blank" rel="noopener noreferrer" className={BOTON}>
                      Web ↗
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Link
            href="/tiendas"
            className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-acento underline underline-offset-2"
          >
            Todas las tiendas de pesca →
          </Link>
        </div>
      </div>

      <p className="mt-3 text-sm">
        <Link
          href="/mapa"
          className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-2"
        >
          Verlos en el mapa →
        </Link>
      </p>
    </section>
  );
}
