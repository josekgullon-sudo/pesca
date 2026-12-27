/**
 * Preguntas frecuentes de un artículo, para su marcado FAQPage.
 *
 * Solo se marcan las que se ven en la página: las «### pregunta» que cuelgan
 * de un «## Preguntas frecuentes» del propio Markdown, con el párrafo que las
 * responde. Si el artículo no tiene esa sección, no hay marcado.
 */

export type PreguntaFrecuente = { pregunta: string; respuesta: string };

/** El Markdown propio (lib/markdown.tsx) pasado a texto plano. */
function textoPlano(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*]\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function preguntasFrecuentes(contenido: string): PreguntaFrecuente[] {
  const lineas = contenido.split("\n");
  const inicio = lineas.findIndex((l) => /^##\s+Preguntas frecuentes\s*$/i.test(l.trim()));
  if (inicio < 0) return [];

  const salida: PreguntaFrecuente[] = [];
  let actual: { pregunta: string; cuerpo: string[] } | null = null;
  const cerrar = () => {
    if (!actual) return;
    const respuesta = textoPlano(
      actual.cuerpo.filter((l) => !l.trim().startsWith(">")).join("\n"),
    );
    if (actual.pregunta && respuesta) salida.push({ pregunta: actual.pregunta, respuesta });
    actual = null;
  };

  for (const linea of lineas.slice(inicio + 1)) {
    const t = linea.trim();
    if (/^##\s/.test(t)) break; // otra sección de nivel 2: se acabó el bloque
    if (/^###\s/.test(t)) {
      cerrar();
      actual = { pregunta: textoPlano(t.replace(/^###\s+/, "")), cuerpo: [] };
    } else if (actual) {
      actual.cuerpo.push(linea);
    }
  }
  cerrar();
  return salida;
}

export function schemaPreguntas(preguntas: PreguntaFrecuente[]): Record<string, unknown> | null {
  if (preguntas.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: preguntas.map((p) => ({
      "@type": "Question",
      name: p.pregunta,
      acceptedAnswer: { "@type": "Answer", text: p.respuesta },
    })),
  };
}
