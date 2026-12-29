import type { Metadata } from "next";
import Link from "next/link";
import { CLASE_ENLACE, EnlaceExterno, PaginaLegal, Seccion } from "@/components/PaginaLegal";
import { TITULAR } from "@/lib/titular";
import { URL_PORTAL_CAZA_Y_PESCA } from "@/lib/avisos";
import { metadatosDePagina, NOMBRE } from "@/lib/marca";

export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Contacto",
  descripcion:
    "Cómo escribir a Mapa de Pesca: avisar de un cambio de normativa, proponer un embalse o un río, corregir un dato o enviar fotos.",
  ruta: "/contacto",
});

const MOTIVOS = [
  ["Un cambio de normativa o de vedas", "Si una orden nueva cambia lo que dice una ficha, es lo primero que se corrige. Indica el embalse o el tramo y, si puedes, el enlace al BOJA."],
  ["Un dato que no cuadra", "Un acceso cortado, una especie que ya no está, un nivel que no coincide. Di la página y qué has visto."],
  ["Un sitio que falta", "Embalses, ríos y tramos de Andalucía que merezcan ficha propia."],
  ["Fotos propias", "Fotos tuyas de un embalse o de una captura para ilustrar una ficha, con permiso para publicarlas y tu nombre para el crédito."],
  ["Tiendas y alojamientos", "Si tienes una tienda de pesca o un alojamiento cerca de un embalse y los datos de la guía están mal o faltan. Aparecer no cuesta nada."],
] as const;

export default function PaginaContacto() {
  const correo = TITULAR.contacto;
  return (
    <PaginaLegal
      titulo="Contacto"
      entradilla={<>{NOMBRE} lo lleva una sola persona y se leen todos los correos.</>}
    >
      {correo && (
        <div className="rounded-2xl border-2 border-acento/30 bg-fondo-elevado p-5">
          <p className="text-sm font-semibold text-texto-suave">Correo electrónico</p>
          <a href={`mailto:${correo}?subject=Mapa%20de%20Pesca`} className="mt-1 inline-flex min-h-touch items-center break-all text-xl font-bold text-acento underline underline-offset-4">
            {correo}
          </a>
          {TITULAR.nombre && <p className="mt-2 text-texto-suave">Responde {TITULAR.nombre}, titular de la web.</p>}
        </div>
      )}

      <Seccion titulo="Sobre qué puedes escribir">
        <ul className="space-y-3">
          {MOTIVOS.map(([t, d]) => (
            <li key={t} className="rounded-xl border border-borde p-4">
              <p className="font-bold">{t}</p>
              <p className="mt-1 text-texto-suave">{d}</p>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion titulo="Lo que no se puede resolver por aquí">
        <p>
          Licencias, permisos y denuncias de pesca son de la Junta de Andalucía:
          la guía de la{" "}
          <Link href="/blog/licencia-de-pesca-andalucia" className={CLASE_ENLACE}>licencia de pesca en Andalucía</Link>{" "}
          explica cómo sacarla y el{" "}
          <EnlaceExterno href={URL_PORTAL_CAZA_Y_PESCA}>Portal de Caza y Pesca</EnlaceExterno>{" "}
          es la fuente oficial. Para tus datos personales, mira la{" "}
          <Link href="/politica-privacidad" className={CLASE_ENLACE}>política de privacidad</Link>.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
