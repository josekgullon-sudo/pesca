import type { Metadata } from "next";
import Link from "next/link";
import { GeneradorWidget } from "@/components/GeneradorWidget";
import { metadatosDePagina, URL_BASE } from "@/lib/marca";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: ["Widget del nivel del embalse para tu web, gratis", "Widget del nivel del embalse"],
  descripcion:
    "Inserta en la web de tu club, camping o ayuntamiento el nivel semanal de un embalse andaluz, con su fecha y la normativa de invasoras. Gratis y sin cookies.",
  ruta: "/widget",
});

/**
 * Para clubes, campings, ayuntamientos y tiendas: el widget del nivel y la
 * insignia del directorio. Nada de esto se exige a cambio de aparecer en la
 * guía; se ofrece porque es útil y porque así quien lo quiera puede enlazarnos.
 */
export default async function PaginaWidget() {
  const sitios = await prisma.sitio.findMany({
    where: { provincia: { publicada: true } },
    orderBy: [{ provincia: { nombre: "asc" } }, { nombre: "asc" }],
    select: { slug: true, nombre: true, provincia: { select: { slug: true, nombre: true } } },
  });
  const opciones = sitios.map((s) => ({
    ruta: `/${s.provincia.slug}/${s.slug}`,
    nombre: s.nombre,
    provincia: s.provincia.nombre,
  }));

  const insignia = `<a href="${URL_BASE}/tiendas"><img src="${URL_BASE}/insignia.svg" alt="Aparecemos en Mapa de Pesca" width="200" height="56"></a>`;

  return (
    <div className="contenedor space-y-12 py-10 md:py-14">
      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          El nivel del embalse, en tu web
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-texto-suave">
          Para clubes de pesca, campings, casas rurales y ayuntamientos con
          embalse: una tarjeta con cuánta agua lleva, la fecha de la medida y si
          es área delimitada de invasoras. Se actualiza sola cada semana con el
          boletín hidrológico. Gratis, sin cookies, sin anuncios y sin pedirte
          nada a cambio.
        </p>
      </header>

      <section aria-labelledby="generador">
        <h2 id="generador" className="mb-4 text-2xl font-bold">
          Elige el embalse y copia el código
        </h2>
        <GeneradorWidget opciones={opciones} base={URL_BASE} />
      </section>

      <section aria-labelledby="como" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="como" className="text-2xl font-bold">
          Cómo funciona
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            El código es un <code>&lt;iframe&gt;</code>: se pega en cualquier
            web (WordPress, Wix, una página hecha a mano) como un bloque HTML.
          </li>
          <li>
            El dato es el del <strong>boletín hidrológico semanal</strong> del
            Ministerio, con su fecha siempre al lado. No es tiempo real y no lo
            decimos.
          </li>
          <li>
            No lleva JavaScript, ni cookies, ni Analytics: no añade nada de
            terceros a tu página.
          </li>
          <li>
            Incluye un enlace a la ficha del embalse en Mapa de Pesca porque
            ahí están las especies, los accesos y la normativa completa. Si
            prefieres quitarlo, puedes.
          </li>
        </ul>
      </section>

      <section aria-labelledby="insignia" className="max-w-3xl space-y-3 leading-relaxed">
        <h2 id="insignia" className="text-2xl font-bold">
          Para tiendas y alojamientos del directorio
        </h2>
        <p>
          Si tu tienda está en <Link href="/tiendas" className="underline">tiendas de pesca</Link> o
          tu alojamiento en <Link href="/alojamientos" className="underline">alojamientos y campings</Link>,
          puedes poner esta insignia en tu web si te apetece. Es{" "}
          <strong>opcional</strong>: aparecer en el directorio no depende de
          ella ni de ningún enlace de vuelta.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/insignia.svg" alt="Aparecemos en Mapa de Pesca" width={200} height={56} />
        <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-borde bg-fondo-elevado p-3 text-sm">
          <code>{insignia}</code>
        </pre>
      </section>
    </div>
  );
}
