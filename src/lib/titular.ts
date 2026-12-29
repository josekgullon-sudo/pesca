/**
 * Quién responde de la web (LSSI art. 10 y RGPD art. 13).
 *
 * Una sola constante para todas las páginas legales. Los valores salen del
 * `.env` del servidor y NO del código: son datos personales y este
 * repositorio es público. Las páginas son dinámicas, así que se leen en tiempo
 * de ejecución: basta con editar el `.env` y recrear el contenedor.
 *
 *     RESPONSABLE_NOMBRE    nombre y apellidos o razón social
 *     RESPONSABLE_CONTACTO  correo de contacto
 *     LEGAL_NIF             NIF del titular
 *     LEGAL_DOMICILIO       domicilio postal completo
 *
 * Un dato vacío no se pinta: la línea entera desaparece. Nunca se publica un
 * «[pendiente]» ni un texto de relleno.
 */

/** Docker --env-file no quita las comillas: `"Fulano"` llegaba con ellas. */
export function limpiarValor(valor: string | undefined): string | null {
  const v = (valor ?? "").trim().replace(/^(["'])([\s\S]*)\1$/, "$2").trim();
  return v === "" ? null : v;
}

export const TITULAR = {
  nombre: limpiarValor(process.env.RESPONSABLE_NOMBRE),
  contacto: limpiarValor(process.env.RESPONSABLE_CONTACTO),
  nif: limpiarValor(process.env.LEGAL_NIF),
  domicilio: limpiarValor(process.env.LEGAL_DOMICILIO),
} as const;
