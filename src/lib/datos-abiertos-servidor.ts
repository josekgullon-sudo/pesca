import { prisma } from "@/lib/prisma";
import { URL_BASE } from "@/lib/marca";
import { filasDatosAbiertos } from "@/lib/datos-abiertos";

/** Los sitios publicados, ya en filas del conjunto de datos. */
export async function cargarFilasDatosAbiertos() {
  const sitios = await prisma.sitio.findMany({
    where: { provincia: { publicada: true } },
    select: {
      slug: true,
      nombre: true,
      tipo: true,
      municipio: true,
      latitud: true,
      longitud: true,
      capacidadHm3: true,
      nivelFuente: true,
      esAreaDelimitadaEEI: true,
      eeiComprobado: true,
      updatedAt: true,
      provincia: { select: { slug: true, nombre: true } },
    },
  });
  const ultimaFecha = sitios.reduce<Date | null>(
    (max, s) => (!max || s.updatedAt > max ? s.updatedAt : max),
    null,
  );
  return { filas: filasDatosAbiertos(sitios, URL_BASE), ultimaFecha };
}
