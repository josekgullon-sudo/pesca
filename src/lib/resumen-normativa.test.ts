import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resumirNormativa } from "./resumen-normativa";

const r = (notasLegales: string, esAreaDelimitadaEEI = true) =>
  resumirNormativa({ notasLegales, eeiComprobado: true, esAreaDelimitadaEEI });

const valor = (notas: string, clave: string) =>
  r(notas).etiquetas.find((e) => e.clave === clave)?.valor;

describe("resumirNormativa", () => {
  it("Iznájar: bass con condicionantes, lucio y trucha a sacrificar, Anexo V y siluro", () => {
    const notas =
      "Está dentro del área delimitada para black bass, sujeto a los condicionantes y medidas excepcionales que correspondan, así que conviene mirar la orden vigente antes de ir. El lucio no está delimitado aquí: si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris no tiene ninguna área en Córdoba: solo se devuelve en cotos autorizados de trucha, y este no lo es. Además, por el siluro y el mejillón cebra, el Anexo V de la orden de vedas solo permite la pesca libre desde las zonas habilitadas de la orilla. Todo siluro capturado se sacrifica.";
    const res = r(notas);
    assert.equal(res.completo, true);
    assert.deepEqual(
      res.etiquetas.map((e) => e.clave + ": " + e.valor),
      [
        "Black bass: área delimitada, con condicionantes",
        "Lucio: no delimitado aquí: sacrificio obligatorio",
        "Trucha arcoíris: no es coto: sacrificio obligatorio",
        "Anexo V: restricciones de orilla, horario, líneas y cebos",
        "Siluro: todo ejemplar capturado se sacrifica",
      ],
    );
  });

  it("bass y lucio delimitados", () => {
    const notas =
      "Está dentro del área delimitada para black bass y para lucio: los dos se pueden pescar y devolver al agua. La trucha arcoíris no tiene ninguna área en Córdoba: solo se devuelve en cotos autorizados de trucha, y este no lo es.";
    assert.equal(valor(notas, "Lucio"), "área delimitada: se puede devolver");
    assert.equal(valor(notas, "Black bass"), "área delimitada: se puede devolver");
  });

  it("fuera de área: la especie va en la frase siguiente", () => {
    const notas =
      "NO está dentro de ninguna de las áreas delimitadas de Córdoba. Si capturas black bass, lucio o trucha arcoíris aquí, hay obligación de sacarlos del agua y sacrificarlos: no se pueden devolver.";
    const res = r(notas, false);
    assert.equal(res.completo, true);
    assert.equal(valor(notas, "Lucio"), "fuera de área delimitada: sacrificio obligatorio");
    assert.equal(valor(notas, "Black bass"), "fuera de área delimitada: sacrificio obligatorio");
  });

  it("La Bolera es coto de trucha arcoíris", () => {
    const notas =
      "NO está dentro del área delimitada para black bass ni para lucio de Jaén: si capturas cualquiera de los dos aquí, hay obligación de sacarlo del agua y sacrificarlo. La trucha arcoíris es distinta: el embalse de La Bolera es coto de pesca de trucha arcoíris (Anexo II de la Orden de 13 de enero de 2023).";
    assert.equal(valor(notas, "Trucha arcoíris"), "coto de trucha arcoíris: con permiso del coto");
  });

  it("la lista provincial de Sevilla no convierte el sitio en refugio de pesca", () => {
    const notas =
      "Está dentro del área delimitada para black bass: aquí se puede pescar y devolver al agua. La carpa común, también: su área abarca las aguas de Andalucía donde vive, salvo aguas trucheras y refugios de pesca. El lucio no: en Sevilla no hay ninguna masa de agua delimitada para el lucio, así que si cae uno hay que sacarlo del agua y sacrificarlo. La trucha arcoíris, igual: solo se pesca en los cotos de trucha arcoíris de la orden, y en Sevilla no hay ninguno. Aguas delimitadas para el black bass en Sevilla: Embalses de Cazalla de la Sierra y El Pintado. Embalse de Retortillo, fuera de su zona de refugio de pesca.";
    const res = r(notas);
    assert.equal(res.completo, true);
    assert.ok(!res.etiquetas.some((e) => e.clave === "Refugio de pesca"));
    assert.equal(valor(notas, "Carpa común"), "dentro de su área: se puede devolver");
  });

  it("si no se reconoce el texto, no se inventa nada y el resumen queda incompleto", () => {
    const res = r("Texto nuevo que nadie ha previsto.");
    assert.equal(res.completo, false);
    assert.equal(res.etiquetas.length, 0);
  });

  it("sin comprobar, lo dice", () => {
    const res = resumirNormativa({ notasLegales: "", eeiComprobado: false, esAreaDelimitadaEEI: false });
    assert.equal(res.etiquetas[0]?.clave, "Especies invasoras");
  });
});
