import datos from "@/data/directorio.json";

/**
 * Alojamientos y campings cerca de los embalses, y tiendas de pesca.
 *
 * Los datos salen de `src/data/directorio.json`, verificado uno a uno con la
 * web de cada sitio, directorios públicos y OpenStreetMap. Aquí no se añade
 * nada que no esté ahí: si un alojamiento no tiene web, `web` es null y no se
 * pinta el botón.
 *
 * Este módulo no toca la base de datos ni el servidor: lo usan tanto las
 * páginas como el mapa, que se dibuja en el navegador.
 */

export type TipoAlojamiento = "camping" | "hotel_rural" | "complejo" | "casa_rural";

export type Alojamiento = {
  slug: string;
  nombre: string;
  tipo: TipoAlojamiento;
  provincia: string;
  municipio: string;
  direccion: string;
  lat: number;
  lng: number;
  web: string | null;
  /** Slugs de los sitios de pesca con los que se verificó la cercanía. */
  sitiosCercanos: string[];
  aPieDeAgua: boolean;
  servicios: string[];
  descripcion: string;
};

export type Tienda = {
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

export const ALOJAMIENTOS: Alojamiento[] = datos.alojamientos as Alojamiento[];
export const TIENDAS: Tienda[] = datos.tiendas as Tienda[];
export const FECHA_DIRECTORIO: string = datos.generado;

export const PROVINCIAS_DIRECTORIO: Record<string, string> = {
  almeria: "Almería",
  cadiz: "Cádiz",
  cordoba: "Córdoba",
  granada: "Granada",
  huelva: "Huelva",
  jaen: "Jaén",
  malaga: "Málaga",
  sevilla: "Sevilla",
};

export const ETIQUETA_TIPO_ALOJAMIENTO: Record<TipoAlojamiento, string> = {
  camping: "Camping",
  hotel_rural: "Hotel rural",
  complejo: "Complejo rural",
  casa_rural: "Casa rural",
};

export function nombreProvincia(slug: string): string {
  return PROVINCIAS_DIRECTORIO[slug] ?? slug;
}

/** Distancia en línea recta, en kilómetros (Haversine). */
export function distanciaKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const rad = (g: number) => (g * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** «1,6 km», «12 km». Con coma decimal, como se escribe en español. */
export function formatearKmDirectorio(km: number): string {
  if (km < 10) return km.toFixed(1).replace(".", ",").replace(",0", "") + " km";
  return Math.round(km) + " km";
}

export function urlComoLlegar(p: { lat: number; lng: number }): string {
  return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
}

export type AlojamientoCercano = Alojamiento & {
  distanciaKm: number;
  /** Está en `sitiosCercanos` del sitio desde el que se mira. */
  vinculado: boolean;
};

export type TiendaCercana = Tienda & { distanciaKm: number };

/** Hasta dónde se considera «cerca» un alojamiento que no está vinculado. */
export const RADIO_CERCA_KM = 40;

/**
 * Los alojamientos más cercanos a un punto (normalmente, un sitio de pesca).
 *
 * Primero los que se verificaron como cercanos a ese sitio (`sitiosCercanos`),
 * después los que están a menos de 40 km y, si aún faltan para llegar al
 * límite, los siguientes por distancia. Dentro de cada grupo, del más cercano
 * al más lejano.
 */
export function alojamientosCercanos(
  lat: number,
  lng: number,
  sitioSlug?: string,
  limite = 4,
): AlojamientoCercano[] {
  const punto = { lat, lng };
  const conDistancia = ALOJAMIENTOS.map((a) => ({
    ...a,
    distanciaKm: distanciaKm(punto, a),
    vinculado: Boolean(sitioSlug && a.sitiosCercanos.includes(sitioSlug)),
  }));
  const grupo = (a: AlojamientoCercano) =>
    a.vinculado ? 0 : a.distanciaKm <= RADIO_CERCA_KM ? 1 : 2;
  return conDistancia
    .sort(
      (a, b) =>
        grupo(a) - grupo(b) ||
        a.distanciaKm - b.distanciaKm ||
        a.nombre.localeCompare(b.nombre, "es"),
    )
    .slice(0, Math.max(0, limite));
}

/**
 * Las tiendas de pesca más cercanas a un punto, por distancia real.
 * `provinciaSlug` solo desempata cuando dos tiendas están prácticamente a la
 * misma distancia: la cercanía en kilómetros manda siempre.
 */
export function tiendasCercanas(
  lat: number,
  lng: number,
  provinciaSlug?: string,
  limite = 4,
): TiendaCercana[] {
  const punto = { lat, lng };
  return TIENDAS.map((t) => ({ ...t, distanciaKm: distanciaKm(punto, t) }))
    .sort(
      (a, b) =>
        a.distanciaKm - b.distanciaKm ||
        (provinciaSlug
          ? Number(b.provincia === provinciaSlug) - Number(a.provincia === provinciaSlug)
          : 0) ||
        a.nombre.localeCompare(b.nombre, "es"),
    )
    .slice(0, Math.max(0, limite));
}

export type FiltroAlojamientos = {
  provincia?: string;
  tipo?: string;
  soloPieDeAgua?: boolean;
  sitio?: string;
};

export function filtrarAlojamientos(f: FiltroAlojamientos): Alojamiento[] {
  return ALOJAMIENTOS.filter(
    (a) =>
      (!f.provincia || a.provincia === f.provincia) &&
      (!f.tipo || a.tipo === f.tipo) &&
      (!f.soloPieDeAgua || a.aPieDeAgua) &&
      (!f.sitio || a.sitiosCercanos.includes(f.sitio)),
  );
}

export type FiltroTiendas = {
  provincia?: string;
  especialidad?: string;
  q?: string;
};

function normalizar(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filtrarTiendas(f: FiltroTiendas): Tienda[] {
  const q = f.q ? normalizar(f.q) : "";
  return TIENDAS.filter(
    (t) =>
      (!f.provincia || t.provincia === f.provincia) &&
      (!f.especialidad || t.especialidades.includes(f.especialidad)) &&
      (!q ||
        normalizar(
          [t.nombre, t.municipio, t.direccion, nombreProvincia(t.provincia), ...t.especialidades].join(" "),
        ).includes(q)),
  );
}

/** Provincias con al menos un alojamiento o una tienda, en orden alfabético. */
export function provinciasCon(
  lista: { provincia: string }[],
): { slug: string; nombre: string; total: number }[] {
  const cuenta = new Map<string, number>();
  for (const x of lista) cuenta.set(x.provincia, (cuenta.get(x.provincia) ?? 0) + 1);
  return [...cuenta.entries()]
    .map(([slug, total]) => ({ slug, nombre: nombreProvincia(slug), total }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

export function especialidadesDisponibles(): string[] {
  const cuenta = new Map<string, number>();
  for (const t of TIENDAS) for (const e of t.especialidades) cuenta.set(e, (cuenta.get(e) ?? 0) + 1);
  return [...cuenta.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es"))
    .map(([e]) => e);
}
