import type { Metadata } from "next";
import Link from "next/link";
import { CLASE_ENLACE, Datos, EnlaceExterno, PaginaLegal, Seccion } from "@/components/PaginaLegal";
import { TITULAR } from "@/lib/titular";
import { FECHA_TEXTOS_LEGALES, URL_AEPD, URL_GA_OPTOUT, URL_GOOGLE_CONFIG_ANUNCIOS, URL_GOOGLE_PRIVACIDAD, URL_GOOGLE_SITIOS_SOCIOS, URL_GOOGLE_TECNOLOGIAS_ANUNCIOS } from "@/lib/legal";
import { metadatosDePagina, NOMBRE } from "@/lib/marca";
import { GestionarCookies } from "@/components/GestionarCookies";

export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Política de privacidad",
  descripcion:
    "Qué datos personales trata Mapa de Pesca, con qué base legal, Google AdSense y Google Analytics, cuánto tiempo se guardan y cómo ejercer tus derechos.",
  ruta: "/politica-privacidad",
});

export default function PaginaPrivacidad() {
  const t = TITULAR;
  const correo = t.contacto ? <a href={`mailto:${t.contacto}`} className={CLASE_ENLACE}>{t.contacto}</a> : null;
  return (
    <PaginaLegal
      titulo="Política de privacidad"
      entradilla={<>Qué datos personales se tratan en {NOMBRE}, para qué y qué puedes hacer con ellos, conforme al Reglamento (UE) 2016/679 (RGPD) y a la Ley Orgánica 3/2018 (LOPDGDD).</>}
      actualizado={FECHA_TEXTOS_LEGALES}
    >
      <Seccion titulo="Responsable del tratamiento">
        <Datos
          filas={[
            ["Responsable", t.nombre],
            ["NIF", t.nif],
            ["Domicilio", t.domicilio],
            ["Correo electrónico", correo],
          ]}
        />
      </Seccion>

      <Seccion titulo="Qué datos se tratan y para qué">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <strong>Si solo navegas</strong>: datos técnicos de la visita
            (dirección IP, navegador, dispositivo, páginas vistas) que reciben
            los servidores de la web para servirla y protegerla, y, si lo
            aceptas, Google Analytics y Google AdSense (ver más abajo).
          </li>
          <li>
            <strong>Si creas una cuenta</strong>: nombre visible, correo y
            contraseña, guardada cifrada (bcrypt). El correo no se muestra a
            nadie.
          </li>
          <li>
            <strong>Si apuntas capturas</strong>: especie, sitio, peso, fecha,
            notas, las fotos que subas y, solo si lo autorizas, la ubicación del
            móvil. Las coordenadas exactas solo las ve quien ha iniciado sesión.
          </li>
          <li>
            <strong>Si escribes por correo</strong>: tu dirección y lo que
            cuentes, solo para responderte.
          </li>
        </ul>
      </Seccion>

      <Seccion titulo="Base legal">
        <ul className="list-disc space-y-3 pl-5">
          <li><strong>Consentimiento</strong> (art. 6.1.a RGPD y art. 22.2 LSSI) para las cookies de analítica y de publicidad. Se pide con el mensaje de consentimiento de Google al entrar y se puede retirar en cualquier momento.</li>
          <li><strong>Ejecución del servicio</strong> que pides (art. 6.1.b RGPD) para la cuenta y las capturas.</li>
          <li><strong>Interés legítimo</strong> (art. 6.1.f RGPD) para la seguridad de la web y para responder a quien escribe.</li>
        </ul>
      </Seccion>

      <Seccion titulo="Google AdSense: publicidad personalizada y no personalizada">
        <p>
          La web muestra anuncios de Google AdSense, servicio de Google Ireland
          Limited. Google y sus socios publicitarios pueden usar cookies e
          identificadores para mostrar anuncios y medir su rendimiento.
        </p>
        <ul className="list-disc space-y-3 pl-5">
          <li><strong>Anuncios personalizados</strong>: solo si das tu consentimiento. Se basan en tus intereses, deducidos de tu navegación en esta y otras webs.</li>
          <li><strong>Anuncios no personalizados</strong>: se basan en el contexto (la página que lees, tu ubicación aproximada), no en tu historial. Aun así pueden usar cookies para limitar la frecuencia, medir y combatir el fraude, si lo consientes.</li>
          <li><strong>Anuncios limitados</strong>: si no das ningún consentimiento, Google solo puede mostrar anuncios sin cookies ni identificadores.</li>
        </ul>
        <p>
          Más información en{" "}
          <EnlaceExterno href={URL_GOOGLE_TECNOLOGIAS_ANUNCIOS}>cómo usa Google las cookies en publicidad</EnlaceExterno>{" "}
          y en{" "}
          <EnlaceExterno href={URL_GOOGLE_SITIOS_SOCIOS}>cómo usa Google la información de los sitios que usan sus servicios</EnlaceExterno>.
          Puedes desactivar la publicidad personalizada en la{" "}
          <EnlaceExterno href={URL_GOOGLE_CONFIG_ANUNCIOS}>configuración de anuncios de Google</EnlaceExterno>.
        </p>
      </Seccion>

      <Seccion titulo="Google Analytics 4">
        <p>
          Si lo aceptas, Google Analytics 4 (Google Ireland Limited) mide cuántas
          visitas recibe la web y qué páginas se leen, con cookies propias (
          <code>_ga</code>, <code>_ga_*</code>). Sin consentimiento, la etiqueta
          funciona en modo de consentimiento denegado: no guarda cookies y solo
          envía avisos sin identificadores. Puedes impedirlo también con el{" "}
          <EnlaceExterno href={URL_GA_OPTOUT}>complemento de inhabilitación de Google Analytics</EnlaceExterno>.
        </p>
      </Seccion>

      <Seccion titulo="Destinatarios y transferencias internacionales">
        <p>
          Los datos de cuenta y capturas se guardan en un servidor propio en la
          Unión Europea y no se ceden ni se venden. Google puede tratar datos en
          Estados Unidos, amparado por el Marco de Privacidad de Datos UE-EE. UU.
          y por cláusulas contractuales tipo. Su política, en{" "}
          <EnlaceExterno href={URL_GOOGLE_PRIVACIDAD}>policies.google.com/privacy</EnlaceExterno>.
        </p>
      </Seccion>

      <Seccion titulo="Cuánto tiempo se guardan">
        <p>
          Los de la cuenta y las capturas, mientras la cuenta exista; al
          borrarla desaparecen sin copias. Los correos, el tiempo necesario para
          atender la consulta. Las cookies, lo que se indica en la{" "}
          <Link href="/politica-cookies" className={CLASE_ENLACE}>política de cookies</Link>.
        </p>
      </Seccion>

      <Seccion titulo="Tus derechos y cómo retirar el consentimiento">
        <p>
          Puedes pedir acceso, rectificación, supresión, oposición, limitación
          y portabilidad de tus datos{correo ? <> escribiendo a {correo}</> : null}.
          La cuenta y todas tus capturas las puedes borrar tú mismo desde{" "}
          <Link href="/cuenta" className={CLASE_ENLACE}>Mi cuenta</Link>.
        </p>
        <p>
          Para retirar o cambiar el consentimiento de cookies:{" "}
          <GestionarCookies className={CLASE_ENLACE} />. Retirarlo no afecta a
          lo tratado antes.
        </p>
        <p>
          Si crees que no se han respetado tus derechos, puedes reclamar ante la{" "}
          <EnlaceExterno href={URL_AEPD}>Agencia Española de Protección de Datos</EnlaceExterno>.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
