/**
 * Piezas puras del calendario general: cómo se nombra una nota, cómo se
 * dibuja la luna y qué especies están abiertas o en veda un día dado.
 *
 * Viven aquí y no en los componentes para poder probarlas sin React.
 */

export type ClaveActividad = "excelente" | "buena" | "moderada" | "floja";

export type Actividad = { clave: ClaveActividad; etiqueta: string };

/**
 * De la nota de 0 a 100 a una palabra que se entiende de un vistazo.
 *
 * Los cortes están puestos sobre lo que de verdad da la fórmula: el calendario
 * general (solo luz y luna) se mueve entre 20 y 75 a lo largo de un mes, así
 * que «excelente» queda para los cuatro o cinco mejores días, no para la mitad.
 */
export function actividadDe(nota: number): Actividad {
  if (nota >= 70) return { clave: "excelente", etiqueta: "Excelente" };
  if (nota >= 55) return { clave: "buena", etiqueta: "Buena" };
  if (nota >= 40) return { clave: "moderada", etiqueta: "Moderada" };
  return { clave: "floja", etiqueta: "Floja" };
}

/** Clases de color de cada nivel, con los tokens del tema (claro y oscuro). */
export const ESTILO_ACTIVIDAD: Record<
  ClaveActividad,
  { pastilla: string; punto: string; texto: string; borde: string }
> = {
  excelente: {
    pastilla: "bg-verde-fondo text-verde-texto ring-1 ring-verde-texto/40",
    punto: "bg-verde-texto",
    texto: "text-verde-texto",
    borde: "border-verde-texto/60",
  },
  buena: {
    pastilla: "bg-verde-fondo/70 text-verde-texto ring-1 ring-verde-texto/20",
    punto: "bg-verde-texto/60",
    texto: "text-verde-texto",
    borde: "border-verde-texto/30",
  },
  moderada: {
    pastilla: "bg-ambar-fondo text-ambar-texto ring-1 ring-ambar-texto/25",
    punto: "bg-ambar-texto/70",
    texto: "text-ambar-texto",
    borde: "border-ambar-texto/30",
  },
  floja: {
    pastilla: "bg-chip-fondo text-chip-texto ring-1 ring-borde",
    punto: "bg-texto-suave/40",
    texto: "text-texto-suave",
    borde: "border-borde",
  },
};

/**
 * El trazo de la parte iluminada de la luna, para un SVG de `2r` de lado.
 *
 * `iluminacion` va de 0 a 1 y `creciente` dice de qué lado está la luz:
 * desde el hemisferio norte, a la derecha cuando crece. Es un semicírculo por
 * el lado iluminado y una semielipse (el terminador) de vuelta: hacia la luz
 * cuando es menos de media luna y hacia la sombra cuando es más.
 *
 * Devuelve `null` en luna nueva (no hay nada que pintar).
 */
export function trazoLuna(
  iluminacion: number,
  creciente: boolean,
  r = 50,
): string | null {
  const k = Math.min(1, Math.max(0, iluminacion));
  if (k < 0.005) return null;
  const c = r;
  if (k > 0.995) {
    return `M ${c} 0 A ${r} ${r} 0 1 1 ${c} ${2 * r} A ${r} ${r} 0 1 1 ${c} 0 Z`;
  }
  const rx = +(r * Math.abs(1 - 2 * k)).toFixed(2);
  const lado = creciente ? 1 : 0;
  // Menos de media: el terminador se curva hacia el lado iluminado.
  const terminador = k < 0.5 ? 1 - lado : lado;
  return `M ${c} 0 A ${r} ${r} 0 0 ${lado} ${c} ${2 * r} A ${rx} ${r} 0 0 ${terminador} ${c} 0 Z`;
}

// --- Vedas ------------------------------------------------------------------

/**
 * Especies con periodo hábil propio, de la Orden de 13 de enero de 2023 de la
 * Junta de Andalucía (BOJA), artículo 7. Son las mismas fechas que ya dicen
 * las guías de la web, contrastadas con la orden.
 *
 * El periodo va de `desde` a `hasta`, ambos incluidos, y puede cruzar el
 * cambio de año (barbo: de julio a febrero).
 */
export type PeriodoEspecie = {
  slug: string;
  nombre: string;
  desde: [mes: number, dia: number];
  hasta: [mes: number, dia: number];
  regimen: string;
};

export const PERIODOS_HABILES: PeriodoEspecie[] = [
  {
    slug: "barbo",
    nombre: "Barbo gitano",
    desde: [7, 1],
    hasta: [2, 25],
    regimen: "Solo captura y suelta",
  },
  {
    slug: "boga-de-rio",
    nombre: "Boga de río",
    desde: [5, 1],
    hasta: [1, 31],
    regimen: "Solo captura y suelta",
  },
];

/**
 * Exóticas sin veda (artículo 8.1 de la orden): se pescan todo el año, pero
 * cada una con su condición, que es lo que de verdad hay que saber.
 */
export const SIN_VEDA: { slug: string; nombre: string; regimen: string }[] = [
  {
    slug: "black-bass",
    nombre: "Black bass",
    regimen: "Solo en las aguas delimitadas por el BOJA",
  },
  {
    slug: "carpa-comun",
    nombre: "Carpa",
    regimen: "Sin cebar el agua (art. 9.4), salvo competición oficial",
  },
  {
    slug: "lucio",
    nombre: "Lucio",
    regimen: "Solo en las aguas delimitadas por el BOJA",
  },
];

const clave = (mes: number, dia: number) => mes * 100 + dia;

/** ¿Está abierta la especie en esa fecha (mes 1-12)? */
export function estaAbierta(p: PeriodoEspecie, mes: number, dia: number): boolean {
  const hoy = clave(mes, dia);
  const desde = clave(...p.desde);
  const hasta = clave(...p.hasta);
  return desde <= hasta ? hoy >= desde && hoy <= hasta : hoy >= desde || hoy <= hasta;
}

const MESES_LARGOS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** «25 de febrero». */
export function diaYMes([mes, dia]: [number, number]): string {
  return `${dia} de ${MESES_LARGOS[mes - 1]}`;
}

/** Días que faltan desde (mes, dia) hasta la fecha objetivo, dando la vuelta al año. */
export function diasHasta(
  anio: number,
  mes: number,
  dia: number,
  objetivo: [number, number],
): number {
  const hoy = Date.UTC(anio, mes - 1, dia);
  let destino = Date.UTC(anio, objetivo[0] - 1, objetivo[1]);
  if (destino < hoy) destino = Date.UTC(anio + 1, objetivo[0] - 1, objetivo[1]);
  return Math.round((destino - hoy) / 86400000);
}

export type EstadoEspecieHoy = {
  slug: string;
  nombre: string;
  abierta: boolean;
  regimen: string;
  /** «hasta el 25 de febrero (61 días)» o «abre el 1 de julio». */
  detalle: string;
};

/** Qué especies están abiertas y cuáles en veda en una fecha local. */
export function especiesDelDia(anio: number, mes: number, dia: number): EstadoEspecieHoy[] {
  const conPeriodo = PERIODOS_HABILES.map((p) => {
    const abierta = estaAbierta(p, mes, dia);
    if (abierta) {
      const n = diasHasta(anio, mes, dia, p.hasta);
      return {
        slug: p.slug,
        nombre: p.nombre,
        abierta,
        regimen: p.regimen,
        detalle: `Abierta hasta el ${diaYMes(p.hasta)}${n <= 60 ? ` · quedan ${n} días` : ""}`,
      };
    }
    return {
      slug: p.slug,
      nombre: p.nombre,
      abierta,
      regimen: p.regimen,
      detalle: `En veda · abre el ${diaYMes(p.desde)}`,
    };
  });
  const todoElAnio = SIN_VEDA.map((e) => ({
    slug: e.slug,
    nombre: e.nombre,
    abierta: true,
    regimen: e.regimen,
    detalle: "Sin veda, todo el año",
  }));
  return [...todoElAnio, ...conPeriodo];
}
