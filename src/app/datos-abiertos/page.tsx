import type { Metadata } from "next";
import Link from "next/link";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import {
  ATRIBUCION_DATOS,
  COLUMNAS,
  FUENTE_EEI,
  LICENCIA_DATOS,
  RUTA_CSV,
  RUTA_DATOS_ABIERTOS,
} from "@/lib/datos-abiertos";
import { cargarFilasDatosAbiertos } from "@/lib/datos-abiertos-servidor";
import { formatearFecha } from "@/lib/formato";
import { metadatosDePagina, NOMBRE, urlAbsoluta } from "@/lib/marca";
import { schemaMigas } from "@/lib/schema";

export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: [
    "Datos abiertos: embalses y sitios de pesca de Andalucía (CSV)",
    "Datos abiertos: sitios de pesca de Andalucía",
  ],
  descripcion:
    "Descarga gratis en CSV los embalses, ríos y canales de pesca de Andalucía con provincia, municipio, coordenadas, capacidad (MITECO) y área delimitada de black bass (BOJA). Licencia CC BY 4.0.",
  ruta: RUTA_DATOS_ABIERTOS,
});

const BOLETIN_URL = "https://www.miteco.gob.es/es/agua/temas/evaluacion-de-los-recursos-hidricos/boletin-hidrologico.html";
const AVISO_MITECO_URL = "https://www.miteco.gob.es/es/atencion-al-ciudadano/aviso-legal.html";

/**
 * Página del conjunto de datos abiertos. Es un recurso que otros pueden citar
 * y enlazar (portales y listas de datos abiertos), y por eso dice con claridad
 * qué contiene, de dónde sale cada columna, qué licencia tiene y qué no es.
 */
export default async function PaginaDatosAbiertos() {
  const { filas, ultimaFecha } = await cargarFilasDatosAbiertos();
  const porProvincia = new Map<string, number>();
  for (const f of filas) porProvincia.set(f.provincia, (porProvincia.get(f.provincia) ?? 0) + 1);
  const conCapacidad = filas.filter((f) => f.capacidad_hm3 !== "").length;
  const embalses = filas.filter((f) => f.tipo === "embalse").length;
  const urlCsv = urlAbsoluta(RUTA_CSV);

  return (
    <div className="contenedor space-y-10 py-10 md:py-14">
      <DatosEstructurados
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "Dataset",
            name: "Sitios de pesca continental de Andalucía",
            description:
              "Embalses, ríos y canales de pesca de las ocho provincias de Andalucía con su provincia, municipio, coordenadas de referencia (WGS84), capacidad del Boletín Hidrológico del MITECO cuando está disponible y si el agua está en el área delimitada del black bass según el BOJA.",
            url: urlAbsoluta(RUTA_DATOS_ABIERTOS),
            inLanguage: "es",
            isAccessibleForFree: true,
            license: LICENCIA_DATOS.urlSchema,
            creator: { "@type": "Organization", name: NOMBRE, url: urlAbsoluta("/") },
            publisher: { "@type": "Organization", name: NOMBRE, url: urlAbsoluta("/") },
            keywords: ["pesca", "embalses", "Andalucía", "especies exóticas invasoras", "black bass", "datos abiertos"],
            spatialCoverage: { "@type": "Place", name: "Andalucía, España" },
            ...(ultimaFecha ? { dateModified: ultimaFecha.toISOString() } : {}),
            variableMeasured: COLUMNAS.map((c) => c.clave),
            distribution: [
              { "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: urlCsv },
            ],
          },
          schemaMigas([
            { nombre: "Inicio", ruta: "/" },
            { nombre: "Datos abiertos", ruta: RUTA_DATOS_ABIERTOS },
          ]),
        ]}
      />

      <header className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-acento">
          Datos abiertos{"\u00a0"}· CC BY 4.0
        </p>
        <h1 className="titulo-pagina mt-1 font-bold">
          Embalses y sitios de pesca de Andalucía, en CSV
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-texto-suave">
          Los {filas.length} sitios de pesca de agua dulce de la guía ({embalses} embalses,
          y el resto ríos y canales) en un fichero que puedes descargar, reutilizar y
          redistribuir, también con fines comerciales, citando la fuente.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={RUTA_CSV}
            download="sitios-de-pesca-andalucia.csv"
            className="inline-flex min-h-touch items-center rounded-xl bg-acento px-5 font-semibold text-acento-texto"
          >
            Descargar CSV ({filas.length} filas)
          </a>
          <Link
            href="/donde-pescar"
            className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-5 font-semibold hover:border-acento"
          >
            Ver los sitios en la guía
          </Link>
        </div>
        {ultimaFecha && (
          <p className="mt-3 text-sm text-texto-suave">
            Última actualización de los datos: {formatearFecha(ultimaFecha)}. El fichero se genera
            en el momento a partir de la propia guía.
          </p>
        )}
      </header>

      <section aria-labelledby="que-contiene" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="que-contiene" className="text-2xl font-bold">Qué contiene</h2>
        <ul className="flex flex-wrap gap-2" aria-label="Sitios por provincia">
          {[...porProvincia.entries()].map(([p, n]) => (
            <li key={p} className="tarjeta px-3 py-2 text-sm">
              <span className="font-semibold">{p}</span>{" "}
              <span className="cifras text-texto-suave">{n}</span>
            </li>
          ))}
        </ul>
        <p>
          Una fila por sitio. {conCapacidad} sitios llevan la capacidad total del embalse según el{" "}
          <a href={BOLETIN_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-acento underline underline-offset-2">
            Boletín Hidrológico del MITECO
          </a>
          ; en el resto la columna va vacía, porque no publicamos una cifra sin una fuente que se pueda citar.
        </p>
      </section>

      <section aria-labelledby="columnas" className="max-w-3xl">
        <h2 id="columnas" className="mb-3 text-2xl font-bold">Columnas</h2>
        <dl className="divide-y divide-borde rounded-xl border-2 border-borde">
          {COLUMNAS.map((c) => (
            <div key={c.clave} className="p-3 sm:grid sm:grid-cols-[14rem_1fr] sm:gap-4">
              <dt className="font-mono text-sm font-semibold break-all">{c.clave}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-texto-suave sm:mt-0">{c.descripcion}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="muestra">
        <h2 id="muestra" className="mb-3 text-2xl font-bold">Las primeras filas</h2>
        <div className="overflow-x-auto rounded-xl border-2 border-borde">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-fondo-elevado">
              <tr>
                <th scope="col" className="p-2">Nombre</th>
                <th scope="col" className="p-2">Provincia</th>
                <th scope="col" className="p-2">Municipio</th>
                <th scope="col" className="p-2 text-right">Capacidad (hm³)</th>
                <th scope="col" className="p-2">Área black bass</th>
              </tr>
            </thead>
            <tbody>
              {filas.slice(0, 8).map((f) => (
                <tr key={f.id} className="border-t border-borde">
                  <td className="p-2">
                    <Link href={f.url_ficha.replace(/^https?:\/\/[^/]+/, "")} className="font-semibold text-acento underline underline-offset-2">
                      {f.nombre}
                    </Link>
                  </td>
                  <td className="p-2">{f.provincia}</td>
                  <td className="p-2">{f.municipio}</td>
                  <td className="cifras p-2 text-right">{f.capacidad_hm3 ? f.capacidad_hm3.replace(".", ",") : "—"}</td>
                  <td className="p-2">{f.area_delimitada_black_bass === "sin_comprobar" ? "sin comprobar" : f.area_delimitada_black_bass === "si" ? "sí" : "no"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="licencia" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="licencia" className="text-2xl font-bold">Licencia y cómo citarlo</h2>
        <p>
          El conjunto se publica con licencia{" "}
          <a href={LICENCIA_DATOS.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-acento underline underline-offset-2">
            Creative Commons Atribución 4.0 Internacional (CC BY 4.0)
          </a>
          . Puedes copiarlo, transformarlo y redistribuirlo para cualquier fin, siempre que cites la
          fuente. Atribución sugerida:
        </p>
        <p className="tarjeta p-3 font-mono text-sm break-words">{ATRIBUCION_DATOS}</p>
        <p>
          La columna de capacidad procede del Boletín Hidrológico del Ministerio para la Transición
          Ecológica y el Reto Demográfico, cuya{" "}
          <a href={AVISO_MITECO_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            reutilización está permitida citando la fuente
          </a>
          : si la usas, cítalo también («Fuente: MITECO, Boletín Hidrológico»). La columna de área
          delimitada resume normas publicadas en el BOJA ({FUENTE_EEI}).
        </p>
      </section>

      <section aria-labelledby="limites" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="limites" className="text-2xl font-bold">Lo que no es</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>No es asesoramiento legal.</strong> La normativa de especies invasoras, las vedas y
            los cierres cambian: antes de pescar, comprueba la orden de vedas vigente. En cada ficha
            está el texto completo.
          </li>
          <li>
            <strong>Las coordenadas son un punto de referencia</strong> del agua, no un acceso ni un
            aparcamiento: no las uses para navegar hasta la orilla.
          </li>
          <li>
            <strong>No incluye datos personales</strong>: ni usuarios ni capturas.
          </li>
          <li>
            El nivel semanal del agua no va en el fichero porque cambia cada semana; está en cada ficha y en el{" "}
            <Link href="/widget" className="font-semibold text-acento underline underline-offset-2">widget del nivel</Link>.
          </li>
        </ul>
      </section>
    </div>
  );
}
