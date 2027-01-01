import { fechaPublicacion } from "@/lib/fechas-articulos";
import type { MetadataRoute } from "next";
import { urlAbsoluta } from "@/lib/marca";
import { CIUDADES } from "@/lib/ciudades";
import { FECHA_DIRECTORIO } from "@/lib/directorio";
import { fechasDeCambio, masReciente } from "@/lib/huellas";
import {
  aparejoIndexable,
  calendarioIndexable,
  cercaDeIndexable,
  mapaIndexable,
  sitioIndexable,
  RANKING_PROVINCIAL_INDEXABLE,
} from "@/lib/indexacion";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Fecha de la última revisión de las páginas fijas, que salen del código y no
 * de la base de datos. Se cambia a mano al tocar su contenido.
 */
const REVISION_PAGINAS_FIJAS = new Date("2026-12-29T13:00:00Z");

/** Campos que no son contenido: fechas de fila y el nivel, que va aparte con su fecha. */
function sinRuido<T extends Record<string, unknown>>(fila: T) {
  const copia: Record<string, unknown> = { ...fila };
  for (const k of ["createdAt", "updatedAt", "nivelHm3", "nivelPorcentaje", "nivelFecha", "nivelFuente", "nivelMedianaHistorica"]) {
    delete copia[k];
  }
  return copia;
}

/**
 * Sitemap.
 *
 * Solo entra lo que tiene contenido propio y queremos que Google indexe: las
 * provincias publicadas, sus sitios, las especies y las páginas fijas. Las
 * provincias sin publicar quedan fuera, igual que quedan fuera de la web.
 *
 * Las fichas de captura sueltas no entran, y además van con noindex: llevan el
 * nombre de quien las subió. El listado sí, que es el que enseña la actividad.
 *
 * Tampoco entran las páginas de plantilla con noindex (calendarios por sitio
 * sin búsquedas y rankings provinciales, ver lib/indexacion.ts): siguen
 * abiertas, pero un sitemap que ofrece páginas con noindex es una señal
 * contradictoria.
 *
 * `lastModified` es la fecha real del último cambio de contenido (ver
 * lib/huellas.ts), no la del último arranque del contenedor.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [provincias, sitios, especies, articulos, aparejos] = await Promise.all([
    prisma.provincia.findMany({ where: { publicada: true } }),
    prisma.sitio.findMany({
      where: { provincia: { publicada: true } },
      include: {
        provincia: { select: { slug: true } },
        especies: {
          select: { especieId: true, abundancia: true, probabilidadCaptura: true, mejorTecnica: true, notas: true },
          orderBy: { especieId: "asc" },
        },
      },
      orderBy: { slug: "asc" },
    }),
    prisma.especie.findMany({ orderBy: { slug: "asc" } }),
    prisma.articulo.findMany({ where: { publicada: true }, orderBy: { slug: "asc" } }),
    prisma.aparejo.findMany({ orderBy: { slug: "asc" } }),
  ]);

  const rutaSitio = (s: (typeof sitios)[number]) => `/${s.provincia.slug}/${s.slug}`;

  const cambios = await fechasDeCambio([
    ...provincias.map((p) => ({ ruta: `/${p.slug}`, contenido: sinRuido(p) })),
    ...sitios.map((s) => ({ ruta: rutaSitio(s), contenido: sinRuido(s) })),
    ...especies.map((e) => ({ ruta: `/especies/${e.slug}`, contenido: sinRuido(e) })),
    ...articulos.map((a) => ({ ruta: `/blog/${a.slug}`, contenido: sinRuido(a) })),
    ...aparejos.filter((a) => aparejoIndexable(a.slug)).map((a) => ({ ruta: `/aparejos/${a.slug}`, contenido: sinRuido(a) })),
  ]);

  // La ficha de un embalse también cambia cuando llega el nivel semanal.
  const fechaSitio = new Map(
    sitios.map((s) => [s.id, masReciente(cambios.get(rutaSitio(s)), s.nivelFecha)]),
  );
  // Y la de una provincia, cuando cambia cualquiera de sus sitios.
  const fechaProvincia = new Map(
    provincias.map((p) => [
      p.id,
      masReciente(
        cambios.get(`/${p.slug}`),
        ...sitios.filter((s) => s.provinciaId === p.id).map((s) => fechaSitio.get(s.id)),
      ),
    ]),
  );
  const ultimoNivel = masReciente(...sitios.map((s) => s.nivelFecha));
  const fijas_ = masReciente(REVISION_PAGINAS_FIJAS);
  const conNivel = masReciente(REVISION_PAGINAS_FIJAS, ultimoNivel);

  // Sitemap de imágenes: las fotos reales también posicionan en Google Imágenes.
  const fotos = (u: string | null) => (u ? { images: [urlAbsoluta(u)] } : {});

  const fijas: MetadataRoute.Sitemap = [
    { url: urlAbsoluta("/"), lastModified: conNivel, changeFrequency: "daily", priority: 1 },
    { url: urlAbsoluta("/donde-pescar"), lastModified: conNivel, changeFrequency: "weekly", priority: 0.7 },
    { url: urlAbsoluta("/mapa"), lastModified: fijas_, changeFrequency: "weekly", priority: 0.5 },
    {
      url: urlAbsoluta("/alojamientos"),
      lastModified: new Date(`${FECHA_DIRECTORIO}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: urlAbsoluta("/tiendas"),
      lastModified: new Date(`${FECHA_DIRECTORIO}T00:00:00Z`),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { url: urlAbsoluta("/especies"), lastModified: masReciente(fijas_, ...especies.map((e) => cambios.get(`/especies/${e.slug}`))), changeFrequency: "monthly", priority: 0.8 },
    { url: urlAbsoluta("/aparejos"), lastModified: masReciente(fijas_, ...aparejos.map((a) => cambios.get(`/aparejos/${a.slug}`))), changeFrequency: "monthly", priority: 0.8 },
    // Cambia de nota cada día, y es de las páginas a las que la gente vuelve.
    { url: urlAbsoluta("/calendario"), changeFrequency: "daily", priority: 0.9 },
    { url: urlAbsoluta("/ranking"), changeFrequency: "daily", priority: 0.6 },
    { url: urlAbsoluta("/capturas"), changeFrequency: "daily", priority: 0.4 },
    { url: urlAbsoluta("/blog"), lastModified: masReciente(...articulos.map((a) => masReciente(cambios.get(`/blog/${a.slug}`), fechaPublicacion(a.slug, a.publicadaEl)))), changeFrequency: "weekly", priority: 0.8 },
    { url: urlAbsoluta("/normas"), changeFrequency: "yearly", priority: 0.2 },
    { url: urlAbsoluta("/sobre-nosotros"), lastModified: fijas_, changeFrequency: "yearly", priority: 0.3 },
    { url: urlAbsoluta("/contacto"), lastModified: fijas_, changeFrequency: "yearly", priority: 0.3 },
    { url: urlAbsoluta("/aviso-legal"), lastModified: fijas_, changeFrequency: "yearly", priority: 0.2 },
    { url: urlAbsoluta("/politica-privacidad"), lastModified: fijas_, changeFrequency: "yearly", priority: 0.2 },
    { url: urlAbsoluta("/politica-cookies"), lastModified: fijas_, changeFrequency: "yearly", priority: 0.2 },
    { url: urlAbsoluta("/widget"), lastModified: fijas_, changeFrequency: "monthly", priority: 0.3 },
    { url: urlAbsoluta("/nivel-embalses-andalucia"), lastModified: conNivel, changeFrequency: "weekly", priority: 0.7 },
    { url: urlAbsoluta("/datos-abiertos"), lastModified: fijas_, changeFrequency: "monthly", priority: 0.4 },
    // «Dónde pescar cerca de…»: el índice y una por ciudad.
    { url: urlAbsoluta("/cerca-de"), lastModified: fijas_, changeFrequency: "monthly", priority: 0.6 },
    ...CIUDADES.filter((c) => cercaDeIndexable(c.slug)).map((c) => ({
      url: urlAbsoluta(`/cerca-de/${c.slug}`),
      lastModified: conNivel,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];

  return [
    ...fijas,
    ...provincias.flatMap((p) => [
      {
        url: urlAbsoluta(`/${p.slug}`),
        lastModified: fechaProvincia.get(p.id),
        changeFrequency: "weekly" as const,
        priority: 0.9,
        ...fotos(p.imagenUrl),
      },
      ...(mapaIndexable(p.slug)
        ? [
            {
              url: urlAbsoluta(`/${p.slug}/mapa`),
              lastModified: masReciente(fechaProvincia.get(p.id), REVISION_PAGINAS_FIJAS),
              changeFrequency: "monthly" as const,
              priority: 0.6,
            },
          ]
        : []),
      ...(RANKING_PROVINCIAL_INDEXABLE
        ? [{ url: urlAbsoluta(`/${p.slug}/ranking`), changeFrequency: "daily" as const, priority: 0.4 }]
        : []),
    ]),
    ...sitios.flatMap((s) => [
      ...(sitioIndexable(s.provincia.slug, s.slug) ? [{
        url: urlAbsoluta(rutaSitio(s)),
        lastModified: fechaSitio.get(s.id),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        ...fotos(s.imagenUrl),
      }] : []),
      // El calendario solunar de cada sitio: solo los que ya tuvieron
      // búsquedas (ver lib/indexacion.ts). Una sola dirección por embalse: el
      // mes se navega con parámetros y la canónica apunta siempre aquí.
      ...(calendarioIndexable(s.provincia.slug, s.slug)
        ? [{ url: urlAbsoluta(`${rutaSitio(s)}/calendario`), changeFrequency: "daily" as const, priority: 0.5 }]
        : []),
    ]),
    // Las fichas de señuelo. Cada una responde a una búsqueda distinta —«cómo
    // montar un texas rig», «para qué sirve un spinnerbait»— y por eso van al
    // sitemap una a una y no solo el listado.
    ...aparejos.map((a) => ({
      url: urlAbsoluta(`/aparejos/${a.slug}`),
      lastModified: cambios.get(`/aparejos/${a.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...fotos(a.imagenUrl),
    })),
    ...especies.map((e) => ({
      url: urlAbsoluta(`/especies/${e.slug}`),
      lastModified: cambios.get(`/especies/${e.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...fotos(e.imagenUrl),
    })),
    ...articulos.map((a) => ({
      url: urlAbsoluta(`/blog/${a.slug}`),
      lastModified: masReciente(cambios.get(`/blog/${a.slug}`), fechaPublicacion(a.slug, a.publicadaEl)),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      ...fotos(a.imagenUrl),
    })),
  ];
}
