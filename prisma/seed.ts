/**
 * Datos semilla de la app.
 *
 * Qué hay aquí y con qué fiabilidad:
 *
 *  - Estado legal de las especies y áreas delimitadas para especies exóticas
 *    invasoras: contrastado a julio de 2026. Aun así la app avisa en todas
 *    partes de que hay que verificarlo en el Portal de Caza y Pesca de la
 *    Junta de Andalucía antes de cada salida.
 *  - Coordenadas: aproximadas. Sitúan la lámina de agua o el centro del tramo,
 *    no el punto de aparcamiento.
 *  - Distancias y tiempos desde Dos Hermanas: estimados en coche.
 *  - Abundancias, probabilidades de captura y efectividad de aparejos:
 *    estimación de partida, NO un censo. Están para tener un punto de
 *    referencia el primer día y afinarlos con nuestras propias capturas.
 *
 * El seed es idempotente: se puede ejecutar tantas veces como haga falta.
 * Solo crea los usuarios si no existen (no pisa contraseñas ya cambiadas).
 */

import { randomBytes } from "node:crypto";
import { compare, hash } from "bcryptjs";
import {
  AVISO_FUERA_DE_AREA_DELIMITADA,
  TEXTO_AREAS_DELIMITADAS_EEI,
  URL_PORTAL_CAZA_Y_PESCA,
} from "../src/lib/avisos";
import { prisma } from "../src/lib/prisma";
import { ARTICULOS } from "./articulos";
import {
  AREAS_DELIMITADAS_EEI_ALMERIA,
  AREAS_DELIMITADAS_EEI_CORDOBA,
  AREAS_DELIMITADAS_EEI_GRANADA,
  AREAS_DELIMITADAS_EEI_HUELVA,
  AREAS_DELIMITADAS_EEI_JAEN,
  AREAS_DELIMITADAS_EEI_MALAGA,
  DESCRIPCIONES_ANDALUCIA,
  ESPECIES_POR_SITIO_ANDALUCIA,
  NOTAS_LEGALES_ALMERIA,
  NOTAS_LEGALES_CORDOBA,
  NOTAS_LEGALES_GRANADA,
  NOTAS_LEGALES_HUELVA,
  NOTAS_LEGALES_JAEN,
  NOTAS_LEGALES_MALAGA,
  SITIOS_ANDALUCIA,
} from "./andalucia";
import {
  AREAS_DELIMITADAS_EEI_CADIZ,
  CADIZ_AGUA_CLARA,
  CADIZ_AGUA_TURBIA,
  CADIZ_SPINNING,
  DESCRIPCION_CADIZ,
  ESPECIES_POR_SITIO_CADIZ,
  NOTAS_LEGALES_CADIZ,
  SITIOS_CADIZ,
} from "./cadiz";
import { distanciaKm, tiempoEnCocheAprox } from "../src/lib/ubicacion";

const PRIMAVERA_Y_OTONO = [3, 4, 5, 6, 9, 10, 11];
const TEMPORADA_LARGA = [3, 4, 5, 6, 7, 8, 9, 10];

// Corregido en diciembre de 2026: decía que aquí «SÍ se pueden pescar black
// bass, lucio, carpa común y trucha arcoíris», y en Sevilla el lucio no está
// delimitado en ninguna agua (Resolución de 19/12/2019, apartado tercero) ni
// hay cotos de trucha arcoíris (Anexo II de la Orden de 13/01/2023). Decir lo
// contrario mandaba devolver al agua un pez que la ley obliga a sacrificar.
const EN_AREA_DELIMITADA =
  "Está dentro del área delimitada para black bass: aquí se puede pescar y " +
  "devolver al agua. La carpa común, también: su área abarca las aguas de " +
  "Andalucía donde vive, salvo aguas trucheras y refugios de pesca. El lucio " +
  "no: en Sevilla no hay ninguna masa de agua delimitada para el lucio, así " +
  "que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris, " +
  "igual: solo se pesca en los cotos de trucha arcoíris de la orden, y en " +
  "Sevilla no hay ninguno. Aguas delimitadas para el black bass en Sevilla: " +
  TEXTO_AREAS_DELIMITADAS_EEI;

const AREAS_DELIMITADAS_EEI_SEVILLA =
  `Black bass: ${TEXTO_AREAS_DELIMITADAS_EEI} ` +
  "Lucio: NINGUNA masa de agua de Sevilla. Cualquier lucio capturado en la " +
  "provincia hay que sacarlo del agua y sacrificarlo. Carpa común: las masas y " +
  "cursos de agua continentales de Andalucía donde esté presente, siempre que " +
  "no sean aguas trucheras ni refugios de pesca. Trucha arcoíris: ninguna masa " +
  "de agua de Sevilla; los cotos de trucha arcoíris de la orden están en " +
  "Granada y Jaén. Fuera de esas zonas, los ejemplares capturados no se pueden " +
  "devolver al agua: hay que extraerlos y sacrificarlos en el momento. Según la " +
  "Resolución de 19 de diciembre de 2019 y la Orden de 13 de enero de 2023.";

// ---------------------------------------------------------------------------
// Provincias
// ---------------------------------------------------------------------------

/**
 * Las ocho provincias andaluzas. Solo Sevilla sale publicada: es la única con
 * los sitios cargados y la normativa contrastada.
 *
 * Para publicar otra hacen falta dos cosas, y en este orden:
 *   1. Sus sitios, con especies y aparejos, en el array SITIOS de abajo.
 *   2. Su lista de áreas delimitadas para especies exóticas invasoras, sacada
 *      de la orden de vedas vigente. Cambia de una provincia a otra, y de ella
 *      depende si un black bass se devuelve al agua o hay que sacrificarlo.
 *
 * Publicar una provincia a medias es peor que no publicarla: Google penaliza
 * las páginas sin contenido propio, y una normativa equivocada le puede costar
 * una multa a quien se fíe.
 */
type ProvinciaSeed = {
  slug: string;
  nombre: string;
  comunidad: string;
  latitud: number;
  longitud: number;
  publicada: boolean;
  descripcion?: string;
  areasDelimitadasEEI?: string;
  notasLegales?: string;
  urlOrdenDeVedas?: string;
};

const PROVINCIAS: ProvinciaSeed[] = [
  {
    slug: "sevilla",
    nombre: "Sevilla",
    comunidad: "Andalucía",
    latitud: 37.5,
    longitud: -5.8,
    publicada: true,
    descripcion:
      "La provincia de Sevilla tiene doce embalses y tres tramos de río " +
      "abiertos a la pesca, repartidos entre la Sierra Norte y la campiña. Los " +
      "de la sierra —El Pintado, José Torán, Huesna, Cala, Retortillo— llevan agua limpia y " +
      "fría, con mucho barbo y el mejor black bass de la provincia. Los de la " +
      "campiña —Torre del Águila, Puebla de Cazalla— son de riego, con el nivel " +
      "muy variable y carpa por todas partes. Y luego está el Guadaíra, a veinte " +
      "minutos de la capital, que es donde se va cuando no hay tiempo para más.",
    areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_SEVILLA,
    notasLegales:
      "Sevilla se rige por la orden de vedas de pesca continental de Andalucía. " +
      "Es obligatorio llevar licencia de pesca continental andaluza en vigor y " +
      "seguro de responsabilidad civil.",
    urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA,
  },
  // --- Cádiz va publicada con aviso; el resto, pendientes. ---
  //
  // Sitios y descripción sí llevan: lo que falta es el listado de áreas
  // delimitadas para especies exóticas invasoras de cada provincia, que sale
  // del boletín y no se deduce. Ver el comentario de cabecera de andalucia.ts.
  // Huelva, publicada con su listado comprobado. Es la primera provincia en
  // la que los seis embalses están DENTRO del área del black bass, así que
  // ninguno lleva el aviso de «este no». Con el lucio pasa lo contrario que en
  // las otras: no hay ni una sola masa de agua delimitada en toda la
  // provincia, así que ahí la respuesta no depende del embalse.
  { slug: "huelva", nombre: "Huelva", comunidad: "Andalucía", latitud: 37.6, longitud: -6.9, publicada: true, descripcion: DESCRIPCIONES_ANDALUCIA.huelva, areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_HUELVA, notasLegales: NOTAS_LEGALES_HUELVA, urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA },
  // Cádiz ya con su listado de áreas delimitadas, así que sin el aviso en
  // rojo. Ojo: allí la delimitación cambia según la especie —el black bass
  // tiene diez embalses y el lucio uno— y por eso el texto va por especie.
  { slug: "cadiz", nombre: "Cádiz", comunidad: "Andalucía", latitud: 36.5, longitud: -5.8, publicada: true, descripcion: DESCRIPCION_CADIZ, areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_CADIZ, notasLegales: NOTAS_LEGALES_CADIZ, urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA },
  // Málaga, Granada y Almería, publicadas en diciembre de 2026 con su listado
  // leído del BOJA (Resolución de 19/12/2019, Orden de 13/01/2023 y, para
  // Cuevas de Almanzora, Resolución de 6/04/2026). Ver andalucia.ts.
  { slug: "malaga", nombre: "Málaga", comunidad: "Andalucía", latitud: 36.8, longitud: -4.6, publicada: true, descripcion: DESCRIPCIONES_ANDALUCIA.malaga, areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_MALAGA, notasLegales: NOTAS_LEGALES_MALAGA, urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA },
  // Córdoba, publicada con su listado de áreas delimitadas ya comprobado.
  // Ojo con La Colada: no aparece en ninguna de las listas de la resolución,
  // así que allí la respuesta es la contraria y su ficha lo dice.
  { slug: "cordoba", nombre: "Córdoba", comunidad: "Andalucía", latitud: 38.0, longitud: -4.8, publicada: true, descripcion: DESCRIPCIONES_ANDALUCIA.cordoba, areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_CORDOBA, notasLegales: NOTAS_LEGALES_CORDOBA, urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA },
  // Jaén, publicada con su listado comprobado. Dos avisos que no tiene
  // ninguna otra: La Bolera y Quiebrajano no salen en ninguna lista del bass, y
  // la trucha arcoíris solo se pesca en los diez cotos del Anexo II de la orden
  // (uno de ellos, el propio embalse de La Bolera), no en la lista de 2019 de
  // aguas donde se soltó, que se lee al revés.
  { slug: "jaen", nombre: "Jaén", comunidad: "Andalucía", latitud: 38.0, longitud: -3.4, publicada: true, descripcion: DESCRIPCIONES_ANDALUCIA.jaen, areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_JAEN, notasLegales: NOTAS_LEGALES_JAEN, urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA },
  { slug: "granada", nombre: "Granada", comunidad: "Andalucía", latitud: 37.3, longitud: -3.4, publicada: true, descripcion: DESCRIPCIONES_ANDALUCIA.granada, areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_GRANADA, notasLegales: NOTAS_LEGALES_GRANADA, urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA },
  { slug: "almeria", nombre: "Almería", comunidad: "Andalucía", latitud: 37.2, longitud: -2.4, publicada: true, descripcion: DESCRIPCIONES_ANDALUCIA.almeria, areasDelimitadasEEI: AREAS_DELIMITADAS_EEI_ALMERIA, notasLegales: NOTAS_LEGALES_ALMERIA, urlOrdenDeVedas: URL_PORTAL_CAZA_Y_PESCA },
];

/**
 * Dos Hermanas, que es desde donde están medidas las distancias de referencia
 * de la guía. Para los sitios de las otras provincias no tiene sentido
 * teclearlas a mano una a una: se calculan desde aquí con el mismo estimador
 * que usa la web. Son orientativas, como todo lo que sale de esa cuenta.
 */
const DOS_HERMANAS = { latitud: 37.2827, longitud: -5.9219 };

// ---------------------------------------------------------------------------
// Sitios
// ---------------------------------------------------------------------------

type SitioSeed = {
  slug: string;
  /** Slug de la provincia a la que pertenece. */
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
  distanciaDesdeDosHermanasKm: number;
  tiempoCocheMin: number;
  esAreaDelimitadaEEI: boolean;
  /**
   * Si alguien ha buscado de verdad este sitio en el listado de la orden de
   * vedas. Obligatorio a propósito: sin él, un sitio nuevo entraría como
   * «fuera del área», que es la respuesta que manda sacrificar el pez.
   */
  eeiComprobado: boolean;
  notasLegales: string;
  avisosSanitarios: string;
  mejorEpoca: number[];
  urlNivelAgua: string | null;
};

const SITIOS: SitioSeed[] = [
  {
    slug: "torre-del-aguila",
    provincia: "sevilla",
    nombre: "Embalse de Torre del Águila",
    tipo: "embalse",
    municipio: "Utrera / El Palmar de Troya",
    latitud: 37.0736,
    longitud: -5.8747,
    descripcion:
      "El embalse grande más cercano al sur del área metropolitana de Sevilla " +
      "(Dos Hermanas, Utrera, Los Palacios), a unos 40 minutos en coche de la " +
      "capital, y por eso uno de los más visitados para una tarde de pesca. " +
      "Es un embalse de riego, así que el nivel del agua sube y baja " +
      "muchísimo a lo largo del año: en verano puede dejar al descubierto " +
      "orillas enteras y cambiar por completo los puestos. Hay black bass y " +
      "mucha carpa. Terreno abierto, sin apenas arbolado.",
    capacidadHm3: 72,
    accesoDescripcion:
      "Acceso libre desde la carretera de El Palmar de Troya. Pistas de tierra " +
      "hasta varias orillas; con el coche bajo, cuidado después de lluvias.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: true,
    distanciaDesdeDosHermanasKm: 40,
    tiempoCocheMin: 35,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: EN_AREA_DELIMITADA,
    avisosSanitarios:
      "Sin apenas sombra: gorra, crema y agua de sobra, sobre todo de mayo a " +
      "septiembre. En verano hay motos acuáticas y embarcaciones de recreo; " +
      "ojo al pescar desde orilla en las zonas de paso.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1002-torre-del-aguila.html",
  },
  {
    slug: "jose-toran",
    provincia: "sevilla",
    nombre: "Embalse José Torán",
    tipo: "embalse",
    municipio: "La Puebla de los Infantes",
    latitud: 37.7936,
    longitud: -5.4283,
    descripcion:
      "El mejor embalse de la provincia para black bass y escenario habitual de " +
      "las competiciones de la federación sevillana. Aguas limpias sobre el río " +
      "Retortillo, con mucha estructura sumergida: piedra, troncos y ramas " +
      "donde se esconde el bass. Merece el viaje.",
    capacidadHm3: 113,
    accesoDescripcion:
      "La presa está junto a la SE-6102, la carretera de Lora del Río a La " +
      "Puebla de los Infantes: queda a unos 11 km en línea recta de Lora del " +
      "Río, donde esa carretera enlaza con la A-431, y a unos 9 km de La Puebla " +
      "de los Infantes. Junto a la presa hay un aparcamiento asfaltado. Al resto " +
      "de la orilla se entra por pistas, y algunas bajadas son empinadas y de " +
      "piedra suelta." +
      " Carreteras comprobadas el 27/12/2026 en OpenStreetMap (©\u00a0colaboradores de OpenStreetMap).",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: true,
    distanciaDesdeDosHermanasKm: 110,
    tiempoCocheMin: 75,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " Al ser escenario de competición, comprueba el calendario federativo " +
      "antes de ir: puede haber jornadas con la orilla ocupada.",
    avisosSanitarios:
      "Bajadas a la orilla con pendiente y piedra suelta. Calzado con suela " +
      "agarrada.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1005-jose-toran.html",
  },
  {
    slug: "el-pintado",
    provincia: "sevilla",
    nombre: "Embalse de El Pintado",
    tipo: "embalse",
    municipio: "Cazalla de la Sierra",
    latitud: 37.9639,
    longitud: -5.9333,
    descripcion:
      "Dentro del Parque Natural Sierra Norte, sobre el río Viar. Unos 40 km de " +
      "perímetro, así que hay orilla para elegir y casi nunca está lleno de " +
      "gente. Predominan la carpa y el barbo; hay black bass, pero de tamaño " +
      "medio, no de récord. Buena infraestructura y entorno inmejorable.",
    capacidadHm3: 213,
    accesoDescripcion:
      "Desde Cazalla de la Sierra, por la SE-179 hacia el oeste: la carretera " +
      "pasa por la presa, junto al poblado de El Pintado. Allí hay aparcamiento " +
      "y un área de picnic. La parte sur del embalse se alcanza por la " +
      "carretera de La Ganchosa, y al resto del perímetro, por pistas." +
      " Carreteras comprobadas el 27/12/2026 en OpenStreetMap (©\u00a0colaboradores de OpenStreetMap).",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: true,
    distanciaDesdeDosHermanasKm: 120,
    tiempoCocheMin: 90,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " Está dentro del Parque Natural Sierra Norte de Sevilla: respeta la " +
      "normativa del parque, no se puede acampar ni hacer fuego fuera de las " +
      "zonas habilitadas.",
    avisosSanitarios:
      "Entorno de monte: en primavera y verano hay garrapatas y culebras. " +
      "Cobertura móvil irregular en buena parte del perímetro.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1004-el-pintado.html",
  },
  {
    slug: "la-minilla",
    provincia: "sevilla",
    nombre: "Embalse de La Minilla",
    tipo: "embalse",
    municipio: "El Ronquillo / Castilblanco de los Arroyos",
    latitud: 37.7167,
    longitud: -6.15,
    descripcion:
      "Embalse de abastecimiento sobre la Rivera de Huelva, con agua muy limpia. " +
      "Orillas de monte bajo y encinar. Buen sitio para carpa y barbo, con bass " +
      "en las entradas y en la estructura de piedra.",
    capacidadHm3: 58,
    accesoDescripcion:
      "Desde la A-433 (El Ronquillo) o desde Castilblanco. Pistas forestales " +
      "hasta las orillas; algunas con cadena o cortadas.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    distanciaDesdeDosHermanasKm: 70,
    tiempoCocheMin: 60,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " Es embalse de abastecimiento de agua potable: el baño y la navegación " +
      "están prohibidos y hay tramos de orilla vallados. Respeta las señales.",
    avisosSanitarios:
      "Al ser agua de abastecimiento, no dejes ni un resto de sedal, plomo ni " +
      "engodo. Terreno con monte bajo, atención a las garrapatas.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1000-la-minilla.html",
  },
  {
    slug: "cala",
    provincia: "sevilla",
    nombre: "Embalse de Cala",
    tipo: "embalse",
    municipio: "Sierra Norte (Real de la Jara / Santa Olalla del Cala)",
    latitud: 37.9333,
    longitud: -6.2333,
    descripcion:
      "Embalse de abastecimiento en el extremo noroeste de la provincia, sobre " +
      "la Rivera de Cala. Aguas limpias, entorno de dehesa. El más lejano de los " +
      "de abastecimiento, pero muy tranquilo.",
    capacidadHm3: 58,
    accesoDescripcion:
      "Desde la N-630 / A-66 por Santa Olalla del Cala o El Real de la Jara. " +
      "Últimos kilómetros por pista.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    distanciaDesdeDosHermanasKm: 105,
    tiempoCocheMin: 80,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " Embalse de abastecimiento: prohibido el baño y la navegación.",
    avisosSanitarios:
      "Zona de dehesa con ganado suelto: cierra las cancelas que abras. " +
      "Cobertura móvil pobre.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1006-cala.html",
  },
  {
    slug: "gergal",
    provincia: "sevilla",
    nombre: "Embalse del Gergal",
    tipo: "embalse",
    municipio: "Guillena",
    latitud: 37.6167,
    longitud: -6.1,
    descripcion:
      "El más cercano a Sevilla de los embalses de abastecimiento de la Rivera " +
      "de Huelva. Pequeño y muy accesible, buena opción para una mañana corta " +
      "sin hacer muchos kilómetros.",
    capacidadHm3: 35,
    accesoDescripcion:
      "Desde Guillena por la carretera de la Rivera de Huelva. Acceso rodado " +
      "cerca de la presa.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: false,
    distanciaDesdeDosHermanasKm: 55,
    tiempoCocheMin: 50,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " Embalse de abastecimiento: prohibido el baño y la navegación, y hay " +
      "zonas de protección junto a las instalaciones de captación.",
    avisosSanitarios: "Poca sombra en la orilla sur. Protección solar.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1001-el-gergal.html",
  },
  {
    slug: "huesna",
    provincia: "sevilla",
    nombre: "Embalse del Huesna",
    tipo: "embalse",
    municipio: "San Nicolás del Puerto",
    latitud: 37.95,
    longitud: -5.65,
    descripcion:
      "Embalse de abastecimiento en plena Sierra Norte, sobre el río Huéznar. " +
      "Aguas frías y limpias, con mucho barbo. Entorno de ribera con vegetación " +
      "espesa; la orilla no siempre es cómoda.",
    capacidadHm3: 135,
    accesoDescripcion:
      "Desde San Nicolás del Puerto o Constantina. Pistas hasta la presa y " +
      "algunas colas; el resto del vaso es de acceso complicado.",
    dificultadAcceso: "dificil",
    tieneSombra: true,
    navegable: false,
    distanciaDesdeDosHermanasKm: 110,
    tiempoCocheMin: 85,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " Embalse de abastecimiento: prohibido el baño y la navegación. Parte del " +
      "entorno está dentro del Parque Natural Sierra Norte.",
    avisosSanitarios:
      "Orillas con pendiente, vegetación densa y piedra resbaladiza. Cobertura " +
      "móvil muy mala: descarga las fichas antes de salir de casa.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1007-huesna.html",
  },
  {
    slug: "cazalla-de-la-sierra",
    provincia: "sevilla",
    nombre: "Embalse de Cazalla de la Sierra",
    tipo: "embalse",
    municipio: "Cazalla de la Sierra",
    latitud: 37.9333,
    longitud: -5.7667,
    descripcion:
      "Embalse pequeño junto a Cazalla. Poca lámina de agua, pero está en el " +
      "listado de áreas delimitadas y se llega rápido desde el pueblo. Sirve " +
      "para combinar con una visita a la sierra más que como destino de día " +
      "entero.",
    capacidadHm3: 1.7,
    accesoDescripcion:
      "A pocos kilómetros del casco de Cazalla de la Sierra por carretera " +
      "local. Orilla accesible a pie.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: false,
    distanciaDesdeDosHermanasKm: 100,
    tiempoCocheMin: 80,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: EN_AREA_DELIMITADA,
    avisosSanitarios:
      "Lámina pequeña: en veranos secos puede quedar en muy poca agua y con la " +
      "orilla embarrada.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "los-molinos",
    provincia: "sevilla",
    nombre: "Embalse de Los Molinos",
    tipo: "embalse",
    municipio: "Castilblanco de los Arroyos",
    latitud: 37.6833,
    longitud: -6.0333,
    descripcion:
      "Embalse pequeño junto a Castilblanco de los Arroyos. Está en el listado " +
      "de áreas delimitadas y queda razonablemente cerca. Buen sitio de " +
      "iniciación: orilla cómoda y sin mucha gente entre semana.",
    capacidadHm3: 2,
    accesoDescripcion:
      "Desde Castilblanco de los Arroyos por camino asfaltado. Se aparca cerca " +
      "de la orilla.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: false,
    distanciaDesdeDosHermanasKm: 65,
    tiempoCocheMin: 60,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: EN_AREA_DELIMITADA,
    avisosSanitarios: "Sin avisos específicos. Orilla con vegetación baja.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "puebla-de-cazalla",
    provincia: "sevilla",
    nombre: "Embalse de la Puebla de Cazalla",
    tipo: "embalse",
    municipio: "La Puebla de Cazalla",
    latitud: 37.1833,
    longitud: -5.3167,
    descripcion:
      "Sobre el río Corbones, en la campiña. Aguas más turbias y cálidas que " +
      "las de la sierra, con mucha carpa. Alternativa a Torre del Águila cuando " +
      "aquel está muy bajo o muy concurrido.",
    capacidadHm3: 72,
    accesoDescripcion:
      "Desde La Puebla de Cazalla por la carretera de la presa. Caminos de " +
      "tierra hasta varias orillas.",
    dificultadAcceso: "facil",
    tieneSombra: false,
    navegable: true,
    distanciaDesdeDosHermanasKm: 65,
    tiempoCocheMin: 50,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales: EN_AREA_DELIMITADA,
    avisosSanitarios:
      "Campiña abierta, sin sombra y con mucho calor de junio a septiembre. " +
      "En agua caliente y quieta pueden aparecer floraciones de algas: si el " +
      "agua está verde y con espuma, no toques el pescado ni metas las manos.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: "https://www.embalses.net/pantano-1003-la-puebla-de-cazalla.html",
  },
  {
    slug: "agrio",
    provincia: "sevilla",
    nombre: "Embalse del Agrio",
    tipo: "embalse",
    municipio: "Aznalcóllar",
    latitud: 37.5167,
    longitud: -6.2833,
    descripcion:
      "Embalse en la zona afectada por el vertido de la mina de Boliden de 1998. " +
      "Está en el listado de áreas delimitadas para invasoras, pero el problema " +
      "aquí no es legal sino sanitario. Solo captura y suelta.",
    capacidadHm3: 35,
    accesoDescripcion:
      "Desde Aznalcóllar, a unos 3 km en línea recta. El embalse queda entre " +
      "la SE-4401, hacia El Castillo de las Guardas, y la SE-538, hacia El " +
      "Álamo, que pasan a alrededor de 1 km del agua; cerca hay un mirador y " +
      "zonas de aparcamiento. Parte del entorno tiene accesos restringidos por " +
      "los trabajos de restauración minera: respeta vallados y cierres y no " +
      "entres en las instalaciones de la mina." +
      " Carreteras comprobadas el 27/12/2026 en OpenStreetMap (©\u00a0colaboradores de OpenStreetMap).",
    dificultadAcceso: "media",
    tieneSombra: false,
    navegable: false,
    distanciaDesdeDosHermanasKm: 60,
    tiempoCocheMin: 55,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " Comprueba antes de ir qué accesos están abiertos: hay zonas del entorno " +
      "minero con restricciones.",
    avisosSanitarios:
      "AVISO SANITARIO GRAVE. Zona del vertido minero de Boliden (Aznalcóllar, " +
      "1998). Se ha documentado drenaje de aguas ácidas de mina con metales " +
      "pesados en la cuenca del Agrio. NO CONSUMIR NADA de lo que se pesque " +
      "aquí, bajo ningún concepto, ni pescado ni cangrejo. Solo captura y " +
      "suelta. Evita el contacto prolongado con el agua y lávate las manos " +
      "antes de comer o beber.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
  {
    slug: "guadaira-oromana",
    provincia: "sevilla",
    nombre: "Río Guadaíra — Oromana",
    tipo: "rio",
    municipio: "Alcalá de Guadaíra",
    latitud: 37.3333,
    longitud: -5.85,
    descripcion:
      "El agua de pesca más cercana a Sevilla capital: unos veinte minutos en " +
      "coche hasta Alcalá de Guadaíra, y menos desde Dos Hermanas. Está dentro del " +
      "Monumento Natural Riberas del Guadaíra, un tramo de ribera precioso con " +
      "los molinos históricos. Ojo: no todo el tramo se puede pescar y NO está " +
      "en las áreas delimitadas para invasoras, así que el black bass y la carpa " +
      "tienen aquí un tratamiento distinto al de los embalses.",
    capacidadHm3: null,
    accesoDescripcion:
      "A pie desde Oromana o desde el parque de Riberas del Guadaíra en Alcalá " +
      "de Guadaíra. Sendas llanas junto al cauce, muy cómodas.",
    dificultadAcceso: "facil",
    tieneSombra: true,
    navegable: false,
    distanciaDesdeDosHermanasKm: 18,
    tiempoCocheMin: 20,
    esAreaDelimitadaEEI: false,
    eeiComprobado: true,
    notasLegales:
      "VERIFICAR CON EL AYUNTAMIENTO ANTES DE IR. La zona municipal habilitada " +
      "para la pesca es el tramo Molino de la Aceña – Molino del Realaje. " +
      "Oromana queda en zona restringida de protección del cauce, dentro del " +
      "Monumento Natural Riberas del Guadaíra. " +
      AVISO_FUERA_DE_AREA_DELIMITADA,
    avisosSanitarios:
      "El Guadaíra recibe vertidos urbanos y agrícolas aguas arriba y su " +
      "calidad del agua es variable. No es un tramo para llevarse pescado a " +
      "casa. Lávate las manos antes de comer.",
    mejorEpoca: [3, 4, 5, 10, 11],
    urlNivelAgua: null,
  },
  {
    slug: "guadalquivir-cantillana-alcala-del-rio",
    provincia: "sevilla",
    nombre: "Río Guadalquivir — de Cantillana a Alcalá del Río",
    tipo: "rio",
    municipio: "Cantillana / Villaverde del Río / Alcalá del Río",
    latitud: 37.5833,
    longitud: -5.9333,
    descripcion:
      "Tramo del Guadalquivir entre las presas de Cantillana y Alcalá del Río, " +
      "incluido en las áreas delimitadas para especies exóticas invasoras. Río " +
      "grande y ancho, con mucha vida: barbo, carpa, alburno y los grandes " +
      "depredadores invasores. Buen sitio para pesca de fondo.",
    capacidadHm3: null,
    accesoDescripcion:
      "Varios accesos desde Cantillana, Villaverde del Río y Alcalá del Río. " +
      "Caminos de servicio junto al río y algunos malecones.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: true,
    distanciaDesdeDosHermanasKm: 45,
    tiempoCocheMin: 40,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " El área delimitada es exactamente el tramo entre las presas de " +
      "Cantillana y Alcalá del Río: fuera de esas dos presas ya no aplica.",
    avisosSanitarios:
      "Río de gran caudal, con corriente y sueltas de las presas que pueden " +
      "subir el nivel de golpe. No te metas al agua y mantente en orillas " +
      "firmes. Calidad del agua variable por vertidos y agricultura.",
    mejorEpoca: TEMPORADA_LARGA,
    urlNivelAgua: null,
  },
  {
    slug: "viar-melonares-cantillana",
    provincia: "sevilla",
    nombre: "Río Viar — de Melonares a Cantillana",
    tipo: "rio",
    municipio: "Castilblanco de los Arroyos / Villaverde del Río / Cantillana",
    latitud: 37.75,
    longitud: -5.85,
    descripcion:
      "Tramo del Viar desde la presa de Melonares hasta su desembocadura en " +
      "Cantillana, dentro de las áreas delimitadas para invasoras. Río de " +
      "sierra que se va abriendo: pozas, tablas y correderas. Mucho barbo y " +
      "boga, y bass en las pozas más profundas.",
    capacidadHm3: null,
    accesoDescripcion:
      "Accesos desde Castilblanco de los Arroyos, Villaverde del Río y " +
      "Cantillana. Muchos tramos solo se alcanzan andando por la ribera.",
    dificultadAcceso: "media",
    tieneSombra: true,
    navegable: false,
    distanciaDesdeDosHermanasKm: 60,
    tiempoCocheMin: 50,
    esAreaDelimitadaEEI: true,
    eeiComprobado: true,
    notasLegales:
      EN_AREA_DELIMITADA +
      " El área delimitada llega desde la presa de Melonares hasta Cantillana: " +
      "aguas arriba de Melonares ya no aplica.",
    avisosSanitarios:
      "Sueltas desde la presa de Melonares: el nivel puede subir sin aviso. No " +
      "vadees. Buena parte de la ribera es finca privada, respeta los cierres.",
    mejorEpoca: PRIMAVERA_Y_OTONO,
    urlNivelAgua: null,
  },
];

/**
 * Los sitios de las otras siete provincias andaluzas. Llegan sin las
 * distancias desde Dos Hermanas, que se calculan aquí, y todos con
 * `eeiComprobado: false`: nadie ha mirado todavía si salen en el listado de
 * áreas delimitadas de su provincia.
 */
for (const s of [...SITIOS_CADIZ, ...SITIOS_ANDALUCIA]) {
  const km = Math.round(distanciaKm(DOS_HERMANAS, s) * 1.3);
  SITIOS.push({
    ...s,
    distanciaDesdeDosHermanasKm: km,
    tiempoCocheMin: tiempoEnCocheAprox(distanciaKm(DOS_HERMANAS, s)),
  });
}

// ---------------------------------------------------------------------------
// Especies
// ---------------------------------------------------------------------------

type EspecieSeed = {
  slug: string;
  nombreComun: string;
  nombreCientifico: string;
  esAutoctona: boolean;
  estadoLegal:
    | "pescable"
    | "devolucion_obligatoria"
    | "prohibida"
    | "invasora_area_delimitada"
    | "invasora_no_pescable";
  tallaMinimaCm: number | null;
  comestible: "si" | "no" | "desaconsejado";
  notasComestibilidad: string;
  notasLegales: string;
  descripcion: string;
  comoPescarla: string;
};

// Cada especie con su propia lista. Antes las cuatro compartían la del black
// bass de Sevilla, y eso decía que el lucio y la trucha arcoíris se podían
// devolver en aguas donde la ley obliga a sacrificarlos.
const SOLO_EN_AREA =
  "Especie exótica invasora catalogada. Solo se puede pescar dentro de sus " +
  "áreas delimitadas, que cambian de una provincia a otra. Fuera de ellas, si " +
  "se captura, hay obligación de sacrificarla y no devolverla al agua " +
  "(Orden de 13 de enero de 2023, artículo 8.6). ";

const NOTAS_LEGALES_BLACK_BASS =
  SOLO_EN_AREA +
  "Hay aguas delimitadas en Sevilla, Cádiz, Córdoba, Granada, Huelva, Jaén y " +
  "Málaga, según la Resolución de 19 de diciembre de 2019; en Almería, " +
  `ninguna. En Sevilla: ${TEXTO_AREAS_DELIMITADAS_EEI}`;

const NOTAS_LEGALES_CARPA =
  "Especie exótica invasora catalogada, pero con un área delimitada muy " +
  "amplia: la Resolución de 19 de diciembre de 2019 la extiende a todas las " +
  "aguas continentales de Andalucía donde vive, salvo los cursos altos y fríos " +
  "que no son aptos para ella. Según la Orden de 13 de enero de 2023 (artículo " +
  "8.5), se puede pescar en las aguas que no sean trucheras ni refugios de " +
  "pesca, salvo que otra norma lo limite; y en las aguas trucheras de los " +
  "embalses de Canales, Quéntar, Bermejales, Béznar, Tranco de Beas, Francisco " +
  "Abellán, La Bolera y San Clemente, también. Todas sus variedades, la royal " +
  "incluida. Solo se puede transportar muerta.";

const NOTAS_LEGALES_LUCIO =
  SOLO_EN_AREA +
  "Aguas delimitadas para el lucio en toda Andalucía (Resolución de 19 de " +
  "diciembre de 2019, apartado tercero): en Cádiz, el embalse de Zahara-El " +
  "Gastor; en Córdoba, Puente Nuevo, La Breña II y Guadalmellato, y San Rafael " +
  "de Navallana fuera de su refugio de pesca; en Granada, Cubillas; en Jaén, " +
  "Guadalmena, La Fernandina (Panzacola), Giribaile, Zocueca y Rumblar; en " +
  "Málaga, Conde de Guadalhorce, Guadalhorce-Guadalteba, La Viñuela y La " +
  "Concepción. En Sevilla, Huelva y Almería no hay NINGUNA: un lucio capturado " +
  "allí se sacrifica siempre.";

const NOTAS_LEGALES_TRUCHA_ARCOIRIS =
  "Especie exótica invasora catalogada. Solo se puede pescar en los cotos de " +
  "trucha arcoíris del Anexo II de la Orden de 13 de enero de 2023, todos en " +
  "Granada y Jaén, con el cupo y el periodo que fije cada coto. Todo ejemplar " +
  "capturado fuera de ellos hay que sacarlo del agua y sacrificarlo en el " +
  "momento (artículo 8.3).";

const ESPECIES: EspecieSeed[] = [
  {
    slug: "black-bass",
    nombreComun: "Black bass",
    nombreCientifico: "Micropterus salmoides",
    esAutoctona: false,
    estadoLegal: "invasora_area_delimitada",
    tallaMinimaCm: null,
    comestible: "si",
    notasComestibilidad:
      "La mejor carne de todas las que se pescan aquí: blanca, firme y con " +
      "pocas espinas. Si lo capturas en un sitio donde es legal quedárselo, es " +
      "el que mejor va a la sartén.",
    notasLegales:
      NOTAS_LEGALES_BLACK_BASS +
      " Es la especie estrella de los embalses sevillanos precisamente porque " +
      "casi todos están dentro del área delimitada.",
    descripcion:
      "Depredador de emboscada de origen norteamericano, verde oliva con una " +
      "banda oscura irregular en el costado y una boca enorme. Vive pegado a " +
      "la estructura: piedra, troncos, vegetación sumergida y cambios de " +
      "profundidad. Pelea fuerte y salta fuera del agua.",
    comoPescarla:
      "Spinning con vinilos y señuelos duros. En primavera y otoño, a poca " +
      "profundidad y pegado a la estructura. Amanecer y atardecer son las " +
      "mejores horas, y es cuando entran los señuelos de superficie. Con calor " +
      "y sol alto se va al fondo y hay que buscarlo con texas rig o vinilo a " +
      "cabeza plomada, muy despacio.",
  },
  {
    slug: "carpa-comun",
    nombreComun: "Carpa común",
    nombreCientifico: "Cyprinus carpio",
    esAutoctona: false,
    estadoLegal: "invasora_area_delimitada",
    tallaMinimaCm: null,
    comestible: "desaconsejado",
    notasComestibilidad:
      "Muy espinosa y con sabor a fango, sobre todo la pescada en agua caliente " +
      "y quieta, que es casi toda la de aquí en verano. Se puede comer, pero no " +
      "compensa el trabajo.",
    notasLegales: NOTAS_LEGALES_CARPA,
    descripcion:
      "El pez más abundante de la provincia. Robusta, de escamas grandes y con " +
      "dos pares de barbillones en la boca. Come del fondo, hozando en el " +
      "légamo. Aguanta agua caliente, turbia y de mala calidad mejor que " +
      "ninguna otra, por eso está en todas partes.",
    comoPescarla:
      "Pesca de fondo con montaje corredizo y maíz dulce, masilla o lombriz. " +
      "Cebar el agua está prohibido fuera de las competiciones oficiales (Orden de 13 de enero de 2023, artículo 9.4): todo el trabajo lo hace el cebo del anzuelo. Es la " +
      "captura más segura para no volver de vacío y la mejor para empezar.",
  },
  {
    slug: "lucio",
    nombreComun: "Lucio",
    nombreCientifico: "Esox lucius",
    esAutoctona: false,
    estadoLegal: "invasora_area_delimitada",
    tallaMinimaCm: null,
    comestible: "si",
    notasComestibilidad:
      "Carne blanca y sabrosa, pero muy espinosa: tiene espinas en Y difíciles " +
      "de quitar. Se aprovecha mejor en quenelles o picado que en filete.",
    notasLegales: NOTAS_LEGALES_LUCIO,
    descripcion:
      "Depredador alargado, verdoso con manchas claras, hocico de pato y una " +
      "dentadura impresionante. Caza al acecho entre la vegetación de las colas " +
      "y las zonas someras. Menos frecuente que el bass en Sevilla, pero cae.",
    comoPescarla:
      "Spinning con vinilos grandes y spinnerbait, cerca de la vegetación. " +
      "Usa siempre un bajo de acero o de fluorocarbono grueso: sus dientes " +
      "cortan el nailon normal en un segundo. Mucho cuidado al desanzuelar.",
  },
  {
    slug: "trucha-arcoiris",
    nombreComun: "Trucha arcoíris",
    nombreCientifico: "Oncorhynchus mykiss",
    esAutoctona: false,
    estadoLegal: "invasora_area_delimitada",
    tallaMinimaCm: null,
    comestible: "si",
    notasComestibilidad:
      "Buena carne, la de siempre. Poco frecuente en aguas libres de Sevilla: " +
      "los ejemplares que aparecen suelen venir de sueltas o escapes.",
    notasLegales: NOTAS_LEGALES_TRUCHA_ARCOIRIS,
    descripcion:
      "Trucha de origen norteamericano, con la banda rosada característica en " +
      "el costado y el cuerpo cubierto de puntos negros. Necesita agua fría y " +
      "bien oxigenada, así que en Sevilla es rara fuera de los tramos altos de " +
      "la sierra.",
    comoPescarla:
      "Cucharilla, pequeños señuelos y mosca en agua fría. No es una especie a " +
      "la que se pueda salir a buscar con expectativas en esta provincia.",
  },
  {
    slug: "barbo",
    nombreComun: "Barbo",
    nombreCientifico: "Luciobarbus sclateri",
    esAutoctona: true,
    estadoLegal: "devolucion_obligatoria",
    tallaMinimaCm: null,
    comestible: "no",
    notasComestibilidad:
      "SUS HUEVAS SON TÓXICAS. La ingesta de huevas de barbo produce un cuadro " +
      "digestivo agudo. Además su devolución es obligatoria, así que no debe " +
      "consumirse en ningún caso.",
    notasLegales:
      "Especie autóctona de la cuenca del Guadalquivir con devolución " +
      "obligatoria. Devuélvelo al agua con el menor daño posible: mójate las " +
      "manos antes de tocarlo, no lo dejes en la tierra ni en la piedra " +
      "caliente y sujétalo en el agua hasta que se vaya solo. Anzuelos sin " +
      "muerte o con la muerte aplastada facilitan mucho las cosas.",
    descripcion:
      "El gran pez autóctono de nuestros ríos. Cuerpo alargado y musculoso, " +
      "dorado oscuro, con cuatro barbillones y la boca ventral para comer del " +
      "fondo. Vive en corrientes y tablas de los ríos y en las colas de los " +
      "embalses. Pelea de forma tremenda, a tirones largos.",
    comoPescarla:
      "Pesca de fondo o feeder con lombriz, maíz o masilla en el anzuelo. " +
      "Cebar el agua está prohibido fuera de las competiciones oficiales (Orden de 13 de enero de 2023, artículo 9.4). Busca las tablas con algo de corriente y los " +
      "cambios de fondo. De las mejores peleas que vas a tener, y encima se " +
      "devuelve, así que no hay culpa.",
  },
  {
    slug: "boga-de-rio",
    nombreComun: "Boga de río",
    nombreCientifico: "Pseudochondrostoma willkommii",
    esAutoctona: true,
    estadoLegal: "devolucion_obligatoria",
    tallaMinimaCm: null,
    comestible: "no",
    notasComestibilidad:
      "No se consume. Su devolución al agua es obligatoria.",
    notasLegales:
      "Especie autóctona con devolución obligatoria. Manéjala con las manos " +
      "mojadas y devuélvela de inmediato: es un pez delicado que se estresa " +
      "rápido.",
    descripcion:
      "Ciprínido esbelto y plateado, de boca ínfera con el labio inferior " +
      "recto y córneo, que usa para raspar las algas de las piedras. Vive en " +
      "bancos en aguas corrientes y limpias. Muy sensible a la contaminación, " +
      "así que su presencia es buena señal.",
    comoPescarla:
      "Cae de forma incidental pescando barbo con cebos pequeños de fondo. No " +
      "se busca dirigidamente.",
  },
  {
    slug: "trucha-comun",
    nombreComun: "Trucha común",
    nombreCientifico: "Salmo trutta",
    esAutoctona: true,
    estadoLegal: "devolucion_obligatoria",
    tallaMinimaCm: null,
    comestible: "no",
    notasComestibilidad:
      "No se consume: su devolución al agua es obligatoria.",
    notasLegales:
      "Especie autóctona con devolución obligatoria. Las poblaciones del sur " +
      "peninsular están en retroceso. Devuélvela sin sacarla del agua si " +
      "puedes, y nunca con las manos secas.",
    descripcion:
      "La trucha de toda la vida: cuerpo fusiforme con puntos negros y rojos " +
      "rodeados de un halo claro. Necesita agua fría, limpia y bien oxigenada. " +
      "En Sevilla solo queda en cabeceras de la Sierra Norte, y es rara.",
    comoPescarla:
      "No es una especie a la que salir a buscar aquí. Si aparece pescando " +
      "otra cosa en un tramo alto de sierra, devuélvela de inmediato.",
  },
  {
    slug: "cacho",
    nombreComun: "Cacho",
    nombreCientifico: "Squalius pyrenaicus",
    esAutoctona: true,
    estadoLegal: "prohibida",
    tallaMinimaCm: null,
    comestible: "no",
    notasComestibilidad: "No se consume. Su pesca está prohibida.",
    notasLegales:
      "PESCA PROHIBIDA. Especie autóctona amenazada. Si cae por accidente, " +
      "devuélvela al agua de inmediato y con el mayor cuidado.",
    descripcion:
      "Ciprínido autóctono de tamaño medio, gris verdoso por el lomo y " +
      "plateado por los costados, con escamas grandes y bien marcadas. Vive en " +
      "pozas y remansos de los ríos de la sierra. Sus poblaciones están en " +
      "declive por la pérdida de hábitat y las especies invasoras.",
    comoPescarla:
      "No se pesca. Si pica con cebo pequeño mientras buscas barbo, suéltalo " +
      "sin sacarlo del agua.",
  },
  {
    slug: "tenca",
    nombreComun: "Tenca",
    nombreCientifico: "Tinca tinca",
    esAutoctona: true,
    estadoLegal: "prohibida",
    tallaMinimaCm: null,
    comestible: "no",
    notasComestibilidad: "No se consume. Su pesca está prohibida.",
    notasLegales:
      "PESCA PROHIBIDA. Devuélvela al agua de inmediato si cae por accidente.",
    descripcion:
      "Pez de fondo, verde oliva oscuro, casi bronce, de piel muy resbaladiza " +
      "por la capa de mucosidad y con la aleta caudal recta. Vive en aguas " +
      "quietas, someras y con mucha vegetación, y en fondos de fango.",
    comoPescarla:
      "No se pesca. Puede caer de forma incidental en pesca de fondo con maíz o " +
      "lombriz en zonas de vegetación.",
  },
  {
    slug: "anguila-europea",
    nombreComun: "Anguila europea",
    nombreCientifico: "Anguilla anguilla",
    esAutoctona: true,
    estadoLegal: "prohibida",
    tallaMinimaCm: null,
    comestible: "no",
    notasComestibilidad:
      "No se consume. Su pesca está prohibida y la especie está en peligro " +
      "crítico de extinción.",
    notasLegales:
      "PESCA PROHIBIDA. Especie en peligro crítico. Si se engancha, DEVUÉLVELA " +
      "SIN SACARLA DEL AGUA: corta el bajo de línea lo más cerca posible del " +
      "anzuelo y déjala marchar. Sacarla, manipularla y quitarle la mucosidad " +
      "de la piel le hace más daño que dejarle el anzuelo puesto.",
    descripcion:
      "Pez serpentiforme, de piel muy resbaladiza, sin aletas pélvicas. Hace " +
      "un ciclo vital extraordinario: nace en el mar de los Sargazos, cruza el " +
      "Atlántico, crece años en nuestros ríos y vuelve al Atlántico a " +
      "reproducirse. Las presas le cortan el paso, y por eso está como está.",
    comoPescarla:
      "No se pesca. Es una captura incidental en pesca nocturna de fondo con " +
      "lombriz en tramos bajos del río.",
  },
  {
    slug: "carpin",
    nombreComun: "Carpín",
    nombreCientifico: "Carassius auratus",
    esAutoctona: false,
    estadoLegal: "pescable",
    tallaMinimaCm: null,
    comestible: "desaconsejado",
    notasComestibilidad:
      "Muy espinoso, pequeño y con sabor a fango. Técnicamente comestible, en " +
      "la práctica no compensa.",
    notasLegales:
      "Especie exótica no catalogada como invasora: se puede pescar. Al no ser " +
      "autóctona, no hay obligación de devolverla, pero tampoco de sacrificarla.",
    descripcion:
      "Pariente pequeño de la carpa, sin barbillones y de color que va del " +
      "bronce al dorado. Es el pez rojo de acuario asilvestrado. Aguanta " +
      "condiciones malísimas de agua y se reproduce muy rápido, así que aparece " +
      "en aguas quietas y turbias por todas partes.",
    comoPescarla:
      "Cae solo pescando carpa a fondo con maíz o masilla, normalmente cuando " +
      "usas cebos y anzuelos pequeños.",
  },
  {
    slug: "alburno",
    nombreComun: "Alburno",
    nombreCientifico: "Alburnus alburnus",
    esAutoctona: false,
    estadoLegal: "invasora_no_pescable",
    tallaMinimaCm: null,
    comestible: "no",
    notasComestibilidad:
      "Demasiado pequeño y espinoso para tener interés gastronómico.",
    notasLegales:
      "Especie exótica invasora catalogada. No aparece en el listado de " +
      "especies que sí pueden pescarse en las áreas delimitadas de Sevilla " +
      "(black bass, lucio, carpa común y trucha arcoíris), así que no debe " +
      "buscarse dirigidamente y no debe devolverse al agua si se captura. " +
      "VERIFICA este punto en la orden de vedas vigente antes de salir.",
    descripcion:
      "Pececillo plateado y muy delgado, de 10 a 15 cm, que va en bandos " +
      "enormes cerca de la superficie. Introducido como cebo vivo, se ha " +
      "comido literalmente los ríos: compite con los alevines de las especies " +
      "autóctonas y ha desplazado a la boga y al cacho en tramos enteros.",
    comoPescarla:
      "No se busca. Se engancha solo, sin parar, cuando pescas barbo o " +
      "carpa a fondo: si notas picadas rapidísimas que no llegan a nada, son ellos.",
  },
  {
    slug: "lucioperca",
    nombreComun: "Lucioperca",
    nombreCientifico: "Sander lucioperca",
    esAutoctona: false,
    estadoLegal: "invasora_no_pescable",
    tallaMinimaCm: null,
    comestible: "desaconsejado",
    notasComestibilidad:
      "No procede planteárselo: no es una especie que se pueda pescar " +
      "dirigidamente en esta provincia.",
    notasLegales:
      "Especie exótica invasora catalogada NO incluida entre las pescables en " +
      "las áreas delimitadas de Sevilla. No se puede salir a buscarla. Si cae " +
      "por accidente, NO debe devolverse al agua.",
    descripcion:
      "Depredador de la familia de las percas, alargado, gris verdoso con " +
      "bandas verticales oscuras, dos aletas dorsales y unos ojos grandes y " +
      "opacos adaptados a cazar con poca luz. Caza al amanecer, al atardecer y " +
      "de noche, en fondos profundos.",
    comoPescarla:
      "No se pesca dirigidamente. Puede caer con vinilo a cabeza plomada cerca " +
      "del fondo cuando se busca black bass en el Guadalquivir.",
  },
  {
    slug: "siluro",
    nombreComun: "Siluro",
    nombreCientifico: "Silurus glanis",
    esAutoctona: false,
    estadoLegal: "invasora_no_pescable",
    tallaMinimaCm: null,
    comestible: "desaconsejado",
    notasComestibilidad:
      "No procede planteárselo: no es una especie que se pueda pescar " +
      "dirigidamente en esta provincia. Además acumula contaminantes por su " +
      "tamaño y su longevidad.",
    notasLegales:
      "Especie exótica invasora catalogada NO incluida entre las pescables en " +
      "las áreas delimitadas de Sevilla. No se puede salir a buscarlo. Si cae " +
      "por accidente, NO debe devolverse al agua.",
    descripcion:
      "El pez de agua dulce más grande de Europa: puede superar los dos metros. " +
      "Sin escamas, de piel oscura y viscosa, boca enorme y seis barbillones. " +
      "Come literalmente de todo, y donde se asienta arrasa con el resto de la " +
      "fauna del río.",
    comoPescarla:
      "No se pesca dirigidamente. Si engancha uno grande en pesca de fondo, no " +
      "fuerces el equipo: no merece la pena partir una caña por un pez que " +
      "además no puedes devolver.",
  },
  {
    slug: "cangrejo-rojo-americano",
    nombreComun: "Cangrejo rojo americano",
    nombreCientifico: "Procambarus clarkii",
    esAutoctona: false,
    estadoLegal: "invasora_no_pescable",
    tallaMinimaCm: null,
    comestible: "desaconsejado",
    notasComestibilidad:
      "No procede: su captura no está autorizada. Además acumula metales " +
      "pesados del sedimento, y en un sitio como el embalse del Agrio eso es un " +
      "problema serio.",
    notasLegales:
      "NO PESCABLE desde la Orden de 13 de enero de 2023. Su captura solo está " +
      "permitida a controladores autorizados en las Marismas del Guadalquivir. " +
      "OJO: hay muchísima información desactualizada en internet y en foros que " +
      "dice lo contrario, porque su captura SÍ estuvo autorizada en Torre del " +
      "Águila y José Torán hasta 2023. No te fíes de guías antiguas.",
    descripcion:
      "El cangrejo rojo de las marismas, introducido en los años setenta y hoy " +
      "presente en toda la cuenca. Rojo oscuro, con pinzas granulosas. Está " +
      "detrás de la desaparición del cangrejo de río autóctono, al que " +
      "transmite la afanomicosis, y remueve el fondo enturbiando el agua.",
    comoPescarla:
      "No se pesca. Si te roba el cebo de fondo una y otra vez, mueve el puesto " +
      "o sube el cebo del fondo.",
  },
];

// ---------------------------------------------------------------------------
// Técnicas
// ---------------------------------------------------------------------------

const TECNICAS = [
  {
    slug: "spinning",
    nombre: "spinning",
    descripcion:
      "Lanzar y recoger un señuelo artificial con caña ligera. Es pesca activa: " +
      "se anda la orilla buscando al pez en vez de esperarlo. La técnica para " +
      "black bass y lucio.",
  },
  {
    slug: "fondo",
    nombre: "fondo",
    descripcion:
      "Cebo natural posado en el fondo con un plomo, esperando la picada. La " +
      "más sencilla para empezar y la que mejor funciona con carpa y barbo. " +
      "Permite tener dos cañas puestas y estar tranquilo.",
  },
  {
    slug: "superficie",
    nombre: "superficie",
    descripcion:
      "Señuelos que trabajan sobre la lámina de agua: popper, paseante. Solo " +
      "funcionan al amanecer, al atardecer y con poca luz, pero la picada se ve " +
      "y es lo más espectacular que hay.",
  },
  {
    slug: "feeder",
    nombre: "feeder",
    descripcion:
      "Pesca de fondo con una caña de puntera sensible, pensada para marcar " +
      "picadas muy finas. Muy eficaz para barbo y carpa en río, y " +
      "bastante más fina que el fondo clásico. El cestillo no se carga de engodo: incorporarlo al agua para atraer a los peces está prohibido fuera de las competiciones oficiales (artículo 9.4).",
  },
];

// ---------------------------------------------------------------------------
// Aparejos
// ---------------------------------------------------------------------------

type AparejoSeed = {
  slug: string;
  nombre: string;
  tipo: "vinilo" | "senuelo_duro" | "cebo_natural" | "engodo" | "montaje";
  descripcion: string;
  precioAproxEur: number | null;
  /**
   * Cómo se monta, paso a paso. Es lo primero que se pregunta de un señuelo y
   * hasta ahora no estaba escrito en ninguna parte.
   */
  comoMontar?: string;
};

const APAREJOS: AparejoSeed[] = [
  // --- Vinilos ---
  {
    slug: "vinilo-shad-verde-sandia",
    nombre: "Vinilo shad 7-8 cm — verde sandía",
    tipo: "vinilo",
    descripcion:
      "El vinilo comodín. Imita a un pececillo y el color verde sandía funciona " +
      "en casi cualquier condición, sobre todo con agua clara y sol. Se monta a " +
      "cabeza plomada o en texas rig. Si solo puedes llevar uno, lleva este.",
    precioAproxEur: 5,
    comoMontar: `Se monta a cabeza plomada, que es la forma más simple y la que hay que aprender primero.

1. Elige el peso de la cabeza plomada por la profundidad: 5-7 g para menos de tres metros, 10-14 g si quieres bajar más o hay viento.
2. Apoya el vinilo al lado del anzuelo para ver por dónde tiene que salir la punta, y márcalo con la uña.
3. Clava la punta por el centro de la cabeza del vinilo y empuja recto, siguiendo la curva del anzuelo, hasta sacarla por donde marcaste.
4. **Que quede recto.** Un vinilo torcido gira sobre sí mismo al recoger, retuerce el hilo y no lo ataca nada. Míralo por arriba antes de tirar: si no está alineado, sácalo y móntalo otra vez.
5. Anúdalo directo al fluorocarbono. Si hay mucha estructura, un metro de bajo de 0,25-0,30.

**Cómo se trabaja**: lanza, deja que baje contando los segundos, y recoge despacio con tirones cortos parando de vez en cuando. La picada casi siempre llega en la parada.`,
  },
  {
    slug: "vinilo-shad-blanco",
    nombre: "Vinilo shad 7-8 cm — blanco",
    tipo: "vinilo",
    descripcion:
      "Para agua con algo de turbidez o días nublados. El blanco se ve desde " +
      "lejos e imita bien al alburno, que es de lo que come el bass aquí.",
    precioAproxEur: 5,
    comoMontar: `Igual que el verde sandía: cabeza plomada, punta saliendo por el centro y el vinilo recto.

La diferencia está en cuándo usarlo, no en cómo montarlo. Con agua turbia o cielo cubierto, el blanco se ve desde más lejos.

Un truco que funciona aquí: con agua sucia, sube el peso de la cabeza y recoge más despacio. Lo que no se ve, se busca por vibración.`,
  },
  {
    slug: "vinilo-shad-chartreuse",
    nombre: "Vinilo shad 7-8 cm — chartreuse",
    tipo: "vinilo",
    descripcion:
      "Amarillo verdoso fluorescente. Para agua turbia, después de lluvias o " +
      "en embalses de campiña. Cuando el agua está sucia, este color es de los " +
      "pocos que se ven.",
    precioAproxEur: 5,
    comoMontar: `Mismo montaje a cabeza plomada.

El chartreuse es el color de agua muy turbia, de las horas de poca luz y de después de una lluvia. Es el que se ve cuando ya no se ve nada.

Si en un embalse tienes que elegir entre este y el verde sandía, mira el agua: si al meter la mano hasta el codo no la ves, chartreuse.`,
  },
  {
    slug: "vinilo-senko-negro",
    nombre: "Vinilo gusano / senko 9-10 cm — negro",
    tipo: "vinilo",
    descripcion:
      "Gusano de caída lenta. No hay que animarlo casi nada: se lanza, se deja " +
      "caer y el propio vinilo se contonea. El negro recorta muy bien contra la " +
      "luz. Mano de santo cuando el bass no quiere nada.",
    precioAproxEur: 6,
    comoMontar: `Mismo montaje wacky que el de purpurina, y también funciona en texas rig cuando hay mucha estructura.

El negro es para agua muy sucia y para las últimas horas del día: no se ve por su color, se ve por la silueta contra la luz de arriba. Por eso es el que mejor va a última hora.`,
  },
  {
    slug: "vinilo-senko-sandia-purpurina",
    nombre: "Vinilo gusano / senko 9-10 cm — sandía con purpurina",
    tipo: "vinilo",
    descripcion:
      "El mismo gusano, en el color más natural del catálogo. La purpurina " +
      "manda destellos discretos. Para agua clara y peces desconfiados, montado " +
      "en texas rig y trabajado muy despacio.",
    precioAproxEur: 6,
    comoMontar: `Este NO va a cabeza plomada. Va en **wacky** o en **texas rig**, y el wacky es el que engancha más peces y el más fácil de montar.

**Wacky, que es la forma más tonta y la que mejor funciona:**

1. Clava el anzuelo —uno de wacky o un circular del 1/0— justo por la mitad del vinilo, atravesándolo de lado a lado.
2. Ya está. No hay plomo.
3. Para que no se rompa a la segunda picada, pon una gomita de wacky por el centro y clava el anzuelo bajo la goma en vez de en el vinilo.

**Cómo se trabaja**: lánzalo y no hagas nada. Déjalo caer solo, moviéndose de lado a lado. La mayoría de las picadas llegan en esa caída, así que no pierdas de vista el hilo: si se va de lado o se para antes de tiempo, clava.

Es aburridísimo de pescar y es de lo que más bass da en agua clara.`,
  },
  // --- Señuelos duros ---
  {
    slug: "popper-superficie",
    nombre: "Popper de superficie 6-7 cm",
    tipo: "senuelo_duro",
    descripcion:
      "Señuelo de superficie con la boca cóncava: al tirar de él hace un 'plop' " +
      "y salpica. Se trabaja a tirones cortos con pausas largas. Al amanecer, " +
      "sobre vegetación o piedra, es lo más divertido que se puede hacer con " +
      "una caña.",
    precioAproxEur: 9,
    comoMontar: `Sin montaje, pero con dos detalles que cambian todo.

1. **Nudo de bucle**, para que el popper pueda levantar la cabeza. Con nudo apretado no suena.
2. Bajo de fluorocarbono corto o directo a trenzado. Aquí no hace falta que sea invisible: el pez ataca la silueta contra el cielo.

**Cómo se trabaja**: lanza, espera a que se queden los círculos, y da un tirón seco y corto de puntera. Pausa larga. Otro tirón. La pausa es lo importante y es lo que casi nadie aguanta.

**Y lo más difícil**: cuando ataque, no claves. Espera a notar el peso del pez en la caña. Clavar al ver la explosión es la forma más segura de sacarle el señuelo de la boca.

Amanecer y atardecer. A mediodía no.`,
  },
  {
    slug: "paseante-superficie",
    nombre: "Paseante (walker) de superficie 6-7 cm",
    tipo: "senuelo_duro",
    descripcion:
      "Señuelo de superficie sin labio que zigzaguea de lado a lado al " +
      "recogerlo a tirones rítmicos. Cubre más agua que el popper y es mejor " +
      "para buscar peces activos en zonas amplias y con algo de rizo.",
    precioAproxEur: 10,
    comoMontar: `Sin montaje: nudo de bucle y a trabajarlo con la puntera.

**El «walk the dog»**, que es de lo que va este señuelo:

1. Punta de la caña hacia abajo, apuntando al agua.
2. Tirones cortos y rítmicos de puntera, dejando el hilo un poco flojo entre uno y otro.
3. El señuelo va zigzagueando de lado a lado.

Lo que lo estropea es el hilo tenso: si tiras con el hilo tirante, el paseante va recto en vez de zigzaguear. **La flojedad es lo que hace el movimiento.**

Aguanta más viento y más ola que el popper, y cubre más agua. Si tienes que elegir uno de superficie para un embalse grande, este.`,
  },
  {
    slug: "crankbait-pequeno",
    nombre: "Crankbait pequeño",
    tipo: "senuelo_duro",
    descripcion:
      "Señuelo con labio que se hunde al recogerlo y vibra mucho. Sirve para " +
      "peinar rápido una orilla y localizar peces. Va bien rozando la piedra: " +
      "los golpes contra el fondo provocan picadas.",
    precioAproxEur: 8,
    comoMontar: `No hay montaje: viene armado de fábrica. Lo que sí hay que hacer bien es el nudo.

1. **Nudo de bucle** (rapala o similar), no un nudo apretado al anillo. El crankbait necesita moverse libre; con un nudo apretado pierde acción.
2. Si lleva anilla, mejor todavía: anuda a la anilla y deja el señuelo suelto.
3. Comprueba los anzuelos triples antes de guardar. Un triple abierto o romo pierde peces.

**Cómo se trabaja**: recogida continua, sin tirones. Cada modelo baja a una profundidad y ahí está la gracia: elige uno que toque el fondo o roce la piedra. **El golpe contra el fondo es lo que provoca la picada**, no el señuelo en sí. Si no notas que toca nada, estás pescando en el vacío.`,
  },
  {
    slug: "spinnerbait-blanco",
    nombre: "Spinnerbait blanco",
    tipo: "senuelo_duro",
    descripcion:
      "Alambre en V con palas giratorias y una falda de silicona. Casi no se " +
      "engancha, así que se puede pasar por encima de ramas y vegetación donde " +
      "no entra otra cosa. Muy bueno con agua turbia y para lucio.",
    precioAproxEur: 8,
    comoMontar: `Viene montado. Lo único que hay que revisar es que la pala gire libre y que el brazo no se haya doblado: un spinnerbait con el brazo torcido nada de lado y no lo ataca nada. Se endereza con los dedos.

**Cómo se trabaja**: recogida continua. Tiene que notarse la vibración de la pala en la mano; si no la notas, o va demasiado rápido o demasiado despacio.

Es el señuelo de **pasar por encima de la porquería**: hierba, ramas, madera sumergida. El brazo protege el anzuelo, así que puedes meterlo donde un crankbait se quedaría enganchado a la primera. Y ahí es donde está el pez.

Días grises, agua con algo de color y viento: sus tres condiciones.`,
  },
  // --- Montajes ---
  {
    slug: "texas-rig",
    nombre: "Texas rig (plomo bala + anzuelo offset)",
    tipo: "montaje",
    descripcion:
      "Plomo de bala corredizo sobre la línea y anzuelo offset con la punta " +
      "escondida dentro del vinilo. Al quedar la punta oculta, pasa por ramas y " +
      "vegetación sin engancharse. El montaje básico para pescar bass en la " +
      "estructura.",
    precioAproxEur: 4,
    comoMontar: `El montaje antienganche. Con esto se pesca donde no se puede pescar de otra forma.

1. Pasa el hilo por el **plomo bala**, con la punta mirando hacia la caña.
2. Detrás del plomo, una perla de plástico si quieres oír el golpeteo. Opcional.
3. Anuda un **anzuelo offset** del 2/0 al 4/0 según el tamaño del vinilo.
4. Clava la punta del anzuelo en la cabeza del vinilo, un centímetro, y sácala.
5. Gira el anzuelo 180° y mete la parte curva dentro de la cabeza del vinilo.
6. Clava la punta en el lomo y **déjala justo debajo de la piel, sin sacarla**. Eso es lo que lo hace antienganche.
7. Estíralo: tiene que quedar recto.

**Cómo se trabaja**: lánzalo a la estructura, deja que baje, y arrástralo por el fondo con tirones cortos, parando. Cuando notes que se ha metido entre ramas, no tires fuerte: afloja y sacúdelo.

Si el plomo va suelto, el vinilo cae más despacio y más natural. Si lo fijas con un tope de goma, el conjunto entra mejor en la vegetación espesa. Las dos cosas valen y no es lo mismo.`,
  },
  {
    slug: "cabeza-plomada",
    nombre: "Cabeza plomada (jig head)",
    tipo: "montaje",
    descripcion:
      "Anzuelo con el plomo fundido en la cabeza, para ensartar el vinilo. " +
      "Sencillo, barato y directo. Cambiando el peso se controla a qué " +
      "profundidad trabaja: ligera para agua somera, pesada para el fondo en " +
      "verano.",
    precioAproxEur: 3,
    comoMontar: `Es el montaje más simple que existe y el primero que hay que dominar.

1. Elige el peso por la profundidad y el viento: 5 g para poco fondo, 10-14 g para bajar o con viento.
2. Clava la punta por el centro de la cabeza del vinilo.
3. Empuja recto siguiendo la curva del anzuelo y saca la punta por el lomo del vinilo.
4. **Comprueba que está recto** mirándolo desde arriba. Torcido, gira y retuerce el hilo.
5. Anuda directo al bajo.

Ventaja: baja rápido, se nota el fondo y se lanza lejos. Inconveniente: el anzuelo va al aire, así que en madera o en piedra se engancha. Para eso está el texas.`,
  },
  {
    slug: "montaje-fondo-corredizo",
    nombre: "Montaje de fondo corredizo",
    tipo: "montaje",
    descripcion:
      "Plomo de oliva corredizo, perla de goma para proteger el nudo, " +
      "emerillón, bajo de fluorocarbono de 40-60 cm y anzuelo. Al ser corredizo, " +
      "el pez se lleva el cebo sin notar el peso del plomo. El montaje de toda " +
      "la vida para carpa y barbo.",
    precioAproxEur: 4,
    comoMontar: `El montaje de la carpa y el barbo, y el que hay que saber si vas a pescar a fondo.

1. Pasa el hilo por el **plomo corredizo** —una oliva de 20-40 g—.
2. Detrás, una perla de goma para que el plomo no golpee el nudo.
3. Anuda un **emerillón**, que hace de tope.
4. Al emerillón, un bajo de 30-50 cm más fino que la línea madre, con el anzuelo.

Que el plomo corra es lo importante: cuando el pez coge el cebo y se va, **arrastra el hilo sin notar el peso**. Con el plomo fijo lo suelta antes de que te enteres.

Que el bajo sea más fino tampoco es capricho: si te enganchas, rompe por ahí y pierdes el anzuelo en vez de todo el montaje con el plomo dentro del agua.

**Cómo se trabaja**: lanza, deja el hilo semitenso y espera. Con avisador o con la puntera de la caña marcando. La picada de la carpa a fondo no es sutil.`,
  },
  // --- Cebos naturales ---
  {
    slug: "maiz-dulce",
    nombre: "Maíz dulce",
    tipo: "cebo_natural",
    descripcion:
      "Una lata de maíz del supermercado. Barato, visible, dulce y aguanta bien " +
      "en el anzuelo. El cebo número uno para carpa, y también entra el barbo. " +
      "Dos o tres granos en el anzuelo. No se echa al agua para cebar: está prohibido fuera de las competiciones oficiales (artículo 9.4).",
    precioAproxEur: 1,
    comoMontar: `Del bote a la orilla, sin más preparación.

1. Dos o tres granos en el anzuelo, del 8 al 12, atravesados por la parte dura.
2. Deja la punta del anzuelo asomando. Escondida en el maíz no clava.
3. No tires maíz al agua para cebar el puesto: el artículo 9.4 lo prohíbe fuera de las competiciones oficiales. Todo el trabajo lo hace el cebo del anzuelo.

Con carpas grandes, el **pelo** es mejor: el maíz va colgando de un hilillo detrás del anzuelo, no clavado en él. El pez se lo lleva a la boca sin notar el metal y se clava solo.

Barato, limpio y de lo que más pesca. Si empiezas, empieza por aquí.`,
  },
  {
    slug: "lombriz-de-tierra",
    nombre: "Lombriz de tierra",
    tipo: "cebo_natural",
    descripcion:
      "El cebo universal: se mueve, huele y se lo come todo el mundo. " +
      "Imbatible para barbo. Se puede coger del propio jardín o comprar en la " +
      "tienda. Guárdala en tierra húmeda y a la sombra.",
    precioAproxEur: 3,
    comoMontar: `El cebo universal, y el que casi nadie monta bien.

1. Anzuelo del 6 al 10.
2. **No la ensartes entera y estirada.** Clávala una o dos veces por el centro y deja los dos extremos sueltos y moviéndose.
3. Eso es lo que la hace pescar: el movimiento.

Si te roban el cebo sin picar, casi siempre es cangrejo rojo. Sube el anzuelo de tamaño, sepárate del fango o cámbiate a maíz.

Cae de todo: barbo, carpa, carpín, y algún bass despistado.`,
  },
  {
    slug: "masilla-pan-matalahuva",
    nombre: "Masilla de pan con matalahúva",
    tipo: "cebo_natural",
    descripcion:
      "Miga de pan amasada con unas gotas de agua y matalahúva (anís) hasta " +
      "hacer una pasta. Cebo clásico andaluz para carpa y barbo. Se hace en " +
      "casa por céntimos y el olor a anís llega lejos en el agua.",
    precioAproxEur: 1,
    comoMontar: `Se hace en casa en cinco minutos y no cuesta nada.

1. Miga de pan del día anterior, sin corteza.
2. Unas gotas de agua y amasa hasta que quede una bola pegajosa que no se te quede en los dedos.
3. Una cucharadita de matalahúva (anís en grano) molida, y amasa otra vez.
4. Guárdala en una bolsa cerrada para que no se seque.

**Para montarla**: una bola del tamaño de una avellana apretada alrededor del anzuelo, tapándolo entero. Se deshace sola en el agua y va soltando olor.

Aguanta poco en el agua, así que hay que recebar a menudo. A cambio, en aguas donde todo el mundo pesca con maíz, esto es algo distinto.`,
  },
  {
    slug: "pan",
    nombre: "Pan",
    tipo: "cebo_natural",
    descripcion:
      "Miga o corteza directamente en el anzuelo. La corteza flota, así que " +
      "sirve para pescar carpas en superficie en verano, que es una pesca muy " +
      "visual. Lo más barato que existe.",
    precioAproxEur: 1,
    comoMontar: `El más barato de todos y el que mejor va en verano.

**En superficie**: un trozo de miga apretado en el anzuelo, sin plomo, y déjalo flotando. Sin tirar pan al agua para atraerlas: cebar está prohibido fuera de las competiciones oficiales (artículo 9.4). Ver a la carpa subir a por él es de lo mejor que hay.

**A fondo**: la corteza clavada en el anzuelo flota, así que con un montaje de fondo el cebo queda levantado unos centímetros sobre el fango. Eso es exactamente lo que quieres cuando el fondo es blando.

Se deshace enseguida: recambia a menudo y no lances con fuerza o se te va el cebo por el camino.`,
  },
  // --- Engodos ---
  {
    slug: "engodo-de-barbo",
    nombre: "Engodo de barbo",
    tipo: "engodo",
    descripcion:
      "Mezcla comercial de harinas y semillas específica para barbo. Se amasa " +
      "con agua del propio río hasta que se puedan hacer bolas que aguanten el " +
      "lance y se deshagan en el fondo. Es engodo: echarlo al agua está prohibido " +
      "fuera de las competiciones oficiales (artículo 9.4).",
    precioAproxEur: 5,
    comoMontar: `Mezcla seca que se moja en la orilla, no antes.

1. Echa el engodo seco en un barreño.
2. Añade agua **poco a poco**, amasando con la mano. Nunca al revés.
3. Tiene que quedar en el punto de que una bola apretada aguante en la mano y se deshaga al llegar al fondo. Si se deshace en el aire, falta agua; si se queda como plastilina, te has pasado.
4. Déjalo reposar diez minutos y vuelve a amasar.

**Cómo se usa**: en Andalucía no se usa fuera de las competiciones oficiales. El artículo 9.4 prohíbe cebar las aguas y arrojar cualquier producto para atraer a los peces. Si compites en una prueba oficial, manda lo que digan sus bases.

En río o con corriente, hazlo más compacto o se te va aguas abajo antes de tocar el fondo.`,
  },
  {
    slug: "pellets-halibut",
    nombre: "Pellets de halibut 4-6 mm",
    tipo: "engodo",
    descripcion:
      "Pellets muy grasos y olorosos que se disuelven despacio. Muy buenos " +
      "para carpa grande y barbo. Se pueden usar también como cebo con banda " +
      "de goma.",
    precioAproxEur: 6,
    comoMontar: `Pellet grande para barbo grande, y para que el cangrejo rojo no te lo desmonte.

1. Los pellets no se clavan: van al **pelo**, colgando detrás del anzuelo.
2. Pasa un stop de goma por el pelo y el pellet perforado detrás. Si no viene perforado, se taladra o se sujeta con una banda elástica.
3. Anzuelo del 8 al 12, corto y fuerte.

**Cómo se usa**: solo en el anzuelo, montados en pelo. No eches pellets sueltos alrededor: eso es cebar el agua, y el artículo 9.4 lo prohíbe fuera de las competiciones oficiales. En el anzuelo aguantan mucho más que la masilla y el cangrejo tiene más difícil llevárselos.

Es el cebo de El Pintado y del Huesna, donde el barbo va grande.`,
  },
  {
    slug: "canamo-tostado",
    nombre: "Cáñamo tostado",
    tipo: "engodo",
    descripcion:
      "Semilla pequeña, tostada y cocida, con un olor que vuelve loca a la " +
      "carpa. Mantiene al pez hozando en el puesto mucho rato porque los granos " +
      "son diminutos y no lo sacian. Es engodo, no cebo de anzuelo: echarlo al agua está prohibido fuera de las competiciones oficiales (artículo 9.4).",
    precioAproxEur: 4,
    comoMontar: `Engodo, no cebo: no va al anzuelo, va al agua, y por eso en Andalucía solo se permite en competiciones oficiales (artículo 9.4).

1. Pon el cáñamo en remojo 12-24 horas.
2. Hiérvelo 20-30 minutos, hasta que los granos se abran y se vea el germen blanco.
3. Déjalo enfriar en su agua, que también huele.

**Cómo se usa**: en Andalucía no se echa al agua fuera de las competiciones oficiales, porque el artículo 9.4 prohíbe cebar las aguas antes o durante la pesca. Fuera de competición, pesca con el cebo en el anzuelo: maíz o masilla.

Fuera de competición, el cebo del anzuelo es el que hace todo el trabajo.`,
  },
];

// ---------------------------------------------------------------------------
// Relaciones sitio <-> especie
// ---------------------------------------------------------------------------

type Prob = "alta" | "media" | "baja";
type FilaSitioEspecie = [
  especieSlug: string,
  abundancia: number,
  probabilidad: Prob,
  mejorTecnica: string,
  notas: string,
];

const ESPECIES_POR_SITIO: Record<string, FilaSitioEspecie[]> = {
  "torre-del-aguila": [
    ["carpa-comun", 5, "alta", "fondo", "Por todas partes. Es la captura segura del sitio."],
    ["black-bass", 4, "alta", "spinning", "Busca los restos de vegetación y los cambios de nivel que deja el riego."],
    ["cangrejo-rojo-americano", 5, "alta", "", "No pescable desde 2023, aunque muchas guías antiguas digan lo contrario. Te robará el cebo sin parar."],
    ["alburno", 3, "media", "", "Bandos grandes cerca de superficie. Se enganchan solos al pescar a fondo."],
    ["carpin", 3, "media", "fondo", "Cae con cebo y anzuelo pequeños mientras buscas carpa."],
    ["barbo", 2, "baja", "fondo", "Menos que en río. Devolución obligatoria."],
    ["lucio", 2, "baja", "spinning", "Poco frecuente, pero está. Bajo de acero por si acaso."],
  ],
  "jose-toran": [
    ["black-bass", 5, "alta", "spinning", "El mejor sitio de la provincia para bass. Piedra, troncos y ramas: ahí está."],
    ["carpa-comun", 4, "alta", "fondo", "Abundante en las colas y en las zonas de menos profundidad."],
    ["barbo", 3, "media", "feeder", "En la entrada del Retortillo. Devolución obligatoria."],
    ["alburno", 3, "media", "", "Es la comida del bass: si ves bandos saltando, hay depredador debajo."],
  ],
  "el-pintado": [
    ["carpa-comun", 5, "alta", "fondo", "Dominante junto con el barbo."],
    ["barbo", 5, "alta", "feeder", "Muy abundante. La mejor pesca del embalse. Devolución obligatoria."],
    ["black-bass", 3, "media", "spinning", "Los hay, pero de tamaño medio. No vengas buscando el récord."],
    ["boga-de-rio", 3, "media", "", "En las colas del Viar, con agua limpia. Devolución obligatoria."],
  ],
  "la-minilla": [
    ["carpa-comun", 4, "alta", "fondo", "Bien repartida por todo el vaso."],
    ["barbo", 3, "media", "feeder", "En las colas de la Rivera de Huelva. Devolución obligatoria."],
    ["black-bass", 3, "media", "spinning", "Agua muy clara: vinilos naturales y bajos finos de fluorocarbono."],
  ],
  cala: [
    ["carpa-comun", 4, "alta", "fondo", "La captura habitual."],
    ["barbo", 3, "media", "feeder", "En la entrada de la rivera. Devolución obligatoria."],
    ["black-bass", 3, "media", "spinning", "Agua limpia y poca presión de pesca."],
  ],
  gergal: [
    ["carpa-comun", 4, "alta", "fondo", "Muy accesible desde la orilla."],
    ["black-bass", 3, "media", "spinning", "En la estructura de piedra cerca de la presa."],
    ["barbo", 3, "media", "feeder", "Devolución obligatoria."],
  ],
  huesna: [
    ["barbo", 4, "alta", "feeder", "Agua fría y limpia, buenos ejemplares. Devolución obligatoria."],
    ["boga-de-rio", 3, "media", "", "Indicador de que el agua está bien. Devolución obligatoria."],
    ["carpa-comun", 3, "media", "fondo", "Menos que en los embalses de campiña."],
    ["black-bass", 3, "media", "spinning", "En las zonas de menos profundidad y en las colas."],
  ],
  "cazalla-de-la-sierra": [
    ["carpa-comun", 3, "media", "fondo", "Lo más probable en una lámina tan pequeña."],
    ["black-bass", 2, "baja", "spinning", "Poca agua y poca población."],
    ["barbo", 2, "baja", "fondo", "Devolución obligatoria."],
  ],
  "los-molinos": [
    ["carpa-comun", 3, "media", "fondo", "Buen sitio para una tarde tranquila."],
    ["black-bass", 3, "media", "spinning", "Embalse pequeño: se peina entero en una mañana."],
    ["barbo", 2, "baja", "fondo", "Devolución obligatoria."],
  ],
  "puebla-de-cazalla": [
    ["carpa-comun", 4, "alta", "fondo", "Agua turbia y cálida del Corbones: su hábitat ideal."],
    ["black-bass", 3, "media", "spinning", "Vinilos chartreuse o blancos por la turbidez."],
    ["barbo", 3, "media", "feeder", "En la cola del Corbones. Devolución obligatoria."],
    ["alburno", 3, "media", "", "Bandos numerosos."],
  ],
  agrio: [
    ["black-bass", 3, "media", "spinning", "SOLO CAPTURA Y SUELTA. No consumir nada de este embalse."],
    ["carpa-comun", 3, "media", "fondo", "SOLO CAPTURA Y SUELTA. Zona del vertido minero de Boliden."],
    ["cangrejo-rojo-americano", 4, "alta", "", "No pescable. Y aquí, además, acumula metales pesados del sedimento."],
  ],
  "guadaira-oromana": [
    ["carpa-comun", 4, "alta", "fondo", "Lo más abundante del tramo. La carpa sí tiene área en casi toda Andalucía; respeta la zona municipal habilitada."],
    ["cangrejo-rojo-americano", 5, "alta", "", "Por todas partes. No pescable."],
    ["barbo", 3, "media", "feeder", "En las tablas con corriente junto a los molinos. Devolución obligatoria."],
    ["carpin", 3, "media", "fondo", "Frecuente en los remansos."],
    ["black-bass", 2, "baja", "spinning", "FUERA DE ÁREA DELIMITADA: si lo capturas aquí, no puedes devolverlo al agua."],
    ["anguila-europea", 1, "baja", "", "Rara, pero el Guadaíra es tramo bajo. Pesca prohibida: devolver sin sacarla del agua."],
  ],
  "guadalquivir-cantillana-alcala-del-rio": [
    ["barbo", 4, "alta", "feeder", "Ejemplares grandes en las tablas. Devolución obligatoria."],
    ["carpa-comun", 4, "alta", "fondo", "Abundante en los remansos y junto a los malecones."],
    ["alburno", 4, "alta", "", "Bandos enormes. Han desplazado a la boga en buena parte del tramo."],
    ["black-bass", 3, "media", "spinning", "En las orillas con estructura y en las contras de corriente."],
    ["siluro", 3, "media", "", "Presente en las zonas profundas. No pescable dirigidamente: si cae, no devolver."],
    ["lucioperca", 2, "baja", "", "Al amanecer y al atardecer, cerca del fondo. No pescable dirigidamente."],
    ["boga-de-rio", 2, "baja", "", "En retroceso frente al alburno. Devolución obligatoria."],
    ["anguila-europea", 1, "baja", "", "Tramo bajo del río. Pesca prohibida: devolver sin sacarla del agua."],
  ],
  "viar-melonares-cantillana": [
    ["barbo", 4, "alta", "feeder", "El pez del tramo. Busca las tablas por debajo de las correderas. Devolución obligatoria."],
    ["boga-de-rio", 3, "media", "", "Bandos en las zonas de agua limpia y corriente. Devolución obligatoria."],
    ["black-bass", 3, "media", "spinning", "En las pozas más profundas y remansadas."],
    ["carpa-comun", 3, "media", "fondo", "En los tramos bajos, más cerca de Cantillana."],
  ],
};

// ---------------------------------------------------------------------------
// Relaciones aparejo <-> especie
// ---------------------------------------------------------------------------

type FilaAparejoEspecie = [
  aparejoSlug: string,
  especieSlug: string,
  efectividad: number,
  notas: string,
];

const APAREJO_ESPECIE: FilaAparejoEspecie[] = [
  // Black bass
  ["vinilo-shad-verde-sandia", "black-bass", 5, "El comodín. Agua clara y sol."],
  ["vinilo-shad-blanco", "black-bass", 4, "Días nublados o agua con algo de turbidez."],
  ["vinilo-shad-chartreuse", "black-bass", 3, "Solo cuando el agua está sucia de verdad."],
  ["vinilo-senko-negro", "black-bass", 5, "Para peces apáticos: caída lenta y mucha paciencia."],
  ["vinilo-senko-sandia-purpurina", "black-bass", 5, "Agua clara y peces desconfiados, en texas rig."],
  ["popper-superficie", "black-bass", 4, "Solo al amanecer y al atardecer, pero cuando entra, entra fuerte."],
  ["paseante-superficie", "black-bass", 4, "Para cubrir mucha agua con poca luz."],
  ["crankbait-pequeno", "black-bass", 3, "Para localizar peces rápido peinando la orilla."],
  ["spinnerbait-blanco", "black-bass", 4, "Entre ramas y vegetación, donde no entra otra cosa."],
  ["texas-rig", "black-bass", 5, "El montaje básico para pescarlo en la estructura."],
  ["cabeza-plomada", "black-bass", 4, "Para trabajar el vinilo cerca del fondo en verano."],
  // Lucio
  ["spinnerbait-blanco", "lucio", 5, "Su señuelo. Siempre con bajo de acero o fluorocarbono grueso."],
  ["vinilo-shad-blanco", "lucio", 4, "Vinilos grandes cerca de la vegetación."],
  ["vinilo-shad-chartreuse", "lucio", 3, "Con agua turbia."],
  ["cabeza-plomada", "lucio", 4, "Montaje sencillo para vinilos grandes."],
  ["paseante-superficie", "lucio", 3, "Sobre praderas de vegetación sumergida."],
  // Trucha arcoíris
  ["crankbait-pequeno", "trucha-arcoiris", 3, "En agua fría y corriente."],
  ["vinilo-shad-verde-sandia", "trucha-arcoiris", 2, "Poco habitual en esta provincia."],
  // Carpa
  ["maiz-dulce", "carpa-comun", 5, "El cebo por excelencia. Dos o tres granos en el anzuelo."],
  ["masilla-pan-matalahuva", "carpa-comun", 5, "Clásico andaluz. El anís llega muy lejos en el agua."],
  ["pan", "carpa-comun", 4, "Corteza flotante para pescarlas en superficie en verano."],
  ["lombriz-de-tierra", "carpa-comun", 3, "Funciona, aunque atrae más a otras especies."],
  ["montaje-fondo-corredizo", "carpa-comun", 5, "El montaje de toda la vida para carpa."],
  ["canamo-tostado", "carpa-comun", 5, "Las mantiene hozando en el puesto sin saciarlas."],
  ["pellets-halibut", "carpa-comun", 4, "Para carpa grande, montado en pelo en el anzuelo."],
  ["engodo-de-barbo", "carpa-comun", 3, "Sirve también para carpa, aunque no sea lo suyo."],
  // Barbo
  ["lombriz-de-tierra", "barbo", 5, "El mejor cebo para barbo, sin discusión."],
  ["maiz-dulce", "barbo", 4, "Muy visible en el fondo y aguanta el lance."],
  ["masilla-pan-matalahuva", "barbo", 4, "Bien prensada en el anzuelo para que aguante la corriente."],
  ["engodo-de-barbo", "barbo", 5, "Solo en competiciones oficiales: fuera de ellas, cebar el agua está prohibido (artículo 9.4)."],
  ["pellets-halibut", "barbo", 4, "Como cebo de anzuelo, en pelo. No se echan sueltos al agua (artículo 9.4)."],
  ["canamo-tostado", "barbo", 4, "Es engodo: solo en competiciones oficiales (artículo 9.4)."],
  ["montaje-fondo-corredizo", "barbo", 5, "Para que se lleve el cebo sin notar el plomo."],
  ["pan", "barbo", 2, "Se deshace rápido con corriente."],
  // Boga
  ["masilla-pan-matalahuva", "boga-de-rio", 3, "Cebo pequeño. Cae de forma incidental."],
  ["maiz-dulce", "boga-de-rio", 2, "Un solo grano y anzuelo pequeño."],
  // Carpín
  ["maiz-dulce", "carpin", 4, "Con anzuelo pequeño."],
  ["masilla-pan-matalahuva", "carpin", 4, "Bolitas diminutas."],
  ["pan", "carpin", 3, "Miga en el anzuelo."],
  ["lombriz-de-tierra", "carpin", 3, "Trozos pequeños de lombriz."],
];

// ---------------------------------------------------------------------------
// Relaciones aparejo <-> sitio
// ---------------------------------------------------------------------------

const SITIOS_SPINNING = [
  "torre-del-aguila",
  "jose-toran",
  "el-pintado",
  "la-minilla",
  "cala",
  "gergal",
  "huesna",
  "los-molinos",
  "puebla-de-cazalla",
  "agrio",
  "guadalquivir-cantillana-alcala-del-rio",
  "viar-melonares-cantillana",
  // Cádiz, que ya está trabajada al nivel de Sevilla.
  ...CADIZ_SPINNING,
];

const SITIOS_FONDO = SITIOS.map((s) => s.slug);

const SITIOS_AGUA_CLARA = ["jose-toran", "la-minilla", "cala", "huesna", "el-pintado", ...CADIZ_AGUA_CLARA];
const SITIOS_AGUA_TURBIA = [
  "torre-del-aguila",
  "puebla-de-cazalla",
  "guadalquivir-cantillana-alcala-del-rio",
  "guadaira-oromana",
  ...CADIZ_AGUA_TURBIA,
];
const SITIOS_CON_CORRIENTE = [
  "guadalquivir-cantillana-alcala-del-rio",
  "viar-melonares-cantillana",
  "guadaira-oromana",
];

type FilaAparejoSitio = [aparejoSlug: string, sitioSlug: string, recomendado: boolean, notas: string];

const APAREJO_SITIO: FilaAparejoSitio[] = [
  ...SITIOS_SPINNING.flatMap((sitio): FilaAparejoSitio[] => [
    ["vinilo-shad-verde-sandia", sitio, true, "Vinilo de partida para el bass de este sitio."],
    ["texas-rig", sitio, true, "Para pescar entre la estructura sin engancharse."],
    ["cabeza-plomada", sitio, true, "Para trabajar el vinilo cerca del fondo."],
  ]),
  ...SITIOS_FONDO.flatMap((sitio): FilaAparejoSitio[] => [
    ["montaje-fondo-corredizo", sitio, true, "El montaje base para carpa y barbo aquí."],
    ["maiz-dulce", sitio, true, "Cebo seguro para no volver de vacío."],
    ["lombriz-de-tierra", sitio, true, "Universal: entra todo."],
    ["masilla-pan-matalahuva", sitio, true, "Se prepara en casa por céntimos."],
  ]),
  ...SITIOS_AGUA_CLARA.flatMap((sitio): FilaAparejoSitio[] => [
    ["vinilo-senko-sandia-purpurina", sitio, true, "Agua clara: colores naturales y trabajo lento."],
    ["popper-superficie", sitio, true, "Al amanecer, sobre la piedra y la vegetación."],
    ["paseante-superficie", sitio, true, "Para peinar mucha agua con poca luz."],
  ]),
  ...SITIOS_AGUA_TURBIA.flatMap((sitio): FilaAparejoSitio[] => [
    ["vinilo-shad-chartreuse", sitio, true, "Agua con turbidez: hace falta color que se vea."],
    ["spinnerbait-blanco", sitio, true, "Vibración y destello para que lo localicen sin verlo."],
  ]),
  ...SITIOS_CON_CORRIENTE.flatMap((sitio): FilaAparejoSitio[] => [
    ["engodo-de-barbo", sitio, false, "Solo en competiciones oficiales: fuera de ellas, cebar el agua está prohibido (artículo 9.4)."],
    ["pellets-halibut", sitio, true, "Aguantan la corriente sin deshacerse enseguida."],
    ["canamo-tostado", sitio, false, "Es engodo: solo en competiciones oficiales (artículo 9.4)."],
  ]),
  ["vinilo-senko-negro", "jose-toran", true, "Para los días en que el bass no quiere nada."],
  ["vinilo-shad-blanco", "guadalquivir-cantillana-alcala-del-rio", true, "Imita al alburno, que es lo que comen aquí."],
  ["crankbait-pequeno", "jose-toran", true, "Para localizar peces rápido en un embalse tan grande."],
  ["canamo-tostado", "el-pintado", false, "Es engodo: solo en competiciones oficiales (artículo 9.4)."],
  ["engodo-de-barbo", "el-pintado", true, "El embalse de barbo por excelencia de la provincia."],
  ["pellets-halibut", "huesna", true, "Barbos grandes: pellet grande."],
];

// ---------------------------------------------------------------------------
// Usuarios
// ---------------------------------------------------------------------------

// Las dos cuentas iniciales, para tener con qué entrar en una instalación
// nueva. Se crean como usuarios normales, no como administradores: el rol se
// da a mano con `npm run admin` y a una cuenta de verdad.
const USUARIOS = [
  { nombre: "José", email: "jose@pesca.local", rol: "usuario" },
  { nombre: "Pareja", email: "pareja@pesca.local", rol: "usuario" },
];

/**
 * La contraseña que llevaban escrita estas dos cuentas.
 *
 * Estaba aquí y en el README, en un repositorio que se puede leer, y encima el
 * seed les devolvía el rol de administrador en cada arranque. Es decir: quien
 * pasara por el repositorio podía entrar en producción con permiso para
 * escribir en el blog, publicar provincias y borrar capturas ajenas, y
 * quitarles el rol a mano no habría servido de nada porque el siguiente
 * reinicio se lo devolvía.
 *
 * Se queda escrita a propósito, pero solo para reconocerla: abajo, si alguna
 * cuenta sigue teniéndola, se le cambia por una aleatoria.
 */
const PASSWORD_PUBLICADA = "pesca2026";

/** Contraseña de las cuentas nuevas. Sin `SEED_PASSWORD`, una que no sabe nadie. */
const PASSWORD_INICIAL = process.env.SEED_PASSWORD ?? randomBytes(32).toString("hex");

// ---------------------------------------------------------------------------
// Capturas de ejemplo
// ---------------------------------------------------------------------------

/**
 * Capturas de muestra para que el diario y el ranking no se vean vacíos el día
 * que alguien entra por primera vez.
 *
 * Van marcadas como ejemplo en la base de datos y en toda la interfaz: no se
 * hacen pasar por reales. Eso importa por dos razones. La primera es legal —
 * inventar actividad de usuarios para captar registros es publicidad engañosa,
 * y más con anuncios en la web—. La segunda es que la guía dice que las
 * abundancias se irán corrigiendo con lo que se pesque de verdad; si estas
 * capturas contaran para eso, la corrección se haría con datos falsos.
 *
 * Los pesos son verosímiles para cada especie en la provincia, no récords.
 * Desaparecen todas con SEMBRAR_DEMO=no.
 */
const CUENTA_DEMO = {
  nombre: "Mapa de Pesca",
  email: "ejemplo@mapadepesca.es",
  rol: "usuario",
};

/** [especie, sitio, díasAtrás, hora, gramos, cm, técnica, liberado, notas] */
const CAPTURAS_DEMO: [
  string, string, number, string, number, number | null, string | null, boolean, string,
][] = [
  ["black-bass", "jose-toran", 3, "08:20", 2450, 51, "spinning", true, "A vinilo sobre la piedra, primera hora."],
  ["black-bass", "torre-del-aguila", 9, "19:40", 1180, 41, "superficie", true, "Popper al atardecer, en la cola."],
  ["black-bass", "el-pintado", 16, "07:50", 1750, 46, "spinning", true, "Entre los troncos de la orilla norte."],
  ["carpa-comun", "torre-del-aguila", 1, "10:15", 5300, 68, "fondo", true, "Maíz a fondo, media hora de pelea."],
  ["carpa-comun", "guadaira-oromana", 6, "09:00", 2900, 55, "fondo", true, "Masilla de pan, a veinte metros."],
  ["carpa-comun", "puebla-de-cazalla", 12, "11:30", 4100, 62, "fondo", true, ""],
  ["barbo", "huesna", 4, "08:45", 1650, 48, "feeder", true, "Devuelto al agua, como manda la norma."],
  ["barbo", "guadalquivir-cantillana-alcala-del-rio", 11, "17:20", 2200, 54, "feeder", true, "En la corriente, con lombriz."],
  ["barbo", "viar-melonares-cantillana", 20, "18:00", 980, 39, "feeder", true, ""],
  ["carpin", "guadaira-oromana", 2, "16:40", 420, 24, "fondo", true, "Pequeño pero da guerra."],
  ["boga-de-rio", "viar-melonares-cantillana", 8, "09:30", 310, 26, "feeder", true, "Devolución obligatoria."],
  ["lucio", "torre-del-aguila", 14, "07:30", 3200, 74, "spinning", true, "En el área delimitada, comprobado antes."],
  ["carpa-comun", "gergal", 18, "12:10", 3600, 59, "fondo", true, ""],
  ["black-bass", "la-minilla", 22, "08:10", 890, 36, "spinning", true, "Día flojo, solo picó este."],
];

async function sembrarDemo(
  sitios: Map<string, string>,
  especies: Map<string, string>,
  tecnicas: Map<string, string>,
) {
  const activo = (process.env.SEMBRAR_DEMO ?? "si") === "si";

  // Se borran siempre antes de volver a crearlas: así el seed es idempotente y
  // apagar SEMBRAR_DEMO las quita de verdad, sin dejar restos.
  const borradas = await prisma.captura.deleteMany({ where: { esEjemplo: true } });
  if (borradas.count > 0) console.log(`  ${borradas.count} capturas de ejemplo retiradas`);

  if (!activo) {
    await prisma.usuario.deleteMany({ where: { email: CUENTA_DEMO.email } });
    console.log("  SEMBRAR_DEMO=no: sin capturas de ejemplo");
    return;
  }

  // La cuenta de ejemplo no tiene contraseña utilizable: no es de nadie y no se
  // puede entrar con ella. Solo existe para firmar estas capturas.
  const passwordHash = await hash(randomBytes(32).toString("hex"), 12);
  const usuario = await prisma.usuario.upsert({
    where: { email: CUENTA_DEMO.email },
    create: { ...CUENTA_DEMO, passwordHash },
    update: { nombre: CUENTA_DEMO.nombre },
  });

  const hoy = new Date();
  let creadas = 0;
  let orden = 0;
  for (const [esp, sit, dias, hora, gramos, cm, tec, liberado, notas] of CAPTURAS_DEMO) {
    orden++;
    const especieId = especies.get(esp);
    const sitioId = sitios.get(sit);
    if (!especieId || !sitioId) continue;

    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() - dias);
    fecha.setHours(12, 0, 0, 0);

    await prisma.captura.create({
      data: {
        // Id fijo: antes salía un cuid nuevo en cada despliegue (se borran y se
        // vuelven a crear), y las URLs /capturas/<id> que ya habían visto los
        // rastreadores pasaban a dar 404 en cada arranque.
        id: `ejemplo-${String(orden).padStart(2, "0")}-${esp}-${sit}`,
        usuarioId: usuario.id,
        sitioId,
        especieId,
        fecha,
        hora,
        pesoGramos: gramos,
        longitudCm: cm,
        tecnicaId: tec ? (tecnicas.get(tec) ?? null) : null,
        liberado,
        notas,
        esEjemplo: true,
      },
    });
    creadas++;
  }
  console.log(`  ${creadas} capturas de ejemplo`);
}

// ---------------------------------------------------------------------------
// Ejecución
// ---------------------------------------------------------------------------

async function main() {
  console.log("Sembrando datos...\n");

  // --- Usuarios ------------------------------------------------------------
  //
  // Ni la contraseña ni el rol de una cuenta que ya existe se tocan: pueden
  // haberse cambiado a conciencia, y el seed corre en cada arranque. La única
  // excepción es la contraseña que estuvo publicada, que se retira.
  const passwordHash = await hash(PASSWORD_INICIAL, 12);
  const creados: string[] = [];
  for (const u of USUARIOS) {
    const existente = await prisma.usuario.findUnique({ where: { email: u.email } });
    if (existente) {
      if (await compare(PASSWORD_PUBLICADA, existente.passwordHash)) {
        await prisma.usuario.update({
          where: { id: existente.id },
          data: { passwordHash: await hash(randomBytes(32).toString("hex"), 12) },
        });
        console.log(
          `  ATENCIÓN: ${u.email} tenía la contraseña que estaba escrita en el` +
            "\n  repositorio. Se le ha puesto una aleatoria, así que ya no se puede" +
            "\n  entrar con ella. Para tener acceso a /admin: regístrate en /registro" +
            "\n  con tu correo y ejecuta «npm run admin -- tu@correo.com».",
        );
        continue;
      }
      console.log(`  usuario ${u.email} ya existe, no se toca`);
      continue;
    }
    await prisma.usuario.create({ data: { ...u, passwordHash } });
    creados.push(u.email);
    console.log(`  usuario ${u.email} creado`);
  }

  // La contraseña solo se enseña si se acaba de crear alguna cuenta con ella y
  // además es la aleatoria, en cuyo caso no hay otra forma de saberla. Si viene
  // de SEED_PASSWORD no se imprime: quien la puso ya la sabe, y esto acaba en
  // el registro del contenedor en cada arranque.
  if (creados.length > 0 && !process.env.SEED_PASSWORD) {
    console.log(`  contraseña de ${creados.join(" y ")}: ${PASSWORD_INICIAL}`);
  }

  // --- Provincias ----------------------------------------------------------
  for (const p of PROVINCIAS) {
    const data = {
      nombre: p.nombre,
      comunidad: p.comunidad,
      latitud: p.latitud,
      longitud: p.longitud,
      publicada: p.publicada,
      descripcion: p.descripcion ?? "",
      areasDelimitadasEEI: p.areasDelimitadasEEI ?? "",
      notasLegales: p.notasLegales ?? "",
      urlOrdenDeVedas: p.urlOrdenDeVedas ?? null,
    };
    await prisma.provincia.upsert({
      where: { slug: p.slug },
      create: { slug: p.slug, ...data },
      update: data,
    });
  }
  const nPublicadas = PROVINCIAS.filter((p) => p.publicada).length;
  console.log(
    `  ${PROVINCIAS.length} provincias, ${nPublicadas} publicada${nPublicadas === 1 ? "" : "s"}`,
  );

  const provincias = new Map(
    (await prisma.provincia.findMany({ select: { id: true, slug: true } })).map(
      (p) => [p.slug, p.id],
    ),
  );

  // --- Sitios --------------------------------------------------------------
  //
  // La capacidad tiene dos orígenes y hay que decidir cuál manda. Aquí está
  // escrita a mano; el boletín hidrológico trae la oficial y `npm run niveles`
  // la guarda junto al volumen de esa semana. Como este seed se ejecuta en
  // cada arranque, si volviera a pisarla la ficha diría «40 de 113 hm³» al
  // lado de un «40 %» que se calculó sobre 101: dos números que no cuadran
  // entre sí, en el mismo renglón.
  //
  // Manda el boletín. El valor de aquí es la estimación de partida, y sirve
  // mientras ese embalse no haya emparejado —que es justo lo que dice tener
  // `nombreEnBoletin`—.
  const conBoletin = new Set(
    (
      await prisma.sitio.findMany({
        where: { NOT: { nombreEnBoletin: null } },
        select: { slug: true },
      })
    ).map((s) => s.slug),
  );

  for (const s of SITIOS) {
    const { mejorEpoca, provincia, ...resto } = s;
    const provinciaId = provincias.get(provincia);
    if (!provinciaId) throw new Error(`No existe la provincia "${provincia}"`);

    const data = {
      ...resto,
      provinciaId,
      mejorEpoca: JSON.stringify(mejorEpoca),
    };

    const sinCapacidad = { ...data };
    delete (sinCapacidad as { capacidadHm3?: unknown }).capacidadHm3;

    await prisma.sitio.upsert({
      where: { slug: s.slug },
      create: data,
      update: conBoletin.has(s.slug) ? sinCapacidad : data,
    });
  }
  console.log(`  ${SITIOS.length} sitios`);

  // --- Especies ------------------------------------------------------------
  for (const e of ESPECIES) {
    await prisma.especie.upsert({
      where: { slug: e.slug },
      create: e,
      update: e,
    });
  }
  console.log(`  ${ESPECIES.length} especies`);

  // --- Técnicas ------------------------------------------------------------
  for (const t of TECNICAS) {
    await prisma.tecnica.upsert({ where: { slug: t.slug }, create: t, update: t });
  }
  console.log(`  ${TECNICAS.length} técnicas`);

  // --- Aparejos ------------------------------------------------------------
  for (const a of APAREJOS) {
    // La foto no se toca: se sube a mano desde /admin y el seed corre en cada
    // arranque. Si `a` la incluyera, cada reinicio la borraría.
    const datos = { ...a, comoMontar: a.comoMontar ?? "" };
    await prisma.aparejo.upsert({ where: { slug: a.slug }, create: datos, update: datos });
  }
  console.log(`  ${APAREJOS.length} aparejos`);

  // --- Índices por slug para resolver relaciones ---------------------------
  const sitios = new Map(
    (await prisma.sitio.findMany({ select: { id: true, slug: true } })).map((s) => [s.slug, s.id]),
  );
  const especies = new Map(
    (await prisma.especie.findMany({ select: { id: true, slug: true } })).map((e) => [e.slug, e.id]),
  );
  const aparejos = new Map(
    (await prisma.aparejo.findMany({ select: { id: true, slug: true } })).map((a) => [a.slug, a.id]),
  );
  const tecnicas = new Map(
    (await prisma.tecnica.findMany({ select: { id: true, slug: true } })).map((x) => [x.slug, x.id]),
  );

  const exigir = (mapa: Map<string, string>, slug: string, que: string) => {
    const id = mapa.get(slug);
    if (!id) throw new Error(`No existe ${que} con slug "${slug}"`);
    return id;
  };

  // --- Sitio <-> Especie ---------------------------------------------------
  // Las de Sevilla salen de pescar allí; las de las otras provincias son la
  // composición típica de embalse andaluz como punto de partida, y la web lo
  // dice en cada ficha. Se afinan solas con las capturas que se registren.
  let nSitioEspecie = 0;
  const TODAS_ESPECIES_POR_SITIO = {
    ...ESPECIES_POR_SITIO_ANDALUCIA,
    ...ESPECIES_POR_SITIO_CADIZ,
    ...ESPECIES_POR_SITIO,
  };
  for (const [sitioSlug, filas] of Object.entries(TODAS_ESPECIES_POR_SITIO)) {
    const sitioId = exigir(sitios, sitioSlug, "sitio");
    for (const [especieSlug, abundancia, probabilidadCaptura, mejorTecnica, notas] of filas) {
      const especieId = exigir(especies, especieSlug, "especie");
      const data = { abundancia, probabilidadCaptura, mejorTecnica, notas };
      await prisma.sitioEspecie.upsert({
        where: { sitioId_especieId: { sitioId, especieId } },
        create: { sitioId, especieId, ...data },
        update: data,
      });
      nSitioEspecie++;
    }
  }
  console.log(`  ${nSitioEspecie} relaciones sitio-especie`);

  // --- Aparejo <-> Especie -------------------------------------------------
  for (const [aparejoSlug, especieSlug, efectividad, notas] of APAREJO_ESPECIE) {
    const aparejoId = exigir(aparejos, aparejoSlug, "aparejo");
    const especieId = exigir(especies, especieSlug, "especie");
    await prisma.aparejoEspecie.upsert({
      where: { aparejoId_especieId: { aparejoId, especieId } },
      create: { aparejoId, especieId, efectividad, notas },
      update: { efectividad, notas },
    });
  }
  console.log(`  ${APAREJO_ESPECIE.length} relaciones aparejo-especie`);

  // --- Aparejo <-> Sitio ---------------------------------------------------
  // Puede haber duplicados por cómo se generan las listas; el upsert los absorbe.
  const vistos = new Set<string>();
  for (const [aparejoSlug, sitioSlug, recomendado, notas] of APAREJO_SITIO) {
    const clave = `${aparejoSlug}|${sitioSlug}`;
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    const aparejoId = exigir(aparejos, aparejoSlug, "aparejo");
    const sitioId = exigir(sitios, sitioSlug, "sitio");
    await prisma.aparejoSitio.upsert({
      where: { aparejoId_sitioId: { aparejoId, sitioId } },
      create: { aparejoId, sitioId, recomendado, notas },
      update: { recomendado, notas },
    });
  }
  console.log(`  ${vistos.size} relaciones aparejo-sitio`);

  // --- Capturas de ejemplo -------------------------------------------------
  await sembrarDemo(sitios, especies, tecnicas);

  // --- Artículos del blog --------------------------------------------------
  // Se actualizan siempre: el texto vive en el repositorio, así que la versión
  // buena es la del código y no la que quedó en la base de datos.
  const provinciasPorSlug = new Map(
    (await prisma.provincia.findMany({ select: { id: true, slug: true } })).map(
      (x) => [x.slug, x.id],
    ),
  );
  const hoy = new Date();
  const especiesPorSlug = new Map(
    (await prisma.especie.findMany({ select: { id: true, slug: true } })).map(
      (e) => [e.slug, e.id],
    ),
  );

  const provinciasPublicadasPorSlug = new Set(
    (
      await prisma.provincia.findMany({
        where: { publicada: true },
        select: { slug: true },
      })
    ).map((p) => p.slug),
  );

  for (const a of ARTICULOS) {
    const publicadaEl = new Date(hoy);
    publicadaEl.setDate(publicadaEl.getDate() - a.diasAtras);
    publicadaEl.setHours(9, 0, 0, 0);

    // Un artículo de provincia enlaza a las fichas de esa provincia. Si la
    // provincia no está publicada, esos enlaces son 404: el artículo espera
    // con ella y sale solo el día que se publique.
    const suProvincia = a.provincia ? provinciasPublicadasPorSlug.has(a.provincia) : true;

    const datos = {
      titulo: a.titulo,
      entradilla: a.entradilla,
      contenido: a.contenido,
      publicada: suProvincia,
      publicadaEl,
      provinciaId: a.provincia ? (provinciasPorSlug.get(a.provincia) ?? null) : null,
      especieId: a.especie ? (especiesPorSlug.get(a.especie) ?? null) : null,
    };
    await prisma.articulo.upsert({
      where: { slug: a.slug },
      create: { slug: a.slug, ...datos },
      // La fecha de publicación no se pisa si ya existía: si no, cada
      // despliegue movería los artículos al día de hoy.
      update: { ...datos, publicadaEl: undefined },
    });
  }
  console.log(`  ${ARTICULOS.length} artículos del blog`);

  console.log("\nListo.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
