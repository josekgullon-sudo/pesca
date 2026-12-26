"use client";

import dynamic from "next/dynamic";
import type { AlojamientoMapa, TiendaMapa } from "./MapaCapasLeaflet";
import type { SitioMapa } from "./MapaLeaflet";

/** Leaflet toca `window`: igual que MapaSitios, se carga solo en el navegador. */
const MapaCapasLeaflet = dynamic(() => import("./MapaCapasLeaflet"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] min-h-80 w-full items-center justify-center rounded-xl border border-borde bg-fondo-elevado md:h-[70vh]">
      <p className="text-texto-suave">Cargando el mapa…</p>
    </div>
  ),
});

export function MapaCapas(props: {
  sitios: SitioMapa[];
  alojamientos: AlojamientoMapa[];
  tiendas: TiendaMapa[];
  capaInicial?: string;
}) {
  return <MapaCapasLeaflet {...props} />;
}
