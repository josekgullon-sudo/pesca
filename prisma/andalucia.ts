/**
 * Las seis provincias andaluzas que no son Sevilla ni Cádiz.
 *
 * **Actualización de diciembre de 2026:** Málaga, Granada y Almería ya tienen
 * su listado de áreas delimitadas leído del BOJA (ver el bloque «Málaga,
 * Granada y Almería» más abajo), cada sitio con `eeiComprobado: true` y ficha
 * de especies propia, y se publican al sembrar. Lo que sigue es el comentario
 * original, que se deja por la historia de cómo se hizo.
 *
 * Cádiz salió de aquí: está trabajada al nivel de Sevilla y vive en
 * `cadiz.ts`. **Córdoba, Jaén y Huelva también han salido, aunque sigan en este
 * fichero**: las dos tienen su listado de áreas delimitadas comprobado, ficha
 * de especies propia embalse por embalse, y se publican al sembrar. Lo que
 * dice este comentario vale para las otras TRES: Málaga, Granada y
 * Almería.
 *
 * **Ninguna de esas tres se publica al sembrar.** Esto es un armazón,
 * no una guía terminada, y hay que saber qué fiabilidad tiene cada cosa antes
 * de tocarla:
 *
 *  - **Nombres, municipios y a qué río pertenece cada embalse**: sólido. Son
 *    datos estables que no dependen de ninguna temporada.
 *  - **Coordenadas**: aproximadas, como las de Sevilla. Sitúan la lámina de
 *    agua, no el punto donde se aparca. La web ya lo avisa en cada mapa.
 *  - **Capacidades**: van a null a propósito. Una cifra a ojo aquí no aporta
 *    nada y ensucia una ficha que por lo demás es honesta.
 *  - **Especies y abundancias**: composición típica de embalse andaluz de
 *    interior, como punto de partida. Es una estimación, y la web lo dice en
 *    todas las fichas.
 *  - **Áreas delimitadas para especies exóticas invasoras**: SIN COMPROBAR,
 *    todas. Por eso cada sitio lleva `eeiComprobado: false`.
 *
 * Ese último punto es el que manda. El listado de aguas donde sí se pueden
 * pescar black bass, lucio, carpa común y trucha arcoíris sale de la orden de
 * vedas y cambia de una provincia a otra; de él depende si un pez se devuelve
 * al agua o hay obligación de sacrificarlo. No se deduce, no se copia de
 * Sevilla y no se inventa: se lee del boletín. Mientras no se haga, cada ficha
 * dice que no lo sabemos y `guardarProvincia` no deja publicar.
 *
 * Para terminar una provincia, en /admin/provincias:
 *   1. Pegar su listado de áreas delimitadas, literal de la orden de vedas.
 *   2. Marcar sitio por sitio si aparece en él.
 *   3. Entonces, y solo entonces, se puede marcar «publicada».
 */

type Prob = "alta" | "media" | "baja";

export type SitioAndalucia = {
  slug: string;
  provincia: string;
  nombre: string;
  tipo: "embalse" | "rio" | "canal";
  municipio: string;
  latitud: number;
  longitud: number;
  descripcion: string;
  capacidadHm3: number | null;
  accesoDescripcion: string;
  dificultadAcceso: "facil" | "media" | "dificil";
  tieneSombra: boolean;
  navegable: boolean;
  esAreaDelimitadaEEI: boolean;
  eeiComprobado: boolean;
  notasLegales: string;
  avisosSanitarios: string;
  mejorEpoca: number[];
  urlNivelAgua: string | null;
  /**
   * Cómo se llama en el boletín hidrológico, si no se llama igual que aquí.
   *
   * Solo hace falta cuando el emparejamiento automático no acierta: nombres
   * que allí llevan un romano detrás, o complejos de presas comunicadas que
   * hay que sumar escribiendo «A + B». Lo normal es dejarlo sin poner.
   */
  nombreEnBoletin?: string;
};

const PRIMAVERA_Y_OTONO = [3, 4, 5, 6, 9, 10, 11];
const TEMPORADA_LARGA = [3, 4, 5, 6, 7, 8, 9, 10];

/** Casi todos los de esta tanda son embalses de interior sin arbolado en orilla. */
const SOL_Y_AGUA =
  "Orillas abiertas y con poca sombra buena parte del año: gorra, crema y " +
  "agua de sobra de mayo a septiembre.";

const ORILLA_CON_PENDIENTE =
  "Bajadas a la orilla con pendiente y piedra suelta. Calzado con suela " +
  "agarrada, y mejor no ir solo si vas a bajar a la lámina.";

const NIVEL_VARIABLE =
  "Es un embalse de regulación: el nivel sube y baja mucho a lo largo del " +
  "año y los puestos cambian por completo. Comprueba el nivel antes de " +
  "hacer kilómetros.";

// ---------------------------------------------------------------------------
// Áreas delimitadas para especies exóticas invasoras · Córdoba
// ---------------------------------------------------------------------------
//
// En Córdoba la delimitación no coincide entre especies, y encima tres de los
// embalses llevan condición propia. Un solo «sí, es área delimitada» por sitio
// no sirve: diría que en Sierra Boyera un lucio se puede devolver al agua, y
// lo que hay es obligación de sacarlo y sacrificarlo.
//
// Black bass: Yeguas, Martín Gonzalo, Guadalmellato, Sierra Boyera, Puente
// Nuevo, La Breña II, Vadomojón, Arenoso, San Rafael de Navallana y Bembézar
// (los dos últimos fuera de su Refugio de Pesca) e Iznájar (con las medidas
// excepcionales que correspondan).
// Lucio: Puente Nuevo, La Breña II, Guadalmellato y San Rafael de Navallana.
// Trucha arcoíris: ninguna masa de agua de Córdoba. Solo cotos autorizados.
//
// Fuente: Resolución de 19 de diciembre de 2019 y Orden de 13 de enero de 2023.

/** La trucha arcoíris no tiene área en Córdoba, así que esto vale para los siete. */
const CO_TRUCHA =
  " La trucha arcoíris no tiene ninguna área en Córdoba: solo se devuelve en " +
  "cotos autorizados de trucha, y este no lo es.";

/** Los tres donde también está delimitado el lucio. */
const CO_BASS_Y_LUCIO =
  "Está dentro del área delimitada para black bass y para lucio: los dos se " +
  "pueden pescar y devolver al agua." + CO_TRUCHA;

/** Delimitado solo para black bass. Un lucio aquí hay que sacrificarlo. */
const CO_SOLO_BASS =
  "Está dentro del área delimitada para black bass: se puede pescar y " +
  "devolver al agua. El lucio no —en Córdoba solo está delimitado en Puente " +
  "Nuevo, La Breña II, Guadalmellato y San Rafael de Navallana—, así que si " +
  "cae uno hay que sacarlo del agua y sacrificarlo." + CO_TRUCHA;

/** Bembézar: el área del bass excluye la zona declarada Refugio de Pesca. */
const CO_BEMBEZAR =
  "Está dentro del área delimitada para black bass, PERO fuera de la zona " +
  "declarada Refugio de Pesca del embalse: dentro del refugio no vale. El " +
  "lucio no está delimitado aquí, así que si cae uno hay que sacarlo del agua " +
  "y sacrificarlo. En el refugio hay además limitaciones propias que afectan " +
  "también a la carpa: mira dónde estás antes de tirar." + CO_TRUCHA;

/** Iznájar: delimitado, pero la propia resolución lo deja condicionado. */
const CO_IZNAJAR =
  "Está dentro del área delimitada para black bass, sujeto a los " +
  "condicionantes y medidas excepcionales que correspondan, así que conviene " +
  "mirar la orden vigente antes de ir. El lucio no está delimitado aquí: si " +
  "cae uno hay que sacarlo del agua y sacrificarlo." + CO_TRUCHA;

/**
 * La Colada, que no sale en ninguna de las listas.
 *
 * Es el sitio donde más importa no callarse. En los otros seis la duda juega a
 * favor del pez; aquí la respuesta es la contraria y hay que decirla entera.
 */
const CO_FUERA_DE_AREA =
  "NO está dentro de ninguna de las áreas delimitadas de Córdoba. Si capturas " +
  "black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del " +
  "agua y sacrificarlos: no se pueden devolver.";

/**
 * Lo que hay que saber antes de mojar el sedal en Córdoba. Va aparte de la
 * descripción porque no es geografía.
 */
export const NOTAS_LEGALES_CORDOBA =
  "Córdoba se rige por la orden de vedas de pesca continental de Andalucía. " +
  "Es obligatorio llevar licencia de pesca continental andaluza en vigor. " +
  "Varios embalses del norte están dentro de espacios protegidos de Sierra " +
  "Morena —Hornachuelos, Cardeña y Montoro— con normativa propia de acceso, " +
  "circulación y acampada además de la de pesca. Y hay refugios de pesca " +
  "declarados en Cordobilla, Malpasillo, Bembézar y una zona de San Rafael de " +
  "Navallana: dentro de un refugio no se pesca, y sus límites no coinciden " +
  "con los del embalse.";

export const AREAS_DELIMITADAS_EEI_CORDOBA =
  "Black bass: embalses de Yeguas, Martín Gonzalo, Guadalmellato, Sierra " +
  "Boyera, Puente Nuevo, La Breña II, Vadomojón, Arenoso, San Rafael de " +
  "Navallana y Bembézar —estos dos, fuera de su zona declarada Refugio de " +
  "Pesca— e Iznájar, con los condicionantes y medidas excepcionales que " +
  "correspondan. Lucio: solo Puente Nuevo, La Breña II, Guadalmellato y San " +
  "Rafael de Navallana, este último fuera del refugio. Carpa común: las masas " +
  "y cursos de agua continentales donde esté presente, siempre que no sean " +
  "aguas trucheras ni refugios de pesca; en Córdoba hay refugio en Cordobilla, " +
  "Malpasillo, Bembézar y una zona de San Rafael de Navallana. Trucha " +
  "arcoíris: ninguna masa de agua de la provincia, solo los cotos de trucha " +
  "arcoíris autorizados. Fuera de esas zonas, los ejemplares capturados no se " +
  "pueden devolver al agua: hay que extraerlos y sacrificarlos en el momento. " +
  "Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero " +
  "de 2023.";

// ---------------------------------------------------------------------------
// Áreas delimitadas para especies exóticas invasoras · Jaén
// ---------------------------------------------------------------------------
//
// Black bass: Tranco de Beas, Guadalén, El Dañador, Giribaile, Guadalmena,
// La Fernandina (Panzacola), Rumblar, Zocueca, Encinarejo, Jándula y Víboras.
// Lucio: Guadalmena, La Fernandina, Giribaile, Zocueca y Rumblar.
// Trucha arcoíris: ver el aviso de abajo. Es el caso delicado de esta
// provincia.
//
// De los seis embalses de esta guía, DOS no salen en ninguna lista: La Bolera
// y Quiebrajano. Ahí la respuesta es la contraria y hay que decirla entera.
//
// Fuente: Resolución de 19 de diciembre de 2019 y Orden de 13 de enero de 2023.

/**
 * La trucha arcoíris en Jaén, que es donde más fácil es equivocarse.
 *
 * La resolución de 2019 recoge una lista de aguas de Jaén donde hubo sueltas
 * de trucha arcoíris antes de 2007 —La Bolera, Peralta, La Toba, Cañamares y
 * más—. Esa lista sigue publicada, y leerla sin la orden al lado lleva a la
 * conclusión contraria a la correcta: que en esas aguas se puede pescar.
 *
 * La orden vigente solo permite pescarla en los cotos de trucha arcoíris de su
 * Anexo II. **En Jaén hay diez** (Don Marcos, Aguadero Hondo en el embalse de
 * Aguascebas, el embalse de La Bolera, Peralta, Cañamares, Velillos,
 * Guadalbullón, San Juan, El Carrizal y Cambil), y fuera de ellos una trucha
 * arcoíris capturada hay que sacarla del agua y sacrificarla.
 *
 * Corregido en diciembre de 2026: este comentario decía que en Jaén no había
 * ningún coto, y el Anexo II de la Orden de 13 de enero de 2023 recoge esos
 * diez. Releído en el PDF del BOJA nº 15, de 24 de enero de 2023.
 */
const JA_TRUCHA =
  " Y con la trucha arcoíris, ojo: en Jaén solo se puede pescar en los cotos " +
  "de trucha arcoíris del Anexo II de la orden —Don Marcos, Aguadero Hondo " +
  "(embalse de Aguascebas), embalse de La Bolera, Peralta, Cañamares, " +
  "Velillos, Guadalbullón, San Juan, El Carrizal y Cambil—, y este no es " +
  "ninguno de ellos: si cae una aquí, hay que sacarla del agua y sacrificarla.";

/** Giribaile y Rumblar: delimitados para las dos. */
const JA_BASS_Y_LUCIO =
  "Está dentro del área delimitada para black bass y para lucio: los dos se " +
  "pueden pescar y devolver al agua." + JA_TRUCHA;

/** Delimitado solo para black bass. Un lucio aquí hay que sacrificarlo. */
const JA_SOLO_BASS =
  "Está dentro del área delimitada para black bass: se puede pescar y " +
  "devolver al agua. El lucio no —en Jaén solo está delimitado en Giribaile, " +
  "Rumblar, Guadalmena, La Fernandina y Zocueca—, así que si cae uno hay que " +
  "sacarlo del agua y sacrificarlo." + JA_TRUCHA;

/** El Tranco, que además está metido en el parque natural. */
const JA_TRANCO =
  "Está dentro del área delimitada para black bass: se puede pescar y " +
  "devolver al agua. El lucio no está delimitado aquí: si cae uno hay que " +
  "sacarlo del agua y sacrificarlo. Y estás dentro del parque natural de " +
  "Cazorla, Segura y Las Villas, donde muchos tramos de río son aguas " +
  "trucheras o refugios de pesca con sus propias reglas: mira en qué agua " +
  "estás exactamente antes de tirar." + JA_TRUCHA;

/**
 * Los dos que no salen en ninguna lista.
 *
 * Es donde más importa no callarse: en los otros cuatro la duda juega a favor
 * del pez, y aquí la respuesta es la contraria.
 */
const JA_FUERA_DE_AREA =
  "NO está dentro de ninguna de las áreas delimitadas de Jaén. Si capturas " +
  "black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del " +
  "agua y sacrificarlos: no se pueden devolver.";

/** La Bolera, que además sale en la lista vieja de sueltas de trucha. */
const JA_BOLERA =
  "NO está dentro del área delimitada para black bass ni para lucio de Jaén: " +
  "si capturas cualquiera de los dos aquí, hay obligación de sacarlo del agua " +
  "y sacrificarlo. La trucha arcoíris es distinta: el embalse de La Bolera es " +
  "coto de pesca de trucha arcoíris (Anexo II de la Orden de 13 de enero de " +
  "2023), desde la cola del embalse en la desembocadura del río hasta el muro " +
  "de la presa. Se pesca con el permiso del coto, en el periodo hábil y con el " +
  "cupo de su plan técnico, con cebos artificiales autorizados, masilla y " +
  "cereales, salvo en los 300 metros de las colas, donde solo valen artes y " +
  "anzuelos sin muerte. Estás además en el entorno del parque natural de " +
  "Cazorla, Segura y Las Villas, con tramos que son aguas trucheras o " +
  "refugios de pesca.";

/** Lo que hay que saber antes de mojar el sedal en Jaén. */
export const NOTAS_LEGALES_JAEN =
  "Jaén se rige por la orden de vedas de pesca continental de Andalucía. Es " +
  "obligatorio llevar licencia de pesca continental andaluza en vigor. Media " +
  "provincia está dentro o en el entorno del parque natural de Cazorla, Segura " +
  "y Las Villas, que tiene normativa propia de acceso, circulación y acampada. " +
  "Y es la provincia con más aguas trucheras y refugios de pesca de Andalucía: " +
  "hay tramos declarados en el Guadalquivir, el Guadalentín, el Segura, el " +
  "Zumeta y el Madera, entre otros. Dentro de un refugio no se pesca, y sus " +
  "límites no coinciden con los del embalse ni con los del pueblo.";

export const AREAS_DELIMITADAS_EEI_JAEN =
  "Black bass: embalses de El Tranco de Beas, Guadalén, El Dañador, Giribaile, " +
  "Guadalmena, La Fernandina (Panzacola), Rumblar, Zocueca, Encinarejo, " +
  "Jándula y Víboras. Lucio: solo Guadalmena, La Fernandina (Panzacola), " +
  "Giribaile, Zocueca y Rumblar. Carpa común: las masas y cursos de agua " +
  "continentales de Andalucía donde esté presente, siempre que no sean aguas " +
  "trucheras ni refugios de pesca; en Jaén eso excluye buena parte de la " +
  "sierra de Cazorla, Segura y Las Villas. Trucha arcoíris: solo en los diez " +
  "cotos de trucha arcoíris del Anexo II de la orden: Don Marcos, Aguadero " +
  "Hondo (embalse de Aguascebas), embalse de La Bolera, Peralta, Cañamares, " +
  "Velillos, Guadalbullón, San Juan, El Carrizal y Cambil. Fuera de ellos hay " +
  "que sacrificarla. La lista de la resolución de 2019 con aguas donde se " +
  "soltó trucha arcoíris antes de 2007 no es una lista de aguas donde se " +
  "pueda pescar: lo que manda son los cotos de la orden. Fuera " +
  "de las zonas delimitadas, los ejemplares capturados no se pueden devolver " +
  "al agua: hay que extraerlos y sacrificarlos en el momento. Según la " +
  "Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.";

// ---------------------------------------------------------------------------
// Áreas delimitadas para especies exóticas invasoras · Huelva
// ---------------------------------------------------------------------------
//
// La lista del black bass en Huelva es larga —más de treinta masas de agua— y
// los SEIS embalses de esta guía están dentro: Andévalo, Chanza, Aracena,
// Zufre, Piedras y Jarrama. Es la primera provincia en la que no hay ninguno
// fuera, así que aquí no hace falta el aviso de «este no está en el área».
//
// El lucio es al revés que en las otras tres: en Huelva NO hay ninguna masa de
// agua delimitada. Ni una. Así que un lucio capturado en cualquier sitio de la
// provincia hay que sacarlo del agua y sacrificarlo.
//
// Fuente: Resolución de 19 de diciembre de 2019 y Orden de 13 de enero de 2023.

/**
 * La nota de los seis embalses de Huelva.
 *
 * Va una sola porque aquí los seis están en la misma situación, cosa que no
 * pasaba en Córdoba ni en Jaén. Lo que cambia respecto a aquellas es el lucio:
 * allí había que mirar embalse por embalse, y aquí la respuesta es la misma en
 * toda la provincia y es que no.
 */
const HU_BASS_SIN_LUCIO =
  "Está dentro del área delimitada para black bass: se puede pescar y " +
  "devolver al agua. El lucio no, y en Huelva no es cuestión de qué embalse: " +
  "no hay NINGUNA masa de agua de la provincia delimitada para el lucio, así " +
  "que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris, " +
  "igual: en Huelva no hay zona autorizada, solo se devuelve en cotos de " +
  "trucha arcoíris y este no lo es.";

/** Lo que hay que saber antes de mojar el sedal en Huelva. */
export const NOTAS_LEGALES_HUELVA =
  "Huelva se rige por la orden de vedas de pesca continental de Andalucía. Es " +
  "obligatorio llevar licencia de pesca continental andaluza en vigor. Los " +
  "embalses del norte están dentro o en el entorno del parque natural de la " +
  "Sierra de Aracena y Picos de Aroche, que tiene normativa propia de acceso, " +
  "circulación y acampada además de la de pesca. Y como en el resto de " +
  "Andalucía, la carpa no se puede pescar en aguas trucheras ni en refugios " +
  "de pesca: comprueba en qué agua estás exactamente antes de tirar.";

export const AREAS_DELIMITADAS_EEI_HUELVA =
  "Black bass: la lista de Huelva es larga y todos los embalses de esta guía " +
  "están dentro. Comprende Candoncillo, Silillos I y II, Nerva (Charca la " +
  "Isla), Jarrama, Zumajo, Corumbel, Beas, Odiel-Perejil (Odiel), Campofrío, " +
  "Asturiano-Olivarga, Sierra León (Puerto León), Cerro del Andévalo, " +
  "Calabazar, San Miguel, San Bartolomé, La Joya, La Cueva de la Mora, Las " +
  "Umbrías, Cabezas Rubias (Aguas Miel), Campanario, Piedras, Los Machos, " +
  "Chanza, Andévalo, Aracena, Zufre, Tamujoso, Mina de Soloviejo, Campillo, " +
  "Francisco Zorrero (Zalamea), Riscoso y Castillo de las Guardas (pantano " +
  "viejo y nuevo). Lucio: NINGUNA masa de agua de Huelva. Cualquier lucio " +
  "capturado en la provincia hay que extraerlo del agua y sacrificarlo. Carpa " +
  "común: las masas y cursos de agua continentales de Andalucía donde esté " +
  "presente, salvo las aguas no aptas para la especie y las sometidas a " +
  "restricciones; no se puede pescar en aguas trucheras ni en refugios de " +
  "pesca. Trucha arcoíris: no hay zona autorizada en Huelva, solo los cotos de " +
  "trucha arcoíris autorizados. Fuera de esas zonas, los ejemplares capturados " +
  "no se pueden devolver al agua: hay que extraerlos y sacrificarlos en el " +
  "momento, retirarlos del medio natural y transportarlos solo muertos. La " +
  "pesca está además sujeta a las restricciones particulares de cada embalse, " +
  "refugio de pesca y espacio natural protegido. Según la Resolución de 19 de " +
  "diciembre de 2019 y la Orden de 13 de enero de 2023.";

// ---------------------------------------------------------------------------
// Áreas delimitadas para especies exóticas invasoras · Málaga, Granada y Almería
// ---------------------------------------------------------------------------
//
// Leído del PDF de la Resolución de 19 de diciembre de 2019 (BOJA nº 7, de 13
// de enero de 2020), de la Orden de 13 de enero de 2023 (BOJA nº 15, de 24 de
// enero de 2023) y de la Resolución de 6 de abril de 2026 (BOJA nº 73, de 17
// de abril de 2026). Comprobado en diciembre de 2026.
//
// Málaga · black bass: Conde de Guadalhorce, Guadalhorce-Guadalteba, Tajo de
//   la Encantada, La Viñuela, La Concepción, Casasola y El Limonero-Agujero.
//   Lucio: Conde de Guadalhorce, Guadalhorce-Guadalteba, La Viñuela y La
//   Concepción. Trucha arcoíris: ningún coto en la provincia.
// Granada · black bass: Colomera, Cubillas, Béznar, Negratín y Bermejales
//   (este con condicionantes). Lucio: solo Cubillas. Trucha arcoíris: solo
//   sus cotos (San Clemente, Genazar, Río Frío Superior e Inferior).
//   Rules, Canales, Quéntar y El Portillo NO están en ninguna lista.
// Almería · NINGUNA masa de agua delimitada, ni para bass ni para lucio, y
//   ningún coto de trucha arcoíris.
//
// Ojo con la tabla del Anexo V.3 de la orden de 2023 («retención del barbo en
// rejones durante su veda en concursos oficiales»): nombra Colomera, Cubillas,
// Negratín, La Concepción, Conde Guadalhorce, Guadalhorce-Guadalteba y La
// Viñuela, y NO es una lista de áreas delimitadas. No tiene nada que ver.
//
// Mejillón cebra (Anexo V.1 de la orden de 2023): Bermejales, Colomera,
// Cubillas, Conde de Guadalhorce, Guadalhorce, Guadalteba y La Viñuela. Y por
// resolución aparte de 2026, Cuevas de Almanzora, que además está cerrado.

/** Las condiciones del Anexo V.1 de la orden de 2023, en claro. */
const MEJILLON_CEBRA =
  " Además hay mejillón cebra, y la orden de vedas (Anexo V.1) pone " +
  "condiciones: solo se pesca desde la orilla en los tramos autorizados y de " +
  "la salida a la puesta del sol; no se puede entrar en el agua y la silla no " +
  "puede tocarla; al agua solo van sedal, anzuelo, boya y sacadera, que hay que " +
  "desinfectar después con agua con lejía antes de usarlos en otra agua. La " +
  "embarcación o el pato necesitan autorización de navegación.";

const MA_TRUCHA =
  " La trucha arcoíris no tiene ninguna zona en Málaga —la orden no recoge " +
  "ningún coto de trucha arcoíris en la provincia—: si cae una, hay que sacarla " +
  "del agua y sacrificarla.";

const MA_BASS_Y_LUCIO =
  "Está dentro del área delimitada para black bass y para lucio: los dos se " +
  "pueden pescar y devolver al agua." + MA_TRUCHA;

const MA_SOLO_BASS =
  "Está dentro del área delimitada para black bass: se puede pescar y " +
  "devolver al agua. El lucio no —en Málaga solo está delimitado en Conde de " +
  "Guadalhorce, Guadalhorce-Guadalteba, La Viñuela y La Concepción—, así que " +
  "si cae uno hay que sacarlo del agua y sacrificarlo." + MA_TRUCHA;

/** El río entre las presas de El Chorro y la salida del desfiladero. */
const MA_REFUGIO_GAITANES =
  " Y el río Guadalhorce desde los muros de las presas del Conde de " +
  "Guadalhorce y Guadalhorce-Guadalteba hasta la salida del desfiladero de los " +
  "Gaitanes es refugio de pesca: ahí no se pesca.";

export const NOTAS_LEGALES_MALAGA =
  "Málaga se rige por la orden de vedas de pesca continental de Andalucía. Es " +
  "obligatorio llevar licencia de pesca continental andaluza en vigor. Hay " +
  "refugios de pesca declarados, y dentro de ellos no se pesca: entre otros, " +
  "el río Guadalhorce desde las presas de El Chorro hasta la salida del " +
  "desfiladero de los Gaitanes, el río Verde y el Hoyo del Bote antes de " +
  "entrar en La Concepción, tramos del Genal, del Guadalevín y del Turón, y las " +
  "lagunas de Archidona y de la desembocadura del Guadalhorce. En los embalses " +
  "con mejillón cebra —el complejo de El Chorro y La Viñuela— solo se pesca " +
  "desde la orilla en los tramos autorizados.";

export const AREAS_DELIMITADAS_EEI_MALAGA =
  "Black bass: embalses de Conde de Guadalhorce, Guadalhorce-Guadalteba, Tajo " +
  "de la Encantada, La Viñuela, La Concepción, Casasola y El Limonero-Agujero. " +
  "Lucio: solo Conde de Guadalhorce, Guadalhorce-Guadalteba, La Viñuela y La " +
  "Concepción. Carpa común: las masas y cursos de agua continentales de " +
  "Andalucía donde esté presente, siempre que no sean aguas trucheras ni " +
  "refugios de pesca. Trucha arcoíris: ninguna masa de agua de Málaga; la " +
  "orden no recoge ningún coto de trucha arcoíris en la provincia. Fuera de " +
  "esas zonas, los ejemplares capturados no se pueden devolver al agua: hay " +
  "que extraerlos y sacrificarlos en el momento. En Conde de Guadalhorce, " +
  "Guadalhorce, Guadalteba y La Viñuela hay mejillón cebra y solo se pesca " +
  "desde la orilla en los tramos autorizados (Anexo V.1 de la orden). Según la " +
  "Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.";

const GR_TRUCHA =
  " La trucha arcoíris solo se puede pescar en Granada en sus cotos de trucha " +
  "arcoíris —embalse de San Clemente (Huéscar), Genazar y Río Frío Superior e " +
  "Inferior (Loja)—, y este no es ninguno: si cae una aquí, hay que sacarla " +
  "del agua y sacrificarla.";

const GR_SOLO_BASS =
  "Está dentro del área delimitada para black bass: se puede pescar y " +
  "devolver al agua. El lucio no —en Granada solo está delimitado en " +
  "Cubillas—, así que si cae uno hay que sacarlo del agua y sacrificarlo." +
  GR_TRUCHA;

const GR_CUBILLAS =
  "Está dentro del área delimitada para black bass y para lucio: es el único " +
  "embalse de Granada donde el lucio se puede pescar y devolver al agua." +
  GR_TRUCHA + MEJILLON_CEBRA;

const GR_BERMEJALES =
  "Está dentro del área delimitada para black bass, pero con los " +
  "condicionantes y medidas excepcionales que fijen las órdenes y " +
  "resoluciones correspondientes: mira la orden vigente antes de ir. El lucio " +
  "no está delimitado aquí: si cae uno hay que sacarlo del agua y " +
  "sacrificarlo. El río Cacín figura como refugio de pesca en todo su curso, " +
  "así que se pesca en la lámina del embalse, no en el río." + GR_TRUCHA +
  MEJILLON_CEBRA;

const GR_FUERA_DE_AREA =
  "NO está dentro de ninguna de las áreas delimitadas de Granada. Si capturas " +
  "black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del " +
  "agua y sacrificarlos: no se pueden devolver.";

export const NOTAS_LEGALES_GRANADA =
  "Granada se rige por la orden de vedas de pesca continental de Andalucía. Es " +
  "obligatorio llevar licencia de pesca continental andaluza en vigor. Es una " +
  "provincia con muchos refugios de pesca: muchos ríos y arroyos " +
  "dentro del Parque Nacional de Sierra Nevada, el río Aguas Blancas aguas " +
  "abajo de la presa de Quéntar, el Castril desde su nacimiento hasta el " +
  "barranco de la Magdalena, el Cacín en todo su curso y el Darro desde el " +
  "puente de los Teatinos, entre otros. Dentro de un refugio no se pesca. En " +
  "Bermejales, Colomera y Cubillas hay mejillón cebra y solo se pesca desde la " +
  "orilla en los tramos autorizados.";

export const AREAS_DELIMITADAS_EEI_GRANADA =
  "Black bass: embalses de Colomera, Cubillas, Béznar y Negratín, y el de " +
  "Bermejales con los condicionantes y medidas excepcionales que se " +
  "establezcan. Lucio: solo el embalse de Cubillas. Rules, Canales, Quéntar y " +
  "El Portillo no están en ninguna lista. Carpa común: las masas y cursos de " +
  "agua continentales de Andalucía donde esté presente, siempre que no sean " +
  "aguas trucheras ni refugios de pesca. Trucha arcoíris: solo en los cotos de " +
  "trucha arcoíris del Anexo II de la orden: embalse de San Clemente " +
  "(Huéscar), Genazar y Río Frío Superior e Inferior (Loja). Fuera de esas " +
  "zonas, los ejemplares capturados no se pueden devolver al agua: hay que " +
  "extraerlos y sacrificarlos en el momento. Según la Resolución de 19 de " +
  "diciembre de 2019 y la Orden de 13 de enero de 2023.";

/** El aviso de Cuevas de Almanzora, literal de la resolución de 2026. */
export const AL_CUEVAS_CERRADO =
  "CERRADO A LA PESCA, SALVO UN TRAMO. Por la presencia de mejillón cebra, la " +
  "Resolución de 6 de abril de 2026 (BOJA nº 73, de 17 de abril de 2026) " +
  "cierra la pesca en todo el embalse de Cuevas de Almanzora, para todas las " +
  "especies y de forma permanente mientras dure el problema, incluidos el " +
  "canal de remo y la laguna litoral de aguas abajo. Solo se puede pescar en " +
  "el tramo de la zona oeste, de unos 1.970 metros (puntos extremos ETRS89 30N " +
  "595869/4133038 y 596248/4132355), y únicamente desde la orilla: de la salida " +
  "a la puesta del sol, sin rejones, sin meterse en el agua y sin que la silla " +
  "toque el agua. Sedal, anzuelo, boya y sacadera se desinfectan después de " +
  "usarlos (agua a presión a más de 60 °C o 1,25 ml de lejía por cada 10 " +
  "litros de agua). Barca, kayak o pato solo con autorización de navegación. " +
  "Y como en toda Almería no hay áreas delimitadas: un black bass, un lucio o " +
  "una trucha arcoíris capturados aquí hay que sacarlos del agua y " +
  "sacrificarlos.";

const AL_FUERA_DE_AREA =
  "NO está dentro de ninguna área delimitada: en Almería no hay ninguna masa " +
  "de agua delimitada para black bass ni para lucio, ni cotos de trucha " +
  "arcoíris. Si capturas black bass, lucio o trucha arcoíris, hay obligación " +
  "de sacarlos del agua y sacrificarlos: no se pueden devolver.";

export const NOTAS_LEGALES_ALMERIA =
  "Almería se rige por la orden de vedas de pesca continental de Andalucía. Es " +
  "obligatorio llevar licencia de pesca continental andaluza en vigor. El " +
  "embalse de Cuevas de Almanzora está cerrado a la pesca por mejillón cebra " +
  "salvo un tramo de unos 1.970 metros en la zona oeste, solo desde la orilla " +
  "(Resolución de 6 de abril de 2026). Hay refugios de pesca en el arroyo del " +
  "Horcajo, el barranco del Aguadero y los tramos de los ríos Huéneja, " +
  "Nacimiento, Ohanes, Paterna y Picena dentro del Parque Nacional de Sierra " +
  "Nevada: ahí no se pesca.";

export const AREAS_DELIMITADAS_EEI_ALMERIA =
  "Black bass: NINGUNA masa de agua de Almería. Lucio: NINGUNA. Ni la " +
  "resolución de 2019 ni la orden de 2023 delimitan ninguna agua de la " +
  "provincia para estas especies, así que cualquier black bass o lucio " +
  "capturado en Almería hay que extraerlo del agua y sacrificarlo en el " +
  "momento. Carpa común: las masas y cursos de agua continentales de " +
  "Andalucía donde esté presente, siempre que no sean aguas trucheras ni " +
  "refugios de pesca. Trucha arcoíris: tampoco hay cotos de trucha arcoíris en " +
  "Almería. Y un aviso que manda sobre todo lo demás: el embalse de Cuevas de " +
  "Almanzora está cerrado a la pesca salvo el tramo oeste de unos 1.970 " +
  "metros, solo desde la orilla (Resolución de 6 de abril de 2026, BOJA nº 73). " +
  "Según la Resolución de 19 de diciembre de 2019, la Orden de 13 de enero de " +
  "2023 y la Resolución de 6 de abril de 2026.";

// --- Otros dos que se suman en esta tanda, de Sevilla y Cádiz ---------------

const SE_RETORTILLO =
  "Está dentro del área delimitada para black bass de Sevilla, pero fuera de " +
  "la zona declarada Refugio de Pesca del embalse: dentro del refugio no se " +
  "pesca. La orden recoge dos tramos de refugio: la margen izquierda entre el " +
  "arroyo de Sancha y 1,75 km de la presa, y desde la desembocadura del arroyo " +
  "de las Ánimas hasta la del arroyo de El Higuillo. El lucio no está " +
  "delimitado en ninguna agua de Sevilla: si cae uno, hay que sacarlo del " +
  "agua y sacrificarlo. La trucha arcoíris, igual: solo se devuelve en cotos " +
  "autorizados, y este no lo es.";

const CA_ALMODOVAR =
  "Está dentro del área delimitada para black bass: se puede pescar y " +
  "devolver al agua. El lucio no —en Cádiz su única área delimitada es " +
  "Zahara-El Gastor—, así que si cae uno hay que sacarlo del agua y " +
  "sacrificarlo. La trucha arcoíris, igual: solo se devuelve en cotos " +
  "autorizados de trucha arcoíris, y este no lo es. Estás en pleno parque " +
  "natural de Los Alcornocales, con su propia normativa de acceso.";

export const SITIOS_ANDALUCIA: SitioAndalucia[] = [
  // -------------------------------------------------------------------------
  // Huelva
  // -------------------------------------------------------------------------
  {
    slug: "andevalo",
    provincia: "huelva",
    nombre: "Embalse del Andévalo",
    tipo: "embalse",
    municipio: "Puebla de Guzmán / El Almendro",
    latitud: 37.66,
    longitud: -7.3,
    descripcion:
      "El embalse más grande de la provincia, en pleno Andévalo onubense y a " +
      "un paso de la raya con Portugal. Lámina enorme, orillas peladas y muy " +
      "poca gente entre semana. Es sitio de jornada larga: las distancias " +
      "entre puestos se hacen a pie o en coche por pistas.",
    capacidadHm3: null,
    accesoDescripcion:
      "Se llega por las carreteras locales que salen de Puebla de Guzmán y " +
      "de El Almendro. Muchas entradas a orilla son pistas de tierra: con " +
      "coche bajo, ojo después de lluvias.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: HU_BASS_SIN_LUCIO,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "chanza",
    provincia: "huelva",
    nombre: "Embalse del Chanza",
    tipo: "embalse",
    municipio: "El Granado / Paymogo",
    latitud: 37.55,
    longitud: -7.42,
    descripcion:
      "Sobre el río Chanza, junto a la frontera portuguesa. Aguas amplias y " +
      "colas largas y estrechas que se meten entre lomas de monte bajo. " +
      "Zona despoblada: hay que ir con todo resuelto desde casa, incluida " +
      "el agua de beber.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde El Granado y Paymogo por carretera local hasta la presa, y " +
      "desde ahí pistas hacia las colas. Cobertura de móvil irregular.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: HU_BASS_SIN_LUCIO,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "aracena",
    provincia: "huelva",
    nombre: "Embalse de Aracena",
    tipo: "embalse",
    municipio: "Corteconcepción",
    latitud: 37.9,
    longitud: -6.53,
    descripcion:
      "En la sierra de Aracena, rodeado de dehesa y encinar. Agua más limpia " +
      "y fría que la de los embalses del sur de la provincia, y sombra de " +
      "verdad en varias orillas, que en Huelva no es poco. Es de " +
      "abastecimiento, así que conviene mirar si hay limitaciones de uso " +
      "antes de ir.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Corteconcepción y los caminos de la sierra. Algunas orillas " +
      "quedan dentro de fincas: respeta los cerramientos y busca los accesos " +
      "públicos.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: HU_BASS_SIN_LUCIO,
    avisosSanitarios:
      "Al ser embalse de abastecimiento puede haber restricciones de acceso " +
      "y de navegación. Compruébalo antes de salir de casa.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "zufre",
    provincia: "huelva",
    nombre: "Embalse de Zufre",
    tipo: "embalse",
    municipio: "Zufre",
    latitud: 37.85,
    longitud: -6.34,
    descripcion:
      "Sobre el Rivera de Huelva, en el borde oriental de la sierra de " +
      "Aracena y ya casi tocando Sevilla. Encajonado, con paredones y mucha " +
      "profundidad cerca de la presa. Paisaje serrano y orillas de piedra.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera que baja desde el pueblo de Zufre hacia la presa. " +
      "Las bajadas a la lámina son cortas pero empinadas.",
    dificultadAcceso: "dificil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: HU_BASS_SIN_LUCIO,
    avisosSanitarios: ORILLA_CON_PENDIENTE,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "piedras",
    provincia: "huelva",
    nombre: "Embalse del Piedras",
    tipo: "embalse",
    municipio: "Cartaya",
    latitud: 37.46,
    longitud: -7.13,
    descripcion:
      "El de costa, a media hora de las playas de Cartaya y Lepe. Es el más " +
      "cómodo de la provincia para una tarde suelta: se llega rápido, la " +
      "orilla es llana y no hay que hacer campo a través.",
    capacidadHm3: null,
    accesoDescripcion:
      "Salida directa desde Cartaya por carretera local. Aparcamiento fácil " +
      "cerca de varias entradas a orilla.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: HU_BASS_SIN_LUCIO,
    avisosSanitarios: SOL_Y_AGUA,
    mejorEpoca: TEMPORADA_LARGA,
    urlNivelAgua: null,
  },

  {
    slug: "jarrama",
    provincia: "huelva",
    nombre: "Embalse del Jarrama",
    tipo: "embalse",
    municipio: "Aroche / Cortegana",
    latitud: 37.9,
    longitud: -6.85,
    descripcion:
      "En el extremo occidental de la sierra de Aracena, entre Aroche y " +
      "Cortegana. Pequeño, apartado y rodeado de dehesa. No hay servicios " +
      "cerca y se pesca prácticamente solo.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por los caminos que salen de la carretera entre Aroche y Cortegana. " +
      "Pistas de tierra hasta la lámina.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: HU_BASS_SIN_LUCIO,
    avisosSanitarios:
      "Zona apartada y con cobertura de móvil irregular: avisa a alguien de " +
      "dónde vas.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },

  // -------------------------------------------------------------------------
  // Córdoba
  // -------------------------------------------------------------------------
  {
    slug: "iznajar",
    provincia: "cordoba",
    nombre: "Embalse de Iznájar",
    tipo: "embalse",
    municipio: "Iznájar",
    latitud: 37.27,
    longitud: -4.3,
    descripcion:
      "El embalse más grande de Andalucía, sobre el Genil, en el punto " +
      "donde se tocan Córdoba, Granada y Málaga. Le llaman el lago de " +
      "Andalucía y se le nota: la lámina es enorme, con brazos larguísimos " +
      "y kilómetros de orilla. Es sitio de embarcación tanto como de orilla, " +
      "y hace viento con facilidad.",
    capacidadHm3: null,
    accesoDescripcion:
      "Muchos accesos repartidos entre Iznájar, Rute y los pueblos de la " +
      "orilla granadina y malagueña. Hay zonas recreativas y embarcaderos.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      CO_IZNAJAR +
      " Además, por el siluro y el mejillón cebra, el Anexo V de la orden de vedas solo permite la pesca libre desde las zonas habilitadas de la orilla, en siete tramos delimitados, y desde embarcación autorizada únicamente en los 150 m frente a ellos; solo entre la salida y la puesta del sol. Líneas de hasta 100 m y 0,25 mm, sin trenzados; cebos vegetales, de masilla o excepcionalmente asticot, sin lombriz, pellets ni boilies; sin cucharillas y con señuelos de 9 cm como máximo. Todo siluro capturado se sacrifica.",
    avisosSanitarios:
      `${SOL_Y_AGUA} ${NIVEL_VARIABLE} Con viento se levanta oleaje de ` +
      "verdad: si sales en barca, mira el parte.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "la-brena-ii",
    provincia: "cordoba",
    nombre: "Embalse de La Breña II",
    tipo: "embalse",
    municipio: "Almodóvar del Río",
    latitud: 37.85,
    longitud: -5.02,
    descripcion:
      "A un paso de Córdoba capital, bajo el castillo de Almodóvar. Es de " +
      "los embalses grandes más nuevos de la cuenca del Guadalquivir y " +
      "tiene mucha profundidad. El sitio cómodo de la provincia: se llega " +
      "desde la capital en poco rato.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Almodóvar del Río por la carretera de la presa. Hay pistas " +
      "hacia varias orillas.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CO_BASS_Y_LUCIO + MEJILLON_CEBRA + " En La Breña II, además, no se pesca ni se navega en las colas de los ríos Cabrilla y Guadiato, dentro del parque natural de la Sierra de Hornachuelos.",
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "puente-nuevo",
    provincia: "cordoba",
    nombre: "Embalse de Puente Nuevo",
    tipo: "embalse",
    municipio: "Espiel / Villaviciosa de Córdoba",
    latitud: 38.13,
    longitud: -5.0,
    descripcion:
      "En pleno valle del Guadiato, en la sierra norte cordobesa. Entorno " +
      "de dehesa y monte mediterráneo, poca gente y orillas amplias. Es de " +
      "los que mejor se pescan en primavera, antes de que el nivel se venga " +
      "abajo.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde la carretera entre Espiel y Villaviciosa, con varias pistas " +
      "que bajan a la lámina.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CO_BASS_Y_LUCIO,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "sierra-boyera",
    provincia: "cordoba",
    nombre: "Embalse de Sierra Boyera",
    tipo: "embalse",
    municipio: "Belmez / Peñarroya-Pueblonuevo",
    latitud: 38.3,
    longitud: -5.2,
    descripcion:
      "En el Alto Guadiato, junto a Belmez. Es de abastecimiento de la " +
      "comarca y ha pasado sequías muy duras, con la lámina reducida a " +
      "mínimos; el nivel manda aquí más que en ningún otro de la provincia.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Belmez por carretera local. Orillas llanas y fáciles cuando el " +
      "embalse está en cota; con el nivel bajo hay que caminar mucho.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CO_SOLO_BASS,
    avisosSanitarios:
      `${SOL_Y_AGUA} ${NIVEL_VARIABLE} Con el nivel muy bajo el fondo que ` +
      "queda al descubierto es barro blando: no te fíes de la costra seca.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "guadalmellato",
    provincia: "cordoba",
    nombre: "Embalse del Guadalmellato",
    tipo: "embalse",
    municipio: "Adamuz / Villafranca de Córdoba",
    latitud: 37.98,
    longitud: -4.66,
    descripcion:
      "Al norte de Córdoba, sobre el río del mismo nombre. Lámina alargada " +
      "entre lomas de sierra, con colas estrechas y buena estructura de " +
      "piedra. Está cerca de la capital pero se pesca mucho menos que La " +
      "Breña.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Adamuz y desde la carretera de Villafranca. Pistas de tierra " +
      "hasta varias orillas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CO_BASS_Y_LUCIO,
    avisosSanitarios: `${SOL_Y_AGUA} ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "bembezar",
    provincia: "cordoba",
    nombre: "Embalse del Bembézar",
    tipo: "embalse",
    municipio: "Hornachuelos",
    latitud: 38.0,
    longitud: -5.28,
    descripcion:
      "En la sierra de Hornachuelos, dentro del entorno del parque natural " +
      "de la Sierra de Hornachuelos. Encajonado, con paredones y agua " +
      "limpia. De los sitios más bonitos de la provincia y de los más " +
      "incómodos de pescar desde orilla.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera que sube desde Hornachuelos. Las bajadas a la " +
      "lámina son escasas y empinadas.",
    dificultadAcceso: "dificil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CO_BEMBEZAR,
    avisosSanitarios:
      "Entorno de parque natural, con normativa propia de acceso. " +
      ORILLA_CON_PENDIENTE,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },

  {
    slug: "la-colada",
    provincia: "cordoba",
    nombre: "Embalse de La Colada",
    tipo: "embalse",
    municipio: "El Viso / Santa Eufemia",
    latitud: 38.42,
    longitud: -5.13,
    descripcion:
      "En Los Pedroches, al norte del todo de la provincia, sobre el río " +
      "Guadamatilla. Dehesa de encina hasta la orilla y kilómetros sin " +
      "nadie. Es de abastecimiento de la comarca y ha tenido problemas de " +
      "calidad del agua, así que conviene informarse antes de ir.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde El Viso por caminos de dehesa. Muchas fincas cerradas " +
      "alrededor: usa los accesos públicos.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: CO_FUERA_DE_AREA,
    avisosSanitarios:
      "Ha habido episodios de mala calidad del agua en este embalse. " +
      "Comprueba si hay avisos vigentes antes de ir, y en cualquier caso no " +
      "bebas ni te bañes.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },

  // -------------------------------------------------------------------------
  // Jaén
  // -------------------------------------------------------------------------
  {
    slug: "tranco-de-beas",
    provincia: "jaen",
    nombre: "Embalse del Tranco de Beas",
    tipo: "embalse",
    municipio: "Hornos / Santiago-Pontones",
    latitud: 38.15,
    longitud: -2.8,
    descripcion:
      "El embalse de Cazorla, en pleno parque natural de las Sierras de " +
      "Cazorla, Segura y Las Villas, sobre el Guadalquivir joven. Agua " +
      "limpia de sierra, pinar hasta la orilla y un entorno que no tiene " +
      "comparación en Andalucía. Es también uno de los más regulados: aquí " +
      "la normativa del parque pesa tanto como la de pesca.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera que recorre el embalse entre Hornos y Tranco. " +
      "Varias zonas de uso público y miradores con bajada a la lámina.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: JA_TRANCO,
    avisosSanitarios:
      "Parque natural: hay normativa propia de acceso, acampada, navegación " +
      "y fuego, aparte de la de pesca. Mírala antes de ir.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "giribaile",
    provincia: "jaen",
    nombre: "Embalse de Giribaile",
    tipo: "embalse",
    municipio: "Vilches / Úbeda",
    latitud: 38.15,
    longitud: -3.45,
    descripcion:
      "Sobre el Guadalimar, entre olivar y campiña alta. Es de los grandes " +
      "de la provincia y de los menos concurridos: mucha orilla, poca " +
      "sombra y jornadas de caminar. Tiene fama entre quien busca " +
      "depredador.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Vilches y desde los caminos de olivar de la zona. Pistas de " +
      "tierra que se ponen malas después de lluvias.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: JA_BASS_Y_LUCIO,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "guadalen",
    provincia: "jaen",
    nombre: "Embalse del Guadalén",
    tipo: "embalse",
    municipio: "Vilches / Santisteban del Puerto",
    latitud: 38.17,
    longitud: -3.38,
    descripcion:
      "Vecino de Giribaile, sobre el río Guadalén. Más recogido y con colas " +
      "estrechas donde se concentra el pescado cuando baja el nivel. " +
      "Campiña de olivar por todos lados.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde la carretera entre Vilches y Santisteban, con pistas hacia la " +
      "presa y las colas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: JA_SOLO_BASS,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "rumblar",
    provincia: "jaen",
    nombre: "Embalse del Rumblar",
    tipo: "embalse",
    municipio: "Baños de la Encina",
    latitud: 38.15,
    longitud: -3.72,
    descripcion:
      "Bajo el castillo de Baños de la Encina, en el borde de Sierra " +
      "Morena. Es pequeño y muy accesible desde la autovía de Andalucía, " +
      "lo que lo convierte en el sitio de tarde de toda la comarca de " +
      "Linares y Bailén.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Baños de la Encina por carretera local hasta la presa. " +
      "Aparcamiento cerca de la lámina.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: JA_BASS_Y_LUCIO,
    avisosSanitarios: SOL_Y_AGUA,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "la-bolera",
    provincia: "jaen",
    nombre: "Embalse de La Bolera",
    tipo: "embalse",
    municipio: "Pozo Alcón",
    latitud: 37.75,
    longitud: -2.87,
    descripcion:
      "En la sierra de Castril, al sureste de la provincia y ya mirando a " +
      "Granada. Agua fría y clara de montaña, rodeado de pinar y con la " +
      "sierra encima. Está alto: en invierno se nota.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Pozo Alcón por la carretera de la sierra. Hay zona recreativa " +
      "junto al embalse.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: JA_BOLERA,
    avisosSanitarios:
      "Zona de montaña: en invierno hace frío de verdad y puede haber hielo " +
      "en la carretera a primera hora.",
    mejorEpoca: [4, 5, 6, 7, 8, 9, 10],
    urlNivelAgua: null,
  },
  {
    slug: "quiebrajano",
    provincia: "jaen",
    nombre: "Embalse del Quiebrajano",
    tipo: "embalse",
    municipio: "Jaén / Los Villares",
    latitud: 37.65,
    longitud: -3.72,
    descripcion:
      "El de la capital, metido en la sierra de Jaén por encima de Los " +
      "Villares. Encajonado entre paredes de roca, con carretera de curvas " +
      "para llegar y un paisaje de sierra sur que compensa el viaje.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera de montaña que sube desde Los Villares. Curvas " +
      "cerradas y bajadas a la orilla escasas.",
    dificultadAcceso: "dificil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: JA_FUERA_DE_AREA,
    avisosSanitarios: ORILLA_CON_PENDIENTE,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },

  // -------------------------------------------------------------------------
  // Granada
  // -------------------------------------------------------------------------
  {
    slug: "negratin",
    provincia: "granada",
    nombre: "Embalse del Negratín",
    tipo: "embalse",
    municipio: "Freila / Cuevas del Campo",
    latitud: 37.55,
    longitud: -2.9,
    descripcion:
      "El grande de Granada, sobre el Guadiana Menor, en pleno paisaje de " +
      "badlands del altiplano. Cárcavas de arcilla, agua muy azul y ni un " +
      "árbol: parece otro planeta. Es sitio de embarcación y de jornadas " +
      "largas, y el viento pega fuerte.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Freila y Cuevas del Campo, con embarcadero y zona de uso " +
      "público. Pistas hacia otras orillas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: GR_SOLO_BASS,
    avisosSanitarios:
      `${SOL_Y_AGUA} Cero sombra natural: llévatela puesta. ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "cubillas",
    provincia: "granada",
    nombre: "Embalse de Cubillas",
    tipo: "embalse",
    municipio: "Albolote / Pinos Puente",
    latitud: 37.28,
    longitud: -3.7,
    descripcion:
      "El de la capital: a menos de veinte minutos de Granada por la " +
      "autovía. Pequeño, cómodo y muy frecuentado, con zona recreativa y " +
      "orilla fácil. Es el sitio al que se va después de trabajar.",
    capacidadHm3: null,
    accesoDescripcion:
      "Salida directa desde la autovía a la altura de Albolote. " +
      "Aparcamiento y accesos señalizados.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: GR_CUBILLAS,
    avisosSanitarios:
      `${SOL_Y_AGUA} Mucha gente los fines de semana: si buscas tranquilidad, ` +
      "entre semana.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "canales",
    provincia: "granada",
    nombre: "Embalse de Canales",
    tipo: "embalse",
    municipio: "Güéjar Sierra",
    latitud: 37.14,
    longitud: -3.44,
    descripcion:
      "Sobre el Genil, a los pies de Sierra Nevada y con Güéjar Sierra " +
      "encima. Agua de deshielo, fría y muy clara, encajonada entre laderas " +
      "de montaña. Es de abastecimiento de Granada, así que hay que " +
      "comprobar qué está permitido.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera que sube a Güéjar Sierra. Los accesos a la lámina " +
      "son pocos y con pendiente.",
    dificultadAcceso: "dificil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: GR_FUERA_DE_AREA +
      " Ojo además con los ríos de alrededor: los tramos del Genil y sus afluentes dentro del Parque Nacional de Sierra Nevada son refugio de pesca.",
    avisosSanitarios:
      "Embalse de abastecimiento en alta montaña: puede haber limitaciones " +
      `de acceso, baño y navegación. Agua muy fría todo el año. ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: [4, 5, 6, 7, 8, 9, 10],
    urlNivelAgua: null,
  },
  {
    slug: "beznar",
    provincia: "granada",
    nombre: "Embalse de Béznar",
    tipo: "embalse",
    municipio: "Lecrín / El Pinar",
    latitud: 36.9,
    longitud: -3.52,
    descripcion:
      "En el valle de Lecrín, camino de la costa, entre laderas de almendro " +
      "y naranjo. Se ve desde la autovía de Motril y se llega en un momento " +
      "desde Granada. Aguas encajonadas y bastante profundas.",
    capacidadHm3: null,
    accesoDescripcion:
      "Salida desde la autovía Granada-Motril a la altura del valle de " +
      "Lecrín. Caminos hasta varias orillas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: GR_SOLO_BASS,
    avisosSanitarios: `${SOL_Y_AGUA} ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "quentar",
    provincia: "granada",
    nombre: "Embalse de Quéntar",
    tipo: "embalse",
    municipio: "Quéntar",
    latitud: 37.2,
    longitud: -3.45,
    descripcion:
      "Pequeño y encajonado, sobre el río Aguas Blancas, a media hora de " +
      "Granada por la carretera de la sierra. Entorno de monte, poca gente " +
      "y agua clara.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde el pueblo de Quéntar por la carretera de la presa. Bajadas " +
      "cortas pero con pendiente.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: GR_FUERA_DE_AREA +
      " Y aguas abajo, el río Aguas Blancas desde el muro de la presa hasta el puente de la carretera a la piscifactoría es refugio de pesca: ahí no se pesca.",
    avisosSanitarios: ORILLA_CON_PENDIENTE,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "el-portillo",
    provincia: "granada",
    nombre: "Embalse de El Portillo",
    tipo: "embalse",
    municipio: "Castril",
    latitud: 37.83,
    longitud: -2.8,
    descripcion:
      "En la sierra de Castril, al norte de la provincia y pegado al parque " +
      "natural. Alto, frío y rodeado de pinar. Es de los sitios más " +
      "remotos de la guía y también de los más limpios.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Castril por la carretera de la sierra. Carretera de montaña, " +
      "con curvas y sin apenas servicios cerca.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: GR_FUERA_DE_AREA +
      " Aguas arriba, el río Castril desde su nacimiento hasta su confluencia con el barranco de la Magdalena es refugio de pesca: ahí no se pesca.",
    avisosSanitarios:
      "Entorno de parque natural y zona de montaña: normativa propia, frío " +
      "en invierno y cobertura de móvil irregular.",
    mejorEpoca: [4, 5, 6, 7, 8, 9, 10],
    urlNivelAgua: null,
  },

  {
    slug: "rules",
    provincia: "granada",
    nombre: "Embalse de Rules",
    tipo: "embalse",
    municipio: "Vélez de Benaudalla / Órgiva",
    latitud: 36.8,
    longitud: -3.5,
    descripcion:
      "Sobre el Guadalfeo, entre la Alpujarra y la costa de Motril. Se " +
      "cruza por encima yendo a la playa y casi nadie se para. Aguas " +
      "encajonadas entre laderas peladas, con la sierra de Lújar a un lado.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde la autovía Granada-Motril a la altura de Vélez de Benaudalla, " +
      "y por la carretera de Órgiva. Bajadas a la lámina escasas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: GR_FUERA_DE_AREA,
    avisosSanitarios: `${SOL_Y_AGUA} ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },

  // -------------------------------------------------------------------------
  // Málaga
  // -------------------------------------------------------------------------
  {
    slug: "la-vinuela",
    provincia: "malaga",
    nombre: "Embalse de La Viñuela",
    tipo: "embalse",
    municipio: "La Viñuela / Periana",
    latitud: 36.87,
    longitud: -4.13,
    descripcion:
      "El más grande de Málaga, en la Axarquía, con la sierra de Tejeda al " +
      "fondo y olivar y almendro alrededor. Orillas amplias y llanas, buen " +
      "acceso y un paisaje muy abierto. Ha pasado sequías serias: el nivel " +
      "cambia mucho de un año a otro.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde la carretera de la Axarquía, con varias entradas cómodas y " +
      "zona recreativa junto a la lámina.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: MA_BASS_Y_LUCIO + MEJILLON_CEBRA,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "guadalhorce-guadalteba",
    provincia: "malaga",
    nombre: "Embalses del Guadalhorce y Guadalteba",
    tipo: "embalse",
    municipio: "Ardales / Campillos / Teba",
    latitud: 36.93,
    longitud: -4.8,
    descripcion:
      "El complejo de El Chorro: Guadalhorce, Guadalteba y Conde de " +
      "Guadalhorce, comunicados entre sí junto al desfiladero de los " +
      "Gaitanes y el Caminito del Rey. Aguas de un turquesa muy " +
      "característico, kilómetros de orilla y zonas recreativas. Es el sitio " +
      "de referencia de la provincia, y también el más visitado: en " +
      "temporada alta hay mucha gente que no viene a pescar.",
    capacidadHm3: null,
    // El boletín ya da Guadalhorce y Guadalteba en una sola entrada, y deja
    // Conde de Guadalhorce aparte. La ficha habla de los tres, que están
    // comunicados entre sí, así que se suman: enseñar solo una parte sería
    // contar otra cosa distinta de la que se está mirando.
    nombreEnBoletin: "Guadalhorce-Guadalteba + Conde Guadalhorce",
    accesoDescripcion:
      "Desde Ardales y desde la carretera de El Chorro, con aparcamientos y " +
      "áreas recreativas. Los accesos se saturan los fines de semana.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: MA_BASS_Y_LUCIO +
      " Lo están los tres embalses del complejo: Conde de Guadalhorce, Guadalhorce y Guadalteba." +
      MEJILLON_CEBRA +
      " Los tramos autorizados son los de la Resolución de 30 de julio de 2015 para Guadalteba y Conde de Guadalhorce, más las zonas de Gobantes y Rebolo en el Guadalhorce que añadió la orden de 2023." +
      MA_REFUGIO_GAITANES,
    avisosSanitarios:
      `${SOL_Y_AGUA} Zona de mucho uso recreativo: baño, kayak y ` +
      "senderismo. Cuidado al lanzar cerca de las áreas de baño.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "la-concepcion",
    provincia: "malaga",
    nombre: "Embalse de La Concepción",
    tipo: "embalse",
    municipio: "Istán / Marbella",
    latitud: 36.58,
    longitud: -4.96,
    descripcion:
      "Sobre el río Verde, entre Istán y Marbella, encajado en la sierra " +
      "Blanca con la costa a un paso. Es el abastecimiento de la Costa del " +
      "Sol occidental, así que hay que mirar bien qué está permitido antes " +
      "de plantarse allí.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera que sube de Marbella a Istán. Las orillas son " +
      "abruptas y hay tramos sin acceso.",
    dificultadAcceso: "dificil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: MA_BASS_Y_LUCIO +
      " El río Verde, desde el dique hasta su entrada en el embalse, y el río Hoyo del Bote son refugio de pesca: en ellos no se pesca.",
    avisosSanitarios:
      "Embalse de abastecimiento: comprueba las limitaciones de acceso, " +
      `baño y navegación antes de ir. ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "casasola",
    provincia: "malaga",
    nombre: "Embalse de Casasola",
    tipo: "embalse",
    municipio: "Almogía",
    latitud: 36.83,
    longitud: -4.5,
    descripcion:
      "Sobre el río Campanillas, al norte de Málaga capital. Pequeño y " +
      "discreto, entre lomas de olivar y almendro. Se llega rápido desde la " +
      "capital y suele haber poca gente.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Almogía y desde los caminos que salen de la carretera de " +
      "Villanueva de la Concepción.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: MA_SOLO_BASS,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },

  // -------------------------------------------------------------------------
  // Almería
  // -------------------------------------------------------------------------
  {
    slug: "cuevas-de-almanzora",
    provincia: "almeria",
    nombre: "Embalse de Cuevas de Almanzora",
    tipo: "embalse",
    municipio: "Cuevas del Almanzora",
    latitud: 37.3335,
    longitud: -1.9046,
    descripcion:
      "El embalse de referencia del Levante almeriense, sobre el río " +
      "Almanzora. Paisaje árido de verdad: rambla, esparto y ni un árbol. " +
      "En una provincia donde el agua dulce escasea, es de los pocos sitios " +
      "con lámina estable.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde Cuevas del Almanzora por carretera local hasta la presa, y " +
      "pistas de tierra hacia el resto de orillas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: AL_CUEVAS_CERRADO,
    avisosSanitarios:
      `${SOL_Y_AGUA} Aquí no es un consejo: en verano no hay ni una sombra ` +
      `en kilómetros. ${NIVEL_VARIABLE}`,
    mejorEpoca: [3, 4, 5, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "beninar",
    provincia: "almeria",
    nombre: "Embalse de Benínar",
    tipo: "embalse",
    municipio: "Berja / Darrical",
    latitud: 36.87,
    longitud: -2.98,
    descripcion:
      "En la Alpujarra almeriense, sobre el río Adra, entre la sierra de " +
      "Gádor y la de la Contraviesa. Encajonado y con el nivel muy variable. " +
      "Es de los pocos puntos de agua dulce del poniente almeriense.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera que sube desde Berja hacia Darrical. Curvas y " +
      "accesos a la lámina escasos.",
    dificultadAcceso: "dificil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: AL_FUERA_DE_AREA,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE} ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: [3, 4, 5, 10, 11],
    urlNivelAgua: null,
  },

  // -------------------------------------------------------------------------
  // Añadidos en diciembre de 2026: embalses de las áreas delimitadas del BOJA
  // que faltaban en la guía.
  // -------------------------------------------------------------------------
  {
    slug: "tajo-de-la-encantada",
    provincia: "malaga",
    nombre: "Embalse del Tajo de la Encantada",
    tipo: "embalse",
    municipio: "Álora (El Chorro)",
    latitud: 36.9111,
    longitud: -4.7643,
    descripcion:
      "El embalse de abajo de El Chorro, a la salida del desfiladero de los Gaitanes y junto a la estación y el pueblo. Es el depósito inferior de la central de bombeo del Tajo de la Encantada, así que el nivel sube y baja a diario. Paredes de caliza encima y agua verde muy encajada: un sitio espectacular y con mucha gente de paso, entre escaladores y visitantes del Caminito del Rey.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera de Álora a El Chorro, hasta el pueblo y la estación. Desde allí, orillas a pie; en temporada alta los aparcamientos se llenan pronto.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: MA_SOLO_BASS + MA_REFUGIO_GAITANES,
    avisosSanitarios: `El nivel cambia a diario por el bombeo de la central: no te quedes en orillas que se puedan cubrir. ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "el-limonero",
    provincia: "malaga",
    nombre: "Embalse de El Limonero",
    tipo: "embalse",
    municipio: "Málaga",
    latitud: 36.7594,
    longitud: -4.4321,
    descripcion:
      "El embalse de la capital, sobre el río Guadalmedina y en el distrito de Ciudad Jardín, a pocos minutos del centro de Málaga. Pequeño y metido entre lomas de monte bajo, es una presa de laminación de avenidas: su papel es frenar las riadas del Guadalmedina, y el nivel lo dice.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde la zona de Ciudad Jardín y el camino de la presa. Comprueba sobre el terreno qué orillas tienen acceso permitido antes de bajar.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: MA_SOLO_BASS,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "colomera",
    provincia: "granada",
    nombre: "Embalse de Colomera",
    tipo: "embalse",
    municipio: "Colomera",
    latitud: 37.4035,
    longitud: -3.7209,
    descripcion:
      "Sobre el río Colomera, al norte de la Vega de Granada. Embalse de riego y abastecimiento de unos 42 hm³, inaugurado en 1992, entre olivar y cerros, con orillas abiertas y expuestas al viento. Tranquilo entre semana.",
    capacidadHm3: 42,
    accesoDescripcion:
      "Desde el pueblo de Colomera por carretera local, y caminos agrícolas hasta varias orillas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: GR_SOLO_BASS + MEJILLON_CEBRA,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "bermejales",
    provincia: "granada",
    nombre: "Embalse de los Bermejales",
    tipo: "embalse",
    municipio: "Arenas del Rey / Fornes",
    latitud: 36.9772,
    longitud: -3.8858,
    descripcion:
      "Sobre el río Cacín, al pie de la sierra de Tejeda y Almijara, entre Arenas del Rey y Fornes. Agua de color turquesa, pinar de repoblación en las laderas y playas de arena en las orillas: es de los embalses con más ambiente de Granada en verano, de baño y de pesca.",
    capacidadHm3: null,
    accesoDescripcion:
      "Por la carretera de Alhama de Granada a Arenas del Rey y Fornes, con zonas recreativas y accesos a la orilla.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: GR_BERMEJALES,
    avisosSanitarios: `${SOL_Y_AGUA} En verano hay mucho bañista en las playas: cuidado al lanzar.`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "yeguas",
    provincia: "cordoba",
    nombre: "Embalse del Yeguas",
    tipo: "embalse",
    municipio: "Montoro (Córdoba) / Marmolejo (Jaén)",
    latitud: 38.0806,
    longitud: -4.2306,
    descripcion:
      "En la raya entre Córdoba y Jaén, sobre el río Yeguas, entre el parque natural de la Sierra de Cardeña y Montoro y el de la Sierra de Andújar. Unos 229 hm³ de agua de sierra metidos entre encinar y monte mediterráneo, con orillas de piedra y muy poca gente.",
    capacidadHm3: 228.7,
    accesoDescripcion:
      "Por pistas desde Montoro y desde Marmolejo. Accesos largos y de tierra: mejor con coche alto y sin prisa.",
    dificultadAcceso: "dificil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CO_SOLO_BASS + " Estás entre dos parques naturales, con normativa propia de acceso y circulación.",
    avisosSanitarios: `${SOL_Y_AGUA} ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "vadomojon",
    provincia: "cordoba",
    nombre: "Embalse de Vadomojón",
    tipo: "embalse",
    municipio: "Baena (Córdoba) / Alcaudete (Jaén)",
    latitud: 37.6449,
    longitud: -4.2368,
    descripcion:
      "Sobre el río Guadajoz, entre Baena y Alcaudete, en plena campiña de olivar. Unos 163 hm³ y 782 hectáreas de lámina, partidas por los viaductos de las vías verdes de la Subbética y del Aceite. Agua verdosa, orillas abiertas y mucho espacio.",
    capacidadHm3: 163,
    accesoDescripcion:
      "Desde Baena y Alcaudete por carreteras locales, y a pie o en bici por las vías verdes, que cruzan el embalse.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CO_SOLO_BASS,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "jandula",
    provincia: "jaen",
    nombre: "Embalse del Jándula",
    tipo: "embalse",
    municipio: "Andújar",
    latitud: 38.2494,
    longitud: -3.9358,
    descripcion:
      "En el corazón del parque natural de la Sierra de Andújar, tierra de lince y de encinar. La presa, el Salto del Jándula, es de 1927-1930 y está catalogada como patrimonio; detrás quedan unos 322 hm³ de agua de sierra muy clara. Entre sus usos recreativos está la pesca, junto al baño y la navegación.",
    capacidadHm3: 322,
    accesoDescripcion:
      "Desde Andújar por la carretera del santuario de la Virgen de la Cabeza y después por la de la presa. Carretera de montaña, larga y con curvas.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: JA_SOLO_BASS + " Estás dentro del parque natural de la Sierra de Andújar, con normativa propia de acceso, circulación y acampada.",
    avisosSanitarios: `Zona de parque natural con fauna protegida: respeta caminos y cierres. ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "guadalmena",
    provincia: "jaen",
    nombre: "Embalse del Guadalmena",
    tipo: "embalse",
    municipio: "Chiclana de Segura / Segura de la Sierra / Orcera",
    latitud: 38.3648,
    longitud: -2.9129,
    descripcion:
      "Sobre el río Guadalmena, entre la Sierra de Segura y el Condado. Uno de los grandes de Jaén, con unos 346 hm³, brazos largos entre pinar y olivar. Lejos de todo, y por eso tranquilo.",
    capacidadHm3: 346.5,
    accesoDescripcion:
      "Desde Chiclana de Segura y desde la carretera de Orcera. Pistas largas hasta muchas orillas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: JA_BASS_Y_LUCIO,
    avisosSanitarios: `${SOL_Y_AGUA} ${NIVEL_VARIABLE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "corumbel",
    provincia: "huelva",
    nombre: "Embalse del Corumbel",
    tipo: "embalse",
    municipio: "La Palma del Condado",
    latitud: 37.4375,
    longitud: -6.5631,
    descripcion:
      "El embalse del Condado de Huelva, sobre el río Corumbel, entre pinar y monte bajo al norte de La Palma del Condado. Unos 19 hm³ que abastecen a los pueblos de la comarca. Orillas suaves y accesibles, con alguna zona de arbolado.",
    capacidadHm3: 19,
    accesoDescripcion:
      "Desde La Palma del Condado por carretera local hasta la presa, y caminos de tierra hacia el resto de orillas.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: HU_BASS_SIN_LUCIO + " La resolución lo nombra como «Corumbel».",
    avisosSanitarios: "Embalse de abastecimiento: comprueba si hay limitaciones de baño o navegación antes de ir.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "retortillo",
    provincia: "sevilla",
    nombre: "Embalse del Retortillo",
    tipo: "embalse",
    municipio: "La Puebla de los Infantes (Sevilla) / Hornachuelos (Córdoba)",
    latitud: 37.8436,
    longitud: -5.3539,
    descripcion:
      "Sobre el río Retortillo, en la raya entre Sevilla y Córdoba, dentro de la Sierra Norte. Agua de sierra entre dehesa y monte, con pocas visitas. Tiene dos zonas de refugio de pesca que hay que tener localizadas antes de montar.",
    capacidadHm3: null,
    accesoDescripcion:
      "Desde La Puebla de los Infantes por carretera local y pistas. Accesos largos y con pendiente a buena parte de las orillas.",
    dificultadAcceso: "dificil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: SE_RETORTILLO,
    avisosSanitarios: `${SOL_Y_AGUA} ${ORILLA_CON_PENDIENTE}`,
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "almodovar",
    provincia: "cadiz",
    nombre: "Embalse de Almodóvar",
    tipo: "embalse",
    municipio: "Tarifa (Facinas)",
    latitud: 36.1552,
    longitud: -5.6428,
    descripcion:
      "Pequeño embalse de unos 6 hm³ y 72 hectáreas, en pleno parque natural de Los Alcornocales, sobre el río Almodóvar y lejos de cualquier pueblo. Alcornocal hasta la orilla y mucha tranquilidad: el sitio para un día sin nadie cerca.",
    capacidadHm3: 6,
    accesoDescripcion:
      "Desde Facinas por carretera secundaria. Últimos tramos estrechos.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: CA_ALMODOVAR,
    avisosSanitarios: "Parque natural: respeta caminos y cierres, y ojo con el levante, que en esta zona pega fuerte.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },

  // -------------------------------------------------------------------------
  // Añadidos el 27/12/2026: 16 sitios nuevos con foto real verificada en
  // Wikimedia Commons (Sevilla, Córdoba, Jaén, Huelva, Granada, Málaga, Cádiz
  // y Almería). Estado legal contrastado con la Resolución de 19/12/2019 y la
  // Orden de 13/01/2023. Descartado Los Melonares: es refugio de pesca.
  // -------------------------------------------------------------------------
  {
    slug: "guadalquivir-penaflor",
    provincia: "sevilla",
    nombre: "Río Guadalquivir — Peñaflor",
    tipo: "rio",
    municipio: "Peñaflor",
    latitud: 37.70594,
    longitud: -5.3453,
    descripcion: "Tramo medio del Guadalquivir a su paso por Peñaflor, en la vega entre Palma del Río y Lora del Río. Río ancho y lento, con orillas de taraje y cañaveral, islas de grava y pozas junto a los azudes. Es agua de ciprínidos: barbo y carpa, con mucha vegetación de ribera.",
    capacidadHm3: null,
    accesoDescripcion: "Desde Peñaflor se baja a la ribera por los caminos agrícolas que salen del pueblo hacia el río. Parte de la vega son fincas: usa los caminos públicos y no cruces cultivos.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "NO está dentro de las áreas delimitadas para black bass de Sevilla. Si capturas black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del agua y sacrificarlos: no se pueden devolver. El lucio no está delimitado en ninguna agua de Sevilla, y en Sevilla no hay cotos de trucha arcoíris. La carpa común sí se puede pescar en las aguas donde esté presente, salvo aguas trucheras y refugios de pesca. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023. El único tramo del Guadalquivir delimitado para black bass en Sevilla es el comprendido entre las presas de Cantillana y Alcalá del Río, aguas abajo de aquí.",
    avisosSanitarios: "Río regulado por presas aguas arriba: el caudal puede subir por desembalses. No entres en el agua si ves que sube.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "san-rafael-de-navallana",
    provincia: "cordoba",
    nombre: "Embalse de San Rafael de Navallana",
    tipo: "embalse",
    municipio: "Córdoba",
    latitud: 37.96444,
    longitud: -4.61861,
    descripcion: "En el curso medio del Guadalmellato, a pocos kilómetros al noreste de Córdoba capital y aguas abajo del embalse del Guadalmellato. Lámina alargada y muy ramificada, con muchas calas, puntas y brazos estrechos entre lomas de monte mediterráneo. Es uno de los embalses más cercanos a la ciudad y acoge actividades recreativas.",
    capacidadHm3: 157,
    accesoDescripcion: "Se llega desde Córdoba por la carretera hacia el embalse del Guadalmellato. Hay accesos a distintas orillas por pistas; respeta los cierres de las zonas de refugio.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: true,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: "Está dentro del área delimitada para black bass y para lucio: los dos se pueden pescar y devolver al agua, PERO fuera de la zona declarada Refugio de Pesca del embalse. El refugio ocupa la margen izquierda, desde la presa hasta la desembocadura del arroyo cercano al cortijo del Moro Bajo (Anexo IV de la Orden de 13 de enero de 2023): dentro del refugio no se pesca. La trucha arcoíris no tiene ninguna área en Córdoba: solo se devuelve en cotos autorizados de trucha, y este no lo es. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Orillas de monte con piedra suelta en algunos accesos. En verano, sol fuerte y poca sombra en las puntas.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "arenoso",
    provincia: "cordoba",
    nombre: "Embalse del Arenoso",
    tipo: "embalse",
    municipio: "Montoro",
    latitud: 38.03268,
    longitud: -4.43401,
    descripcion: "Sobre el río Arenoso, afluente del Guadalquivir por la derecha, en el término de Montoro y en plena Sierra Morena cordobesa. Embalse relativamente reciente, llenado por primera vez en 2008, rodeado de olivar y monte. Uso principal de riego y abastecimiento.",
    capacidadHm3: 167,
    accesoDescripcion: "Accesos desde Montoro y desde las carreteras de la sierra hacia el río Arenoso. Varias entradas son pistas.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: "Está dentro del área delimitada para black bass: se puede pescar y devolver al agua. El lucio no —en Córdoba solo está delimitado en Puente Nuevo, La Breña II, Guadalmellato y San Rafael de Navallana—, así que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris no tiene ninguna área en Córdoba: solo se devuelve en cotos autorizados de trucha, y este no lo es. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Orillas de sierra, algunas con pendiente. Calzado con suela agarrada.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "guadalquivir-cordoba",
    provincia: "cordoba",
    nombre: "Río Guadalquivir — Córdoba",
    tipo: "rio",
    municipio: "Córdoba",
    latitud: 37.877,
    longitud: -4.779,
    descripcion: "El Guadalquivir a su paso por Córdoba, junto al Puente Romano, los molinos y la Mezquita. Tramo urbano de río ancho, con azudes, isletas y orillas arboladas en los Sotos de la Albolafia. Es un escenario de pesca de ciprínidos muy accesible desde la ciudad.",
    capacidadHm3: null,
    accesoDescripcion: "Acceso a pie desde los paseos de ribera de ambas márgenes, junto al Puente Romano. Aparcamiento en el entorno urbano.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "NO está dentro de las áreas delimitadas de Córdoba para black bass ni para lucio: la lista de Córdoba solo recoge embalses (Yeguas, Martín Gonzalo, Guadalmellato, Sierra Boyera, Puente Nuevo, La Breña II, Vadomojón, Arenoso, San Rafael de Navallana, Bembézar e Iznájar para bass; lucio solo en cuatro de ellos). Si capturas black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del agua y sacrificarlos. La carpa común se puede pescar en las aguas donde esté presente, salvo aguas trucheras y refugios de pesca. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Los azudes crean corrientes y remolinos. Respeta las zonas de uso público y a los paseantes de la ribera.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "la-fernandina",
    provincia: "jaen",
    nombre: "Embalse de La Fernandina",
    tipo: "embalse",
    municipio: "Vilches / Carboneros / La Carolina",
    latitud: 38.17972,
    longitud: -3.57,
    descripcion: "También llamado Panzacola, sobre los ríos Guarrizas y Despeñaperros, en Vilches, al norte de la provincia de Jaén. Gran lámina de 244,5 hm³ entre dehesa y sierra, con brazos largos. Es uno de los grandes embalses jiennenses.",
    capacidadHm3: 244.5,
    accesoDescripcion: "Accesos desde Vilches y La Carolina por carreteras locales y pistas hacia las orillas.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: "Está dentro del área delimitada para black bass y para lucio: los dos se pueden pescar y devolver al agua. La trucha arcoíris solo se puede pescar en los cotos de trucha arcoíris del Anexo II de la orden, y este embalse no es uno de ellos: si cae una, hay que sacarla del agua y sacrificarla. Además, La Fernandina (Panzacola) figura entre las masas con presencia de mejillón cebra (Anexo V.1 de la Orden de 13 de enero de 2023): solo se pesca desde orilla en los tramos autorizados, de la salida a la puesta del sol, sin meterse en el agua y sin que la silla toque el agua; embarcación solo con autorización de navegación, y hay que desinfectar sedal, anzuelo, boya y sacadera. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Mejillón cebra: desinfecta el material antes de usarlo en otra agua. Orillas abiertas con poca sombra.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "encinarejo",
    provincia: "jaen",
    nombre: "Embalse del Encinarejo",
    tipo: "embalse",
    municipio: "Andújar",
    latitud: 38.16528,
    longitud: -3.99167,
    descripcion: "En el Parque Natural de la Sierra de Andújar, justo aguas abajo del embalse del Jándula, del que recibe las aguas reguladas. Pequeño (15 hm³), estrecho y encajado entre laderas de monte, es uno de los embalses más antiguos de la cuenca del Guadalquivir.",
    capacidadHm3: 15,
    accesoDescripcion: "Desde Andújar por la carretera del Jándula, dentro del parque natural. Consulta las restricciones de acceso del espacio protegido.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: "Está dentro del área delimitada para black bass: se puede pescar y devolver al agua. El lucio no —en Jaén solo está delimitado en Guadalmena, La Fernandina (Panzacola), Giribaile, Zocueca y Rumblar—, así que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris solo se devuelve en los cotos de trucha arcoíris de la orden, y este no lo es. Estás en el Parque Natural de la Sierra de Andújar, con normativa propia de acceso. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Sueltas desde el Jándula: el nivel puede cambiar. Laderas de pendiente.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "viboras",
    provincia: "jaen",
    nombre: "Embalse del Víboras",
    tipo: "embalse",
    municipio: "Martos",
    latitud: 37.6351,
    longitud: -3.9969,
    descripcion: "Sobre el río Víboras, junto a Las Casillas de Martos, al suroeste de Jaén. Embalse mediano de 24 hm³ entre olivares, con el castillo del Víboras en un cerro cercano. Forma parte del sistema Víboras-Quiebrajano de abastecimiento.",
    capacidadHm3: 24,
    accesoDescripcion: "Desde Martos hacia Las Casillas de Martos. Accesos por caminos junto a la presa y las colas.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: "Está dentro del área delimitada para black bass: se puede pescar y devolver al agua. El lucio no —en Jaén solo está delimitado en Guadalmena, La Fernandina (Panzacola), Giribaile, Zocueca y Rumblar—, así que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris solo se devuelve en los cotos de trucha arcoíris de la orden, y este no lo es. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Orillas de olivar abiertas, con poca sombra en verano.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "rio-borosa",
    provincia: "jaen",
    nombre: "Río Borosa",
    tipo: "rio",
    municipio: "Santiago-Pontones / La Iruela",
    latitud: 38.01627,
    longitud: -2.86765,
    descripcion: "Afluente del Guadalquivir en la Sierra de Cazorla, dentro del Parque Natural de las Sierras de Cazorla, Segura y Las Villas. Río de montaña de agua fría y clara, con pozas, cerradas y la ruta de la Cerrada de Elías. Es un río truchero conocido por sus cotos de trucha común.",
    capacidadHm3: null,
    accesoDescripcion: "Por la carretera del valle del Guadalquivir hacia la Torre del Vinagre y el valle del Borosa. El acceso a algunos tramos es a pie por sendero.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "Agua truchera: el Borosa pertenece a la cuenca vertiente del Guadalquivir hasta el puente de la carretera de Mogón a Santo Tomé, declarada agua truchera (Anexo III de la Orden de 13 de enero de 2023). En aguas trucheras queda prohibida la pesca de la carpa y no se permite el cebado. Hay dos cotos de trucha común en el río: Huelga del Nidillo (del puente de la central del Salto de los Órganos al puente del Charco Pancica) y Borosa (del puente del Charco Pancica al salto del Charco de la Cuna), ambos con cebos artificiales sin muerte y permiso de coto. Es refugio de pesca el tramo desde el muro de la presa de los Órganos o de La Feda hasta el puente de la central del Salto de los Órganos: ahí no se pesca. El Borosa no está en las áreas delimitadas para black bass ni lucio de Jaén (solo embalses): si cae uno, hay que sacarlo del agua y sacrificarlo. La trucha arcoíris solo se pesca en los cotos de trucha arcoíris del Anexo II. Según la Orden de 13 de enero de 2023 y la Resolución de 19 de diciembre de 2019.",
    avisosSanitarios: "Río de montaña: crecidas rápidas con tormenta y piedra mojada resbaladiza. Parque natural: respeta senderos y prohibiciones de acceso.",
    mejorEpoca: [4, 5, 6, 7],
    urlNivelAgua: null,
  },
  {
    slug: "campofrio",
    provincia: "huelva",
    nombre: "Embalse de Campofrío",
    tipo: "embalse",
    municipio: "Campofrío",
    latitud: 37.74974,
    longitud: -6.58179,
    descripcion: "Pequeño embalse de la cuenca minera, junto a Campofrío, construido por la Rio Tinto Company a finales del siglo XIX. Unas 43 hectáreas rodeadas de pinar, con la presa de sillería. Agua de abastecimiento.",
    capacidadHm3: 4.3,
    accesoDescripcion: "Desde Campofrío, a poca distancia del pueblo.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: "Está dentro del área delimitada para black bass: se puede pescar y devolver al agua. El lucio no: en Huelva no hay ninguna masa de agua delimitada para el lucio, así que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris no tiene zona autorizada en Huelva fuera de los cotos de trucha arcoíris, y este no lo es. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Embalse pequeño de entorno forestal: cuidado con el riesgo de incendio en verano y respeta los caminos.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "calabazar",
    provincia: "huelva",
    nombre: "Embalse del Calabazar",
    tipo: "embalse",
    municipio: "Calañas",
    latitud: 37.60722,
    longitud: -6.87226,
    descripcion: "Pequeño embalse minero en el término de Calañas, construido a comienzos del siglo XX para abastecer la mina de Sotiel Coronada. Lámina recogida entre pinar y eucaliptal.",
    capacidadHm3: 2.0,
    accesoDescripcion: "Desde Calañas por carreteras locales y pistas.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: "Está dentro del área delimitada para black bass: se puede pescar y devolver al agua. El lucio no: en Huelva no hay ninguna masa de agua delimitada para el lucio, así que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris no tiene zona autorizada en Huelva fuera de los cotos de trucha arcoíris, y este no lo es. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Embalse pequeño de entorno forestal: cuidado con el riesgo de incendio en verano y respeta los caminos.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "francisco-abellan",
    provincia: "granada",
    nombre: "Embalse de Francisco Abellán",
    tipo: "embalse",
    municipio: "La Peza / Cortes y Graena",
    latitud: 37.31,
    longitud: -3.27,
    descripcion: "Sobre el río Fardes, principal afluente del Guadiana Menor, entre La Peza y Cortes y Graena, en el centro de la provincia de Granada. Embalse de 58,21 hm³ encajado entre laderas, con la carretera cruzando sobre la lámina.",
    capacidadHm3: 58.21,
    accesoDescripcion: "Desde La Peza y desde Cortes y Graena por carretera local. Algunas bajadas a la orilla tienen pendiente.",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "NO está dentro de las áreas delimitadas de Granada para black bass: la lista recoge Colomera, Cubillas, Béznar, Negratín y Bermejales. El lucio solo está delimitado en Cubillas. Si capturas black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del agua y sacrificarlos: no se pueden devolver. La carpa es una excepción expresa: la Orden de 13 de enero de 2023 (artículo 8.5) permite pescar la carpa en el embalse Francisco Abellán aunque sea agua truchera, por estar constatada su presencia antes de la Ley 42/2007. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Laderas con pendiente y piedra suelta. Agua de montaña que baja rápido de nivel en verano.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "san-clemente",
    provincia: "granada",
    nombre: "Embalse de San Clemente",
    tipo: "embalse",
    municipio: "Huéscar",
    latitud: 37.86556,
    longitud: -2.64694,
    descripcion: "Sobre el río Guardal, íntegramente en el término de Huéscar, al norte de Granada, con La Sagra al fondo. Embalse de 117,3 hm³ dedicado sobre todo al riego. Es el coto de trucha arcoíris «Embalse San Clemente».",
    capacidadHm3: 117.3,
    accesoDescripcion: "Desde Huéscar por carretera local hacia la presa. Orillas amplias.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "Es coto de pesca de trucha arcoíris (Anexo II de la Orden de 13 de enero de 2023, «Embalse San Clemente», Huéscar): la pesca de trucha arcoíris solo se permite en los cotos del Anexo II, con el periodo hábil y el cupo que acuerde la Consejería según el plan técnico del coto, y hace falta el permiso del coto. NO está en la lista de áreas delimitadas de Granada para black bass (Colomera, Cubillas, Béznar, Negratín y Bermejales) ni para lucio (solo Cubillas): si capturas black bass o lucio, hay que sacarlos del agua y sacrificarlos. La carpa se puede pescar aquí por la excepción expresa del artículo 8.5 de la orden. El río Guardal es refugio de pesca desde su nacimiento hasta el nivel del agua embalsada en la cola del embalse. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Orillas abiertas de altiplano, con frío en invierno y sol fuerte en verano.",
    mejorEpoca: [3, 4, 5, 6, 9, 10],
    urlNivelAgua: null,
  },
  {
    slug: "rio-castril",
    provincia: "granada",
    nombre: "Río Castril",
    tipo: "rio",
    municipio: "Castril",
    latitud: 37.79695,
    longitud: -2.78145,
    descripcion: "Río de montaña del noreste de Granada, en la Sierra de Castril, que desemboca en el embalse del Negratín. Agua clara y fría, hoces y pozas. Tiene el coto de trucha común «Castril» y, aguas abajo, el coto «El Portillo» en el embalse del Portillo.",
    capacidadHm3: null,
    accesoDescripcion: "Desde el pueblo de Castril hacia el nacimiento y la cerrada. Parte del recorrido es sendero.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "Agua truchera: todo el río Castril hasta su desembocadura en el embalse del Negratín (Anexo III de la Orden de 13 de enero de 2023). En aguas trucheras queda prohibida la pesca de la carpa y no se permite el cebado. Es refugio de pesca desde su nacimiento hasta la confluencia con el barranco de la Magdalena: ahí no se pesca. El coto de trucha común «Castril» va de la confluencia con el barranco de la Magdalena al puente de Lézar, con cebos artificiales sin muerte y permiso de coto. No está en áreas delimitadas de black bass ni lucio: si cae uno, hay que sacarlo del agua y sacrificarlo. Según la Orden de 13 de enero de 2023 y la Resolución de 19 de diciembre de 2019.",
    avisosSanitarios: "Crecidas rápidas con tormenta. Parque natural: respeta senderos.",
    mejorEpoca: [4, 5, 6, 7],
    urlNivelAgua: null,
  },
  {
    slug: "rio-guadiaro",
    provincia: "malaga",
    nombre: "Río Guadiaro — valle medio",
    tipo: "rio",
    municipio: "Jimera de Líbar / Benaoján",
    latitud: 36.65118,
    longitud: -5.27423,
    descripcion: "Uno de los principales ríos de las cuencas mediterráneas andaluzas. Nace en la hoya de Ronda y baja por la Serranía de Ronda entre Benaoján, Jimera de Líbar y Cortes de la Frontera, antes de entrar en Cádiz y desembocar en el Mediterráneo. Río con caudal, pozas y vegetación de ribera, acompañado por la vía del tren.",
    capacidadHm3: null,
    accesoDescripcion: "Desde las estaciones y pueblos del valle (Benaoján, Jimera de Líbar). Accesos por caminos junto a la vía; no camines por las vías.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "NO está en las áreas delimitadas de Málaga para black bass ni lucio, que solo recogen embalses (Conde de Guadalhorce, Guadalhorce-Guadalteba, Tajo de la Encantada, La Viñuela, La Concepción, Casasola y El Limonero-Agujero para bass). Si capturas black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del agua y sacrificarlos. La carpa común se puede pescar donde esté presente, salvo aguas trucheras y refugios de pesca. Son refugio de pesca el río Benaoján, desde su nacimiento hasta su confluencia con el Guadiaro, y la surgencia del río Gaduares, desde la boca de la cueva del Gato hasta su confluencia con el Guadiaro. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Río con caudal: cuidado con las crecidas tras lluvias en la serranía.",
    mejorEpoca: [3, 4, 5, 6, 9, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "rio-majaceite",
    provincia: "cadiz",
    nombre: "Río Majaceite — El Bosque",
    tipo: "rio",
    municipio: "El Bosque",
    latitud: 36.75729,
    longitud: -5.50672,
    descripcion: "Río de la Sierra de Cádiz, entre Benamahoma, El Bosque y el embalse de Los Hurones. Agua clara entre bosque de ribera, muy conocido por la ruta de los molinos entre El Bosque y Benamahoma. Tramo de agua truchera.",
    capacidadHm3: null,
    accesoDescripcion: "Desde El Bosque por la ruta de los molinos hacia Benamahoma, a pie junto al río.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "Agua truchera: todas las aguas vertientes del río Majaceite hasta el embalse de Los Hurones (Anexo III de la Orden de 13 de enero de 2023). En aguas trucheras queda prohibida la pesca de la carpa y no se permite el cebado. Es refugio de pesca desde su nacimiento en Benamahoma hasta la confluencia con el arroyo de la Almaja: ahí no se pesca. No está en las áreas delimitadas de Cádiz para black bass ni lucio, que solo recogen embalses: si cae uno, hay que sacarlo del agua y sacrificarlo. Según la Orden de 13 de enero de 2023 y la Resolución de 19 de diciembre de 2019.",
    avisosSanitarios: "Sendero junto al río, resbaladizo con lluvia. Respeta molinos y fincas.",
    mejorEpoca: [4, 5, 6, 7],
    urlNivelAgua: null,
  },
  {
    slug: "rio-andarax-fondon",
    provincia: "almeria",
    nombre: "Río Andarax — Fondón",
    tipo: "rio",
    municipio: "Fondón",
    latitud: 36.98015,
    longitud: -2.85975,
    descripcion: "Cabecera del Andarax en la Alpujarra almeriense, al pie de Sierra Nevada, junto a Fondón. Río de montaña pequeño, con tramos de agua clara entre vegas y bancales. Aguas arriba, en Laujar de Andarax, está el coto de trucha común «Andarax».",
    capacidadHm3: null,
    accesoDescripcion: "Desde Fondón y Laujar de Andarax por la carretera de la Alpujarra. Accesos a pie por caminos de vega.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales: "En Almería no hay ninguna masa de agua delimitada para black bass ni para lucio, ni cotos de trucha arcoíris: si capturas black bass, lucio o trucha arcoíris, hay obligación de sacarlos del agua y sacrificarlos. El alto Andarax es agua truchera hasta su confluencia con el río Ohanes (Anexo III de la Orden de 13 de enero de 2023): ahí queda prohibida la pesca de la carpa. El coto de trucha común «Andarax» está en Laujar de Andarax, de la confluencia del barranco del Aguadero con el arroyo del Horcajo al badén de la adecuación recreativa El Nacimiento, con cebos artificiales sin muerte. Comprueba en qué tramo estás antes de pescar. Según la Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.",
    avisosSanitarios: "Caudal muy variable: en verano puede quedar muy bajo. Crecidas con tormenta.",
    mejorEpoca: [4, 5, 6, 7],
    urlNivelAgua: null,
  },
];

// ---------------------------------------------------------------------------
// Qué hay en cada uno
// ---------------------------------------------------------------------------

type FilaSitioEspecie = [
  especieSlug: string,
  abundancia: number,
  probabilidad: Prob,
  mejorTecnica: string,
  notas: string,
];

/**
 * Composición de partida, no un censo.
 *
 * En los embalses de interior andaluces se repite un fondo común —ciprínidos
 * más black bass, con el cangrejo rojo por todas partes— y de ahí sale esta
 * plantilla. Las notas dicen lo que se sabe del tipo de agua, no del sitio
 * concreto: eso lo afinan las capturas que se vayan registrando, que es
 * exactamente para lo que está el diario.
 */
const COMUN_EMBALSE_INTERIOR: FilaSitioEspecie[] = [
  ["carpa-comun", 4, "alta", "fondo", "La captura de partida en casi cualquier embalse andaluz."],
  ["black-bass", 3, "media", "spinning", "Busca estructura: piedra, troncos y los cambios de nivel."],
  ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. Te robará el cebo sin parar."],
  ["carpin", 2, "baja", "fondo", "Cae con cebo y anzuelo pequeños mientras buscas carpa."],
  ["alburno", 3, "media", "", "Bandos cerca de superficie. Donde saltan, hay depredador debajo."],
];

/** Los de sierra alta, con agua fría y clara. */
const COMUN_EMBALSE_SIERRA: FilaSitioEspecie[] = [
  ["barbo", 4, "alta", "feeder", "Domina en aguas limpias y con corriente. Devolución obligatoria."],
  ["carpa-comun", 3, "media", "fondo", "En las colas y en las zonas de menos profundidad."],
  ["black-bass", 2, "baja", "spinning", "Menos que en los embalses de campiña."],
  ["boga-de-rio", 3, "media", "", "Propia de aguas limpias. Devolución obligatoria."],
  ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
];

const SIERRA = new Set([
  "aracena",
  "zufre",
  "jarrama",
  "la-colada",
  "bembezar",
  "tranco-de-beas",
  "la-bolera",
  "quiebrajano",
  "canales",
  "quentar",
  "el-portillo",
  "la-concepcion",
]);

/**
 * Córdoba, ya con ficha propia embalse por embalse.
 *
 * Sale de la plantilla porque la provincia se publica, y publicar siete
 * páginas repitiendo las mismas seis frases no es una guía: es la misma
 * página siete veces. Lo que cambia de verdad entre ellos —la profundidad,
 * el tipo de orilla, el agua que llevan y el tamaño— es lo que decide con
 * qué se va uno de casa.
 *
 * El lucio va donde la resolución de 2019 lo delimita. No es una suposición:
 * esa resolución delimita justamente «las áreas ocupadas por» estas especies,
 * así que si el lucio está delimitado en un embalse es porque está allí.
 */
const ESPECIES_CORDOBA: Record<string, FilaSitioEspecie[]> = {
  iznajar: [
    ["carpa-comun", 5, "alta", "fondo", "El pez de Iznájar. Con tanta orilla, elige un buen puesto y espera, sin cebar el agua (artículo 9.4)."],
    ["black-bass", 4, "alta", "spinning", "Los brazos largos y las paredes de roca son el sitio. Con barca se cubre lo que desde orilla no se llega ni a ver."],
    ["barbo", 4, "alta", "feeder", "El Genil trae barbo en cantidad, sobre todo en las colas. Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. En las orillas de poca profundidad no te deja pescar a fondo."],
    ["alburno", 4, "alta", "", "Bandos enormes en una lámina así de grande. Donde saltan, hay bass debajo."],
    ["carpin", 2, "baja", "fondo", "Cae con anzuelo pequeño mientras buscas carpa."],
  ],
  "la-brena-ii": [
    ["black-bass", 4, "alta", "spinning", "El embalse de bass de la provincia. Agua clara y honda: cuenta con bajar la presentación y afinar el hilo."],
    ["lucio", 3, "media", "spinning", "Aquí sí está delimitado, así que se puede devolver. Busca los bordes de las colas y la vegetación sumergida."],
    ["carpa-comun", 4, "alta", "fondo", "Muy presente, pero con estas paredes tan verticales hay que buscar las pocas orillas tendidas."],
    ["barbo", 3, "media", "feeder", "Más en las colas que en la presa. Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
    ["alburno", 3, "media", "", "Cerca de superficie, y detrás el bass."],
  ],
  "puente-nuevo": [
    ["black-bass", 4, "alta", "spinning", "Madera sumergida y piedra por todas partes: es lo que hay que buscar."],
    ["lucio", 3, "media", "spinning", "Delimitado aquí, se puede devolver. En las zonas de menos fondo y con vegetación."],
    ["carpa-comun", 4, "alta", "fondo", "Bien repartida por todo el embalse."],
    ["barbo", 3, "media", "feeder", "El Guadiato baja con barbo. Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. Te vacía el anzuelo si pescas a fondo."],
    ["alburno", 3, "media", "", "Bandos en superficie."],
  ],
  guadalmellato: [
    ["black-bass", 4, "alta", "spinning", "El más cómodo de la provincia si sales de Córdoba capital, y con bass de sobra."],
    ["lucio", 3, "media", "spinning", "Delimitado aquí, se puede devolver. En las colas y donde hay vegetación."],
    ["carpa-comun", 4, "alta", "fondo", "La captura segura cuando el bass no quiere."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable."],
    ["alburno", 3, "media", "", "Bandos cerca de superficie."],
  ],
  "sierra-boyera": [
    ["carpa-comun", 4, "alta", "fondo", "Lo que más cae, y con diferencia."],
    ["black-bass", 3, "media", "spinning", "Hay, pero es un embalse pequeño y poco profundo: en cuanto baja el nivel se complica mucho."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. En fondo de fango, constante."],
    ["carpin", 3, "media", "fondo", "Frecuente en aguas someras y templadas como estas."],
  ],
  bembezar: [
    ["barbo", 4, "alta", "feeder", "Domina el embalse. Agua limpia de Sierra Morena y barbo por todas partes. Devolución obligatoria."],
    ["boga-de-rio", 3, "media", "", "Propia de estas aguas limpias. Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "En las colas y donde el fondo se suaviza."],
    ["black-bass", 2, "baja", "spinning", "Menos que en los embalses del Guadiato, y el agua clara obliga a afinar."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  "la-colada": [
    ["barbo", 4, "alta", "feeder", "Lo más abundante. Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "Bien repartida por las orillas tendidas de la dehesa."],
    ["boga-de-rio", 3, "media", "", "Devolución obligatoria."],
    ["black-bass", 2, "baja", "spinning", "Lo hay, pero aquí NO está en área delimitada: si cae, hay que sacrificarlo. Léete la ficha antes de ir a por él."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
};

/**
 * Jaén, con ficha propia embalse por embalse. Mismo motivo que Córdoba: la
 * provincia se publica, y siete páginas repitiendo las mismas seis frases no
 * son una guía.
 *
 * Aquí los seis se parten claramente en dos mundos: los del Guadalquivir y sus
 * afluentes al oeste —Giribaile, Guadalén, Rumblar—, que son de bass y de
 * lucio y andan por el olivar; y los de sierra al este —Tranco, La Bolera,
 * Quiebrajano—, con agua fría y clara y barbo por todas partes.
 *
 * El lucio va donde la resolución lo delimita: esa resolución delimita «las
 * áreas ocupadas por» estas especies, así que si está delimitado es que está.
 */
const ESPECIES_JAEN: Record<string, FilaSitioEspecie[]> = {
  "tranco-de-beas": [
    ["black-bass", 4, "alta", "spinning", "El embalse de bass de la sierra, y de los conocidos de Andalucía. Agua clara entre pinares: cuenta con afinar el hilo y bajar el tamaño."],
    ["barbo", 4, "alta", "feeder", "El Guadalquivir joven baja con barbo. Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "Sobre todo en las colas y en las zonas de menos fondo."],
    ["boga-de-rio", 3, "media", "", "Propia de estas aguas limpias. Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  giribaile: [
    ["black-bass", 4, "alta", "spinning", "Mucha orilla y mucha estructura. De los buenos de la provincia."],
    ["lucio", 3, "media", "spinning", "Delimitado aquí, se puede devolver. En las colas y donde hay vegetación."],
    ["carpa-comun", 4, "alta", "fondo", "La captura segura, bien repartida por todo el embalse."],
    ["barbo", 3, "media", "feeder", "El Guadalimar trae barbo. Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. Te vacía el anzuelo si pescas a fondo."],
    ["alburno", 3, "media", "", "Bandos en superficie, y detrás el bass."],
  ],
  guadalen: [
    ["black-bass", 4, "alta", "spinning", "Delimitado aquí. Busca los cambios de nivel que deja el riego y la madera sumergida."],
    ["carpa-comun", 4, "alta", "fondo", "Lo que más cae cuando el bass no quiere saber nada."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable."],
    ["alburno", 3, "media", "", "Bandos cerca de superficie."],
  ],
  rumblar: [
    ["black-bass", 4, "alta", "spinning", "Entre olivares y con orillas de piedra: la estructura está a la vista."],
    ["lucio", 3, "media", "spinning", "Delimitado aquí, se puede devolver. En las zonas de menos fondo."],
    ["carpa-comun", 4, "alta", "fondo", "Bien repartida."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable."],
    ["alburno", 3, "media", "", "Bandos en superficie."],
  ],
  "la-bolera": [
    ["barbo", 4, "alta", "feeder", "Domina el embalse: agua fría y limpia de la sierra de Cazorla. Devolución obligatoria."],
    ["boga-de-rio", 3, "media", "", "Propia de aguas limpias como esta. Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "En las colas y donde el fondo se suaviza."],
    ["black-bass", 2, "baja", "spinning", "Aquí NO está en área delimitada: si cae, hay que sacrificarlo. Lee la ficha antes de ir a por él."],
    ["trucha-arcoiris", 3, "media", "spinning", "El embalse es coto de trucha arcoíris: se pesca con el permiso del coto, en su periodo hábil y con su cupo."],
    ["cangrejo-rojo-americano", 2, "baja", "", "No pescable. Menos que en los embalses de campiña."],
  ],
  quiebrajano: [
    ["barbo", 4, "alta", "feeder", "El pez de este embalse. Agua de sierra y poco más que buscar. Devolución obligatoria."],
    ["boga-de-rio", 3, "media", "", "Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "En las orillas tendidas."],
    ["black-bass", 2, "baja", "spinning", "Aquí NO está en área delimitada: si cae, hay que sacrificarlo."],
    ["cangrejo-rojo-americano", 2, "baja", "", "No pescable."],
  ],
};

/**
 * Huelva, con ficha propia embalse por embalse.
 *
 * Se escribe ANTES de tener su listado de áreas delimitadas, y por eso la
 * provincia sigue sin publicar: esto es la parte que no depende de la orden de
 * vedas —qué hay en cada agua y cómo es cada sitio—, y así el día que llegue
 * el listado solo hay que pegar la parte legal.
 *
 * La provincia se parte en dos: la sierra de Aracena al norte —Aracena, Zufre,
 * Jarrama—, con agua limpia, encinar y barbo por todas partes; y el Andévalo
 * al oeste —Andévalo, Chanza, Piedras—, embalses grandes de abastecimiento en
 * un paisaje mucho más abierto y con menos sombra.
 *
 * Lo que NO lleva ninguna de estas notas es si el black bass se puede devolver
 * al agua. Eso lo dice el listado de áreas delimitadas, no yo, y hasta que
 * llegue las fichas siguen diciendo que no se ha comprobado.
 */
const ESPECIES_HUELVA: Record<string, FilaSitioEspecie[]> = {
  andevalo: [
    ["black-bass", 4, "alta", "spinning", "Embalse enorme y con kilómetros de orilla: aquí el problema no es que no haya, es elegir dónde empezar."],
    ["carpa-comun", 4, "alta", "fondo", "La captura de partida, bien repartida por todas las colas."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. En las orillas de poco fondo no te deja pescar abajo."],
    ["alburno", 3, "media", "", "Bandos cerca de superficie. Donde saltan, hay bass debajo."],
  ],
  chanza: [
    ["black-bass", 3, "media", "spinning", "Menos machacado que el Andévalo por lo apartado que está, y eso se nota."],
    ["carpa-comun", 4, "alta", "fondo", "Lo más seguro del embalse."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable."],
    ["alburno", 3, "media", "", "Bandos en superficie."],
  ],
  aracena: [
    ["barbo", 4, "alta", "feeder", "El pez de la sierra de Aracena: agua limpia y fresca. Devolución obligatoria."],
    ["boga-de-rio", 3, "media", "", "Propia de aguas así de limpias. Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "En las colas y en las orillas tendidas."],
    ["black-bass", 2, "baja", "spinning", "Lo hay, pero con el agua tan clara hay que afinar mucho más que en el Andévalo."],
    ["cangrejo-rojo-americano", 2, "baja", "", "No pescable."],
  ],
  zufre: [
    ["barbo", 4, "alta", "feeder", "Domina el embalse. Encajonado entre dehesa, con agua fresca. Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "Donde el fondo se suaviza y en las colas."],
    ["boga-de-rio", 3, "media", "", "Devolución obligatoria."],
    ["black-bass", 2, "baja", "spinning", "Presente, pero es un embalse de barbo antes que de bass."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  piedras: [
    ["carpa-comun", 4, "alta", "fondo", "El más cercano a la costa de los tres del oeste, y el de la carpa más fácil."],
    ["black-bass", 3, "media", "spinning", "En los bordes con estructura y en las colas."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. Constante en fondo de fango."],
    ["carpin", 2, "baja", "fondo", "Cae con anzuelo pequeño mientras buscas carpa."],
  ],
  jarrama: [
    ["barbo", 4, "alta", "feeder", "Sierra de Aracena en estado puro: agua limpia y barbo. Devolución obligatoria."],
    ["boga-de-rio", 3, "media", "", "Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "En las zonas de menos profundidad."],
    ["black-bass", 2, "baja", "spinning", "El más discreto de los tres de sierra para el bass."],
    ["cangrejo-rojo-americano", 2, "baja", "", "No pescable."],
  ],
};


/**
 * Málaga, Granada y Almería, con ficha propia al publicarse (diciembre de
 * 2026), y los embalses que se sumaron en esa misma tanda en el resto de
 * provincias.
 *
 * El lucio solo va donde la resolución de 2019 lo delimita, que es donde está.
 * Y en los sitios fuera de área, la nota de cada invasora dice lo que hay que
 * hacer con ella, no solo que está.
 */
const ESPECIES_NUEVAS: Record<string, FilaSitioEspecie[]> = {
  // --- Málaga ---
  "la-vinuela": [
    ["black-bass", 4, "alta", "spinning", "Orillas abiertas con piedra y, cuando sube el nivel, vegetación anegada. Solo desde orilla y en los tramos autorizados."],
    ["carpa-comun", 4, "alta", "fondo", "Mucha orilla llana donde pescar a fondo y esperar."],
    ["lucio", 2, "baja", "spinning", "Delimitado aquí: se puede devolver. Pocos, y en las zonas con vegetación."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["alburno", 3, "media", "", "Bandos en superficie; detrás suele estar el bass."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  "guadalhorce-guadalteba": [
    ["black-bass", 4, "alta", "spinning", "Paredes de roca, puntas y caídas bruscas. El agua turquesa es muy clara: hilo fino y señuelos naturales."],
    ["carpa-comun", 4, "alta", "fondo", "Grandes ejemplares en las bahías de poco fondo."],
    ["lucio", 3, "media", "spinning", "Delimitado en los tres embalses del complejo: se puede devolver. En colas y bahías con vegetación."],
    ["barbo", 3, "media", "feeder", "En las colas de los ríos. Devolución obligatoria."],
    ["alburno", 3, "media", "", "Bandos cerca de superficie."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  "la-concepcion": [
    ["black-bass", 3, "media", "spinning", "Embalse encajado y profundo: puntas rocosas y pesca en vertical."],
    ["carpa-comun", 3, "media", "fondo", "En las pocas zonas de orilla tendida."],
    ["lucio", 2, "baja", "spinning", "Delimitado aquí: se puede devolver."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria. El río Verde antes del embalse es refugio: ahí no se pesca."],
    ["cangrejo-rojo-americano", 2, "baja", "", "No pescable."],
  ],
  casasola: [
    ["black-bass", 3, "media", "spinning", "Pequeño y con poca presión: piedra y cambios de nivel."],
    ["carpa-comun", 3, "media", "fondo", "La captura más segura."],
    ["carpin", 2, "baja", "fondo", "Cae con cebo pequeño mientras buscas carpa."],
    ["barbo", 2, "baja", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  "tajo-de-la-encantada": [
    ["black-bass", 3, "media", "spinning", "Lámina estrecha y paredes de piedra. El nivel cambia con el bombeo: el pez se mueve con él."],
    ["carpa-comun", 3, "media", "fondo", "En las zonas de orilla tendida, lejos del paso de la gente."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  "el-limonero": [
    ["black-bass", 3, "media", "spinning", "Embalse pequeño y urbano: orilla corta y mucha estructura a la vista."],
    ["carpa-comun", 3, "media", "fondo", "La captura de partida."],
    ["carpin", 3, "media", "fondo", "Abundante en aguas pequeñas como esta."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  // --- Granada ---
  negratin: [
    ["carpa-comun", 4, "alta", "fondo", "Carpas grandes y mucha orilla: de los embalses de carpfishing de la provincia."],
    ["barbo", 4, "alta", "feeder", "El Guadiana Menor trae barbo. Devolución obligatoria."],
    ["black-bass", 3, "media", "spinning", "Mucho embalse y agua muy clara: paredes de arcilla y puntas."],
    ["alburno", 3, "media", "", "Bandos en superficie."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  cubillas: [
    ["black-bass", 4, "alta", "spinning", "Juncos, piedra y las colas del Cubillas. Mucha presión los fines de semana."],
    ["carpa-comun", 4, "alta", "fondo", "Muy repartida por todo el embalse."],
    ["lucio", 3, "media", "spinning", "El único embalse de Granada donde el lucio está delimitado y se puede devolver."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. Te vacía el anzuelo si pescas a fondo."],
  ],
  colomera: [
    ["carpa-comun", 4, "alta", "fondo", "Orillas abiertas para pescar a fondo y esperar."],
    ["black-bass", 3, "media", "spinning", "Busca piedra y los cambios de nivel del riego."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["alburno", 2, "baja", "", "Bandos en superficie."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  bermejales: [
    ["black-bass", 4, "alta", "spinning", "De los embalses de bass conocidos de Granada: piedra, pinar hasta el agua y agua clara."],
    ["carpa-comun", 4, "alta", "fondo", "Muy buscado por los carpistas. Lejos de las playas de baño en verano."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["alburno", 3, "media", "", "Bandos en superficie."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  beznar: [
    ["black-bass", 3, "media", "spinning", "Aguas encajonadas: puntas y paredes."],
    ["carpa-comun", 3, "media", "fondo", "En las colas y donde el fondo se suaviza."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  canales: [
    ["barbo", 3, "media", "feeder", "Agua fría de deshielo. Devolución obligatoria."],
    ["boga-de-rio", 2, "baja", "", "Propia de aguas limpias. Devolución obligatoria."],
    ["carpa-comun", 2, "baja", "fondo", "Poca, en las zonas menos frías."],
    ["black-bass", 2, "baja", "spinning", "Aquí NO está en área delimitada: si cae, hay que sacrificarlo."],
  ],
  quentar: [
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["boga-de-rio", 2, "baja", "", "Devolución obligatoria."],
    ["carpa-comun", 2, "baja", "fondo", "En las colas."],
    ["black-bass", 2, "baja", "spinning", "Aquí NO está en área delimitada: si cae, hay que sacrificarlo."],
  ],
  "el-portillo": [
    ["barbo", 3, "media", "feeder", "Agua fría de sierra. Devolución obligatoria."],
    ["boga-de-rio", 2, "baja", "", "Devolución obligatoria."],
    ["carpa-comun", 2, "baja", "fondo", "Poca y en las zonas menos profundas."],
  ],
  rules: [
    ["carpa-comun", 3, "media", "fondo", "Donde la orilla deja bajar."],
    ["barbo", 3, "media", "feeder", "El Guadalfeo trae barbo. Devolución obligatoria."],
    ["black-bass", 2, "baja", "spinning", "Aquí NO está en área delimitada: si cae, hay que sacrificarlo."],
    ["cangrejo-rojo-americano", 2, "baja", "", "No pescable."],
  ],
  // --- Almería ---
  "cuevas-de-almanzora": [
    ["carpa-comun", 3, "media", "fondo", "Solo en el tramo oeste autorizado y desde la orilla: el resto del embalse está cerrado."],
    ["black-bass", 2, "baja", "spinning", "En Almería no hay área delimitada: si cae, hay que sacrificarlo."],
    ["barbo", 2, "baja", "feeder", "Devolución obligatoria."],
  ],
  beninar: [
    ["carpa-comun", 3, "media", "fondo", "Cuando el embalse tiene agua, la captura de partida."],
    ["black-bass", 2, "baja", "spinning", "En Almería no hay área delimitada: si cae, hay que sacrificarlo."],
    ["barbo", 2, "baja", "feeder", "Devolución obligatoria."],
  ],
  // --- Nuevos en el resto de provincias ---
  yeguas: [
    ["black-bass", 4, "alta", "spinning", "Embalse de sierra con piedra y monte hasta el agua: estructura de sobra."],
    ["carpa-comun", 4, "alta", "fondo", "En las colas y en las zonas de orilla tendida."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["alburno", 3, "media", "", "Bandos en superficie."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  vadomojon: [
    ["carpa-comun", 4, "alta", "fondo", "Mucha lámina de campiña: pesca a fondo y espera."],
    ["black-bass", 3, "media", "spinning", "Junto a los pilares de los viaductos y en las puntas."],
    ["barbo", 3, "media", "feeder", "El Guadajoz trae barbo. Devolución obligatoria."],
    ["alburno", 3, "media", "", "Bandos en superficie."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  jandula: [
    ["black-bass", 4, "alta", "spinning", "Agua clara de sierra entre encinas: paredes de piedra y señuelos naturales."],
    ["carpa-comun", 3, "media", "fondo", "En las colas y en las bahías."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["boga-de-rio", 2, "baja", "", "Propia de aguas limpias. Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  guadalmena: [
    ["black-bass", 4, "alta", "spinning", "Brazos largos y mucha orilla: muévete hasta encontrar actividad."],
    ["carpa-comun", 4, "alta", "fondo", "Bien repartida por todo el embalse."],
    ["lucio", 3, "media", "spinning", "Delimitado aquí: se puede devolver. En colas y zonas con vegetación."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  corumbel: [
    ["black-bass", 3, "media", "spinning", "Orillas suaves con troncos y vegetación."],
    ["carpa-comun", 3, "media", "fondo", "La captura de partida."],
    ["carpin", 2, "baja", "fondo", "Con cebo pequeño."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  retortillo: [
    ["black-bass", 4, "alta", "spinning", "Agua de sierra y poca presión. Fuera de las zonas de refugio."],
    ["carpa-comun", 3, "media", "fondo", "En las colas."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["cangrejo-rojo-americano", 3, "media", "", "No pescable."],
  ],
  almodovar: [
    ["black-bass", 3, "media", "spinning", "Pequeño y tranquilo: orilla con alcornoque y ramas en el agua."],
    ["carpa-comun", 2, "baja", "fondo", "Poca, en las zonas de menos fondo."],
    ["cangrejo-rojo-americano", 2, "baja", "", "No pescable."],
  ],
  // --- Añadidos el 27/12/2026 ---
  "guadalquivir-penaflor": [
    ["carpa-comun", 3, "media", "fondo", "En las tablas lentas y junto a la vegetación de orilla."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["black-bass", 2, "baja", "spinning", "Fuera de área delimitada: si cae uno, hay que sacrificarlo."],
  ],
  "san-rafael-de-navallana": [
    ["black-bass", 4, "alta", "spinning", "Delimitado aquí, fuera del refugio: se puede devolver. Calas y puntas con estructura."],
    ["lucio", 3, "media", "spinning", "Delimitado aquí, fuera del refugio: se puede devolver."],
    ["carpa-comun", 4, "alta", "fondo", "En los brazos y colas de menos fondo. No se puede pescar dentro del refugio."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ],
  "arenoso": [
    ["black-bass", 3, "media", "spinning", "Delimitado aquí: se puede devolver."],
    ["carpa-comun", 3, "media", "fondo", "En colas y zonas llanas."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ],
  "guadalquivir-cordoba": [
    ["carpa-comun", 3, "media", "fondo", "En las tablas junto a los azudes."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ],
  "la-fernandina": [
    ["black-bass", 4, "alta", "spinning", "Delimitado aquí: se puede devolver."],
    ["lucio", 3, "media", "spinning", "Delimitado aquí: se puede devolver."],
    ["carpa-comun", 4, "alta", "fondo", "En brazos y colas."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ],
  "encinarejo": [
    ["black-bass", 3, "media", "spinning", "Delimitado aquí: se puede devolver."],
    ["carpa-comun", 3, "media", "fondo", ""],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ],
  "viboras": [
    ["black-bass", 3, "media", "spinning", "Delimitado aquí: se puede devolver."],
    ["carpa-comun", 3, "media", "fondo", ""],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ],
  "rio-borosa": [
    ["trucha-comun", 4, "alta", "mosca o cucharilla", "Agua truchera. En los cotos, solo cebos artificiales sin muerte y con permiso. Devolución según la normativa de la trucha común."],
  ],
  "campofrio": [
    ["black-bass", 3, "media", "spinning", "Delimitado aquí: se puede devolver."],
    ["carpa-comun", 3, "media", "fondo", ""],
  ],
  "calabazar": [
    ["black-bass", 3, "media", "spinning", "Delimitado aquí: se puede devolver."],
    ["carpa-comun", 3, "media", "fondo", ""],
  ],
  "francisco-abellan": [
    ["carpa-comun", 3, "media", "fondo", "Pesca de la carpa permitida expresamente en este embalse (Orden de 13/01/2023, art. 8.5)."],
  ],
  "san-clemente": [
    ["trucha-arcoiris", 3, "media", "spinning", "Coto de trucha arcoíris: hace falta permiso del coto."],
    ["carpa-comun", 3, "media", "fondo", "Pesca permitida por la excepción del art. 8.5."],
  ],
  "rio-castril": [
    ["trucha-comun", 4, "alta", "mosca", "Agua truchera. En el coto, cebos artificiales sin muerte y permiso."],
  ],
  "rio-guadiaro": [
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
    ["boga-de-rio", 2, "baja", "", "Devolución obligatoria."],
  ],
  "rio-majaceite": [
    ["trucha-comun", 3, "media", "mosca", "Agua truchera. Comprueba periodo hábil y cebos permitidos en la orden vigente."],
  ],
  "rio-andarax-fondon": [
    ["trucha-comun", 2, "baja", "mosca", "Alto Andarax, agua truchera. Abundancia orientativa."],
  ],
};

export const ESPECIES_POR_SITIO_ANDALUCIA: Record<string, FilaSitioEspecie[]> =
  Object.fromEntries(
    SITIOS_ANDALUCIA.map((s) => [
      s.slug,
      ESPECIES_NUEVAS[s.slug] ??
        ESPECIES_CORDOBA[s.slug] ??
        ESPECIES_JAEN[s.slug] ??
        ESPECIES_HUELVA[s.slug] ??
        (SIERRA.has(s.slug) ? COMUN_EMBALSE_SIERRA : COMUN_EMBALSE_INTERIOR),
    ]),
  );

// ---------------------------------------------------------------------------
// Textos de provincia
// ---------------------------------------------------------------------------

/**
 * El párrafo que abre cada provincia. Es contenido propio —lo que hace que la
 * página valga algo en una búsqueda— y describe la geografía, que no caduca.
 * Nada de normativa: eso va en su campo y sale de la orden de vedas.
 */
export const DESCRIPCIONES_ANDALUCIA: Record<string, string> = {
  huelva:
    "Huelva reparte su agua dulce entre dos mundos. Al norte, la sierra de " +
    "Aracena, con embalses pequeños de agua limpia y sombra —Aracena, Zufre, " +
    "Jarrama— metidos entre dehesa y castañar. Al sur y al oeste, el " +
    "Andévalo: láminas enormes y peladas como el Andévalo o el Chanza, casi " +
    "en la raya con Portugal, donde se pesca solo y se camina mucho. Y en la " +
    "costa, el Piedras, a media hora de las playas. Aviso aparte para el río " +
    "Tinto: sus aguas son ácidas por la minería y no albergan pesca.",
  cordoba:
    "Córdoba tiene el embalse más grande de Andalucía, Iznájar, en el " +
    "extremo sur donde la provincia se junta con Granada y Málaga. El resto " +
    "se reparte entre la vega del Guadalquivir —La Breña II, junto a " +
    "Almodóvar, y el Guadalmellato— y la sierra norte, donde el valle del " +
    "Guadiato guarda Puente Nuevo, Sierra Boyera y La Colada, y la sierra de " +
    "Hornachuelos el Bembézar. Los del norte son de dehesa y monte, con poca " +
    "gente; los del sur, de mucha lámina y viento.",
  jaen:
    "Jaén es la provincia del olivar y de la cabecera del Guadalquivir, y se " +
    "le nota en el agua. Al este, el Tranco de Beas, dentro del parque " +
    "natural de Cazorla, Segura y Las Villas, con pinar hasta la orilla. En " +
    "el centro y el norte, los embalses de campiña alta sobre el Guadalimar " +
    "y sus afluentes —Giribaile, Guadalén, Rumblar—, rodeados de olivo hasta " +
    "donde alcanza la vista. Y al sur, encajonados en la sierra, el " +
    "Quiebrajano y La Bolera.",
  granada:
    "Granada va de la alta montaña al desierto sin apenas transición. Al pie " +
    "de Sierra Nevada, Canales y Quéntar recogen agua de deshielo, fría y " +
    "clarísima. En la vega, Cubillas queda a veinte minutos de la capital y " +
    "es el sitio de después de trabajar. Camino de la costa, Béznar y Rules, " +
    "en el valle de Lecrín. Y en el altiplano, el Negratín, entre cárcavas " +
    "de arcilla, que es el más grande de la provincia y no se parece a " +
    "ningún otro sitio de Andalucía. Al suroeste, Bermejales, con sus aguas " +
    "turquesa y sus playas; al norte de la vega, Colomera. Ojo con la ley: " +
    "en Granada el lucio solo se devuelve en Cubillas, y Canales, Quéntar, " +
    "El Portillo y Rules están fuera de las áreas delimitadas.",
  malaga:
    "Málaga concentra su pesca continental en dos zonas. En el interior, el " +
    "complejo de El Chorro —Guadalhorce, Guadalteba y Conde de Guadalhorce—, " +
    "junto al desfiladero de los Gaitanes, con esas aguas turquesa que salen " +
    "en todas las fotos; es el sitio de referencia y también el más " +
    "concurrido. En la Axarquía, La Viñuela, el mayor de la provincia, de " +
    "orillas abiertas y buen acceso. Y en la costa occidental, La " +
    "Concepción, encajado en la sierra Blanca sobre Marbella. Cerca de la " +
    "capital quedan Casasola y El Limonero, y a la salida del desfiladero de " +
    "los Gaitanes, el Tajo de la Encantada. Todos los embalses de Málaga de " +
    "esta guía están dentro del área delimitada para black bass.",
  almeria:
    "Almería es la provincia con menos agua dulce de Andalucía, y esta guía " +
    "no va a fingir lo contrario: aquí hay dos embalses con lámina estable y " +
    "poco más. Cuevas de Almanzora, sobre el río Almanzora, en el Levante, y " +
    "Benínar, sobre el Adra, en la Alpujarra almeriense. Ramblas secas la " +
    "mayor parte del año y un sol que no perdona: quien pesque aquí en " +
    "verano sabe a lo que va. Y dos avisos que mandan: en Almería no hay " +
    "ninguna agua delimitada para black bass ni lucio, y Cuevas de Almanzora " +
    "está cerrado a la pesca por mejillón cebra salvo un tramo de unos 1.970 " +
    "metros en la zona oeste, solo desde la orilla.",
};
