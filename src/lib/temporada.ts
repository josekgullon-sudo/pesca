/**
 * Qué cambia según el mes para cada especie: si está en periodo hábil y cómo
 * suele comer en esa época.
 *
 * Lo legal sale de la Orden de 13 de enero de 2023 (BOJA nº 15), igual que en
 * las guías del blog:
 *  - Horario hábil: de una hora antes de la salida del sol a una hora después
 *    de la puesta; no hay pesca nocturna fuera de competiciones (artículo 4).
 *  - Barbos: periodo hábil del 1 de julio al 25 de febrero (artículo 7.2 y 7.3),
 *    siempre con devolución.
 *  - Boga de río: del 1 de mayo al 31 de enero, con devolución.
 *  - Especies exóticas: sin veda (artículo 8.1); dónde se devuelven o no lo
 *    dice el área delimitada de cada sitio, no el mes.
 *  - Cebar las aguas está prohibido fuera de competiciones oficiales (9.4).
 * Las truchas dependen de las aguas trucheras y aquí no se da su fecha: se
 * remite a la orden. Si la orden cambia, se cambia aquí.
 *
 * Los consejos de comportamiento son orientativos y lo dicen.
 */

export type Estacion = "invierno" | "primavera" | "verano" | "otono";

export function estacionDe(mes: number): Estacion {
  if (mes === 12 || mes <= 2) return "invierno";
  if (mes <= 5) return "primavera";
  if (mes <= 8) return "verano";
  return "otono";
}

export const NOMBRE_ESTACION: Record<Estacion, string> = {
  invierno: "invierno",
  primavera: "primavera",
  verano: "verano",
  otono: "otoño",
};

export type Regla = { estado: "abierta" | "veda" | "consultar" | "fuera"; texto: string };

/** Si el sitio está en las áreas delimitadas de invasoras, y si alguien lo ha comprobado. */
export type AreaSitio = { delimitada: boolean; comprobado: boolean };

/** Día del año comparable (mes*100 + día), sin zonas horarias de por medio. */
const md = (mes: number, dia: number) => mes * 100 + dia;

export function reglaDelDia(
  slug: string,
  estadoLegal: string,
  mes: number,
  dia: number,
  area: AreaSitio = { delimitada: false, comprobado: false },
): Regla | null {
  const hoy = md(mes, dia);
  if (slug === "barbo") {
    const enVeda = hoy >= md(2, 26) && hoy <= md(6, 30);
    return enVeda
      ? { estado: "veda", texto: "En veda del 26 de febrero al 30 de junio: no se pesca barbo." }
      : { estado: "abierta", texto: "Periodo hábil del 1 de julio al 25 de febrero, siempre con devolución al agua." };
  }
  if (slug === "boga-de-rio") {
    const enVeda = hoy >= md(2, 1) && hoy <= md(4, 30);
    return enVeda
      ? { estado: "veda", texto: "En veda del 1 de febrero al 30 de abril." }
      : { estado: "abierta", texto: "Periodo hábil del 1 de mayo al 31 de enero, con devolución al agua." };
  }
  if (slug === "trucha-comun" || slug === "trucha-arcoiris") {
    return {
      estado: "consultar",
      texto: "En aguas trucheras rige su propio periodo hábil y hace falta el recargo de trucha en la licencia: compruébalo en la orden de vedas antes de ir.",
    };
  }
  if (estadoLegal === "invasora_area_delimitada") {
    // El mes da igual si el sitio no es área delimitada: ahí no se busca y,
    // si cae, no se devuelve. Decir «abierta» sería mandar a pescarla.
    if (!area.comprobado) {
      return {
        estado: "consultar",
        texto: "Todavía no hemos comprobado si este sitio es área delimitada de invasoras: mira las reglas de arriba antes de buscarla.",
      };
    }
    if (!area.delimitada) {
      return {
        estado: "fuera",
        texto: "Este sitio no es área delimitada: aquí no se busca y, si cae, no se devuelve al agua (artículo 8.6). Las aguas donde sí, en la guía de la provincia.",
      };
    }
    return {
      estado: "abierta",
      texto: "Sin veda en todo el año (artículo 8.1) y este sitio es área delimitada: se puede pescar y devolver.",
    };
  }
  return null;
}

const CONSEJOS: Record<string, Partial<Record<Estacion, string>>> = {
  "black-bass": {
    invierno: "Con el agua fría come poco y se va a lo hondo: vinilo lento pegado al fondo, en cabeza plomada o texas, y las horas centrales del día, con sol.",
    primavera: "Sube a las orillas y es su mejor época: spinnerbait y vinilo junto a la vegetación, y superficie al amanecer.",
    verano: "Primeras y últimas horas de luz. A mediodía se mete en la sombra y en lo profundo.",
    otono: "Persigue a los bandos de alburno: shad y señuelos de media agua donde los veas saltar.",
  },
  "carpa-comun": {
    invierno: "Come menos y más despacio. Busca las orillas que calienta el sol por la tarde y cebo pequeño en el anzuelo: dos granos de maíz o una bola de masilla.",
    primavera: "Entra a las zonas someras que se calientan antes: una de sus dos mejores épocas.",
    verano: "Amanecer y anochecer en la orilla; a mediodía, a fondo en lo profundo.",
    otono: "Come fuerte antes del frío: buena época para pescar a fondo.",
  },
  barbo: {
    invierno: "Tras las lluvias, en las colas y las entradas de río, a fondo con lombriz o masilla.",
    verano: "En río, en las corrientes con algo de oxígeno a primera hora.",
    otono: "Buena época en las entradas de río con las primeras lluvias.",
  },
  lucio: {
    invierno: "Su época clásica: agua fría, señuelos grandes y lentos, y siempre con bajo de acero.",
    otono: "Empieza su mejor época: señuelos grandes junto a la vegetación que queda.",
  },
};

/** Los consejos de todas las estaciones, para la ficha de la especie. */
export function consejosPorEstacion(slug: string): { estacion: string; texto: string }[] {
  const c = CONSEJOS[slug];
  if (!c) return [];
  return (["primavera", "verano", "otono", "invierno"] as const)
    .filter((e) => c[e])
    .map((e) => ({ estacion: NOMBRE_ESTACION[e], texto: c[e]! }));
}

export function tieneConsejos(slug: string): boolean {
  return Boolean(CONSEJOS[slug]);
}

export function consejoDe(slug: string, mes: number): string | null {
  return CONSEJOS[slug]?.[estacionDe(mes)] ?? null;
}
