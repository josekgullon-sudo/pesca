import Link from "next/link";

/**
 * Enlace a las tiendas de pesca locales del directorio.
 *
 * Sin scripts externos ni enlaces de afiliado: por decisión del 27/12/2026,
 * las fichas de aparejos y las guías de equipo solo llevan a /tiendas.
 */
export function TiendasLocales({ className = "" }: { className?: string }) {
  return (
    <aside
      aria-labelledby="tiendas-locales-titulo"
      className={`tarjeta p-5 ${className}`.trim()}
    >
      <h2 id="tiendas-locales-titulo" className="text-lg font-bold">
        Dónde comprar este equipo en tiendas locales de Andalucía
      </h2>
      <p className="mt-2 max-w-prose leading-relaxed text-texto-suave">
        Tiendas de pesca de las ocho provincias, con dirección, cómo llegar y
        web. Pregunta allí por el material y por la normativa del sitio donde
        vas a pescar.
      </p>
      <Link
        href="/tiendas"
        className="mt-4 inline-flex min-h-11 items-center rounded-xl border-2 border-acento px-4 font-semibold text-acento hover:bg-chip-fondo"
      >
        Ver tiendas de pesca →
      </Link>
    </aside>
  );
}
