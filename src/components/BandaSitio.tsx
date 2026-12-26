import { Portada } from "./Portada";

/**
 * Banda de cabecera de una tarjeta de sitio.
 *
 * Cuando el sitio tenga foto propia se usa esa; mientras tanto, la misma
 * ilustración de la portada con el tono del tipo de agua. Antes era un
 * degradado plano y las tarjetas parecían fichas sin terminar.
 */
export function BandaSitio({
  tipo,
  imagenUrl,
  slug,
  className = "h-24 w-full",
  credito,
  prioridad = false,
  alt = "",
}: {
  tipo: string;
  imagenUrl: string | null;
  /** Hace únicos los degradados del SVG cuando hay varias tarjetas a la vez. */
  slug: string;
  className?: string;
  /** «Autor · licencia», para el title de la foto. La atribución completa va en la ficha. */
  credito?: string | null;
  /** La foto de cabecera de una ficha: se pide la primera y sin esperar al scroll. */
  prioridad?: boolean;
  /** Texto alternativo de la foto real (Google Imágenes y lectores de pantalla). */
  alt?: string;
}) {
  if (imagenUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imagenUrl}
        alt={alt}
        title={credito ? `Foto: ${credito}` : undefined}
        loading={prioridad ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={prioridad ? "high" : undefined}
        className={`object-cover ${className}`}
      />
    );
  }

  const variante = tipo === "rio" || tipo === "canal" ? tipo : "embalse";
  return <Portada className={className} variante={variante} id={slug} />;
}
