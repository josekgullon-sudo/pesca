/**
 * Tamaños y récords de algunas especies, solo con fuente que se pueda abrir.
 *
 * Por qué existe: «récord barbo España» o «récord carpa 51 kg» traen gente a la
 * ficha (Search Console, 2026) y la ficha no lo contaba. La regla es la misma
 * que con la normativa: cada cifra lleva su fuente y su fecha, y donde no hay
 * un registro oficial se dice, en vez de dar por homologado lo que publicó la
 * prensa. Si no hay fuente, no hay cifra.
 *
 * Nada de esto anima a cebar: en Andalucía cebar el agua está prohibido fuera
 * de las competiciones oficiales (Orden de 13 de enero de 2023, art. 9.4).
 */

export type FuenteTamano = { nombre: string; url: string; fecha: string };

export type DatoTamano = {
  /** Frase corta con la cifra. */
  texto: string;
  fuente: FuenteTamano;
};

export type TamanosEspecie = {
  /** Lo que se puede afirmar del tamaño de la especie, con fuente. */
  tamano: DatoTamano[];
  /** Capturas grandes publicadas, cada una con su fuente. */
  records: DatoTamano[];
  /** Lo que conviene saber al leer esas cifras. */
  nota: string;
};

const FISHBASE_BARBO: FuenteTamano = {
  nombre: "FishBase, Luciobarbus sclateri",
  url: "https://fishbase.se/summary/Luciobarbus-sclateri.html",
  fecha: "consultado el 27/12/2026",
};

const FISHBASE_CARPA: FuenteTamano = {
  nombre: "FishBase, Cyprinus carpio",
  url: "https://fishbase.se/summary/Cyprinus-carpio.html",
  fecha: "consultado el 27/12/2026",
};

export const TAMANOS_ESPECIE: Record<string, TamanosEspecie> = {
  barbo: {
    tamano: [
      {
        texto:
          "El barbo de esta guía es el barbo gitano o andaluz (Luciobarbus sclateri). La talla máxima registrada para la especie es de 49,5 cm de longitud furcal, y la edad máxima conocida, 18 años.",
        fuente: FISHBASE_BARBO,
      },
    ],
    records: [
      {
        texto:
          "No hay un registro oficial público de récords de España de barbo. Lo más citado es un barbo de 18,10 kg sacado el 21 de septiembre de 2022 en las Lagunas de Ruidera (Ciudad Real), presentado como posible récord de España. No es un barbo gitano: la especie andaluza no llega a esa talla (ver arriba), y Ruidera está en Castilla-La Mancha.",
        fuente: {
          nombre: "Jara y Sedal",
          url: "https://revistajaraysedal.es/pesca-barbo-ruidera-20-kilos-record/",
          fecha: "29/09/2022",
        },
      },
    ],
    nota:
      "En Andalucía el barbo es de devolución obligatoria: da igual el tamaño, vuelve al agua. Cebar el agua para atraerlo está prohibido fuera de las competiciones oficiales (Orden de 13 de enero de 2023, art. 9.4).",
  },
  "carpa-comun": {
    tamano: [
      {
        texto:
          "FishBase recoge para la especie una longitud máxima de 129 cm y una edad máxima de 38 años.",
        fuente: FISHBASE_CARPA,
      },
    ],
    records: [
      {
        texto:
          "En España, la carpa más grande publicada es una de 37,26 kg sacada en el embalse de Orellana (Badajoz) en la Semana Santa de 2025, según su captor. No consta una homologación oficial publicada.",
        fuente: {
          nombre: "COPE",
          url: "https://www.cope.es/emisoras/extremadura/badajoz-provincia/badajoz/noticias/pescan-badajoz-mayor-carpa-espana-20250422_3136741.html",
          fecha: "22/04/2025",
        },
      },
      {
        texto:
          "La carpa de 51 kg que se busca no es española: es «Big Girl», una carpa espejo de 51,2 kg pescada en noviembre de 2018 en Euro Aqua, un lago privado de Hungría. En octubre de 2026 se pesó allí mismo una carpa común de 52 kg, pendiente de homologar.",
        fuente: {
          nombre: "Le Figaro",
          url: "https://www.lefigaro.fr/animaux/avec-un-poids-record-la-plus-grosse-carpe-du-monde-a-ete-pechee-en-hongrie-20261102",
          fecha: "02/11/2026",
        },
      },
    ],
    nota:
      "Las cifras de récord de la prensa son las que declara quien pesca el pez, no un registro oficial. En Andalucía la carpa es especie exótica invasora: solo puede devolverse al agua dentro de las áreas delimitadas, y cebar el agua está prohibido fuera de las competiciones oficiales (Orden de 13 de enero de 2023, art. 9.4).",
  },
};

export function tamanosDe(slug: string): TamanosEspecie | null {
  return TAMANOS_ESPECIE[slug] ?? null;
}
