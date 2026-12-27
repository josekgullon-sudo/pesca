import { atributosFoto } from "@/lib/imagenes-comun";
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
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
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
  /** Lo ancho que se pinta, para que el navegador pida la variante justa. */
  sizes?: string;
}) {
  if (imagenUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...atributosFoto(imagenUrl, sizes)}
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
