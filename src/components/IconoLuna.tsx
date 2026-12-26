import { trazoLuna } from "@/lib/actividad";

/**
 * La luna dibujada con su fase real, en SVG: el disco en sombra y encima la
 * parte iluminada calculada con `trazoLuna`. Sustituye a los emojis, que cada
 * sistema pinta a su manera y en algunos Android salen como cuadritos.
 */
export function IconoLuna({
  iluminacion,
  creciente,
  className = "h-8 w-8",
  titulo,
}: {
  /** 0-100, como lo da `faseLunar`. */
  iluminacion: number;
  creciente: boolean;
  className?: string;
  /** Si se pasa, el icono deja de ser decorativo y se lee en voz alta. */
  titulo?: string;
}) {
  const d = trazoLuna(iluminacion / 100, creciente);
  return (
    <svg
      viewBox="-2 -2 104 104"
      className={`text-texto-suave ${className}`}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
    >
      <circle cx="50" cy="50" r="50" fill="#2b3a33" />
      {d && <path d={d} fill="#f4ecd2" />}
      <circle cx="50" cy="50" r="50" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="3" />
    </svg>
  );
}
