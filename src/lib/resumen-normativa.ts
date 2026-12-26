/**
 * Resumen en etiquetas de la normativa de un sitio.
 *
 * La ficha enseñaba las notas legales del sitio como un párrafo corrido de
 * 15-20 líneas justo debajo de la foto, y en el móvil tapaba el nivel, la
 * capacidad y las especies. Ahora arriba va este resumen en etiquetas cortas y
 * el texto completo, literal, queda en un desplegable.
 *
 * Regla de oro: aquí NO se deduce nada. Cada etiqueta sale de una frase
 * concreta de las notas legales del propio sitio (contrastadas con el BOJA).
 * Si una frase no encaja con ningún patrón conocido, no se inventa una
 * etiqueta: se marca el resumen como incompleto y la ficha enseña el texto
 * completo abierto.
 */

export type TonoEtiqueta = "verde" | "ambar" | "rojo" | "neutro";

export type EtiquetaNormativa = {
  /** Especie o asunto: «Black bass», «Anexo V»… */
  clave: string;
  /** Lo que dice la norma para este sitio: «área delimitada». */
  valor: string;
  tono: TonoEtiqueta;
};

export type ResumenNormativa = {
  etiquetas: EtiquetaNormativa[];
  /**
   * false si alguna de las tres especies invasoras con área delimitada no se
   * ha sabido resumir. En ese caso conviene enseñar el texto completo abierto.
   */
  completo: boolean;
};

const limpiar = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Frases del texto, sin perder los puntos de «V.1» ni de las iniciales. */
function frases(texto: string): string[] {
  return texto
    .split(/(?<!\b[A-Z])\.\s+(?=[A-ZÁÉÍÓÚÑ¿«])/)
    .map((f) => f.trim())
    .filter(Boolean);
}

export function resumirNormativa(sitio: {
  notasLegales: string;
  eeiComprobado: boolean;
  esAreaDelimitadaEEI: boolean;
}): ResumenNormativa {
  const etiquetas: EtiquetaNormativa[] = [];
  const texto = sitio.notasLegales ?? "";
  const partes = frases(texto);
  const todo = limpiar(texto);

  if (!sitio.eeiComprobado) {
    etiquetas.push({
      clave: "Especies invasoras",
      valor: "sin comprobar: míralo en la orden de vedas",
      tono: "rojo",
    });
  }

  let bass = false;
  let lucio = false;
  let trucha = false;
  let carpa = false;

  // Cuevas de Almanzora: «como en toda Almería no hay áreas delimitadas: un
  // black bass, un lucio o una trucha arcoíris capturados aquí hay que
  // sacarlos del agua y sacrificarlos».
  if (
    /no hay areas delimitadas: un black bass, un lucio o una trucha arcoiris[^.]*sacrificarlos/.test(todo)
  ) {
    bass = lucio = trucha = true;
    etiquetas.push(
      { clave: "Black bass", valor: "fuera de área delimitada: sacrificio obligatorio", tono: "rojo" },
      { clave: "Lucio", valor: "fuera de área delimitada: sacrificio obligatorio", tono: "rojo" },
      { clave: "Trucha arcoíris", valor: "sacrificio obligatorio", tono: "rojo" },
    );
  }

  partes.forEach((frase, k) => {
    const fSola = limpiar(frase);
    // «NO está dentro de ninguna de las áreas delimitadas de Córdoba. Si
    // capturas black bass, lucio o trucha arcoíris aquí, hay obligación de
    // sacrificarlos»: las especies van en la frase siguiente.
    const f = limpiar(frase + " " + (partes[k + 1] ?? ""));

    // Black bass
    if (
      !bass &&
      /dentro del area delimitada para black bass/.test(fSola) &&
      !/^no esta/.test(fSola)
    ) {
      bass = true;
      if (/refugio de pesca/.test(fSola) && /pero fuera/.test(fSola)) {
        etiquetas.push({ clave: "Black bass", valor: "área delimitada, salvo en el refugio de pesca", tono: "ambar" });
      } else if (/condicionantes|medidas excepcionales/.test(fSola)) {
        etiquetas.push({ clave: "Black bass", valor: "área delimitada, con condicionantes", tono: "ambar" });
      } else {
        etiquetas.push({ clave: "Black bass", valor: "área delimitada: se puede devolver", tono: "verde" });
      }
      if (/y para lucio/.test(fSola)) {
        lucio = true;
        etiquetas.push({ clave: "Lucio", valor: "área delimitada: se puede devolver", tono: "verde" });
      }
      return;
    }
    if (
      !bass &&
      (/^no esta dentro/.test(fSola) || /^este sitio no esta dentro/.test(fSola)) &&
      /black bass/.test(f) &&
      /sacrific/.test(f)
    ) {
      bass = true;
      etiquetas.push({ clave: "Black bass", valor: "fuera de área delimitada: sacrificio obligatorio", tono: "rojo" });
      if (/black bass,? (ni |y |o )?(para )?lucio/.test(f) && !lucio) {
        lucio = true;
        etiquetas.push({ clave: "Lucio", valor: "fuera de área delimitada: sacrificio obligatorio", tono: "rojo" });
      }
      if (/black bass, lucio o trucha arcoiris/.test(f) && !trucha) {
        trucha = true;
        etiquetas.push({ clave: "Trucha arcoíris", valor: "sacrificio obligatorio", tono: "rojo" });
      }
      return;
    }

    // Lucio
    if (!lucio && /^el lucio no\b/.test(fSola)) {
      lucio = true;
      etiquetas.push({ clave: "Lucio", valor: "no delimitado aquí: sacrificio obligatorio", tono: "rojo" });
      return;
    }

    // Trucha arcoíris
    if (!trucha && /trucha arcoiris/.test(fSola)) {
      if (/es coto de pesca de trucha arcoiris/.test(fSola)) {
        trucha = true;
        etiquetas.push({ clave: "Trucha arcoíris", valor: "coto de trucha arcoíris: con permiso del coto", tono: "ambar" });
        return;
      }
      if (/sacrific|este no lo es|este no es ninguno|no es ninguno de ellos|no hay ninguno/.test(fSola)) {
        trucha = true;
        etiquetas.push({ clave: "Trucha arcoíris", valor: "no es coto: sacrificio obligatorio", tono: "rojo" });
        return;
      }
    }

    // Carpa
    if (!carpa && /carpa comun/.test(fSola)) {
      if (/^la carpa comun, tambien/.test(fSola)) {
        carpa = true;
        etiquetas.push({ clave: "Carpa común", valor: "dentro de su área: se puede devolver", tono: "verde" });
      } else if (/^la carpa comun es otro caso/.test(fSola)) {
        carpa = true;
        etiquetas.push({ clave: "Carpa común", valor: "su área abarca casi toda Andalucía, con excepciones", tono: "ambar" });
      }
    }
  });

  // Condiciones especiales del sitio, solo si el texto las nombra.
  if (/cerrado a la pesca/.test(todo)) {
    etiquetas.push({ clave: "Cierre", valor: "cerrado a la pesca salvo un tramo", tono: "rojo" });
  }
  if (/anexo v/.test(todo)) {
    etiquetas.push({
      clave: "Anexo V",
      valor: /siluro/.test(todo)
        ? "restricciones de orilla, horario, líneas y cebos"
        : "mejillón cebra: restricciones de orilla y horario",
      tono: "ambar",
    });
  }
  if (/todo siluro capturado se sacrifica/.test(todo)) {
    etiquetas.push({ clave: "Siluro", valor: "todo ejemplar capturado se sacrifica", tono: "rojo" });
  }
  // La lista de áreas de Sevilla que repiten sus fichas nombra «Embalse de
  // Retortillo, fuera de su zona de refugio de pesca»: eso habla de otro
  // embalse, no de este sitio.
  const sinListaProvincial = todo.replace(
    /aguas delimitadas para el black bass en sevilla:[\s\S]*?fuera de su zona de refugio de pesca\./,
    "",
  );
  if (
    /refugio de pesca/.test(sinListaProvincial) &&
    !etiquetas.some((e) => /refugio/.test(e.valor))
  ) {
    etiquetas.push({ clave: "Refugio de pesca", valor: "hay tramos donde no se pesca", tono: "ambar" });
  }
  if (/verificar con el ayuntamiento/.test(todo)) {
    etiquetas.push({ clave: "Aviso", valor: "verificar con el ayuntamiento antes de ir", tono: "ambar" });
  }

  const completo = !sitio.eeiComprobado || (bass && lucio && trucha);
  return { etiquetas, completo };
}
