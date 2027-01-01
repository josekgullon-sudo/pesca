/**
 * «Cómo no confundirla»: rasgos de campo para distinguir una especie de las
 * que se le parecen en las aguas de Andalucía.
 *
 * Se añadió en enero de 2027 a las cuatro fichas más cortas (cacho, tenca,
 * lucioperca y siluro), que se quedaban en 200-300 palabras. Es donde de
 * verdad importa: confundir una tenca o un cacho, que no se pueden pescar, con
 * una carpa o un barbo, o una lucioperca con un black bass, cambia lo que la
 * ley manda hacer con el pez.
 *
 * Solo rasgos morfológicos estables, comprobables con el pez en la mano, y el
 * origen de la especie cuando es un dato publicado. Nada de cifras de
 * abundancia ni de citas en embalses concretos que no estén en la guía.
 */
export type Identificacion = {
  /** Con qué se confunde y cómo distinguirlo, una entrada por especie parecida. */
  confusiones: { con: string; slugCon?: string; clave: string }[];
  /** Origen y situación, con la norma cuando la hay. */
  origen?: string;
  /** Qué hacer si cae, paso a paso. */
  siCae?: string[];
};

export const IDENTIFICACION: Record<string, Identificacion> = {
  cacho: {
    confusiones: [
      {
        con: "Barbo",
        slugCon: "barbo",
        clave: "El barbo tiene cuatro barbillones en la boca y la boca hacia abajo. El cacho no tiene ningún barbillón y la boca le queda delante, en la punta del hocico.",
      },
      {
        con: "Boga de río",
        slugCon: "boga-de-rio",
        clave: "La boga tiene la boca por debajo del hocico, con el labio inferior recto y duro, de raspar algas en las piedras. La del cacho es terminal y de labios blandos.",
      },
      {
        con: "Alburno",
        slugCon: "alburno",
        clave: "El alburno es pequeño, estrecho y muy plateado, con la boca mirando hacia arriba y escamas que se desprenden al tocarlo. El cacho es más robusto, de lomo más oscuro, con escamas grandes y bien ribeteadas de oscuro que dibujan una red.",
      },
    ],
    origen: "Endemismo de la península ibérica: no vive de forma natural en ningún otro sitio del mundo.",
    siCae: [
      "Mójate las manos antes de tocarlo y no lo saques del agua si puedes evitarlo.",
      "Desanzuela con el pez en el agua; si el anzuelo está muy dentro, corta el sedal lo más cerca posible de la boca.",
      "Suéltalo sujetándolo de cara a la corriente hasta que se vaya solo.",
    ],
  },
  tenca: {
    confusiones: [
      {
        con: "Carpa común",
        slugCon: "carpa-comun",
        clave: "La carpa tiene cuatro barbillones y escamas grandes que se ven una a una. La tenca tiene solo dos barbillones diminutos, uno en cada comisura, y las escamas son tan pequeñas y están tan metidas en la piel que parece lisa.",
      },
      {
        con: "Carpín",
        slugCon: "carpin",
        clave: "El carpín no tiene barbillones y sus escamas son grandes y marcadas. La tenca tiene aletas redondeadas, la cola casi recta y el ojo pequeño, rojizo o anaranjado.",
      },
    ],
    origen: "En los machos, las aletas ventrales son mucho más grandes que en las hembras y llegan a tapar el ano: es una de las pocas especies de agua dulce en las que el sexo se distingue a simple vista.",
    siCae: [
      "Su capa de mucosidad es su protección: mójate las manos y tócala lo menos posible.",
      "Desanzuela dentro del agua y devuélvela de inmediato.",
    ],
  },
  lucioperca: {
    confusiones: [
      {
        con: "Black bass",
        slugCon: "black-bass",
        clave: "La lucioperca tiene dos aletas dorsales bien separadas, la primera de espinas; colmillos en la boca y ojos grandes, vidriosos, como opacos. El black bass tiene las dos dorsales unidas por una escotadura, una banda oscura a lo largo del costado, no tiene colmillos y la boca le llega más allá del ojo.",
      },
      {
        con: "Lucio",
        slugCon: "lucio",
        clave: "El lucio tiene una sola aleta dorsal, muy atrasada, casi junto a la cola, y el hocico aplastado en forma de pico de pato. La lucioperca tiene dos dorsales en mitad del lomo y bandas verticales oscuras.",
      },
    ],
    origen: "Originaria del centro y el este de Europa. Está incluida en el Catálogo Español de Especies Exóticas Invasoras (Real Decreto 630/2013), que prohíbe soltarla y transportarla viva.",
    siCae: [
      "Cuidado con la primera dorsal y con los colmillos al desanzuelar: usa unas pinzas.",
      "No la devuelvas al agua ni la lleves viva a otro sitio.",
    ],
  },
  siluro: {
    confusiones: [
      {
        con: "Pez gato",
        clave: "El pez gato negro tiene ocho barbillones y una aleta adiposa, pequeña y carnosa, detrás de la dorsal. El siluro tiene seis barbillones (dos muy largos arriba y cuatro cortos debajo), no tiene aleta adiposa, la dorsal es diminuta y la anal, larguísima, le recorre casi medio cuerpo.",
      },
      {
        con: "Anguila europea",
        slugCon: "anguila-europea",
        clave: "La anguila tiene forma de serpiente, no tiene barbillones y sus aletas dorsal, caudal y anal forman una sola franja continua. El siluro tiene la cabeza ancha y aplastada y una boca enorme.",
      },
    ],
    origen: "Originario del centro y el este de Europa. En España se introdujo en el embalse de Mequinenza (Ebro) en 1974. Está incluido en el Catálogo Español de Especies Exóticas Invasoras (Real Decreto 630/2013), que prohíbe soltarlo y transportarlo vivo.",
    siCae: [
      "Si es grande, no lo subas a pulso: acércalo a la orilla y desanzuela en el agua somera o con una toalla mojada.",
      "No lo devuelvas al agua ni lo lleves vivo a otro sitio.",
    ],
  },
};
