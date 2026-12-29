import type { Metadata } from "next";
import Link from "next/link";
import { CLASE_ENLACE, PaginaLegal, Seccion } from "@/components/PaginaLegal";
import { TITULAR } from "@/lib/titular";
import { FECHA_DATOS_LEGALES } from "@/lib/avisos";
import { metadatosDePagina, NOMBRE } from "@/lib/marca";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Sobre nosotros",
  descripcion:
    "Quién hace Mapa de Pesca, de dónde salen los datos de normativa, especies y nivel de los embalses, y cómo se financia la guía.",
  ruta: "/sobre-nosotros",
});

export default async function PaginaSobreNosotros() {
  const [provincias, sitios, especies, articulos] = await Promise.all([
    prisma.provincia.count({ where: { publicada: true } }),
    prisma.sitio.count({ where: { provincia: { publicada: true } } }),
    prisma.especie.count(),
    prisma.articulo.count({ where: { publicada: true } }),
  ]);
  const cifras: [number, string][] = [
    [provincias, "provincias"],
    [sitios, "embalses, ríos y tramos"],
    [especies, "especies con semáforo legal"],
    [articulos, "guías y artículos"],
  ];

  return (
    <PaginaLegal
      titulo="Sobre nosotros"
      entradilla={<>{NOMBRE} responde a la pregunta que más se repite a la orilla de un embalse andaluz: ¿este pez lo puedo devolver al agua o no?</>}
    >
      <ul className="grid grid-cols-2 gap-3">
        {cifras.map(([n, t]) => (
          <li key={t} className="rounded-xl border border-borde bg-fondo-elevado p-4">
            <p className="font-titulares text-3xl font-semibold tabular-nums">{n.toLocaleString("es-ES")}</p>
            <p className="mt-1 text-sm text-texto-suave">{t}</p>
          </li>
        ))}
      </ul>

      <Seccion titulo="Qué es">
        <p>
          Una guía independiente y gratuita de pesca continental en Andalucía.
          Cada ficha de embalse o río dice qué especies hay, con qué técnica se
          pescan, cómo se llega, cuánta agua lleva esta semana y, sobre todo,
          qué obliga la ley a hacer con cada pez según la normativa de especies
          exóticas invasoras, que cambia de un embalse al de al lado.
        </p>
        <p>
          Se puede consultar el <Link href="/nivel-embalses-andalucia" className={CLASE_ENLACE}>nivel de los embalses</Link>,
          el <Link href="/calendario" className={CLASE_ENLACE}>calendario solunar</Link>, las{" "}
          <Link href="/especies" className={CLASE_ENLACE}>especies</Link> y los{" "}
          <Link href="/aparejos" className={CLASE_ENLACE}>señuelos y cebos</Link>, y apuntar tus capturas.
        </p>
      </Seccion>

      <Seccion titulo="Quién la hace">
        <p>
          Es un proyecto personal de {TITULAR.nombre ?? "su titular"}, hecho
          desde la provincia de Sevilla. Escribe las fichas, comprueba la
          normativa y mantiene la web. Si algo está mal, se corrige: escríbele
          desde <Link href="/contacto" className={CLASE_ENLACE}>contacto</Link>.
        </p>
      </Seccion>

      <Seccion titulo="De dónde salen los datos">
        <ul className="list-disc space-y-2 pl-5">
          <li><strong>Normativa</strong>: BOJA, la Resolución de 19 de diciembre de 2019 sobre áreas delimitadas de especies invasoras y la orden de vedas vigente, contrastadas a {FECHA_DATOS_LEGALES}.</li>
          <li><strong>Nivel de los embalses</strong>: el boletín hidrológico semanal del Ministerio para la Transición Ecológica, con la fecha de cada medida.</li>
          <li><strong>Tiempo</strong>: Open-Meteo. <strong>Mapas</strong>: OpenStreetMap.</li>
          <li><strong>Sol y luna</strong>: cálculo astronómico propio, comprobado contra efemérides reales.</li>
        </ul>
      </Seccion>

      <Seccion titulo="Cómo se trabaja">
        <ul className="list-disc space-y-2 pl-5">
          <li>Las áreas delimitadas de especies invasoras no se deducen ni se copian de la provincia de al lado: se leen de la norma. Donde no está comprobado, la ficha lo dice.</li>
          <li>Un dato que caduca lleva su fecha al lado.</li>
          <li>No se dan cifras de multas: dependen de cada caso.</li>
          <li>No se recomienda cebar el agua: el artículo 9.4 de la Orden de 13 de enero de 2023 lo prohíbe fuera de las competiciones oficiales. El cebo va solo en el anzuelo.</li>
          <li>Las capturas de ejemplo van marcadas como ejemplo.</li>
        </ul>
      </Seccion>

      <Seccion titulo="Cómo se financia">
        <p>
          Con anuncios de Google AdSense, separados del contenido y marcados como
          publicidad. Ninguna tienda, alojamiento ni sitio de pesca paga por
          aparecer ni por salir antes. Más detalles en el{" "}
          <Link href="/aviso-legal" className={CLASE_ENLACE}>aviso legal</Link>.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
