import type { Metadata, Viewport } from "next";
import { Fraunces, Noto_Sans, Public_Sans } from "next/font/google";
import Link from "next/link";
import { Analitica } from "@/components/Analitica";
import { AvisoLegal } from "@/components/AvisoLegal";
import { Cabecera } from "@/components/Cabecera";
import { DatosEstructurados } from "@/components/DatosEstructurados";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { LogoMarca } from "@/components/LogoMarca";
import { GestionarCookies } from "@/components/GestionarCookies";
import { NavegacionInferior } from "@/components/Navegacion";
import { FECHA_DATOS_LEGALES } from "@/lib/avisos";
import { CLIENTE_ADSENSE, URL_SCRIPT_ADSENSE } from "@/lib/adsense";
import { SCRIPT_CONSENTIMIENTO_PREDETERMINADO } from "@/lib/consentimiento";
import { DESCRIPCION, LEMA, NOMBRE, URL_BASE } from "@/lib/marca";

import { rutaDeSitios } from "@/lib/provincias";
import { schemaWebSite } from "@/lib/schema";
import "./globals.css";

// Fuentes propias, servidas desde nuestro dominio por next/font: se descargan
// en el build y no hay peticiones a Google en el navegador. Fraunces (serif de
// guía de campo) para titulares y Public Sans para el texto y las cifras, con
// `tabular-nums` en los datos. `display: swap` y el ajuste de métricas de
// next/font evitan el salto de texto (CLS) mientras cargan.
const fuenteTitulares = Fraunces({
  subsets: ["latin"],
  variable: "--fuente-titulares",
  display: "swap",
  // Solo el eje óptico. «SOFT» no se usaba en ningún estilo y hacía que la
  // fuente variable pesara bastante más en la primera visita.
  axes: ["opsz"],
});
const fuenteTexto = Public_Sans({
  subsets: ["latin"],
  variable: "--fuente-texto",
  display: "swap",
});
// Etiquetas en mayúsculas: Noto Sans. Chromium no pinta el brazo derecho de la
// «T» mayúscula de Public Sans a ciertos tamaños (se leía «MIT ECO»), ni en
// negrita ni en seminegrita, y Fraunces en negrita también falla a densidad 1.
const fuenteEtiquetas = Noto_Sans({
  subsets: ["latin"],
  variable: "--fuente-etiquetas",
  display: "swap",
});

export const metadata: Metadata = {
  // Sin esto, las URLs de Open Graph y las canónicas salen relativas y ni
  // Google ni las redes sociales las resuelven.
  metadataBase: new URL(URL_BASE),
  title: {
    default: `${NOMBRE} — ${LEMA}`,
    template: `%s · ${NOMBRE}`,
  },
  description: DESCRIPCION,
  applicationName: NOMBRE,
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: NOMBRE,
    title: `${NOMBRE} — ${LEMA}`,
    description: DESCRIPCION,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
  // Verificación del sitio en AdSense. Sin ID de editor no se pinta.
  ...(CLIENTE_ADSENSE ? { other: { "google-adsense-account": CLIENTE_ADSENSE } } : {}),
};

export const viewport: Viewport = {
  // Se usa a la orilla del agua: que quepa bien y respete el notch.
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#101714" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const rutaSitios = await rutaDeSitios();

  return (
    <html lang="es" className={`${fuenteTitulares.variable} ${fuenteTexto.variable} ${fuenteEtiquetas.variable}`}>
      <head>
        {/* Consent Mode v2: todo denegado ANTES de cualquier etiqueta de
            Google. El mensaje de consentimiento de Google (CMP certificado,
            TCF v2.2), que llega con el script de AdSense, lo actualiza. */}
        <script
          id="consent-mode-predeterminado"
          dangerouslySetInnerHTML={{ __html: SCRIPT_CONSENTIMIENTO_PREDETERMINADO }}
        />
        {URL_SCRIPT_ADSENSE && (
          // Etiqueta plana y no next/script (AdSense no admite el atributo
          // data-nscript). Con defer y no async: React 19 sube los async al
          // principio del head, por delante del Consent Mode, y con defer se
          // ejecuta después y sin bloquear el pintado.
          <script defer src={URL_SCRIPT_ADSENSE} crossOrigin="anonymous" />
        )}
      </head>
      <body className="antialiased">
        <DatosEstructurados schema={schemaWebSite()} />
        <Analitica />
        <GoogleAnalytics />

        {/* El armazón ocupa la pantalla entera y es cada bloque el que centra
            su interior con `.contenedor`. Antes iba todo dentro de una caja de
            1152 px y en un monitor grande la web flotaba en el medio. */}
        <div className="flex min-h-dvh w-full flex-col">
          <Cabecera />

          {/* Sin márgenes propios: cada página centra lo suyo con `.contenedor`
              y así la portada puede ir a sangre, de borde a borde. */}
          <main className="flex-1">{children}</main>

          <footer className="mt-16 border-t border-borde bg-fondo-elevado py-10">
            <div className="contenedor">
              <div className="grid gap-8 lg:grid-cols-[minmax(0,42rem)_1fr]">
                <div>
                  <p className="flex items-center gap-2.5 font-titulares text-2xl font-semibold tracking-tight">
                    <LogoMarca idPrefijo="logo-pie" className="h-9 w-9 shrink-0" />
                    {NOMBRE}
                  </p>
                  <p className="mt-1 text-texto-suave">{LEMA}</p>
                  <div className="mt-4">
                    <AvisoLegal />
                  </div>
                </div>

                <nav
                  aria-label="Pie de página"
                  className="grid gap-6 sm:grid-cols-2 lg:justify-items-end"
                >
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wide text-texto-suave">
                      La guía
                    </p>
                    <ul className="mt-2">
                      <li>
                        <Link href={rutaSitios} className="enlace-pie">
                          Dónde pescar
                        </Link>
                      </li>
                      <li>
                        <Link href="/calendario" className="enlace-pie">
                          Calendario solunar
                        </Link>
                      </li>
                      <li>
                        <Link href="/mapa" className="enlace-pie">
                          Mapa
                        </Link>
                      </li>
                      <li>
                        <Link href="/alojamientos" className="enlace-pie">
                          Alojamientos y campings
                        </Link>
                      </li>
                      <li>
                        <Link href="/tiendas" className="enlace-pie">
                          Tiendas de pesca
                        </Link>
                      </li>
                      <li>
                        <Link href="/especies" className="enlace-pie">
                          Especies
                        </Link>
                      </li>
                      <li>
                        <Link href="/ranking" className="enlace-pie">
                          Ranking
                        </Link>
                      </li>
                      <li>
                        <Link href="/capturas" className="enlace-pie">
                          Capturas
                        </Link>
                      </li>
                      <li>
                        <Link href="/blog" className="enlace-pie">
                          Blog
                        </Link>
                      </li>
                      <li>
                        <Link href="/nivel-embalses-andalucia" className="enlace-pie">
                          Nivel de los embalses
                        </Link>
                      </li>
                      <li>
                        <Link href="/widget" className="enlace-pie">
                          Widget del nivel para tu web
                        </Link>
                      </li>
                      <li>
                        <Link href="/datos-abiertos" className="enlace-pie">
                          Datos abiertos (CSV)
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <p className="text-sm font-bold uppercase tracking-wide text-texto-suave">
                      Legal
                    </p>
                    <ul className="mt-2">
                      <li>
                        <Link href="/sobre-nosotros" className="enlace-pie">
                          Sobre nosotros
                        </Link>
                      </li>
                      <li>
                        <Link href="/contacto" className="enlace-pie">
                          Contacto
                        </Link>
                      </li>
                      <li>
                        <Link href="/aviso-legal" className="enlace-pie">
                          Aviso legal
                        </Link>
                      </li>
                      <li>
                        <Link href="/politica-privacidad" className="enlace-pie">
                          Política de privacidad
                        </Link>
                      </li>
                      <li>
                        <Link href="/politica-cookies" className="enlace-pie">
                          Política de cookies
                        </Link>
                      </li>
                      <li>
                        <Link href="/normas" className="enlace-pie">
                          Normas de uso
                        </Link>
                      </li>
                      <li>
                        <Link href="/creditos-fotos" className="enlace-pie">
                          Créditos de las fotos
                        </Link>
                      </li>
                    </ul>
                  </div>
                </nav>
              </div>

              <p className="mt-8 flex flex-wrap gap-x-4 gap-y-2 border-t border-borde pt-6 text-sm text-texto-suave">
                <span>
                  Datos legales contrastados a {FECHA_DATOS_LEGALES}. Proyecto
                  personal e independiente, financiado con publicidad.
                </span>
                <GestionarCookies />
              </p>
            </div>
          </footer>

          <NavegacionInferior rutaSitios={rutaSitios} />

        </div>
      </body>
    </html>
  );
}
