/**
 * Fotos reales de Wikimedia Commons (y alguna de Flickr con licencia libre,
 * en el campo `externa`), curadas a mano en prisma/fotos.json.
 *
 *     npm run fotos                          lo que falte o haya cambiado en fotos.json
 *     npm run fotos -- --todas               vuelve a bajarlo todo lo de fotos.json
 *     npm run fotos -- --solo=especies       solo un tipo (o varios: --solo=sitios,provincias)
 *     npm run fotos -- --comprobar           no descarga ni toca la base de datos: solo
 *                                            comprueba que cada fichero existe en Commons
 *                                            y que su licencia sigue siendo libre
 *
 * Tipos: especies, sitios, provincias, articulos, aparejos.
 *
 * Por qué una lista curada y no una búsqueda automática: la búsqueda en
 * Wikipedia metía falsos positivos (un pantano de La Rioja en la ficha de
 * Sierra Boyera). Aquí cada foto se ha comprobado a mano —título, descripción,
 * categoría y, si la tiene, la posición GPS— antes de entrar en la lista. Lo
 * que no tiene foto libre del propio sitio se queda sin foto: es mejor la
 * ilustración que la foto de otro embalse.
 *
 * Autor y licencia se leen de Commons (extmetadata) en el momento de bajar la
 * foto, no de la lista: si alguien corrige la autoría en Commons, la web la
 * recoge en la siguiente pasada.
 *
 * El nombre del fichero lleva una huella del contenido (sitio-1a2b3c4d5e.webp).
 * La ruta /media sirve con caché «immutable» de un año, así que una foto nueva
 * con el mismo nombre no la vería nadie hasta que caducara la caché. Con la
 * huella, cambiar la foto cambia la URL.
 *
 * Nunca pisa una foto puesta a mano (subida desde la administración) salvo con
 * --todas: solo sustituye lo que vino de aquí.
 *
 * Necesita conexión a internet.
 */

import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const CARPETA = path.join(process.cwd(), "datos");
const LISTA = path.join(process.cwd(), "prisma", "fotos.json");
const AGENTE = "MapaDePesca/1.0 (https://mapadepesca.es)";

/** Ancho final de cada tipo. Commons solo sirve miniaturas de anchos fijos. */
export const TIPOS = {
  especies: { modelo: "especie", ancho: 1200, miniatura: 1280 },
  sitios: { modelo: "sitio", ancho: 1600, miniatura: 1920 },
  provincias: { modelo: "provincia", ancho: 1600, miniatura: 1920 },
  articulos: { modelo: "articulo", ancho: 1600, miniatura: 1920 },
  aparejos: { modelo: "aparejo", ancho: 900, miniatura: 960 },
};

// --- Funciones puras, separadas para poder probarlas sin red ---------------

/** Los campos de Commons vienen con HTML dentro (enlaces al perfil del autor). */
export function limpiarHtml(texto) {
  if (!texto) return null;
  const limpio = texto
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  return limpio || null;
}

/** El autor a veces trae coletillas largas («To contact the author...»). */
export function autorCorto(autor) {
  if (!autor) return "Autor no indicado";
  const sinColeta = autor
    .replace(/\(?\s*to contact the author[^)]*\)?/i, "")
    .replace(/\s*\(talk\)|\s*\(discusión\)/gi, "")
    .trim();
  return sinColeta.length > 80 ? sinColeta.slice(0, 77).trimEnd() + "…" : sinColeta || "Autor no indicado";
}

/** De https://upload.wikimedia.org/.../Micropterus_salmoides.jpg saca el nombre. */
export function nombreDeFichero(url) {
  if (!url) return null;
  try {
    const partes = new URL(url).pathname.split("/").filter(Boolean);
    const indice = partes.indexOf("thumb");
    const bruto = indice === -1 ? partes.at(-1) : partes.at(-2);
    return bruto ? decodeURIComponent(bruto) : null;
  } catch {
    return null;
  }
}

/** Saca autor, licencia, página de origen y miniatura de la respuesta de imageinfo. */
export function leerMetadatos(json) {
  const paginas = json?.query?.pages;
  if (!paginas) return null;

  const pagina = Object.values(paginas)[0];
  const info = pagina?.imageinfo?.[0];
  if (!info) return null;

  const extra = info.extmetadata ?? {};
  return {
    url: info.thumburl ?? info.url ?? null,
    autor: autorCorto(limpiarHtml(extra.Artist?.value)),
    licencia: limpiarHtml(extra.LicenseShortName?.value) ?? "Ver en Commons",
    fuente: info.descriptionurl ?? null,
  };
}

/** ¿Es una licencia que nos deja usar la foto atribuyendo? Sin NC ni ND. */
export function licenciaUsable(licencia) {
  if (!licencia) return false;
  const l = licencia.toLowerCase();
  if (l.includes("fair use") || l.includes("non-free")) return false;
  if (/\bnc\b|\bnd\b|noncommercial|non-commercial|noderiv/.test(l)) return false;
  return (
    l.includes("cc") ||
    l.includes("public domain") ||
    l.includes("dominio público") ||
    l.includes("gfdl") ||
    l.includes("attribution")
  );
}

/**
 * Metadatos de una foto que no está en Commons (Flickr, sobre todo).
 *
 * Commons da autor y licencia por su API; Flickr no sin clave, así que se
 * copian a mano en fotos.json tras comprobarlos en la página de la foto
 * (licencia, autor y, si la tiene, la posición GPS). Solo se aceptan las
 * direcciones de los servidores de imágenes de Flickr y Commons, para que un
 * error al copiar no acabe bajando cualquier cosa.
 */
export function metaExterna(externa) {
  if (!externa || typeof externa !== "object") return null;
  const { url, autor, licencia, fuente } = externa;
  if (![url, autor, licencia, fuente].every((v) => typeof v === "string" && v.trim())) return null;
  let host;
  try {
    host = new URL(url).hostname;
    if (new URL(fuente).protocol !== "https:") return null;
  } catch {
    return null;
  }
  if (!["live.staticflickr.com", "upload.wikimedia.org"].includes(host)) return null;
  return { url, autor: autorCorto(autor), licencia, fuente };
}

/** Nombre con huella del contenido: cambia la foto, cambia la URL. */
export function nombreConHuella(slug, contenido) {
  const huella = createHash("sha256").update(contenido).digest("hex").slice(0, 10);
  return slug + "-" + huella + ".webp";
}

/** ¿Este fichero es una versión de la foto de este slug (con o sin huella)? */
export function esVersionDe(fichero, slug) {
  return fichero === slug + ".webp" || new RegExp("^" + slug.replace(/[-]/g, "\\-") + "-[0-9a-f]{10}\\.webp$").test(fichero);
}

/** ¿La foto actual la puso este script (o la versión anterior), y no una persona? */
export function esDelScript(imagenUrl, carpeta, slug) {
  if (!imagenUrl) return true;
  const fichero = imagenUrl.split("?")[0].split("/").at(-1) ?? "";
  return imagenUrl.startsWith("/media/" + carpeta + "/") && esVersionDe(fichero, slug);
}

/**
 * Qué hay que hacer, según los argumentos.
 *
 * Se prueba porque equivocarse aquí no se deshace: al cambiar la imagen se
 * borra del disco la anterior.
 */
export function queHacer(argv) {
  const puesto = argv.find((a) => a.startsWith("--solo="));
  const solo = puesto?.slice("--solo=".length);
  const validos = Object.keys(TIPOS);
  let tipos = validos;
  if (puesto !== undefined) {
    tipos = (solo ?? "").split(",").map((t) => t.trim()).filter(Boolean);
    const malos = tipos.filter((t) => !validos.includes(t));
    if (tipos.length === 0 || malos.length > 0) {
      throw new Error("--solo acepta " + validos.join(", ") + ', no "' + solo + '".');
    }
  }
  return {
    todas: argv.includes("--todas"),
    comprobar: argv.includes("--comprobar"),
    tipos,
  };
}

// --- Red -------------------------------------------------------------------

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function pedir(url, comoJson = true) {
  for (let intento = 0; intento < 5; intento++) {
    try {
      const respuesta = await fetch(url, {
        headers: { "User-Agent": AGENTE },
        signal: AbortSignal.timeout(60_000),
      });
      if (respuesta.ok) {
        if (!comoJson) return Buffer.from(await respuesta.arrayBuffer());
        const datos = await respuesta.json();
        if (!datos.error) return datos;
      } else if (respuesta.status === 404) {
        throw new Error("HTTP 404");
      }
    } catch (error) {
      if (String(error.message).includes("404")) throw error;
    }
    await esperar(2000 * (intento + 1));
  }
  throw new Error("Commons no responde: " + url.slice(0, 80));
}

async function metadatos(archivo, miniatura) {
  const titulo = archivo.startsWith("File:") ? archivo : "File:" + archivo;
  const datos = await pedir(
    "https://commons.wikimedia.org/w/api.php?action=query&format=json" +
      "&prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=" + miniatura +
      "&titles=" + encodeURIComponent(titulo),
  );
  return leerMetadatos(datos);
}

// --- Programa --------------------------------------------------------------

async function borrarVersionesViejas(carpeta, slug, actual) {
  const dir = path.join(CARPETA, carpeta);
  for (const f of await readdir(dir).catch(() => [])) {
    if (f !== actual && esVersionDe(f, slug)) await unlink(path.join(dir, f)).catch(() => {});
  }
}

async function main() {
  const { prisma } = await import("../src/lib/prisma.ts");
  const plan = queHacer(process.argv.slice(2));
  const lista = JSON.parse(await readFile(LISTA, "utf8"));
  const resumen = {};
  const fallos = [];

  try {
    for (const tipo of plan.tipos) {
      const { modelo, ancho, miniatura } = TIPOS[tipo];
      const entradas = Object.entries(lista[tipo] ?? {});
      resumen[tipo] = { lista: entradas.length, nuevas: 0, alDia: 0, aMano: 0, fallos: 0 };
      if (entradas.length === 0) continue;
      console.log("\n" + tipo + " (" + entradas.length + "):");

      for (const [slug, entrada] of entradas) {
        const etiqueta = tipo + "/" + slug;
        try {
          const registro = await prisma[modelo].findFirst({
            where: { slug },
            select: { id: true, imagenUrl: true, imagenFuente: true },
          });
          if (!registro) throw new Error("no existe en la base de datos");

          const meta = entrada.externa
            ? metaExterna(entrada.externa)
            : await metadatos(entrada.archivo, miniatura);
          if (!meta?.url) {
            throw new Error(entrada.externa ? "datos de la foto externa incompletos" : "no está en Commons: " + entrada.archivo);
          }
          if (!licenciaUsable(meta.licencia)) throw new Error("licencia no usable (" + meta.licencia + ")");

          if (plan.comprobar) {
            console.log("  ✓ " + etiqueta + " — " + meta.licencia + " — " + meta.autor);
            resumen[tipo].alDia++;
            continue;
          }

          if (!plan.todas && registro.imagenUrl && !esDelScript(registro.imagenUrl, tipo, slug)) {
            console.log("  · " + etiqueta + " tiene foto puesta a mano; no se toca");
            resumen[tipo].aMano++;
            continue;
          }

          const original = await pedir(meta.url, false);
          const procesada = await sharp(original)
            .rotate()
            .resize({ width: ancho, withoutEnlargement: true, fit: "inside" })
            .webp({ quality: 80, effort: 5 })
            .toBuffer();
          const nombre = nombreConHuella(slug, procesada);
          const ruta = "/media/" + tipo + "/" + nombre;

          if (!plan.todas && registro.imagenUrl === ruta && registro.imagenFuente === meta.fuente) {
            resumen[tipo].alDia++;
            await mkdir(path.join(CARPETA, tipo), { recursive: true });
            await writeFile(path.join(CARPETA, tipo, nombre), procesada);
            continue;
          }

          await mkdir(path.join(CARPETA, tipo), { recursive: true });
          await writeFile(path.join(CARPETA, tipo, nombre), procesada);
          await prisma[modelo].update({
            where: { id: registro.id },
            data: {
              imagenUrl: ruta,
              imagenAutor: meta.autor,
              imagenLicencia: meta.licencia,
              imagenFuente: meta.fuente,
            },
          });
          await borrarVersionesViejas(tipo, slug, nombre);
          resumen[tipo].nuevas++;
          console.log("  ✓ " + etiqueta + " — " + Math.round(procesada.length / 1024) + " KB — " + meta.licencia + " — " + meta.autor);
        } catch (error) {
          resumen[tipo].fallos++;
          fallos.push(etiqueta + ": " + error.message);
          console.log("  ✗ " + etiqueta + " — " + error.message);
        }
        await esperar(300);
      }
    }
  } finally {
    await prisma.$disconnect();
  }

  console.log("\nResumen:");
  for (const [tipo, r] of Object.entries(resumen)) {
    console.log("  " + tipo.padEnd(11) + " en lista " + r.lista + " · nuevas " + r.nuevas + " · al día " + r.alDia + " · a mano " + r.aMano + " · fallos " + r.fallos);
  }
  const huecos = lista.sinFoto ?? {};
  for (const [tipo, slugs] of Object.entries(huecos)) {
    if (plan.tipos.includes(tipo) && Object.keys(slugs).length > 0) {
      console.log("  sin foto libre verificada (" + tipo + "): " + Object.keys(slugs).join(", "));
    }
  }
  if (fallos.length > 0) process.exitCode = 1;
}

// Cuando se importa desde un test no se ejecuta el programa.
if (path.basename(process.argv[1] ?? "") === "fotos.mjs") {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
