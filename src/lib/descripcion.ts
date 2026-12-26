/**
 * Meta descriptions que no se cortan a mitad de palabra.
 *
 * Antes se hacía `texto.slice(0, 155)` y Google enseñaba cosas como «Los de
 * la sier» o «lo que circ» en el resultado. Eso resta clics y da imagen de
 * web descuidada. Aquí se recorta por frase si se puede y, si no, por
 * palabra, quitando al final conectores sueltos («y», «de», «la»...) y
 * rematando con «…».
 */

export const LARGO_DESCRIPCION = 155;

/** Palabras que no pueden quedar colgando al final de un recorte. */
const COLGANTES = new Set([
  "a", "al", "ante", "con", "de", "del", "desde", "e", "el", "en", "entre",
  "hasta", "la", "las", "lo", "los", "ni", "o", "para", "por", "que", "se",
  "sin", "su", "sus", "u", "un", "una", "unas", "unos", "y", "como", "pero",
  "muy", "más", "tan", "sobre", "tras",
]);

/** Quita la sintaxis de Markdown que pudiera venir en el texto. */
function limpiar(texto: string): string {
  return texto
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Recorta un texto para usarlo como meta description sin partir palabras ni
 * dejar frases a medias. Si cabe entero, se devuelve tal cual (limpio).
 */
export function recortarDescripcion(
  texto: string,
  max: number = LARGO_DESCRIPCION,
): string {
  const limpio = limpiar(texto);
  if (limpio.length <= max) return limpio;

  // 1. Por frase: la última que termine antes del límite, si deja algo con
  //    cuerpo (al menos la mitad del espacio disponible).
  const trozo = limpio.slice(0, max + 1);
  const finFrase = /[.!?](?=\s|$)/g;
  let corte = -1;
  for (let m = finFrase.exec(trozo); m; m = finFrase.exec(trozo)) {
    if (m.index + 1 <= max) corte = m.index + 1;
  }
  if (corte >= max * 0.5) return limpio.slice(0, corte).trim();

  // 2. Por palabra, dejando sitio para «…».
  const palabras = limpio.slice(0, max).split(" ");
  // Si el corte cae dentro de una palabra, esa palabra se descarta.
  if (limpio[max] !== " ") palabras.pop();
  while (palabras.length > 1) {
    const ultima = palabras[palabras.length - 1]
      .toLowerCase()
      .replace(/[,;:—–(-]+$/u, "");
    if (ultima === "" || COLGANTES.has(ultima)) {
      palabras.pop();
      continue;
    }
    break;
  }
  let salida = palabras.join(" ").replace(/[\s,;:—–(-]+$/u, "");
  while (salida.length + 1 > max && salida.includes(" ")) {
    salida = salida.slice(0, salida.lastIndexOf(" ")).replace(/[\s,;:—–(-]+$/u, "");
  }
  return `${salida}…`;
}

/** «12 embalses y 3 ríos», «6 embalses», «1 embalse». Para títulos y descripciones. */
export function resumenSitios(conteo: Record<string, number>): string {
  const nombres: Record<string, [string, string]> = {
    embalse: ["embalse", "embalses"],
    rio: ["río", "ríos"],
    laguna: ["laguna", "lagunas"],
    canal: ["canal", "canales"],
  };
  const partes = Object.entries(conteo)
    .filter(([, n]) => n > 0)
    .sort(([a], [b]) => (a === "embalse" ? -1 : b === "embalse" ? 1 : a.localeCompare(b)))
    .map(([tipo, n]) => {
      const [uno, varios] = nombres[tipo] ?? [tipo, `${tipo}s`];
      return `${n} ${n === 1 ? uno : varios}`;
    });
  if (partes.length === 0) return "";
  if (partes.length === 1) return partes[0];
  return `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}`;
}
