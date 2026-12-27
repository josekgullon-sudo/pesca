"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ETIQUETA_TIPO_ALOJAMIENTO,
  formatearKmDirectorio,
  nombreProvincia,
  urlComoLlegar,
  type TipoAlojamiento,
} from "@/lib/directorio";

export type SitioEnlazado = { slug: string; nombre: string; provincia: string; distanciaKm: number };

export type AlojamientoListado = {
  slug: string;
  nombre: string;
  tipo: TipoAlojamiento;
  provincia: string;
  municipio: string;
  direccion: string;
  lat: number;
  lng: number;
  web: string | null;
  aPieDeAgua: boolean;
  servicios: string[];
  descripcion: string;
  sitios: SitioEnlazado[];
};

const BOTON =
  "inline-flex min-h-11 items-center rounded-lg border-2 border-borde bg-fondo-elevado px-3 text-sm font-bold hover:border-acento";

function ChipFiltro({
  activo,
  onClick,
  children,
}: {
  activo: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      onClick={onClick}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 text-sm font-bold ${
        activo ? "border-acento bg-acento text-acento-texto" : "border-borde bg-fondo-elevado hover:border-acento"
      }`}
    >
      {children}
    </button>
  );
}

export function DirectorioAlojamientos({
  alojamientos,
  provincias,
}: {
  alojamientos: AlojamientoListado[];
  provincias: { slug: string; nombre: string; total: number }[];
}) {
  const [provincia, setProvincia] = useState("");
  const [tipo, setTipo] = useState("");
  const [soloPie, setSoloPie] = useState(false);

  const tipos = useMemo(() => {
    const cuenta = new Map<TipoAlojamiento, number>();
    for (const a of alojamientos) cuenta.set(a.tipo, (cuenta.get(a.tipo) ?? 0) + 1);
    return [...cuenta.entries()].sort((a, b) => b[1] - a[1]);
  }, [alojamientos]);

  const visibles = alojamientos.filter(
    (a) => (!provincia || a.provincia === provincia) && (!tipo || a.tipo === tipo) && (!soloPie || a.aPieDeAgua),
  );
  const totalPie = alojamientos.filter((a) => a.aPieDeAgua).length;
  const hayFiltro = Boolean(provincia || tipo || soloPie);

  return (
    <div>
      <div className="space-y-2.5 rounded-2xl border border-borde bg-fondo-elevado p-3 sm:p-4">
        <div
          role="group"
          aria-label="Filtrar por provincia"
          className="flex flex-wrap gap-2"
        >
          <ChipFiltro activo={!provincia} onClick={() => setProvincia("")}>
            Todas <span className="tabular-nums">({alojamientos.length})</span>
          </ChipFiltro>
          {provincias.map((p) => (
            <ChipFiltro key={p.slug} activo={provincia === p.slug} onClick={() => setProvincia(provincia === p.slug ? "" : p.slug)}>
              {p.nombre} <span className="tabular-nums">({p.total})</span>
            </ChipFiltro>
          ))}
        </div>
        <div
          role="group"
          aria-label="Filtrar por tipo"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={soloPie}
            onClick={() => setSoloPie((v) => !v)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 text-sm font-bold ${
              soloPie ? "border-[#1d7fa8] bg-[#1d7fa8] text-white" : "border-[#1d7fa8]/50 bg-[#e3f1f7] text-[#155e7a]"
            }`}
          >
            <span aria-hidden>💧</span> A pie de embalse <span className="tabular-nums">({totalPie})</span>
          </button>
          {tipos.map(([t, n]) => (
            <ChipFiltro key={t} activo={tipo === t} onClick={() => setTipo(tipo === t ? "" : t)}>
              {ETIQUETA_TIPO_ALOJAMIENTO[t]} <span className="tabular-nums">({n})</span>
            </ChipFiltro>
          ))}
        </div>
      </div>

      <p className="mt-4 font-semibold text-texto-suave" aria-live="polite">
        <span className="tabular-nums">
          {visibles.length === 1 ? "1 alojamiento" : `${visibles.length} alojamientos`}
        </span>
        {hayFiltro && (
          <>
            {"\u00a0· "}
            <button
              type="button"
              onClick={() => {
                setProvincia("");
                setTipo("");
                setSoloPie(false);
              }}
              className="font-semibold text-acento underline underline-offset-2"
            >
              Quitar filtros
            </button>
          </>
        )}
      </p>

      {visibles.length === 0 ? (
        <p className="tarjeta mt-3 p-4">No hay alojamientos que cumplan esos filtros.</p>
      ) : (
        <ul className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibles.map((a) => (
            <li key={a.slug} id={a.slug} className="tarjeta flex scroll-mt-20 flex-col p-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-[#b45309] px-2 py-0.5 text-xs font-bold text-white">
                  {ETIQUETA_TIPO_ALOJAMIENTO[a.tipo]}
                </span>
                {a.aPieDeAgua && (
                  <span className="rounded-md bg-[#e3f1f7] px-2 py-0.5 text-xs font-bold text-[#155e7a]">
                    💧 A pie de embalse
                  </span>
                )}
              </div>
              <h2 className="mt-2 text-lg font-bold leading-snug">{a.nombre}</h2>
              <p className="text-sm text-texto-suave">
                {a.municipio} ({nombreProvincia(a.provincia)})
              </p>
              <p className="mt-2 text-[0.95rem] leading-relaxed">{a.descripcion}</p>

              {a.sitios.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-texto-suave">Pesca cerca</p>
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {a.sitios.map((s) => (
                      <li key={s.provincia + s.slug}>
                        <Link
                          href={`/${s.provincia}/${s.slug}`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-borde bg-fondo px-2.5 py-1 text-sm font-semibold hover:border-acento"
                        >
                          {s.nombre}
                          <span className="tabular-nums text-texto-suave">· {formatearKmDirectorio(s.distanciaKm)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {a.servicios.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Servicios">
                  {a.servicios.map((s) => (
                    <li key={s} className="rounded-md bg-chip-fondo px-2 py-0.5 text-xs font-semibold text-chip-texto">
                      {s}
                    </li>
                  ))}
                </ul>
              )}

              <p className="mt-3 text-sm text-texto-suave">{a.direccion}</p>

              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                <a href={urlComoLlegar(a)} target="_blank" rel="noopener noreferrer" className={BOTON}>
                  Cómo llegar ↗
                </a>
                {a.web && (
                  <a href={a.web} target="_blank" rel="noopener noreferrer" className={BOTON}>
                    Web oficial ↗
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
