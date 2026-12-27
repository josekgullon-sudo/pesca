/**
 * Widget insertable del nivel de un embalse, para clubes, campings y
 * ayuntamientos que quieran enseñarlo en su web.
 *
 * Es HTML puro devuelto por una ruta (sin el layout de la web): sin
 * JavaScript, sin cookies y sin Analytics, para que quien lo inserte no meta
 * nada de terceros en su página. Enlazar a la ficha es opcional: el enlace va
 * dentro del widget porque es donde está el resto de la información, no como
 * condición para usarlo.
 */

export function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type DatosWidget = {
  nombre: string;
  municipio: string;
  provincia: string;
  urlFicha: string;
  tipo: string;
  nivelPorcentaje: number | null;
  nivelFecha: Date | null;
  nivelMedianaHistorica: number | null;
  esAreaDelimitadaEEI: boolean;
  eeiComprobado: boolean;
  tema: "claro" | "oscuro";
};

const FECHA = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });

function colorNivel(p: number): string {
  if (p >= 60) return "#2f6b3a";
  if (p >= 30) return "#8a5a00";
  return "#a8261d";
}

export function htmlWidget(d: DatosWidget): string {
  const e = escaparHtml;
  const oscuro = d.tema === "oscuro";
  const fondo = oscuro ? "#14201a" : "#ffffff";
  const texto = oscuro ? "#eef3ef" : "#17231c";
  const suave = oscuro ? "#b5c3b9" : "#4c5a51";
  const borde = oscuro ? "#2c3b32" : "#d9e0db";

  let nivel = `<p class="s">${d.tipo === "embalse" ? "Sin dato de nivel en el boletín." : "Río o canal: sin nivel de embalse."}</p>`;
  if (d.nivelPorcentaje !== null) {
    const p = Math.round(d.nivelPorcentaje);
    const c = colorNivel(p);
    const comparado =
      d.nivelMedianaHistorica !== null
        ? ` · suele llevar ${Math.round(d.nivelMedianaHistorica).toLocaleString("es-ES")} % por estas fechas`
        : "";
    nivel = `<p class="n"><strong style="color:${oscuro ? "#9fd3a8" : c}">${p.toLocaleString("es-ES")} %</strong> de capacidad</p>
<div class="b" role="img" aria-label="${p} % de capacidad"><span style="width:${Math.min(100, Math.max(0, p))}%;background:${c}"></span></div>
<p class="s">${d.nivelFecha ? `Medido el ${e(FECHA.format(d.nivelFecha))}` : "Fecha de medida desconocida"}${e(comparado)}. Boletín hidrológico semanal.</p>`;
  }

  const eei = !d.eeiComprobado
    ? "Área de invasoras: sin comprobar todavía."
    : d.esAreaDelimitadaEEI
      ? "Black bass, carpa y otras invasoras: área delimitada, se pueden pescar y devolver."
      : "Fuera de área delimitada: las invasoras que caigan no se devuelven al agua.";

  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, follow">
<title>Nivel de ${e(d.nombre)} · Mapa de Pesca</title>
<style>
*{box-sizing:border-box}html,body{margin:0;background:transparent}
body{font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:${texto}}
.w{border:1px solid ${borde};border-radius:14px;background:${fondo};padding:14px 16px;max-width:420px}
h1{font-size:16px;margin:0 0 2px}.m{margin:0 0 10px;color:${suave};font-size:13px}
.n{margin:0;font-size:15px}.n strong{font-size:22px;font-variant-numeric:tabular-nums}
.b{height:8px;border-radius:99px;background:${borde};overflow:hidden;margin:6px 0}.b span{display:block;height:100%;border-radius:99px}
.s{margin:4px 0 0;color:${suave};font-size:12.5px}.l{margin:10px 0 0;font-size:13px}
a{color:${oscuro ? "#9fd3a8" : "#245b30"};font-weight:600}
</style></head><body>
<div class="w">
<h1>${e(d.nombre)}</h1>
<p class="m">${e(d.municipio)} (${e(d.provincia)})</p>
${nivel}
<p class="s">${e(eei)}</p>
<p class="l"><a href="${e(d.urlFicha)}" target="_blank" rel="noopener">Especies, accesos y normativa en Mapa de Pesca</a></p>
</div>
</body></html>`;
}
