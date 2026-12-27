import Link from "next/link";
import { ETIQUETA_DIFICULTAD, ETIQUETA_TIPO_SITIO, type DificultadAcceso, type TipoSitio } from "@/lib/enums";

const FECHA = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "Europe/Madrid" });

type SitioResumen = {
  slug: string;
  nombre: string;
  tipo: string;
  municipio: string;
  nivelPorcentaje: number | null;
  nivelFecha: Date | null;
  esAreaDelimitadaEEI: boolean;
  eeiComprobado: boolean;
  dificultadAcceso: string;
  tieneSombra: boolean;
  avisosSanitarios: string;
};

function etiquetaEEI(s: SitioResumen): { texto: string; clase: string } {
  if (!s.eeiComprobado) return { texto: "Invasoras: sin comprobar", clase: "bg-chip-fondo text-chip-texto" };
  return s.esAreaDelimitadaEEI
    ? { texto: "Área delimitada", clase: "bg-verde-fondo text-verde-texto" }
    : { texto: "Fuera de área delimitada", clase: "bg-ambar-fondo text-ambar-texto" };
}

/**
 * Lo que el mapa no dice de un vistazo, en texto: cada sitio con su nivel de
 * esta semana, el acceso y si es área delimitada de invasoras, y por dónde
 * seguir. Sin esto la página era un mapa y 117 palabras.
 */
export function ResumenMapaProvincia({
  provincia,
  sitios,
  ciudades,
  guia,
}: {
  provincia: { slug: string; nombre: string };
  sitios: SitioResumen[];
  ciudades: { slug: string; nombre: string }[];
  guia: { slug: string; titulo: string } | null;
}) {
  const embalses = sitios.filter((s) => s.tipo === "embalse");
  const conNivel = embalses.filter((s) => s.nivelPorcentaje !== null);
  const delimitados = sitios.filter((s) => s.eeiComprobado && s.esAreaDelimitadaEEI).length;
  const masLleno = [...conNivel].sort((a, b) => (b.nivelPorcentaje ?? 0) - (a.nivelPorcentaje ?? 0))[0];
  const ultimaMedida = conNivel
    .map((s) => s.nivelFecha)
    .filter((f): f is Date => f instanceof Date)
    .sort((a, b) => b.getTime() - a.getTime())[0];

  return (
    <div className="space-y-10">
      <section aria-labelledby="resumen-mapa" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="resumen-mapa" className="text-2xl font-bold">
          Pescar en {provincia.nombre}: lo que enseña el mapa
        </h2>
        <p>
          {sitios.length === 1 ? "Hay 1 sitio" : `Hay ${sitios.length} sitios`} de pesca continental
          en el mapa: {embalses.length} {embalses.length === 1 ? "embalse" : "embalses"} y{" "}
          {sitios.length - embalses.length} {sitios.length - embalses.length === 1 ? "río o canal" : "ríos y canales"}.{" "}
          {delimitados > 0
            ? `${delimitados} están en las áreas delimitadas donde se pueden pescar y devolver el black bass, la carpa y las demás invasoras pescables.`
            : "Ninguno está en área delimitada de invasoras: las que caigan no se devuelven al agua."}
          {masLleno && ultimaMedida && (
            <>
              {" "}En el último boletín ({FECHA.format(ultimaMedida)}), el que más agua lleva es{" "}
              <Link href={`/${provincia.slug}/${masLleno.slug}`} className="underline">
                {masLleno.nombre}
              </Link>
              , al {Math.round(masLleno.nivelPorcentaje ?? 0).toLocaleString("es-ES")} %.
            </>
          )}
        </p>
        <p>
          Toca un punto para ver el nombre y abrir su ficha. Con «Usar mi
          ubicación» el mapa calcula cuánto tardas en coche desde donde estás, y
          los filtros dejan solo lo que te interesa: tipo de agua, especie o
          acceso. Los colores marcan el tipo de agua y, en rojo, los sitios con
          aviso sanitario.
        </p>
      </section>

      <section aria-labelledby="lista-mapa">
        <h2 id="lista-mapa" className="mb-4 text-2xl font-bold">
          Los sitios del mapa, uno a uno
        </h2>
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sitios.map((s) => {
            const eei = etiquetaEEI(s);
            return (
              <li key={s.slug} className="tarjeta p-4">
                <Link href={`/${provincia.slug}/${s.slug}`} className="font-bold leading-tight underline-offset-2 hover:underline">
                  {s.nombre}
                </Link>
                <p className="mt-0.5 text-sm text-texto-suave">
                  {ETIQUETA_TIPO_SITIO[s.tipo as TipoSitio] ?? s.tipo} · {s.municipio}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold">
                  <span className={`rounded-lg px-2 py-1 ${eei.clase}`}>{eei.texto}</span>
                  <span className="rounded-lg bg-chip-fondo px-2 py-1 text-chip-texto">
                    Acceso {(ETIQUETA_DIFICULTAD[s.dificultadAcceso as DificultadAcceso] ?? s.dificultadAcceso).toLowerCase()}
                  </span>
                  {s.tieneSombra && <span className="rounded-lg bg-chip-fondo px-2 py-1 text-chip-texto">Con sombra</span>}
                </div>
                {s.nivelPorcentaje !== null && (
                  <p className="mt-2 text-sm tabular-nums">
                    <strong>{Math.round(s.nivelPorcentaje).toLocaleString("es-ES")} %</strong> de capacidad
                    {s.nivelFecha && <span className="text-texto-suave"> · medido el {FECHA.format(s.nivelFecha)}</span>}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="seguir-mapa" className="max-w-3xl space-y-2 leading-relaxed">
        <h2 id="seguir-mapa" className="text-2xl font-bold">
          Por dónde seguir
        </h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            <Link href={`/${provincia.slug}`} className="underline">Guía de pesca de {provincia.nombre}</Link>: la
            lista completa con especies y normativa de invasoras.
          </li>
          {guia && (
            <li>
              <Link href={`/blog/${guia.slug}`} className="underline">{guia.titulo}</Link>
            </li>
          )}
          <li>
            <Link href="/calendario" className="underline">Calendario de pesca</Link>: el mejor día de la
            semana y cómo van los embalses respecto a lo normal.
          </li>
          <li>
            <Link href="/blog/pescar-en-invierno-andalucia" className="underline">Pescar en invierno en Andalucía</Link>{" "}
            y <Link href="/blog/licencia-de-pesca-andalucia" className="underline">la licencia de pesca</Link>.
          </li>
          {ciudades.length > 0 && (
            <li>
              Dónde pescar cerca de{" "}
              {ciudades.map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && (i === ciudades.length - 1 ? " y " : ", ")}
                  <Link href={`/cerca-de/${c.slug}`} className="underline">{c.nombre}</Link>
                </span>
              ))}
              .
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
