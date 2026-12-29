import Link from "next/link";

/** Piezas comunes de las páginas legales y de confianza. */
export const CLASE_ENLACE = "font-semibold text-acento underline underline-offset-2";

export function PaginaLegal({
  titulo,
  entradilla,
  actualizado,
  children,
}: {
  titulo: string;
  entradilla?: React.ReactNode;
  actualizado?: string;
  children: React.ReactNode;
}) {
  return (
    <article className="contenedor max-w-prose space-y-8 py-10 md:py-14">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{titulo}</h1>
        {entradilla && <p className="text-lg leading-relaxed text-texto-suave">{entradilla}</p>}
        {actualizado && <p className="text-sm text-texto-suave">Última actualización: {actualizado}.</p>}
      </header>
      {children}
      <nav aria-label="Páginas legales" className="border-t border-borde pt-6 text-sm text-texto-suave">
        <ul className="flex flex-wrap gap-x-5 gap-y-3">
          <li><Link href="/sobre-nosotros" className="enlace-pie">Sobre nosotros</Link></li>
          <li><Link href="/contacto" className="enlace-pie">Contacto</Link></li>
          <li><Link href="/aviso-legal" className="enlace-pie">Aviso legal</Link></li>
          <li><Link href="/politica-privacidad" className="enlace-pie">Política de privacidad</Link></li>
          <li><Link href="/politica-cookies" className="enlace-pie">Política de cookies</Link></li>
        </ul>
      </nav>
    </article>
  );
}

export function Seccion({ titulo, id, children }: { titulo: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <h2 className="text-xl font-bold md:text-2xl">{titulo}</h2>
      <div className="space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

export function EnlaceExterno({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={CLASE_ENLACE}>
      {children} ↗
    </a>
  );
}

/** Lista de datos «etiqueta: valor». Las filas sin valor no se pintan. */
export function Datos({ filas }: { filas: [string, React.ReactNode | null][] }) {
  return (
    <dl className="divide-y divide-borde rounded-xl border border-borde bg-fondo-elevado">
      {filas
        .filter(([, v]) => v !== null && v !== "")
        .map(([k, v]) => (
          <div key={k} className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
            <dt className="text-sm font-semibold text-texto-suave">{k}</dt>
            <dd className="break-words">{v}</dd>
          </div>
        ))}
    </dl>
  );
}
