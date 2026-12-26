import { distanciaKm, tiempoEnCocheAprox } from "./ubicacion";

/**
 * Las páginas «Dónde pescar cerca de…» de /cerca-de/[ciudad].
 *
 * Por qué existen: mucha gente no busca por provincia sino desde donde vive —
 * «pescar cerca de Marbella», «embalses cerca de Jerez»—, y la respuesta útil
 * no es la lista de la provincia sino lo que le pilla cerca, aunque esté en la
 * de al lado. Desde Antequera, por ejemplo, Iznájar (Córdoba) queda más a mano
 * que La Concepción (Málaga).
 *
 * Por qué no canibalizan a las provincias: la página de provincia responde a
 * «dónde pescar en Málaga» con todo lo de Málaga; esta responde a «cerca de
 * Málaga» con lo más cercano, de la provincia que sea, ordenado por distancia
 * y con la situación legal de cada uno al lado. Otro título, otra lista y otro
 * orden. Las capitales también tienen la suya: «pescar cerca de Sevilla» no es
 * «dónde pescar en Sevilla». Desde Sevilla capital lo más cercano incluye
 * Corumbel y Zufre (Huelva); desde Jaén, Colomera (Granada) y Vadomojón
 * (Córdoba); desde Cádiz, Torre del Águila (Sevilla). La lista y el orden son
 * otros, y por eso no compite con la página de provincia.
 *
 * Las distancias se calculan (Haversine, en línea recta) desde el centro de la
 * ciudad, y el tiempo en coche es la misma estimación que usa el resto de la
 * web. No son rutas: se dice así en la página.
 *
 * Los textos son geografía estable, no normativa: lo legal sale siempre de la
 * ficha de cada embalse, que es donde está comprobado.
 */

export type Ciudad = {
  slug: string;
  nombre: string;
  /** Provincia a la que pertenece la ciudad (no la de los embalses). */
  provincia: string;
  nombreProvincia: string;
  latitud: number;
  longitud: number;
  /** Primer párrafo propio: dónde está y hacia dónde tira su agua dulce. */
  intro: string;
  /** Un consejo local que no sale de la lista. */
  consejo: string;
};

export const CIUDADES: Ciudad[] = [
  {
    slug: "malaga",
    nombre: "Málaga",
    provincia: "malaga",
    nombreProvincia: "Málaga",
    latitud: 36.7213,
    longitud: -4.4214,
    intro:
      "Desde Málaga capital el agua dulce está más cerca de lo que parece: El " +
      "Limonero queda dentro del propio término municipal, Casasola a un paso " +
      "por el norte y el complejo de El Chorro a menos de una hora por el " +
      "valle del Guadalhorce.",
    consejo:
      "En El Chorro y La Viñuela hay mejillón cebra: solo se pesca desde la " +
      "orilla en los tramos autorizados y hay que desinfectar el material antes " +
      "de llevarlo a otra agua.",
  },
  {
    slug: "marbella",
    nombre: "Marbella",
    provincia: "malaga",
    nombreProvincia: "Málaga",
    latitud: 36.5101,
    longitud: -4.8825,
    intro:
      "Marbella tiene un embalse casi en casa: La Concepción, en la carretera " +
      "de Istán, encajado en la sierra Blanca sobre el río Verde. Más allá, la " +
      "costa no tiene más agua dulce cerca y hay que subir al interior.",
    consejo:
      "El río Verde antes de entrar en La Concepción y el río Hoyo del Bote " +
      "son refugio de pesca: se pesca en el embalse, no en los ríos.",
  },
  {
    slug: "antequera",
    nombre: "Antequera",
    provincia: "malaga",
    nombreProvincia: "Málaga",
    latitud: 37.0194,
    longitud: -4.5612,
    intro:
      "Antequera está en el centro de Andalucía y se nota: tiene a mano el " +
      "complejo de El Chorro, al oeste, y por el norte Iznájar, el embalse más " +
      "grande de Andalucía, ya en la raya con Córdoba y Granada.",
    consejo:
      "En Iznájar, por el siluro y el mejillón cebra, la orden de vedas solo " +
      "deja pescar desde los tramos de orilla habilitados o en barca " +
      "autorizada frente a ellos: mira su ficha antes de ir.",
  },
  {
    slug: "ronda",
    nombre: "Ronda",
    provincia: "malaga",
    nombreProvincia: "Málaga",
    latitud: 36.7423,
    longitud: -5.167,
    intro:
      "Desde Ronda la serranía tira hacia Cádiz: Zahara-El Gastor queda a " +
      "media hora y es el único embalse de esa provincia donde el lucio está " +
      "delimitado. Hacia el este, por Ardales, se llega a El Chorro.",
    consejo:
      "El Guadalevín, desde su nacimiento hasta la carretera de San Pedro de " +
      "Alcántara, es refugio de pesca: no se pesca en él.",
  },
  {
    slug: "estepona",
    nombre: "Estepona",
    provincia: "malaga",
    nombreProvincia: "Málaga",
    latitud: 36.4277,
    longitud: -5.1463,
    intro:
      "Desde Estepona el embalse más cercano es La Concepción, subiendo hacia Istán por Marbella. Por el oeste, Guadarranque y Charco Redondo, ya en Cádiz y dentro de Los Alcornocales, quedan a una distancia parecida o algo más.",
    consejo:
      "La Concepción es de las pocas aguas de Málaga con el lucio delimitado: se puede devolver. En Guadarranque y Charco Redondo, en cambio, el lucio se sacrifica: en Cádiz solo está delimitado en Zahara-El Gastor.",
  },
  {
    slug: "fuengirola",
    nombre: "Fuengirola",
    provincia: "malaga",
    nombreProvincia: "Málaga",
    latitud: 36.5398,
    longitud: -4.6247,
    intro:
      "Desde Fuengirola el agua dulce está en el valle del Guadalhorce: El Limonero y Casasola, por encima de Málaga capital, y el complejo de El Chorro con el Tajo de la Encantada, por Álora. La Concepción, por Marbella, queda a la misma distancia que El Limonero.",
    consejo:
      "En El Limonero y Casasola el black bass está delimitado, pero el lucio no: si cae uno, se sacrifica. En Guadalhorce-Guadalteba hay mejillón cebra y solo se pesca desde la orilla en los tramos autorizados.",
  },
  {
    slug: "velez-malaga",
    nombre: "Vélez-Málaga",
    provincia: "malaga",
    nombreProvincia: "Málaga",
    latitud: 36.7808,
    longitud: -4.1003,
    intro:
      "Vélez-Málaga tiene La Viñuela a diez minutos: el gran embalse de la Axarquía. Subiendo por el puerto de Zafarraya se llega a Bermejales, ya en Granada, y por la costa, a El Limonero y Casasola, en Málaga capital.",
    consejo:
      "La Viñuela tiene mejillón cebra: solo se pesca desde la orilla en los tramos autorizados, de la salida a la puesta del sol, sin entrar en el agua y desinfectando el material al terminar.",
  },
  {
    slug: "granada",
    nombre: "Granada",
    provincia: "granada",
    nombreProvincia: "Granada",
    latitud: 37.1773,
    longitud: -3.5986,
    intro:
      "Granada tiene embalses a veinte minutos en casi todas direcciones: " +
      "Cubillas por la autovía del norte, Quéntar y Canales subiendo hacia " +
      "Sierra Nevada, Béznar camino de la costa y Colomera y Bermejales a " +
      "menos de una hora.",
    consejo:
      "Cubillas es el único embalse de Granada donde el lucio se devuelve. En " +
      "Canales y Quéntar, en cambio, un black bass hay que sacrificarlo: no " +
      "están en área delimitada.",
  },
  {
    slug: "motril",
    nombre: "Motril",
    provincia: "granada",
    nombreProvincia: "Granada",
    latitud: 36.7458,
    longitud: -3.5179,
    intro:
      "Motril tiene Rules a un paso, en el Guadalfeo entre Vélez de Benaudalla y Órgiva, y Béznar algo más arriba, en el Valle de Lecrín. Bermejales y los embalses de Sierra Nevada, Canales y Quéntar, quedan ya a cerca de una hora.",
    consejo:
      "Béznar está delimitado para el black bass y Rules no: el mismo pez se devuelve en uno y se sacrifica en el otro, a unos diez kilómetros de distancia.",
  },
  {
    slug: "almeria",
    nombre: "Almería",
    provincia: "almeria",
    nombreProvincia: "Almería",
    latitud: 36.8381,
    longitud: -2.4597,
    intro:
      "Almería es la capital con menos agua dulce cerca de Andalucía: Benínar, " +
      "en la Alpujarra almeriense, y Cuevas de Almanzora, en el Levante, son " +
      "los dos únicos embalses con lámina estable de la provincia.",
    consejo:
      "Cuevas de Almanzora está cerrado a la pesca salvo un tramo de unos " +
      "1.970 metros en la zona oeste, solo desde la orilla. Y en Almería no hay " +
      "ninguna agua delimitada para black bass ni lucio.",
  },
  {
    slug: "el-ejido",
    nombre: "El Ejido",
    provincia: "almeria",
    nombreProvincia: "Almería",
    latitud: 36.7764,
    longitud: -2.8146,
    intro:
      "El Ejido tiene Benínar a veinte minutos, en la Alpujarra almeriense, sobre el río de Adra: es el embalse de referencia del Poniente. Para encontrar más agua dulce hay que irse a Granada, a Rules y Béznar, a algo más de una hora.",
    consejo:
      "En Almería no hay ninguna agua delimitada para black bass ni lucio: en Benínar, si cae uno, se sacrifica. Su nivel sube y baja mucho: compruébalo antes de hacer kilómetros.",
  },
  {
    slug: "cadiz",
    nombre: "Cádiz",
    provincia: "cadiz",
    nombreProvincia: "Cádiz",
    latitud: 36.5271,
    longitud: -6.2886,
    intro:
      "Cádiz capital está rodeada de agua salada y la dulce queda a una hora: Celemín y Barbate en La Janda, y Guadalcacín, Arcos y Bornos siguiendo el Guadalete por encima de Jerez.",
    consejo:
      "Los diez embalses de Cádiz de esta guía están delimitados para el black bass, pero el lucio solo en Zahara-El Gastor: en cualquier otro, un lucio se sacrifica.",
  },
  {
    slug: "jerez-de-la-frontera",
    nombre: "Jerez de la Frontera",
    provincia: "cadiz",
    nombreProvincia: "Cádiz",
    latitud: 36.685,
    longitud: -6.1261,
    intro:
      "Jerez es la mejor base de Cádiz para la pesca de embalse: Guadalcacín, " +
      "el más grande de la provincia, queda a un paso por el noreste, y " +
      "siguiendo el Guadalete se encadenan Arcos y Bornos. Los Hurones, más " +
      "arriba, ya es sierra.",
    consejo:
      "Con levante fuerte, cambia de orilla antes de montar: en los embalses " +
      "de la campiña de Jerez el viento del este manda.",
  },
  {
    slug: "algeciras",
    nombre: "Algeciras",
    provincia: "cadiz",
    nombreProvincia: "Cádiz",
    latitud: 36.1408,
    longitud: -5.4562,
    intro:
      "Desde Algeciras el agua dulce está en Los Alcornocales: Charco Redondo " +
      "y Guadarranque a poco más de media hora, y Almodóvar, por Facinas, " +
      "metido en pleno alcornocal.",
    consejo:
      "Los tres están en el parque natural de Los Alcornocales, con normativa " +
      "propia de acceso. En ninguno el lucio está delimitado.",
  },
  {
    slug: "sevilla",
    nombre: "Sevilla",
    provincia: "sevilla",
    nombreProvincia: "Sevilla",
    latitud: 37.3891,
    longitud: -5.9845,
    intro:
      "Desde Sevilla capital el agua dulce más a mano es el Guadalquivir aguas arriba, entre Alcalá del Río y Cantillana, y el Guadaíra por Alcalá. Los embalses empiezan a media hora por la Ruta de la Plata: Gergal en Guillena, Los Molinos y La Minilla camino de El Ronquillo, y el Agrio por Aznalcóllar.",
    consejo:
      "El Agrio está en la cuenca del vertido minero de Aznalcóllar: ahí solo captura y suelta y no se consume nada. Y en Sevilla el lucio no está delimitado en ninguna agua: si cae uno, se sacrifica.",
  },
  {
    slug: "dos-hermanas",
    nombre: "Dos Hermanas",
    provincia: "sevilla",
    nombreProvincia: "Sevilla",
    latitud: 37.2836,
    longitud: -5.9209,
    intro:
      "Desde Dos Hermanas lo más cercano es el Guadaíra, a la puerta de casa, " +
      "y el Guadalquivir entre Alcalá del Río y Cantillana. Los embalses de la " +
      "Sierra Norte de Sevilla y la campiña de Cádiz quedan a una hora.",
    consejo:
      "El Guadaíra recibe vertidos aguas arriba y su calidad es variable: no " +
      "es un tramo para llevarse pescado a casa.",
  },
  {
    slug: "alcala-de-guadaira",
    nombre: "Alcalá de Guadaíra",
    provincia: "sevilla",
    nombreProvincia: "Sevilla",
    latitud: 37.3389,
    longitud: -5.8395,
    intro:
      "Alcalá de Guadaíra tiene el río dentro del pueblo: el Guadaíra pasa bajo el castillo y por los pinares de Oromana. Para pescar en embalse, Torre del Águila queda hacia El Palmar de Troya, y Gergal y Los Molinos, por la Ruta de la Plata, a algo menos de una hora.",
    consejo:
      "En el Guadaíra la zona municipal habilitada para pescar es el tramo Molino de la Aceña – Molino del Realaje; Oromana es zona restringida. Y no es área delimitada: un black bass ahí se sacrifica.",
  },
  {
    slug: "utrera",
    nombre: "Utrera",
    provincia: "sevilla",
    nombreProvincia: "Sevilla",
    latitud: 37.1852,
    longitud: -5.7807,
    intro:
      "Utrera tiene Torre del Águila a un paso, en El Palmar de Troya: el embalse de campiña de la provincia, con carpa por todas partes. Hacia el sur se llega en menos de una hora a Bornos y Arcos, ya en Cádiz, y hacia el este a Puebla de Cazalla.",
    consejo:
      "Torre del Águila es un embalse de riego: el nivel baja mucho en verano y en temporada hay motos acuáticas y embarcaciones. El cangrejo rojo que veas en sus orillas no se puede pescar desde 2023.",
  },
  {
    slug: "carmona",
    nombre: "Carmona",
    provincia: "sevilla",
    nombreProvincia: "Sevilla",
    latitud: 37.4712,
    longitud: -5.6461,
    intro:
      "Carmona mira a la vega del Guadalquivir: el río entre Alcalá del Río y Cantillana y el Viar por debajo de Melonares quedan a media hora larga. Hacia la sierra, José Torán, en La Puebla de los Infantes, y hacia la campiña, Puebla de Cazalla.",
    consejo:
      "José Torán es escenario habitual de competiciones: mira el calendario federativo antes de ir, porque puede haber jornadas con la orilla ocupada.",
  },
  {
    slug: "ecija",
    nombre: "Écija",
    provincia: "sevilla",
    nombreProvincia: "Sevilla",
    latitud: 37.5422,
    longitud: -5.0826,
    intro:
      "Écija queda a medio camino entre Sevilla y Córdoba, en la campiña del " +
      "Genil. Tiene a mano los embalses de la campiña sevillana y, hacia el " +
      "norte, los de la sierra de Hornachuelos y el Retortillo.",
    consejo:
      "El Retortillo tiene dos zonas de refugio de pesca: localízalas en su " +
      "ficha antes de montar.",
  },
  {
    slug: "cordoba",
    nombre: "Córdoba",
    provincia: "cordoba",
    nombreProvincia: "Córdoba",
    latitud: 37.8882,
    longitud: -4.7794,
    intro:
      "Córdoba capital tiene el Guadalmellato a un cuarto de hora hacia Adamuz y, siguiendo Sierra Morena hacia el oeste, La Breña II por Almodóvar del Río y Puente Nuevo camino de Espiel. Pocas capitales andaluzas tienen tres embalses de bass y lucio tan cerca.",
    consejo:
      "Guadalmellato, La Breña II y Puente Nuevo son de las pocas aguas de Andalucía donde el lucio está delimitado y se puede devolver. En Bembézar no se pesca dentro de su zona de refugio.",
  },
  {
    slug: "lucena",
    nombre: "Lucena",
    provincia: "cordoba",
    nombreProvincia: "Córdoba",
    latitud: 37.4088,
    longitud: -4.4852,
    intro:
      "Lucena está en el corazón de la Subbética cordobesa, con Iznájar a " +
      "media hora hacia el sureste y Vadomojón, sobre el Guadajoz, hacia el " +
      "este.",
    consejo:
      "En Iznájar solo se pesca en los siete tramos habilitados que fija la " +
      "orden de vedas, y todo siluro capturado hay que sacrificarlo.",
  },
  {
    slug: "jaen",
    nombre: "Jaén",
    provincia: "jaen",
    nombreProvincia: "Jaén",
    latitud: 37.7796,
    longitud: -3.7849,
    intro:
      "Jaén capital tiene a un paso el Quiebrajano, encajado en la sierra Sur camino de Los Villares. Para black bass hay que salir: Rumblar y Giribaile quedan al norte, y Colomera y Vadomojón, en la raya con Granada y Córdoba, a una distancia parecida.",
    consejo:
      "El Quiebrajano no está en ninguna área delimitada: un black bass o un lucio ahí se sacrifica. Y parte del embalse es refugio de pesca, donde no se pesca.",
  },
  {
    slug: "ubeda",
    nombre: "Úbeda",
    provincia: "jaen",
    nombreProvincia: "Jaén",
    latitud: 38.0133,
    longitud: -3.3705,
    intro:
      "Úbeda mira a la sierra de Cazorla: el Tranco de Beas y La Bolera " +
      "quedan hacia el este, y Giribaile y Guadalén entre olivares, a menos de " +
      "una hora.",
    consejo:
      "La Bolera es coto de trucha arcoíris, pero no área delimitada para el " +
      "black bass: un bass ahí se sacrifica.",
  },
  {
    slug: "linares",
    nombre: "Linares",
    provincia: "jaen",
    nombreProvincia: "Jaén",
    latitud: 38.0951,
    longitud: -3.6359,
    intro:
      "Linares está rodeada de embalses: el Rumblar sobre Baños de la Encina, " +
      "Giribaile y Guadalén al este y, subiendo a Sierra Morena, el Jándula, " +
      "en la sierra de Andújar.",
    consejo:
      "En Rumblar y Giribaile el lucio está delimitado y se devuelve; en " +
      "Guadalén y el Jándula, no.",
  },
  {
    slug: "huelva",
    nombre: "Huelva",
    provincia: "huelva",
    nombreProvincia: "Huelva",
    latitud: 37.2614,
    longitud: -6.9447,
    intro:
      "Desde Huelva capital el embalse más cercano es Piedras, por Cartaya, a menos de media hora. Corumbel, en La Palma del Condado, y Chanza y Andévalo, en la raya con Portugal, completan lo que queda a una hora.",
    consejo:
      "En Huelva no hay ninguna agua delimitada para el lucio: si cae uno, se sacrifica, esté donde esté. El black bass, en cambio, está delimitado en todos sus embalses de esta guía.",
  },
];

export function ciudadPorSlug(slug: string): Ciudad | undefined {
  return CIUDADES.find((c) => c.slug === slug);
}

type ConCoordenadas = { latitud: number; longitud: number };

/**
 * Los sitios ordenados por distancia a la ciudad, con su distancia en línea
 * recta y el tiempo en coche estimado. Función pura: se prueba sin base de
 * datos.
 */
export function sitiosCercanos<T extends ConCoordenadas>(
  ciudad: ConCoordenadas,
  sitios: T[],
  limite = 10,
): (T & { distanciaKm: number; tiempoMin: number })[] {
  return sitios
    .map((s) => {
      const d = distanciaKm(ciudad, s);
      return { ...s, distanciaKm: d, tiempoMin: tiempoEnCocheAprox(d) };
    })
    .sort((a, b) => a.distanciaKm - b.distanciaKm)
    .slice(0, limite);
}

/** Las otras ciudades, de la más cercana a la más lejana. */
export function ciudadesVecinas(ciudad: Ciudad, n = 4): Ciudad[] {
  return CIUDADES.filter((c) => c.slug !== ciudad.slug)
    .map((c) => ({ c, d: distanciaKm(ciudad, c) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((x) => x.c);
}
