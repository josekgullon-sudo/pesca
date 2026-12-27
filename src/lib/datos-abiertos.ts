/**
 * Conjunto de datos abiertos: los sitios de pesca de la guía en CSV (CC BY 4.0).
 *
 * Qué entra y qué no, a propósito:
 * - Solo datos que podemos redistribuir: los nuestros (nombre, tipo, municipio,
 *   coordenadas de referencia y si el agua está o no en el área delimitada del
 *   black bass, que sale de normas publicadas en el BOJA) y la capacidad del
 *   Boletín Hidrológico del MITECO, que se reutiliza citando la fuente (aviso
 *   legal del MITECO, Ley 37/2007).
 * - La capacidad solo va cuando viene del boletín. La del seed no tiene una
 *   fuente que se pueda citar, así que se deja vacía en vez de publicarla.
 * - Nada de datos personales: ni capturas ni usuarios.
 * - Las coordenadas son de referencia (ver AVISO_COORDENADAS_APROXIMADAS),
 *   y así se dice en el diccionario de datos.
 */

export const LICENCIA_DATOS = {
  nombre: "CC BY 4.0",
  url: "https://creativecommons.org/licenses/by/4.0/deed.es",
  urlSchema: "https://creativecommons.org/licenses/by/4.0/",
} as const;

export const ATRIBUCION_DATOS = "Mapa de Pesca (https://mapadepesca.es), CC BY 4.0";

export const RUTA_DATOS_ABIERTOS = "/datos-abiertos";
export const RUTA_CSV = "/datos-abiertos/sitios-de-pesca-andalucia.csv";

export const FUENTE_EEI =
  "BOJA: Resolución de 19/12/2019 y Orden de 13/01/2023 de vedas de pesca continental (con sus modificaciones)";

export type SitioParaDatos = {
  slug: string;
  nombre: string;
  tipo: string;
  municipio: string;
  latitud: number;
  longitud: number;
  capacidadHm3: number | null;
  nivelFuente: string | null;
  esAreaDelimitadaEEI: boolean;
  eeiComprobado: boolean;
  provincia: { slug: string; nombre: string };
};

export type FilaDatos = {
  id: string;
  nombre: string;
  tipo: string;
  provincia: string;
  municipio: string;
  latitud: string;
  longitud: string;
  capacidad_hm3: string;
  fuente_capacidad: string;
  area_delimitada_black_bass: "si" | "no" | "sin_comprobar";
  fuente_area_delimitada: string;
  url_ficha: string;
};

export const COLUMNAS: { clave: keyof FilaDatos; descripcion: string }[] = [
  { clave: "id", descripcion: "Identificador estable: provincia/sitio, el mismo que la URL de la ficha." },
  { clave: "nombre", descripcion: "Nombre del embalse, río o canal." },
  { clave: "tipo", descripcion: "embalse, rio o canal." },
  { clave: "provincia", descripcion: "Provincia andaluza." },
  { clave: "municipio", descripcion: "Término o términos municipales de referencia." },
  { clave: "latitud", descripcion: "Latitud WGS84 en grados decimales. Punto de referencia aproximado, no un acceso." },
  { clave: "longitud", descripcion: "Longitud WGS84 en grados decimales. Punto de referencia aproximado, no un acceso." },
  { clave: "capacidad_hm3", descripcion: "Capacidad total en hm³, solo cuando viene del Boletín Hidrológico del MITECO; vacía si no." },
  { clave: "fuente_capacidad", descripcion: "Origen de la capacidad." },
  { clave: "area_delimitada_black_bass", descripcion: "si / no: si el agua está en el área delimitada del black bass; sin_comprobar si no lo hemos verificado." },
  { clave: "fuente_area_delimitada", descripcion: "Norma de la que sale el dato anterior." },
  { clave: "url_ficha", descripcion: "Ficha del sitio en mapadepesca.es, con especies, acceso y normativa completa." },
];

/** Seis decimales sobran (unos 10 cm) y evitan colas de coma flotante. */
function coord(n: number): string {
  return String(Math.round(n * 1e6) / 1e6);
}

export function filasDatosAbiertos(sitios: SitioParaDatos[], urlBase: string): FilaDatos[] {
  return [...sitios]
    .sort((a, b) =>
      a.provincia.slug === b.provincia.slug
        ? a.slug.localeCompare(b.slug, "es")
        : a.provincia.slug.localeCompare(b.provincia.slug, "es"),
    )
    .map((s) => {
      const delBoletin = Boolean(s.nivelFuente) && s.capacidadHm3 !== null && s.capacidadHm3 > 0;
      return {
        id: `${s.provincia.slug}/${s.slug}`,
        nombre: s.nombre,
        tipo: s.tipo,
        provincia: s.provincia.nombre,
        municipio: s.municipio,
        latitud: coord(s.latitud),
        longitud: coord(s.longitud),
        capacidad_hm3: delBoletin ? String(Math.round((s.capacidadHm3 as number) * 100) / 100) : "",
        fuente_capacidad: delBoletin ? String(s.nivelFuente) : "",
        area_delimitada_black_bass: !s.eeiComprobado ? "sin_comprobar" : s.esAreaDelimitadaEEI ? "si" : "no",
        fuente_area_delimitada: s.eeiComprobado ? FUENTE_EEI : "",
        url_ficha: `${urlBase}/${s.provincia.slug}/${s.slug}`,
      };
    });
}

/** Un campo CSV (RFC 4180): entre comillas si lleva coma, comillas o salto. */
function campo(v: string): string {
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/**
 * El CSV completo, con BOM para que Excel lo abra en UTF-8 y con CRLF, que es
 * lo que pide la RFC 4180.
 */
export function csvDatosAbiertos(filas: FilaDatos[]): string {
  const cabecera = COLUMNAS.map((c) => c.clave);
  const lineas = [cabecera.join(","), ...filas.map((f) => cabecera.map((k) => campo(f[k])).join(","))];
  return "\ufeff" + lineas.join("\r\n") + "\r\n";
}
