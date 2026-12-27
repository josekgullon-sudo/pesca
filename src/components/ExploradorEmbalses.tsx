"use client";

import { atributosFoto } from "@/lib/imagenes-comun";
import Link from "next/link";
import { useDeferredValue, useId, useMemo, useState } from "react";
import { Portada } from "./Portada";
import { ESTILO_ACTIVIDAD, actividadDe } from "@/lib/actividad";

/**
 * Los embalses del calendario: filtrar por provincia, buscar y elegir.
 *
 * Sustituye a la rejilla de 66 cajas iguales con el mismo número. Todo llega
 * ya calculado del servidor (nota de hoy, mejor día de la semana, nivel) y
 * aquí solo se filtra, que con 66 elementos es instantáneo: no hace falta ir
 * al servidor en cada pulsación.
 */

export type EmbalseCalendario = {
  clave: string;
  slug: string;
  provincia: string;
  nombreProvincia: string;
  nombre: string;
  municipio: string;
  tipo: string;
  imagenUrl: string | null;
  nota: number;
  mejorDia: { etiqueta: string; nota: number };
  /** Solo si hay dato real del boletín. */
  nivel: { porcentaje: number; fecha: string | null; diferencia: number | null } | null;
  especies: string[];
  eei: "delimitada" | "fuera" | "sin-comprobar";
  cierre: string | null;
  distanciaKm: number | null;
};

type Orden = "nota" | "agua" | "nombre" | "cerca";

const POR_TANDA = 12;

function normalizar(t: string): string {
  return t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function Tarjeta({ e, indice }: { e: EmbalseCalendario; indice: number }) {
  const act = actividadDe(e.nota);
  const estilo = ESTILO_ACTIVIDAD[act.clave];
  const ficha = `/${e.provincia}/${e.slug}`;
  const variante = e.tipo === "rio" || e.tipo === "canal" ? e.tipo : "embalse";

  return (
    <li>
      <article className="tarjeta group flex h-full flex-col overflow-hidden">
        <Link href={ficha} className="relative block aspect-[16/10] overflow-hidden" aria-label={`${e.nombre}: ver la ficha`}>
          {e.imagenUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              {...atributosFoto(e.imagenUrl, "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw")}
              alt={`${e.nombre} (${e.municipio}, ${e.nombreProvincia})`}
              width={1600}
              height={1000}
              loading={indice < 3 ? "eager" : "lazy"}
              decoding="async"
              className="foto-zoom absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <Portada className="absolute inset-0 h-full w-full" variante={variante} id={`cal-${e.clave.replace("/", "-")}`} />
          )}
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
          />
          <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold shadow-sm backdrop-blur-sm ${estilo.pastilla}`}>
            <span aria-hidden className={`h-2 w-2 rounded-full ${estilo.punto}`} />
            Hoy: {act.etiqueta.toLowerCase()} · {e.nota}
          </span>
          {!e.imagenUrl && !e.cierre && (
            <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[0.7rem] font-semibold text-white/90 backdrop-blur-sm">
              Ilustración
            </span>
          )}
          {e.cierre && (
            <span className="absolute right-3 top-3 rounded-full bg-rojo-fondo px-2.5 py-1 text-xs font-bold text-rojo-texto shadow-sm">
              ⛔ {e.cierre}
            </span>
          )}
          <span className="absolute inset-x-0 bottom-0 p-4">
            <span className="block text-lg font-bold leading-tight text-white [text-shadow:0_1px_4px_rgb(0_0_0/0.55)]">
              {e.nombre}
            </span>
            <span className="mt-0.5 block truncate text-sm text-white/85">
              {e.municipio} · {e.nombreProvincia}
              {e.distanciaKm !== null && ` · a ${Math.round(e.distanciaKm)} km`}
            </span>
          </span>
        </Link>

        <div className="flex flex-auto flex-col gap-3 p-4">
          {e.nivel && (
            <div>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold">Agua embalsada</span>
                <span className="font-bold tabular-nums">{Math.round(e.nivel.porcentaje)} %</span>
              </div>
              <div aria-hidden className="mt-1.5 h-2 overflow-hidden rounded-full bg-chip-fondo">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-agua-500 to-agua-400"
                  style={{ width: `${Math.min(100, Math.max(2, e.nivel.porcentaje))}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-texto-suave">
                {e.nivel.diferencia === null
                  ? "Boletín hidrológico del Ministerio"
                  : Math.abs(e.nivel.diferencia) < 5
                    ? "Lo normal para estas fechas"
                    : e.nivel.diferencia > 0
                      ? `${Math.round(e.nivel.diferencia)} puntos por encima de lo normal`
                      : `${Math.round(Math.abs(e.nivel.diferencia))} puntos por debajo de lo normal`}
                {e.nivel.fecha && ` · ${e.nivel.fecha}`}
              </p>
            </div>
          )}

          {(e.especies.length > 0 || e.eei !== "sin-comprobar") && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Especies principales">
              {e.especies.map((s) => (
                <li key={s} className="rounded-lg bg-chip-fondo px-2 py-1 text-xs font-semibold text-chip-texto">
                  {s}
                </li>
              ))}
              {e.eei === "fuera" && (
                <li className="rounded-lg bg-ambar-fondo px-2 py-1 text-xs font-semibold text-ambar-texto">
                  Fuera de área EEI
                </li>
              )}
              {e.eei === "delimitada" && (
                <li className="rounded-lg bg-verde-fondo px-2 py-1 text-xs font-semibold text-verde-texto">
                  Área EEI delimitada
                </li>
              )}
            </ul>
          )}

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-borde pt-3 text-sm">
            <span className="text-texto-suave">
              Mejor día: <strong className="text-texto">{e.mejorDia.etiqueta}</strong>{" "}
              <span className="tabular-nums">({e.mejorDia.nota})</span>
            </span>
            <Link
              href={`${ficha}/calendario`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-lg px-2 font-semibold text-acento hover:underline"
            >
              Su calendario →
            </Link>
          </div>
        </div>
      </article>
    </li>
  );
}

export function ExploradorEmbalses({
  embalses,
  provincias,
  hayUbicacion,
}: {
  embalses: EmbalseCalendario[];
  provincias: { slug: string; nombre: string }[];
  hayUbicacion: boolean;
}) {
  const [provincia, setProvincia] = useState("todas");
  const [texto, setTexto] = useState("");
  const [especie, setEspecie] = useState("");
  const [orden, setOrden] = useState<Orden>(hayUbicacion ? "cerca" : "nota");
  const [visibles, setVisibles] = useState(POR_TANDA);
  const busqueda = useDeferredValue(texto);
  const idBuscador = useId();
  const idEspecie = useId();
  const idOrden = useId();

  const especies = useMemo(() => {
    const cuenta = new Map<string, number>();
    for (const e of embalses) for (const s of e.especies) cuenta.set(s, (cuenta.get(s) ?? 0) + 1);
    return [...cuenta.entries()]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
      .map(([s]) => s);
  }, [embalses]);

  const porProvincia = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of embalses) m.set(e.provincia, (m.get(e.provincia) ?? 0) + 1);
    return m;
  }, [embalses]);

  const filtrados = useMemo(() => {
    const partes = normalizar(busqueda).split(/\s+/).filter(Boolean);
    const lista = embalses.filter((e) => {
      if (provincia !== "todas" && e.provincia !== provincia) return false;
      if (especie && !e.especies.includes(especie)) return false;
      if (partes.length) {
        const clave = normalizar(`${e.nombre} ${e.municipio} ${e.nombreProvincia}`);
        if (!partes.every((p) => clave.includes(p))) return false;
      }
      return true;
    });
    const porNombre = (a: EmbalseCalendario, b: EmbalseCalendario) => a.nombre.localeCompare(b.nombre, "es");
    return [...lista].sort((a, b) => {
      if (orden === "nombre") return porNombre(a, b);
      if (orden === "agua") return (b.nivel?.porcentaje ?? -1) - (a.nivel?.porcentaje ?? -1) || porNombre(a, b);
      if (orden === "cerca") return (a.distanciaKm ?? 1e9) - (b.distanciaKm ?? 1e9) || porNombre(a, b);
      // A igual nota, primero el que lleva el agua más por encima de lo suyo.
      return (
        b.nota - a.nota ||
        (b.nivel?.diferencia ?? -100) - (a.nivel?.diferencia ?? -100) ||
        porNombre(a, b)
      );
    });
  }, [embalses, provincia, especie, busqueda, orden]);

  const mostrados = filtrados.slice(0, visibles);
  const quedan = filtrados.length - mostrados.length;
  const reiniciar = () => setVisibles(POR_TANDA);

  return (
    <div>
      {/* --- Provincias: chips con scroll horizontal en móvil --- */}
      <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap" aria-label="Provincia">
          {[{ slug: "todas", nombre: "Todas" }, ...provincias].map((p) => {
            const activa = provincia === p.slug;
            const n = p.slug === "todas" ? embalses.length : (porProvincia.get(p.slug) ?? 0);
            return (
              <li key={p.slug}>
                <button
                  type="button"
                  aria-pressed={activa}
                  onClick={() => {
                    setProvincia(p.slug);
                    reiniciar();
                  }}
                  className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 text-sm font-semibold transition-colors ${
                    activa
                      ? "border-acento bg-acento text-acento-texto"
                      : "border-borde bg-fondo-elevado hover:border-acento"
                  }`}
                >
                  {p.nombre}
                  <span className={`tabular-nums ${activa ? "opacity-85" : "text-texto-suave"}`}>{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* --- Buscador, especie y orden --- */}
      <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
        <label htmlFor={idBuscador} className="sr-only">
          Buscar embalse o pueblo
        </label>
        <input
          id={idBuscador}
          type="search"
          value={texto}
          onChange={(ev) => {
            setTexto(ev.target.value);
            reiniciar();
          }}
          placeholder="Buscar embalse o pueblo…"
          autoComplete="off"
          enterKeyHint="search"
          className="min-h-12 w-full rounded-xl border-2 border-borde bg-fondo-elevado px-4 text-base outline-none placeholder:text-texto-suave focus:border-acento"
        />
        <div className="grid grid-cols-2 gap-2 sm:contents">
          <label htmlFor={idEspecie} className="sr-only">
            Especie
          </label>
          <select
            id={idEspecie}
            value={especie}
            onChange={(ev) => {
              setEspecie(ev.target.value);
              reiniciar();
            }}
            className="min-h-12 w-full rounded-xl border-2 border-borde bg-fondo-elevado px-3 text-base focus:border-acento"
          >
            <option value="">Todas las especies</option>
            {especies.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <label htmlFor={idOrden} className="sr-only">
            Ordenar
          </label>
          <select
            id={idOrden}
            value={orden}
            onChange={(ev) => setOrden(ev.target.value as Orden)}
            className="min-h-12 w-full rounded-xl border-2 border-borde bg-fondo-elevado px-3 text-base focus:border-acento"
          >
            <option value="nota">Mejor nota hoy</option>
            {hayUbicacion && <option value="cerca">Más cerca</option>}
            <option value="agua">Más agua</option>
            <option value="nombre">A-Z</option>
          </select>
        </div>
      </div>

      <p className="mt-3 text-sm text-texto-suave" aria-live="polite">
        {filtrados.length === embalses.length
          ? `${embalses.length} sitios de pesca`
          : `${filtrados.length} de ${embalses.length} sitios`}
      </p>

      {filtrados.length === 0 ? (
        <div className="mt-4 rounded-xl border-2 border-dashed border-borde p-8 text-center">
          <p className="font-semibold">Ningún embalse coincide.</p>
          <button
            type="button"
            onClick={() => {
              setProvincia("todas");
              setTexto("");
              setEspecie("");
              reiniciar();
            }}
            className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-acento px-4 font-semibold text-acento-texto"
          >
            Quitar filtros
          </button>
        </div>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mostrados.map((e, i) => (
            <Tarjeta key={e.clave} e={e} indice={i} />
          ))}
        </ul>
      )}

      {quedan > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibles((v) => v + POR_TANDA)}
            className="inline-flex min-h-12 items-center rounded-xl border-2 border-acento px-6 font-semibold text-acento transition-colors hover:bg-acento hover:text-acento-texto"
          >
            Ver {Math.min(quedan, POR_TANDA)} más <span className="ml-1 font-normal opacity-80">({quedan} restantes)</span>
          </button>
        </div>
      )}
    </div>
  );
}
