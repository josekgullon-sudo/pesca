/**
 * Insignia opcional «Aparecemos en Mapa de Pesca» para las tiendas y los
 * alojamientos del directorio. Ponerla no es condición de nada: el listado no
 * depende de que nadie nos enlace. SVG estático, sin seguimiento.
 */
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="56" viewBox="0 0 200 56" role="img" aria-label="Aparecemos en Mapa de Pesca">
<rect x="0.5" y="0.5" width="199" height="55" rx="12" fill="#ffffff" stroke="#c9d4cc"/>
<g transform="translate(12 12)"><rect width="32" height="32" rx="8" fill="#245b30"/>
<path d="M4 20c4-5 9-7 14-7s9 2 11 7c-2 5-7 7-11 7S8 25 4 20Z" fill="#f6efd8"/><path d="M27 20c1-2 3-3 4-4v8c-1-1-3-2-4-4Z" fill="#f6efd8"/><circle cx="11" cy="18.5" r="1.6" fill="#245b30"/></g>
<text x="54" y="24" font-family="-apple-system,Segoe UI,Roboto,sans-serif" font-size="11" fill="#4c5a51">Aparecemos en</text>
<text x="54" y="41" font-family="-apple-system,Segoe UI,Roboto,sans-serif" font-size="16" font-weight="700" fill="#17231c">Mapa de Pesca</text>
</svg>`;

export function GET() {
  return new Response(SVG, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=604800",
    },
  });
}
