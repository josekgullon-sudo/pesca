import type { Metadata } from "next";
import { Calendario } from "@/components/Calendario";
import { EspeciesHoy } from "@/components/EspeciesHoy";
import { ExploradorEmbalses, type EmbalseCalendario } from "@/components/ExploradorEmbalses";
import { HoyYProximos } from "@/components/HoyYProximos";
import { SelectorUbicacion } from "@/components/SelectorUbicacion";
import { cierreDe } from "@/lib/cierres";
import { diaLocalDe, medianocheLocal, mesLargo } from "@/lib/fechas-solunar";
import { metadatosDePagina } from "@/lib/marca";
import { climaDe } from "@/lib/clima";
import { prisma } from "@/lib/prisma";
import { diaSolunar, indiceDePesca } from "@/lib/solunar";
import { distanciaKm } from "@/lib/ubicacion";
import { ubicacionActual } from "@/lib/ubicacion-servidor";

export const dynamic = "force-dynamic";

/**
 * El calendario, como sección propia.
 *
 * Es la página con más recorrido de la web para buscadores: «calendario de
 * pesca», «tabla solunar» o «fases lunares pesca» se buscan todos los meses y
 * la gente vuelve.
 *
 * Orden de la página, de lo que se mira en tres segundos a lo que se consulta:
 * hoy y las dos próximas semanas, qué especies están abiertas, los embalses
 * (con foto, filtro por provincia y buscador), el mes entero y el descargo.
 *
 * La canónica va siempre a /calendario aunque se navegue por meses con
 * parámetros: doce copias al año de la misma página no ayudan a nadie.
 */
export const metadata: Metadata = metadatosDePagina({
  titulo: "Calendario de pesca: fases lunares y mejores días",
  descripcion:
    "Fase lunar, horas pico solunares y los mejores días para pescar en los " +
    "embalses de Andalucía, con su nivel de agua y qué especies están en veda.",
  ruta: "/calendario",
});

/** Especies que ni siquiera se pueden buscar: no se anuncian como reclamo. */
const NO_SE_PUEDEN_BUSCAR = new Set(["prohibida", "invasora_no_pescable"]);

const fmtDiaCorto = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  weekday: "short",
  day: "numeric",
});
const fmtFechaNivel = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid",
  day: "numeric",
  month: "short",
});

function mesesDe(json: string): number[] {
  try {
    const v: unknown = JSON.parse(json);
    return Array.isArray(v) ? (v as number[]) : [];
  } catch {
    return [];
  }
}

export default async function PaginaCalendario({
  searchParams,
}: {
  searchParams: Promise<{ anio?: string; mes?: string; sitio?: string }>;
}) {
  const q = await searchParams;
  const ubicacion = await ubicacionActual();

  const [sitios, provincias] = await Promise.all([
    prisma.sitio.findMany({
      where: { provincia: { publicada: true } },
      orderBy: { nombre: "asc" },
      select: {
        slug: true,
        nombre: true,
        municipio: true,
        tipo: true,
        latitud: true,
        longitud: true,
        mejorEpoca: true,
        imagenUrl: true,
        nivelPorcentaje: true,
        nivelMedianaHistorica: true,
        nivelFecha: true,
        esAreaDelimitadaEEI: true,
        eeiComprobado: true,
        provincia: { select: { slug: true, nombre: true } },
        especies: {
          select: {
            abundancia: true,
            especie: { select: { nombreComun: true, estadoLegal: true } },
          },
        },
      },
    }),
    prisma.provincia.findMany({
      where: { publicada: true },
      orderBy: { nombre: "asc" },
      select: { slug: true, nombre: true, latitud: true, longitud: true },
    }),
  ]);
  const provinciaPorDefecto = provincias[0];

  const local = diaLocalDe(new Date());
  const hoy = medianocheLocal(local.anio, local.mes, local.dia);
  const anio = Math.min(Math.max(Number(q.anio) || local.anio, local.anio - 2), local.anio + 3);
  const mes = Math.min(Math.max(Number(q.mes) || local.mes, 1), 12);

  // El punto de referencia: el embalse elegido, o la ubicación que haya dado
  // el visitante, o la primera provincia publicada.
  const elegido = q.sitio ? sitios.find((s) => s.slug === q.sitio) : undefined;
  const punto = elegido
    ? { latitud: elegido.latitud, longitud: elegido.longitud }
    : ubicacion
      ? { latitud: ubicacion.latitud, longitud: ubicacion.longitud }
      : { latitud: provinciaPorDefecto?.latitud ?? 37.5, longitud: provinciaPorDefecto?.longitud ?? -5.8 };

  const referencia = elegido
    ? elegido.nombre
    : ubicacion
      ? ubicacion.etiqueta
      : (provinciaPorDefecto?.nombre ?? "Andalucía");

  // Solo del punto de referencia: una llamada por embalse y por visita sería
  // abusar de un servicio gratuito.
  const clima = await climaDe(punto.latitud, punto.longitud);

  // La nota de hoy y el mejor día de la semana de cada embalse. Es cálculo,
  // no consulta: la luna, la luz, su temporada y cuánta agua lleva comparado
  // con lo que suele llevar (boletín del Ministerio).
  const proximos = Array.from({ length: 7 }, (_, k) => {
    const fecha = new Date(hoy.getTime() + k * 86400000);
    return { fecha, mes: new Date(fecha.getTime() + 43200000).getUTCMonth() + 1 };
  });

  const embalses: EmbalseCalendario[] = sitios.map((s) => {
    const meses = new Set(mesesDe(s.mejorEpoca));
    const notas = proximos.map((p) =>
      indiceDePesca(diaSolunar(p.fecha, s.latitud, s.longitud), {
        enTemporada: meses.has(p.mes),
        nivelPorcentaje: s.nivelPorcentaje,
        nivelMedianaHistorica: s.nivelMedianaHistorica,
      }).total,
    );
    let mejor = 0;
    notas.forEach((n, k) => {
      if (n > notas[mejor]) mejor = k;
    });
    const especies = s.especies
      .filter((e) => !NO_SE_PUEDEN_BUSCAR.has(e.especie.estadoLegal))
      .sort((a, b) => b.abundancia - a.abundancia)
      .slice(0, 3)
      .map((e) => e.especie.nombreComun);

    return {
      clave: `${s.provincia.slug}/${s.slug}`,
      slug: s.slug,
      provincia: s.provincia.slug,
      nombreProvincia: s.provincia.nombre,
      nombre: s.nombre,
      municipio: s.municipio,
      tipo: s.tipo,
      imagenUrl: s.imagenUrl,
      nota: notas[0],
      mejorDia: {
        etiqueta: mejor === 0 ? "hoy" : fmtDiaCorto.format(proximos[mejor].fecha).replace(".", ""),
        nota: notas[mejor],
      },
      nivel:
        s.nivelPorcentaje === null
          ? null
          : {
              porcentaje: s.nivelPorcentaje,
              fecha: s.nivelFecha ? `medido el ${fmtFechaNivel.format(s.nivelFecha).replace(".", "")}` : null,
              diferencia:
                s.nivelMedianaHistorica === null ? null : s.nivelPorcentaje - s.nivelMedianaHistorica,
            },
      especies,
      eei: !s.eeiComprobado ? "sin-comprobar" : s.esAreaDelimitadaEEI ? "delimitada" : "fuera",
      cierre: cierreDe(s.slug)?.etiqueta ?? null,
      distanciaKm: ubicacion ? distanciaKm(ubicacion, s) : null,
    };
  });

  const conNivel = embalses.filter((e) => e.nivel).length;
  const conFoto = embalses.filter((e) => e.imagenUrl).length;

  return (
    <div className="contenedor space-y-10 py-8 md:space-y-14 md:py-12">
      <header className="space-y-4">
        <p className="text-sm font-bold uppercase tracking-wider text-acento">
          Calendario solunar{"\u00a0"}· Andalucía
        </p>
        <h1 className="titulo-pagina font-bold">
          Calendario de pesca{"\u00a0"}· {mesLargo(medianocheLocal(anio, mes, 15))}
        </h1>
        <p className="max-w-prose text-lg leading-relaxed text-texto-suave">
          Fase lunar, horas pico y el mejor día para salir, calculados para las
          coordenadas de cada embalse.{" "}
          {elegido || ubicacion ? (
            <>
              Ahora mismo, para <strong className="text-texto">{referencia}</strong>.
            </>
          ) : null}
        </p>
        <SelectorUbicacion actual={ubicacion} variante="barra" />
      </header>

      <HoyYProximos punto={punto} hoy={hoy} referencia={referencia} />

      <EspeciesHoy anio={local.anio} mes={local.mes} dia={local.dia} />

      <section aria-labelledby="titulo-embalses" className="scroll-mt-24" id="embalses">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="titulo-embalses" className="titulo-seccion font-bold">
              Los embalses hoy
            </h2>
            <p className="mt-1 max-w-prose text-texto-suave">
              Nota de hoy y mejor día de la semana para cada sitio: luz, luna,
              si es su época y cuánta agua lleva comparado con lo normal.{" "}
              {conNivel} de {embalses.length} con nivel del boletín hidrológico.
            </p>
          </div>
          <p className="text-sm text-texto-suave tabular-nums">{conFoto} con foto real</p>
        </div>
        <ExploradorEmbalses
          embalses={embalses}
          provincias={provincias.map((p) => ({ slug: p.slug, nombre: p.nombre }))}
          hayUbicacion={Boolean(ubicacion)}
        />
      </section>

      <Calendario
        soloMes
        punto={punto}
        mejorEpoca={elegido?.mejorEpoca ?? ""}
        nivelPorcentaje={elegido?.nivelPorcentaje ?? null}
        nivelMedianaHistorica={elegido?.nivelMedianaHistorica ?? null}
        anio={anio}
        mes={mes}
        hoy={hoy}
        baseUrl="/calendario"
        paramsExtra={q.sitio ? { sitio: q.sitio } : undefined}
        clima={clima}
        nombreSitio={referencia}
      />
    </div>
  );
}
