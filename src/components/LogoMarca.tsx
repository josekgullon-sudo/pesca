/**
 * El logotipo oficial de Mapa de Pesca: un pin de mapa con un pez recortado
 * dentro y una onda de agua dorada debajo (Opción A, «Pin + pez»).
 *
 * Va en SVG en línea y no como fichero de imagen porque así no hace falta una
 * petición extra y se escala nítido a cualquier tamaño. El degradado verde es
 * propio de la marca, así que no hereda el color del texto.
 *
 * El `id` del degradado tiene que ser único en la página: si el logo aparece
 * dos veces (cabecera y pie) y los dos usaran el mismo `id`, el segundo
 * `url(#…)` apuntaría al primero. Por eso cada sitio le pasa su `idPrefijo`.
 */
export function LogoMarca({
  className = "",
  idPrefijo = "logo-marca",
}: {
  className?: string;
  idPrefijo?: string;
}) {
  const idDegradado = `${idPrefijo}-degradado`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      aria-hidden
      focusable="false"
      className={className}
    >
      <defs>
        <linearGradient
          id={idDegradado}
          x1="16"
          y1="3"
          x2="48"
          y2="61"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#8fe0a6" />
          <stop offset="0.5" stopColor="#5ec47a" />
          <stop offset="1" stopColor="#3aa05c" />
        </linearGradient>
      </defs>
      {/* Pin construido con tangentes reales: círculo centro (32,24.5) r=20.5, punta (32,60.5).
          El pez y su ojo son huecos (fill-rule evenodd). */}
      <path
        fill={`url(#${idDegradado})`}
        fillRule="evenodd"
        d="M32 60.5 L14.55 34.6 A20.5 20.5 0 1 1 49.45 34.6 Z M43.8 23.6 C42.2 19.9 38.2 17.6 33.6 17.8 C29.6 18 26.4 19.7 24.2 22.2 L18.4 17.8 L20.6 23.8 L18.4 29.8 L24.2 25.4 C26.5 27.9 29.8 29.5 33.8 29.6 C38.3 29.7 42.2 27.3 43.8 23.6 Z M38.9 21.7 a1.65 1.65 0 1 0 0.01 0 Z"
      />
      <path
        d="M25.2 35.4c2.1-1.6 4.2-1.6 6.3 0s4.2 1.6 6.3 0"
        fill="none"
        stroke="#e3b55a"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}
