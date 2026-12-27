"use client";

import { useMemo, useState } from "react";
import { nombreProvincia, urlComoLlegar } from "@/lib/directorio";

export type TiendaListado = {
  slug: string;
  nombre: string;
  provincia: string;
  municipio: string;
  direccion: string;
  lat: number;
  lng: number;
  web: string | null;
  especialidades: string[];
  descripcion: string;
};

const BOTON =
  "inline-flex min-h-11 items-center rounded-lg border-2 border-borde bg-fondo-elevado px-3 text-sm font-bold hover:border-acento";

function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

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
        activo ? "border-[#1f4e6b] bg-[#1f4e6b] text-white" : "border-borde bg-fondo-elevado hover:border-[#1f4e6b]"
      }`}
    >
      {children}
    </button>
  );
}

export function DirectorioTiendas({
  tiendas,
  provincias,
}: {
  tiendas: TiendaListado[];
  provincias: { slug: string; nombre: string; total: number }[];
}) {
  const [provincia, setProvincia] = useState("");
  const [especialidad, setEspecialidad] = useState("");
  const [q, setQ] = useState("");

  const especialidades = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const t of tiendas) for (const e of t.especialidades) cuenta.set(e, (cuenta.get(e) ?? 0) + 1);
    return [...cuenta.entries()]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"));
  }, [tiendas]);

  const busqueda = normalizar(q);
  const visibles = tiendas.filter(
    (t) =>
      (!provincia || t.provincia === provincia) &&
      (!especialidad || t.especialidades.includes(especialidad)) &&
      (!busqueda ||
        normalizar([t.nombre, t.municipio, t.direccion, nombreProvincia(t.provincia), ...t.especialidades].join(" ")).includes(
          busqueda,
        )),
  );
  const hayFiltro = Boolean(provincia || especialidad || q);

  return (
    <div>
      <div className="space-y-2.5 rounded-2xl border border-borde bg-fondo-elevado p-3 sm:p-4">
        <label className="block">
          <span className="sr-only">Buscar tienda</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar tienda, localidad…"
            className="min-h-12 w-full rounded-xl border-2 border-borde bg-fondo px-3.5 text-base outline-none focus:border-acento"
          />
        </label>
        <div
          role="group"
          aria-label="Filtrar por provincia"
          className="flex flex-wrap gap-2"
        >
          <ChipFiltro activo={!provincia} onClick={() => setProvincia("")}>
            Todas <span className="tabular-nums">({tiendas.length})</span>
          </ChipFiltro>
          {provincias.map((p) => (
            <ChipFiltro key={p.slug} activo={provincia === p.slug} onClick={() => setProvincia(provincia === p.slug ? "" : p.slug)}>
              {p.nombre} <span className="tabular-nums">({p.total})</span>
            </ChipFiltro>
          ))}
        </div>
        <div
          role="group"
          aria-label="Filtrar por especialidad"
          className="flex flex-wrap gap-2"
        >
          {especialidades.map(([e, n]) => (
            <ChipFiltro key={e} activo={especialidad === e} onClick={() => setEspecialidad(especialidad === e ? "" : e)}>
              {e} <span className="tabular-nums">({n})</span>
            </ChipFiltro>
          ))}
        </div>
      </div>

      <p className="mt-4 font-semibold text-texto-suave" aria-live="polite">
        <span className="tabular-nums">{visibles.length === 1 ? "1 tienda" : `${visibles.length} tiendas`}</span>
        {hayFiltro && (
          <>
            {"\u00a0· "}
            <button
              type="button"
              onClick={() => {
                setProvincia("");
                setEspecialidad("");
                setQ("");
              }}
              className="font-semibold text-acento underline underline-offset-2"
            >
              Quitar filtros
            </button>
          </>
        )}
      </p>

      {visibles.length === 0 ? (
        <p className="tarjeta mt-3 p-4">No hay tiendas que cumplan esa búsqueda.</p>
      ) : (
        <ul className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibles.map((t) => (
            <li key={t.slug} id={t.slug} className="tarjeta flex scroll-mt-20 flex-col p-4">
              <span className="self-start rounded-md bg-[#1f4e6b] px-2 py-0.5 text-xs font-bold text-white">Tienda de pesca</span>
              <h2 className="mt-2 text-lg font-bold leading-snug">{t.nombre}</h2>
              <p className="text-sm text-texto-suave">
                {t.municipio} ({nombreProvincia(t.provincia)})
              </p>
              <p className="mt-2 text-[0.95rem] leading-relaxed">{t.descripcion}</p>
              {t.especialidades.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Especialidades">
                  {t.especialidades.map((e) => (
                    <li key={e} className="rounded-md bg-chip-fondo px-2 py-0.5 text-xs font-semibold text-chip-texto">
                      {e}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-sm text-texto-suave">{t.direccion}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                <a href={urlComoLlegar(t)} target="_blank" rel="noopener noreferrer" className={BOTON}>
                  Cómo llegar ↗
                </a>
                {t.web && (
                  <a href={t.web} target="_blank" rel="noopener noreferrer" className={BOTON}>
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
