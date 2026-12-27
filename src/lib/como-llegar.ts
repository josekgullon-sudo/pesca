/**
 * Encabezado «Cómo llegar al embalse de …» de la ficha de un sitio.
 *
 * Se busca así, con la frase entera («embalse del agrio como llegar»,
 * «guadalcacín como llegar»), y el encabezado anterior, «Cómo se llega», no
 * llevaba el nombre. Los nombres de la base empiezan casi siempre por el tipo
 * de agua con mayúscula («Embalse del Agrio», «Río Guadaíra — Oromana»), y en
 * mitad de una frase va en minúscula y con su artículo contracto.
 */
const ARTICULOS: [RegExp, string][] = [
  [/^Embalse\s/, "al embalse "],
  [/^Pantano\s/, "al pantano "],
  [/^Río\s/, "al río "],
  [/^Canal\s/, "al canal "],
  [/^Arroyo\s/, "al arroyo "],
  [/^Laguna\s/, "a la laguna "],
  [/^Charca\s/, "a la charca "],
  [/^Presa\s/, "a la presa "],
];

export function tituloComoLlegar(nombre: string): string {
  const limpio = nombre.trim();
  for (const [patron, prefijo] of ARTICULOS) {
    if (patron.test(limpio)) return `Cómo llegar ${prefijo}${limpio.replace(patron, "")}`;
  }
  return `Cómo llegar a ${limpio}`;
}

/**
 * Trozos de un texto de acceso, marcando las matrículas de carretera
 * («SE-6102», «A-2201») para pintarlas sin cortar: en un iPhone el guion
 * partía la línea y dejaba «SE-» en una y «538» en la siguiente.
 */
export function trozosConCarreteras(texto: string): { texto: string; carretera: boolean }[] {
  const salida: { texto: string; carretera: boolean }[] = [];
  const patron = /\b[A-Z]{1,3}-\d{1,4}[a-z]?\b/g;
  let ultimo = 0;
  for (const m of texto.matchAll(patron)) {
    const i = m.index ?? 0;
    if (i > ultimo) salida.push({ texto: texto.slice(ultimo, i), carretera: false });
    salida.push({ texto: m[0], carretera: true });
    ultimo = i + m[0].length;
  }
  if (ultimo < texto.length) salida.push({ texto: texto.slice(ultimo), carretera: false });
  return salida;
}
