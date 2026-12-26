import type { Metadata } from "next";
import Link from "next/link";
import { DondeEstaCadaEspecie } from "@/components/DondeEstaCadaEspecie";
import { FotoEspecie } from "@/components/FotoEspecie";
import { EtiquetaLegal } from "@/components/SemaforoLegal";
import {
  ETIQUETA_COMESTIBILIDAD,
  type Comestibilidad,
  type EstadoLegal,
} from "@/lib/enums";
import { usuarioOpcional } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { metadatosDePagina } from "@/lib/marca";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { schemaMigas } from "@/lib/schema";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Peces de agua dulce de Andalucía: qué se puede pescar y qué no",
  descripcion:
    "Todas las especies de la guía con su situación legal: cuáles se pueden " +
    "pescar, cuáles hay que devolver y cuáles no se pueden devolver al agua.",
  ruta: "/especies",
});
export const dynamic = "force-dynamic";

/**
 * Los grupos del listado. El orden es deliberado: primero lo que se puede
 * pescar y llevarse, luego lo que hay que soltar, y al final lo que ni se toca.
 * Así el listado se lee como un semáforo de arriba abajo.
 */
const GRUPOS: {
  titulo: string;
  explicacion: string;
  estados: EstadoLegal[];
}[] = [
  {
    titulo: "Se pueden pescar",
    explicacion:
      "Dentro de las áreas delimitadas en el caso de las invasoras. Comprueba " +
      "en la ficha del sitio si estás en una.",
    estados: ["pescable", "invasora_area_delimitada"],
  },
  {
    titulo: "Devolución obligatoria",
    explicacion:
      "Se pescan, pero vuelven al agua. Manos mojadas y el menor tiempo " +
      "posible fuera.",
    estados: ["devolucion_obligatoria"],
  },
  {
    titulo: "No se pueden pescar",
    explicacion:
      "No se buscan. Están aquí para saber identificarlas y qué hacer si caen " +
      "por accidente, que no es lo mismo en todas.",
    estados: ["prohibida", "invasora_no_pescable"],
  },
];

export default async function PaginaEspecies() {
  const usuario = await usuarioOpcional();
  const especies = await prisma.especie.findMany({
    orderBy: { nombreComun: "asc" },
    select: {
      slug: true,
      nombreComun: true,
      nombreCientifico: true,
      estadoLegal: true,
      comestible: true,
      esAutoctona: true,
      imagenUrl: true,
    },
  });

  return (
    <div className="contenedor space-y-12 py-10 md:py-14">
      <DatosEstructurados
        schema={schemaMigas([
          { nombre: "Inicio", ruta: "/" },
          { nombre: "Especies", ruta: "/especies" },
        ])}
      />
      <div>
        <h1 className="titulo-pagina font-bold">
          Peces de agua dulce de Andalucía
        </h1>
        <p className="mt-3 max-w-prose text-lg leading-relaxed text-texto-suave">
          Qué se puede pescar, qué hay que devolver al agua y qué no se toca. El
          color de cada ficha es su semáforo legal.
        </p>
      </div>

      {/* Recordatorio solo para administradores: las fotos de las especies no
          vienen en el repositorio, hay que bajarlas una vez. Sin esto es fácil
          pensar que la web está rota cuando solo falta ejecutar un comando. */}
      {usuario?.esAdmin && especies.every((e) => !e.imagenUrl) && (
        <div className="rounded-xl border-2 border-ambar-texto/30 bg-ambar-fondo p-4 text-ambar-texto">
          <p className="font-bold">Faltan las fotos de las especies</p>
          <p className="mt-1 leading-relaxed">
            No vienen en el repositorio: se descargan de Wikimedia Commons con
            su autor y su licencia. Ejecuta{" "}
            <code className="rounded bg-ambar-texto/15 px-1.5 py-0.5 font-mono">
              npm run fotos
            </code>{" "}
            una vez. Mientras tanto se ve la silueta con el color del semáforo.
          </p>
        </div>
      )}

      {GRUPOS.map((grupo) => {
        const delGrupo = especies.filter((e) =>
          grupo.estados.includes(e.estadoLegal as EstadoLegal),
        );
        if (delGrupo.length === 0) return null;

        return (
          <section key={grupo.titulo}>
            <h2 className="titulo-seccion font-bold">{grupo.titulo}</h2>
            <p className="mt-2 mb-5 max-w-prose leading-relaxed text-texto-suave">
              {grupo.explicacion}
            </p>

            {/* La foto arriba y grande, no en una tira de 96 px al lado: un pez
                se identifica por su forma y su color, y en un sello no se ve
                ninguna de las dos cosas. */}
            {/* Dos columnas ya en móvil: a una sola, cada ficha ocupaba la
                pantalla entera y había que hacer diez gestos para ver el
                listado. */}
            <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {delGrupo.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/especies/${e.slug}`}
                    className="tarjeta tarjeta-enlace flex h-full flex-col overflow-hidden"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <FotoEspecie
                        nombre={e.nombreComun}
                        imagenUrl={e.imagenUrl}
                        estadoLegal={e.estadoLegal}
                        className="foto-zoom h-full w-full"
                      />
                    </div>

                    <div className="flex flex-auto flex-col p-4">
                      <h3 className="text-lg font-bold leading-tight">
                        {e.nombreComun}
                      </h3>
                      <p className="text-sm italic text-texto-suave">
                        {e.nombreCientifico}
                      </p>

                      <div className="mt-3 flex flex-auto flex-wrap items-end gap-1.5">
                        <EtiquetaLegal estado={e.estadoLegal} />
                        <span className="rounded-lg bg-chip-fondo px-2 py-1 text-xs font-bold text-chip-texto">
                          {ETIQUETA_COMESTIBILIDAD[
                            e.comestible as Comestibilidad
                          ] ?? e.comestible}
                        </span>
                        {e.esAutoctona && (
                          <span className="rounded-lg bg-chip-fondo px-2 py-1 text-xs font-bold text-chip-texto">
                            Autóctona
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <DondeEstaCadaEspecie />
    </div>
  );
}
