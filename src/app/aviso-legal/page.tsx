import type { Metadata } from "next";
import Link from "next/link";
import { CLASE_ENLACE, Datos, EnlaceExterno, PaginaLegal, Seccion } from "@/components/PaginaLegal";
import { TITULAR } from "@/lib/titular";
import { AvisoLegal } from "@/components/AvisoLegal";
import { FECHA_DATOS_LEGALES, URL_PORTAL_CAZA_Y_PESCA } from "@/lib/avisos";
import { FECHA_TEXTOS_LEGALES } from "@/lib/legal";
import { metadatosDePagina, NOMBRE } from "@/lib/marca";

// Los datos del titular se leen del .env en cada petición (ver lib/titular.ts).
export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Aviso legal",
  descripcion:
    "Titular de Mapa de Pesca, condiciones de uso, propiedad intelectual, publicidad y responsabilidad sobre la información de pesca.",
  ruta: "/aviso-legal",
});

export default function PaginaAvisoLegal() {
  const t = TITULAR;
  return (
    <PaginaLegal
      titulo="Aviso legal"
      entradilla={<>Quién está detrás de {NOMBRE} y en qué condiciones se puede usar.</>}
      actualizado={FECHA_TEXTOS_LEGALES}
    >
      <Seccion titulo="Datos del titular">
        <p>
          En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la
          sociedad de la información y de comercio electrónico (LSSI-CE), estos
          son los datos de quien presta el servicio:
        </p>
        <Datos
          filas={[
            ["Titular", t.nombre],
            ["NIF", t.nif],
            ["Domicilio", t.domicilio],
            ["Correo electrónico", t.contacto ? <a href={`mailto:${t.contacto}`} className={CLASE_ENLACE}>{t.contacto}</a> : null],
            ["Sitio web", "mapadepesca.es"],
            ["Actividad", "Guía informativa de pesca continental en Andalucía"],
          ]}
        />
      </Seccion>

      <Seccion titulo="Objeto y condiciones de uso">
        <p>
          {NOMBRE} es una guía gratuita de pesca continental en Andalucía:
          embalses, ríos, especies, normativa de especies invasoras, nivel de
          los embalses y calendario solunar. Navegar por la web es libre y no
          exige registro. Crear una cuenta solo hace falta para apuntar
          capturas, y quien la crea acepta además las{" "}
          <Link href="/normas" className={CLASE_ENLACE}>normas de uso</Link>.
        </p>
        <p>
          El usuario se compromete a usar la web de buena fe, sin publicar
          contenidos ilícitos, ofensivos o de terceros y sin intentar dañar su
          funcionamiento.
        </p>
      </Seccion>

      <Seccion titulo="La información de pesca es orientativa">
        <p>
          Los datos de sitios, especies y normativa están contrastados a{" "}
          {FECHA_DATOS_LEGALES} con las fuentes oficiales (BOJA, órdenes de
          vedas de la Junta de Andalucía y boletín hidrológico del Ministerio),
          pero la normativa cambia y la única fuente vinculante es la oficial.
          Las abundancias y probabilidades de captura son estimaciones, no un
          censo. Quien sale a pescar es responsable de tener su licencia y de
          cumplir la normativa vigente en cada tramo.
        </p>
      </Seccion>

      <Seccion titulo="Propiedad intelectual">
        <p>
          Los textos, el diseño, el código y los datos elaborados de esta web
          pertenecen a su titular, salvo indicación en contrario. Las fotos de
          terceros se usan con su licencia y su autoría figura en{" "}
          <Link href="/creditos-fotos" className={CLASE_ENLACE}>créditos de las fotos</Link>.
          Los datos abiertos de la sección{" "}
          <Link href="/datos-abiertos" className={CLASE_ENLACE}>datos abiertos</Link>{" "}
          se pueden reutilizar en las condiciones que allí se indican. Las fotos
          que suben los usuarios siguen siendo suyas.
        </p>
      </Seccion>

      <Seccion titulo="Publicidad">
        <p>
          La web se financia con anuncios de Google AdSense. Los anuncios los
          elige y sirve Google, no el titular, y están siempre separados del
          contenido y marcados como publicidad. Ningún sitio, tienda o
          alojamiento de la guía paga por aparecer. Cómo usa Google las cookies
          para mostrar anuncios se explica en la{" "}
          <Link href="/politica-cookies" className={CLASE_ENLACE}>política de cookies</Link>.
        </p>
      </Seccion>

      <Seccion titulo="Enlaces a otras webs">
        <p>
          La guía enlaza a webs oficiales, tiendas y alojamientos por su
          utilidad para el pescador. El titular no controla su contenido ni
          responde de él. Si un enlace está roto o ha cambiado, se agradece el
          aviso por la página de <Link href="/contacto" className={CLASE_ENLACE}>contacto</Link>.
        </p>
      </Seccion>

      <Seccion titulo="Datos personales y cookies">
        <p>
          Cómo se tratan los datos personales está en la{" "}
          <Link href="/politica-privacidad" className={CLASE_ENLACE}>política de privacidad</Link>,
          y qué cookies se usan y cómo retirar el consentimiento, en la{" "}
          <Link href="/politica-cookies" className={CLASE_ENLACE}>política de cookies</Link>.
        </p>
      </Seccion>

      <Seccion titulo="Legislación aplicable">
        <p>
          Este aviso se rige por la legislación española. Para cualquier
          controversia serán competentes los juzgados y tribunales que
          correspondan conforme a la ley; si el usuario es consumidor, los de su
          domicilio.
        </p>
      </Seccion>

      <p className="text-sm text-texto-suave">
        Más información oficial sobre licencias y vedas en el{" "}
        <EnlaceExterno href={URL_PORTAL_CAZA_Y_PESCA}>Portal de Caza y Pesca de la Junta</EnlaceExterno>.
      </p>
      <AvisoLegal variante="destacado" />
    </PaginaLegal>
  );
}
