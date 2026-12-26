import Link from "next/link";
import { CIUDADES } from "@/lib/ciudades";

/**
 * El acceso a las páginas «cerca de [ciudad]». En la portada y en /donde-pescar
 * van todas; en una provincia, solo las suyas (si no tiene ninguna, no se
 * pinta nada).
 */
export function EnlacesCiudades({
  provincia,
  titulo = "Pescar cerca de tu ciudad",
  className = "",
}: {
  provincia?: string;
  titulo?: string;
  className?: string;
}) {
  const ciudades = provincia
    ? CIUDADES.filter((c) => c.provincia === provincia)
    : CIUDADES;
  if (ciudades.length === 0) return null;

  return (
    <nav aria-label={titulo} className={className}>
      <h2 className="text-lg font-bold">{titulo}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {ciudades.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/cerca-de/${c.slug}`}
              className="inline-flex min-h-touch items-center rounded-xl border-2 border-borde bg-fondo-elevado px-4 font-semibold hover:border-acento"
            >
              Cerca de {c.nombre}
            </Link>
          </li>
        ))}
        {!provincia && (
          <li>
            <Link
              href="/cerca-de"
              className="inline-flex min-h-touch items-center rounded-xl px-4 font-semibold text-acento underline underline-offset-4"
            >
              Todas las ciudades
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
