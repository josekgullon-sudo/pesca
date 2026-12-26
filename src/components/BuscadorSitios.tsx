"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";

export type SitioBuscable = {
  nombre: string;
  municipio: string;
  provincia: string;
  ruta: string;
};

/** Sin tildes y en minúsculas: «guadalcacin» tiene que encontrar «Guadalcacín». */
function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Buscador de la portada: escribes «Iznájar» o «Zufre» y sale la ficha.
 *
 * Sin JavaScript sigue funcionando: es un formulario GET que lleva a
 * /donde-pescar?q=…, que filtra lo mismo en el servidor. Con JavaScript, los
 * resultados salen debajo según se escribe, como enlaces normales.
 */
export function BuscadorSitios({ sitios }: { sitios: SitioBuscable[] }) {
  const [texto, setTexto] = useState("");
  const id = useId();
  const idLista = `${id}-resultados`;

  const indice = useMemo(
    () =>
      sitios.map((s) => ({
        ...s,
        clave: normalizar(`${s.nombre} ${s.municipio} ${s.provincia}`),
      })),
    [sitios],
  );

  const consulta = normalizar(texto);
  const resultados =
    consulta.length < 2
      ? []
      : indice
          .filter((s) => consulta.split(/\s+/).every((p) => s.clave.includes(p)))
          .slice(0, 6);

  return (
    <form action="/donde-pescar" method="get" role="search" className="relative w-full max-w-xl">
      <label htmlFor={id} className="sr-only">
        Buscar embalse, río o pueblo
      </label>
      <div className="flex rounded-2xl bg-white p-1.5 shadow-elevada ring-1 ring-black/5">
        <input
          id={id}
          name="q"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Embalse, río o pueblo…"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          aria-controls={resultados.length > 0 ? idLista : undefined}
          className="min-h-12 min-w-0 flex-1 rounded-xl bg-transparent px-3 text-base text-[#17211a] placeholder:text-[#5b665e] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex min-h-12 shrink-0 items-center rounded-xl bg-ribera-700 px-5 font-bold text-white hover:bg-ribera-800"
        >
          Buscar
        </button>
      </div>

      {resultados.length > 0 && (
        <ul
          id={idLista}
          className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-white text-[#17211a] shadow-elevada ring-1 ring-black/10"
        >
          {resultados.map((s) => (
            <li key={s.ruta} className="border-b border-junco-200 last:border-0">
              <Link
                href={s.ruta}
                className="flex min-h-12 flex-col justify-center px-4 py-2 hover:bg-junco-100"
              >
                <span className="font-semibold leading-tight">{s.nombre}</span>
                <span className="text-sm text-[#4d5a51]">
                  {s.municipio} · {s.provincia}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {consulta.length >= 2 && resultados.length === 0 && (
        <p className="absolute inset-x-0 top-full z-30 mt-2 rounded-2xl bg-white px-4 py-3 text-[#4d5a51] shadow-elevada">
          Nada con «{texto}». Prueba con el pueblo más cercano.
        </p>
      )}
    </form>
  );
}
