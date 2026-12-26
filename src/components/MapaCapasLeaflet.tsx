"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useEffect, useMemo, useState } from "react";
import { ETIQUETA_TIPO_SITIO, type TipoSitio } from "@/lib/enums";
import { formatearTiempo } from "@/lib/ubicacion";
import {
  ETIQUETA_TIPO_ALOJAMIENTO,
  formatearKmDirectorio,
  nombreProvincia,
  urlComoLlegar,
  type TipoAlojamiento,
} from "@/lib/directorio";
import type { SitioMapa } from "./MapaLeaflet";

export type SitioEnlazado = { slug: string; nombre: string; provincia: string; distanciaKm: number };

export type AlojamientoMapa = {
  slug: string;
  nombre: string;
  tipo: TipoAlojamiento;
  provincia: string;
  municipio: string;
  lat: number;
  lng: number;
  web: string | null;
  aPieDeAgua: boolean;
  servicios: string[];
  sitios: SitioEnlazado[];
};

export type TiendaMapa = {
  slug: string;
  nombre: string;
  provincia: string;
  municipio: string;
  direccion: string;
  lat: number;
  lng: number;
  web: string | null;
  especialidades: string[];
};

export const COLOR_ALOJAMIENTO = "#b45309";
export const COLOR_TIENDA = "#1f4e6b";

const COLOR_POR_TIPO: Record<string, string> = {
  embalse: "#33633d",
  rio: "#416f87",
  canal: "#857659",
};

// Iconos en línea (trazo blanco) dentro del marcador.
const SVG_TIENDA =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12v8h13v-8"/><path d="M10 20v-4.5h4V20"/></svg>';
const SVG_CAMPING =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 3.5 20h17z"/><path d="M12 11.5 8.8 20"/><path d="M12 11.5 15.2 20"/></svg>';
const SVG_CASA =
  '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/></svg>';

/** Chincheta de sitio: la misma forma de siempre, para que se reconozca. */
function iconoSitio(sitio: SitioMapa) {
  const color = sitio.avisoGrave ? "#b3261e" : (COLOR_POR_TIPO[sitio.tipo] ?? "#33633d");
  return L.divIcon({
    className: "",
    html: `<span style="
      position:absolute;left:11px;top:11px;
      display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);background:${color};
      border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)"></span>`,
    iconSize: [44, 44],
    iconAnchor: [22, 33],
    popupAnchor: [0, -28],
  });
}

/** Alojamiento: cuadrado redondeado ámbar con tienda de campaña o casa. */
function iconoAlojamiento(a: AlojamientoMapa) {
  const svg = a.tipo === "camping" ? SVG_CAMPING : SVG_CASA;
  const insignia = a.aPieDeAgua
    ? `<span style="position:absolute;right:-6px;top:-6px;width:15px;height:15px;border-radius:50%;
        background:#1d7fa8;border:2px solid #fff;display:flex;align-items:center;justify-content:center">
        <svg viewBox="0 0 24 24" width="9" height="9" fill="#fff" aria-hidden="true"><path d="M12 2.5c3.5 4.6 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.5-6.4 6-11z"/></svg>
      </span>`
    : "";
  return L.divIcon({
    className: "",
    html: `<span style="position:absolute;left:8px;top:8px;display:flex;align-items:center;justify-content:center;
      width:28px;height:28px;border-radius:9px;background:${COLOR_ALOJAMIENTO};
      border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)">${svg}${insignia}</span>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -16],
  });
}

/** Tienda de pesca: círculo azul petróleo con un toldo de tienda. */
function iconoTienda() {
  return L.divIcon({
    className: "",
    html: `<span style="position:absolute;left:8px;top:8px;display:flex;align-items:center;justify-content:center;
      width:28px;height:28px;border-radius:50%;background:${COLOR_TIENDA};
      border:2.5px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5)">${SVG_TIENDA}</span>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -16],
  });
}

function Encuadrar({ puntos }: { puntos: [number, number][] }) {
  const mapa = useMap();
  const clave = puntos.map((p) => p.join(",")).join(";");
  useEffect(() => {
    if (puntos.length === 0) return;
    mapa.fitBounds(L.latLngBounds(puntos), { padding: [40, 40], maxZoom: 12 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapa, clave]);
  return null;
}

const BOTON_POPUP =
  "inline-flex min-h-11 items-center rounded-lg border-2 border-borde bg-fondo-elevado px-3 text-sm font-bold no-underline";

function BotonesPopup({ punto, web }: { punto: { lat: number; lng: number }; web: string | null }) {
  return (
    <span className="mt-2 flex flex-wrap gap-2">
      <a href={urlComoLlegar(punto)} target="_blank" rel="noopener noreferrer" className={BOTON_POPUP}>
        Cómo llegar ↗
      </a>
      {web && (
        <a href={web} target="_blank" rel="noopener noreferrer" className={BOTON_POPUP}>
          Web oficial ↗
        </a>
      )}
    </span>
  );
}

function Chip({
  activo,
  onClick,
  color,
  children,
  etiqueta,
}: {
  activo: boolean;
  onClick: () => void;
  color: string;
  children: React.ReactNode;
  etiqueta: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={activo}
      aria-label={etiqueta}
      onClick={onClick}
      className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border-2 px-2 text-center text-[0.8rem] font-bold leading-tight transition-colors md:shrink-0 md:gap-2 md:px-3 md:text-sm ${
        activo ? "border-transparent text-white" : "border-borde bg-fondo-elevado text-texto"
      }`}
      style={activo ? { background: color } : undefined}
    >
      <span
        aria-hidden
        className="inline-block h-3 w-3 shrink-0 rounded-full border-2"
        style={{ background: activo ? "#fff" : color, borderColor: activo ? "#fff" : color }}
      />
      {children}
    </button>
  );
}

export default function MapaCapasLeaflet({
  sitios,
  alojamientos,
  tiendas,
  capaInicial,
}: {
  sitios: SitioMapa[];
  alojamientos: AlojamientoMapa[];
  tiendas: TiendaMapa[];
  capaInicial?: string;
}) {
  const [verSitios, setVerSitios] = useState(true);
  const [verAlojamientos, setVerAlojamientos] = useState(true);
  const [verTiendas, setVerTiendas] = useState(true);
  const [soloPie, setSoloPie] = useState(capaInicial === "pie");

  // Desde un directorio se puede llegar pidiendo una capa concreta.

  const alojamientosVisibles = useMemo(
    () => (verAlojamientos ? alojamientos.filter((a) => !soloPie || a.aPieDeAgua) : []),
    [alojamientos, verAlojamientos, soloPie],
  );
  const tiendasVisibles = verTiendas ? tiendas : [];
  const sitiosVisibles = verSitios ? sitios : [];
  const totalPie = alojamientos.filter((a) => a.aPieDeAgua).length;

  const puntos: [number, number][] = [
    ...sitiosVisibles.map((s) => [s.latitud, s.longitud] as [number, number]),
    ...alojamientosVisibles.map((a) => [a.lat, a.lng] as [number, number]),
    ...tiendasVisibles.map((t) => [t.lat, t.lng] as [number, number]),
  ];

  return (
    <div>
      <div
        role="group"
        aria-label="Capas del mapa"
        className="mb-3 grid grid-cols-2 gap-2 md:flex md:flex-wrap"
      >
        <Chip
          activo={verSitios}
          onClick={() => setVerSitios((v) => !v)}
          color="#33633d"
          etiqueta={`Sitios de pesca (${sitios.length})`}
        >
          Sitios de pesca <span className="tabular-nums">({sitios.length})</span>
        </Chip>
        <Chip
          activo={verAlojamientos}
          onClick={() =>
            setVerAlojamientos((v) => {
              if (v) setSoloPie(false);
              return !v;
            })
          }
          color={COLOR_ALOJAMIENTO}
          etiqueta={`Alojamientos y campings (${alojamientos.length})`}
        >
          Alojamientos y campings <span className="tabular-nums">({alojamientos.length})</span>
        </Chip>
        <Chip
          activo={verTiendas}
          onClick={() => setVerTiendas((v) => !v)}
          color={COLOR_TIENDA}
          etiqueta={`Tiendas de pesca (${tiendas.length})`}
        >
          Tiendas de pesca <span className="tabular-nums">({tiendas.length})</span>
        </Chip>
        <button
          type="button"
          aria-pressed={soloPie && verAlojamientos}
          onClick={() => {
            if (soloPie && verAlojamientos) {
              setSoloPie(false);
            } else {
              setSoloPie(true);
              setVerAlojamientos(true);
            }
          }}
          className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full border-2 px-2 text-center text-[0.8rem] font-bold leading-tight md:px-3 md:text-sm ${
            soloPie && verAlojamientos
              ? "border-[#1d7fa8] bg-[#e3f1f7] text-[#155e7a]"
              : "border-borde bg-fondo-elevado text-texto"
          }`}
        >
          <span aria-hidden>💧</span> Solo a pie de agua <span className="tabular-nums">({totalPie})</span>
        </button>
      </div>

      <div className="h-[60vh] min-h-80 overflow-hidden rounded-xl border border-borde md:h-[70vh]">
        <MapContainer
          center={[37.6, -5.8]}
          zoom={9}
          scrollWheelZoom
          className="h-full w-full rounded-xl"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            maxZoom={19}
          />
          <Encuadrar puntos={puntos} />

          {sitiosVisibles.map((s) => (
            <Marker
              key={"s-" + s.provincia + "-" + s.slug}
              position={[s.latitud, s.longitud]}
              icon={iconoSitio(s)}
              title={s.nombre}
            >
              <Popup>
                <span className="block text-base font-bold leading-tight">{s.nombre}</span>
                <span className="block text-sm">
                  {ETIQUETA_TIPO_SITIO[s.tipo as TipoSitio]} · {s.municipio}
                </span>
                {s.tiempoUsuarioMin !== undefined && (
                  <span className="block text-sm tabular-nums">
                    A aprox. {formatearTiempo(s.tiempoUsuarioMin)} en coche
                  </span>
                )}
                {s.avisoGrave && (
                  <span className="mt-1 block text-sm font-bold text-[#b3261e]">⚠ Aviso sanitario grave</span>
                )}
                <a
                  href={`/${s.provincia}/${s.slug}`}
                  className="mt-1 inline-flex min-h-11 items-center font-bold underline"
                >
                  Ver la ficha
                </a>
              </Popup>
            </Marker>
          ))}

          {alojamientosVisibles.map((a) => (
            <Marker
              key={"a-" + a.slug}
              position={[a.lat, a.lng]}
              icon={iconoAlojamiento(a)}
              title={a.nombre}
              zIndexOffset={200}
            >
              <Popup maxWidth={280} minWidth={210} autoPanPaddingTopLeft={[52, 12]} autoPanPaddingBottomRight={[12, 12]}>
                <span
                  className="inline-flex rounded-md px-1.5 py-0.5 text-xs font-bold text-white"
                  style={{ background: COLOR_ALOJAMIENTO }}
                >
                  {ETIQUETA_TIPO_ALOJAMIENTO[a.tipo]}
                  {a.aPieDeAgua ? " · A pie de embalse" : ""}
                </span>
                <span className="mt-1 block text-base font-bold leading-tight">{a.nombre}</span>
                <span className="block text-sm">
                  {a.municipio} ({nombreProvincia(a.provincia)})
                </span>
                {a.servicios.length > 0 && (
                  <span className="mt-1.5 flex flex-wrap gap-1">
                    {a.servicios.slice(0, 5).map((s) => (
                      <span key={s} className="rounded-md bg-chip-fondo px-1.5 py-0.5 text-xs font-semibold text-chip-texto">
                        {s}
                      </span>
                    ))}
                  </span>
                )}
                {a.sitios.length > 0 && (
                  <span className="mt-1.5 block text-sm">
                    <span className="font-semibold">Pesca cerca: </span>
                    {a.sitios.map((s, i) => (
                      <span key={s.provincia + s.slug}>
                        {i > 0 && " · "}
                        <a href={`/${s.provincia}/${s.slug}`} className="font-semibold underline">
                          {s.nombre}
                        </a>{" "}
                        <span className="tabular-nums text-texto-suave">({formatearKmDirectorio(s.distanciaKm)})</span>
                      </span>
                    ))}
                  </span>
                )}
                <BotonesPopup punto={a} web={a.web} />
              </Popup>
            </Marker>
          ))}

          {tiendasVisibles.map((t) => (
            <Marker
              key={"t-" + t.slug}
              position={[t.lat, t.lng]}
              icon={iconoTienda()}
              title={t.nombre}
              zIndexOffset={100}
            >
              <Popup maxWidth={280} minWidth={210} autoPanPaddingTopLeft={[52, 12]} autoPanPaddingBottomRight={[12, 12]}>
                <span
                  className="inline-flex rounded-md px-1.5 py-0.5 text-xs font-bold text-white"
                  style={{ background: COLOR_TIENDA }}
                >
                  Tienda de pesca
                </span>
                <span className="mt-1 block text-base font-bold leading-tight">{t.nombre}</span>
                <span className="block text-sm">
                  {t.municipio} ({nombreProvincia(t.provincia)})
                </span>
                <span className="block text-sm text-texto-suave">{t.direccion}</span>
                {t.especialidades.length > 0 && (
                  <span className="mt-1.5 flex flex-wrap gap-1">
                    {t.especialidades.slice(0, 5).map((s) => (
                      <span key={s} className="rounded-md bg-chip-fondo px-1.5 py-0.5 text-xs font-semibold text-chip-texto">
                        {s}
                      </span>
                    ))}
                  </span>
                )}
                <BotonesPopup punto={t} web={t.web} />
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold" aria-label="Leyenda del mapa">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-3 w-3 rounded-full bg-[#33633d]" /> Sitio de pesca
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-3 w-3 rounded-[4px]" style={{ background: COLOR_ALOJAMIENTO }} /> Alojamiento o camping
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-3 w-3 rounded-full" style={{ background: "#1d7fa8" }} /> A pie de agua
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-3 w-3 rounded-full" style={{ background: COLOR_TIENDA }} /> Tienda de pesca
        </li>
      </ul>

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/alojamientos" className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-2">
          Ver los {alojamientos.length} alojamientos y campings
        </Link>
        <Link href="/tiendas" className="inline-flex min-h-11 items-center font-semibold text-acento underline underline-offset-2">
          Ver las {tiendas.length} tiendas de pesca
        </Link>
      </p>
    </div>
  );
}
