"use client";

import { useId, useMemo, useState } from "react";

type Opcion = { ruta: string; nombre: string; provincia: string };

/**
 * Elige embalse y tema, copia el código y mira cómo queda. Funciona sin
 * JavaScript a medias: el código del primer embalse ya va en el HTML.
 */
export function GeneradorWidget({ opciones, base }: { opciones: Opcion[]; base: string }) {
  const [ruta, setRuta] = useState(opciones[0]?.ruta ?? "");
  const [tema, setTema] = useState<"claro" | "oscuro">("claro");
  const [copiado, setCopiado] = useState(false);
  const idSelect = useId();
  const idTema = useId();

  const elegido = opciones.find((o) => o.ruta === ruta) ?? opciones[0];
  const src = `${base}/widget/nivel${ruta}${tema === "oscuro" ? "?tema=oscuro" : ""}`;
  const codigo = useMemo(
    () =>
      `<iframe src="${src}" title="Nivel de ${elegido?.nombre ?? "embalse"} (Mapa de Pesca)" width="420" height="230" style="border:0;max-width:100%" loading="lazy"></iframe>`,
    [src, elegido?.nombre],
  );

  const provincias = [...new Set(opciones.map((o) => o.provincia))];

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <label htmlFor={idSelect} className="mb-1 block font-semibold">
            Embalse o río
          </label>
          <select
            id={idSelect}
            value={ruta}
            onChange={(e) => setRuta(e.target.value)}
            className="min-h-touch w-full rounded-xl border-2 border-borde bg-fondo-elevado px-3 text-base"
          >
            {provincias.map((p) => (
              <optgroup key={p} label={p}>
                {opciones
                  .filter((o) => o.provincia === p)
                  .map((o) => (
                    <option key={o.ruta} value={o.ruta}>
                      {o.nombre}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={idTema} className="mb-1 block font-semibold">
            Fondo de tu web
          </label>
          <select
            id={idTema}
            value={tema}
            onChange={(e) => setTema(e.target.value === "oscuro" ? "oscuro" : "claro")}
            className="min-h-touch w-full rounded-xl border-2 border-borde bg-fondo-elevado px-3 text-base"
          >
            <option value="claro">Claro</option>
            <option value="oscuro">Oscuro</option>
          </select>
        </div>

        <div>
          <p className="mb-1 font-semibold">Código para pegar en tu web</p>
          <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-borde bg-fondo-elevado p-3 text-sm">
            <code>{codigo}</code>
          </pre>
          <button
            type="button"
            onClick={copiar}
            className="mt-2 inline-flex min-h-touch items-center rounded-xl bg-acento px-5 font-bold text-acento-texto"
          >
            {copiado ? "Copiado" : "Copiar código"}
          </button>
          <p aria-live="polite" className="sr-only">
            {copiado ? "Código copiado" : ""}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-2 font-semibold">Así se verá</p>
        <div className={`rounded-xl p-3 ${tema === "oscuro" ? "bg-[#0c1410]" : "bg-fondo-elevado"}`}>
          <iframe
            key={src}
            src={src}
            title={`Vista previa: nivel de ${elegido?.nombre ?? "embalse"}`}
            width={420}
            height={230}
            loading="lazy"
            className="block w-full max-w-[420px] border-0"
          />
        </div>
      </div>
    </div>
  );
}
