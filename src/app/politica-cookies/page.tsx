import type { Metadata } from "next";
import Link from "next/link";
import { CLASE_ENLACE, EnlaceExterno, PaginaLegal, Seccion } from "@/components/PaginaLegal";
import { GestionarCookies } from "@/components/GestionarCookies";
import { FECHA_TEXTOS_LEGALES, URL_GOOGLE_CONFIG_ANUNCIOS, URL_GOOGLE_SITIOS_SOCIOS, URL_GOOGLE_TECNOLOGIAS_ANUNCIOS, URL_YOUR_ONLINE_CHOICES } from "@/lib/legal";
import { metadatosDePagina } from "@/lib/marca";

export const dynamic = "force-dynamic";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Política de cookies",
  descripcion:
    "Qué cookies usa Mapa de Pesca: técnicas, Google Analytics y Google AdSense con sus socios. Cómo aceptarlas, rechazarlas y retirar el consentimiento.",
  ruta: "/politica-cookies",
});

type Cookie = { nombre: string; titular: string; finalidad: string; duracion: string };

const GRUPOS: { titulo: string; nota: string; cookies: Cookie[] }[] = [
  {
    titulo: "Técnicas (no necesitan consentimiento)",
    nota: "Imprescindibles para iniciar sesión y para recordar tu decisión sobre las cookies.",
    cookies: [
      { nombre: "__Secure-authjs.session-token", titular: "mapadepesca.es", finalidad: "Mantener la sesión de quien ha entrado con su cuenta.", duracion: "Hasta 30 días" },
      { nombre: "__Host-authjs.csrf-token, __Secure-authjs.callback-url", titular: "mapadepesca.es", finalidad: "Seguridad del formulario de acceso.", duracion: "Sesión" },
      { nombre: "FCCDCF, FCNEC", titular: "Google (mensaje de consentimiento)", finalidad: "Guardar tu decisión sobre las cookies (cadena TCF).", duracion: "Hasta 13 meses" },
    ],
  },
  {
    titulo: "Analítica (con consentimiento)",
    nota: "Google Analytics 4 cuenta visitas y páginas vistas.",
    cookies: [
      { nombre: "_ga, _ga_1X9X0TWV6Y", titular: "Google (Google Analytics)", finalidad: "Distinguir visitantes y sesiones para las estadísticas.", duracion: "2 años" },
    ],
  },
  {
    titulo: "Publicidad (con consentimiento)",
    nota: "Google AdSense y sus socios publicitarios. Son cookies de terceros.",
    cookies: [
      { nombre: "__gads, __gpi", titular: "Google (AdSense)", finalidad: "Mostrar anuncios, limitar cuántas veces ves el mismo y medir su rendimiento.", duracion: "13 meses" },
      { nombre: "__eoi", titular: "Google (AdSense)", finalidad: "Seguridad y prevención del fraude publicitario.", duracion: "6 meses" },
      { nombre: "IDE, test_cookie (doubleclick.net)", titular: "Google y socios", finalidad: "Publicidad personalizada según tus intereses.", duracion: "Hasta 13 meses" },
    ],
  },
];

export default function PaginaCookies() {
  return (
    <PaginaLegal
      titulo="Política de cookies"
      entradilla="Qué guarda esta web en tu navegador, quién lo guarda y cómo decides tú."
      actualizado={FECHA_TEXTOS_LEGALES}
    >
      <Seccion titulo="Qué son las cookies">
        <p>
          Pequeños ficheros que una web guarda en tu navegador para recordar
          algo entre visitas. Las técnicas son necesarias para que la web
          funcione; las de analítica y publicidad solo se usan si las aceptas
          (art. 22.2 de la LSSI).
        </p>
      </Seccion>

      <Seccion titulo="Cómo se pide el consentimiento">
        <p>
          Al entrar desde el Espacio Económico Europeo, el Reino Unido o Suiza
          verás el mensaje de consentimiento de Google, una plataforma de
          gestión del consentimiento certificada por Google que sigue el marco
          TCF v2.2 de IAB Europe. Aceptar y rechazar cuestan lo mismo, y puedes
          elegir por finalidades y por socios. Hasta que decides, Google
          Analytics y Google AdSense funcionan con el modo de consentimiento
          denegado: sin cookies de analítica ni de publicidad.
        </p>
      </Seccion>

      <Seccion titulo="Cookies que se usan">
        <div className="space-y-6">
          {GRUPOS.map((g) => (
            <div key={g.titulo} className="space-y-3">
              <h3 className="text-lg font-bold">{g.titulo}</h3>
              <p className="text-texto-suave">{g.nota}</p>
              <ul className="space-y-3">
                {g.cookies.map((c) => (
                  <li key={c.nombre} className="rounded-xl border border-borde bg-fondo-elevado p-4">
                    <p className="break-words font-mono text-sm font-semibold">{c.nombre}</p>
                    <p className="mt-1">{c.finalidad}</p>
                    <p className="mt-2 text-sm text-texto-suave">
                      {c.titular} · <span className="tabular-nums">{c.duracion}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-sm text-texto-suave">
          Google y sus socios pueden poner otras cookies con fines publicitarios;
          la lista completa de socios y sus finalidades aparece en el propio
          mensaje de consentimiento.
        </p>
      </Seccion>

      <Seccion titulo="Publicidad personalizada y no personalizada">
        <p>
          Con tu consentimiento, Google puede mostrarte anuncios personalizados
          según tus intereses. Sin él, los anuncios son no personalizados (por
          el contenido de la página) o limitados (sin cookies). Más información
          en{" "}
          <EnlaceExterno href={URL_GOOGLE_TECNOLOGIAS_ANUNCIOS}>cómo usa Google las cookies en publicidad</EnlaceExterno>{" "}
          y{" "}
          <EnlaceExterno href={URL_GOOGLE_SITIOS_SOCIOS}>cómo usa Google la información de los sitios que usan sus servicios</EnlaceExterno>.
        </p>
      </Seccion>

      <Seccion titulo="Cómo cambiar o retirar el consentimiento" id="gestionar">
        <p>
          En cualquier momento: <GestionarCookies className={CLASE_ENLACE} />{" "}
          (también en el pie de cada página). Además puedes:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Desactivar la publicidad personalizada en la <EnlaceExterno href={URL_GOOGLE_CONFIG_ANUNCIOS}>configuración de anuncios de Google</EnlaceExterno>.</li>
          <li>Rechazar la publicidad de otras empresas en <EnlaceExterno href={URL_YOUR_ONLINE_CHOICES}>Your Online Choices</EnlaceExterno>.</li>
          <li>Borrar o bloquear las cookies desde tu navegador: <EnlaceExterno href="https://support.apple.com/es-es/105082">Safari</EnlaceExterno>, <EnlaceExterno href="https://support.google.com/chrome/answer/95647?hl=es">Chrome</EnlaceExterno>, <EnlaceExterno href="https://support.mozilla.org/es/kb/Borrar%20cookies">Firefox</EnlaceExterno> o <EnlaceExterno href="https://support.microsoft.com/es-es/microsoft-edge">Edge</EnlaceExterno>.</li>
        </ul>
        <p>
          Bloquear las técnicas puede impedir iniciar sesión; el resto de la
          guía funciona igual. Más detalles sobre tus datos en la{" "}
          <Link href="/politica-privacidad" className={CLASE_ENLACE}>política de privacidad</Link>.
        </p>
      </Seccion>
    </PaginaLegal>
  );
}
