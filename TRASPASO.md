# Traspaso del proyecto

Documento de entrega para quien continúe **Mapa de Pesca** (`mapadepesca.es`).
Escrito el 19 de septiembre de 2026, al final de la etapa anterior. Todo lo que
dice de Search Console y del servidor es cierto a esa fecha; si estás leyendo
esto mucho después, compruébalo antes de fiarte.

> **Lo que NO está aquí, a propósito:** accesos, IPs, hostnames, rutas del
> servidor y datos personales. Este repositorio puede leerlo cualquiera que
> tenga acceso a él, y un documento de traspaso es exactamente donde un
> atacante buscaría. Eso se pide al dueño por un canal privado.

---

## 1. Qué es esto

Una guía de pesca continental de Andalucía. No es un blog ni un directorio: la
parte que la hace útil es que **responde a lo que hay que hacer con el pez que
tienes en la mano**, embalse por embalse, según la normativa de especies
exóticas invasoras, que cambia de una provincia a la de al lado.

Next.js 15 (App Router) + Prisma + SQLite, autoalojada en un VPS con Docker
Compose y Caddy delante. Sin servicios de pago, sin API de terceros salvo
OpenStreetMap para las teselas del mapa y Open-Meteo para el tiempo.

---

## 2. Lo primero que hay que saber (o te va a morder)

### `main` está muerta. La rama de producción es otra.

```
claude/fishing-app-sevilla-mdhbzr    84 commits por delante de main
main                                 0 commits que la rama no tenga
```

**Todo el proyecto vive en `claude/fishing-app-sevilla-mdhbzr`.** Nunca se ha
fusionado a `main`. No trabajes sobre `main`: está en el estado del primer día.

### Cómo se despliega (desde el 29 de diciembre de 2026)

**La imagen se compila fuera del servidor y se sube ya hecha.** Es el único
procedimiento válido. Desde el ordenador que despliega, con el commit ya hecho
(y subido a GitHub, para que la copia del repo en el servidor se actualice):

```bash
scripts/desplegar-imagen.sh              # despliega el HEAD de la rama
scripts/desplegar-imagen.sh --limpiar    # y deja solo las 3 últimas etiquetas (más pre-* y latest)
scripts/desplegar-imagen.sh --modo archivo   # si el túnel falla: docker save | zstd | ssh | docker load
```

Qué hace, en orden, y para en seco en cuanto algo falla:

1. Exige estar en `claude/fishing-app-sevilla-mdhbzr` con el árbol limpio.
2. Compila con `git archive HEAD | docker build --build-arg VERSION_APP=<sha corto>`
   (linux/amd64): exactamente el commit, sin ficheros sueltos de la copia local.
3. Sube la imagen: `docker push` a un registro en `127.0.0.1` del ordenador que
   despliega y `docker pull` en el servidor por un túnel SSH inverso. Solo
   viajan las capas que el servidor no tiene.
4. En el servidor: copia de la BD (`sqlite3 .backup`), del `.env` y del vhost
   de nginx a la carpeta de copias, y etiqueta la imagen en marcha como
   `mapadepesca-app:pre-<sha>`.
5. **Prueba previa**: arranca la imagen nueva en otro puerto con una *copia*
   del volumen y espera a que `/` y `/ads.txt` den 200. Si no arranca, la web
   no se ha tocado.
6. Recrea **solo** `pesca-app-1` con los parámetros de siempre (`--restart
   unless-stopped --cpus 1.5 --memory 1g -p 127.0.0.1:3040:3000 -v
   pesca_datos:/app/datos --env-file .env`), vacía la caché de nginx de esta web
   y comprueba: `VERSION_APP` = commit, meta de AdSense, GA4, `/ads.txt`,
   `/sitemap.xml`, la primera ficha /<provincia>/<sitio> del propio sitemap y un artículo.
7. Si algo falla, **vuelve sola a `pre-<sha>`**. Si va bien, etiqueta la imagen
   como `mapadepesca-app:latest` (la usa el cron del nivel de embalses) y hace
   `git merge --ff-only` en la copia del repo del servidor, como usuario normal.

Deja un registro con fecha y hora de cada paso. Rutas del servidor y accesos
salen de un fichero de configuración **fuera del repo** (ver la cabecera del
script); pídeselo al dueño.

Tiempos medidos el 29/12/2026: compilar en el servidor tardaba 20-30 min y a
veces se colgaba; ahora compilar son ~80 s, y el despliegue completo con la
imagen subida, ~1,5 min. La web está sin servicio unos 18 s (parar, migrar,
sembrar y arrancar); nginx sirve mientras tanto lo que tenga en caché. La
primera subida al servidor fue entera (~400 MB, ~18 min por la subida lenta
del ordenador que despliega); las siguientes, solo lo que cambia.

**Volver atrás a mano** (en el servidor, como root):

```bash
docker stop pesca-app-1 && docker rm pesca-app-1
docker run -d --name pesca-app-1 --restart unless-stopped --cpus 1.5 --memory 1g \
  -p 127.0.0.1:3040:3000 -v pesca_datos:/app/datos --env-file .env mapadepesca-app:pre-<sha>
# vaciar la caché de nginx de esta web y comprobar: docker exec pesca-app-1 printenv VERSION_APP
```

Si lo roto fueran los datos, las copias de la BD están junto a las del `.env`
y el vhost, con el nombre `*.pre-<sha>-<fecha>`.

**Lo que ya no se hace:**

- **No compilar en el servidor** (`docker build` allí). Comparte máquina con
  servicios pesados: tardaba 20-30 min, se colgaba y les quitaba CPU.
- **No `docker system prune`** ni borrar imágenes que no sean
  `mapadepesca-app`: el servidor aloja otros proyectos.
- **No tocar otros contenedores** ni el resto de vhosts de nginx.
- **El push ya no despliega.** El workflow `.github/workflows/desplegar.yml`
  está desactivado a mano en GitHub desde diciembre de 2026 (apuntaba al
  hosting anterior). No lo reactives: desplegaría por el método viejo.

### Hay más de un VPS en esa cuenta, y solo uno sirve la web

Los datos de acceso, hostnames y rutas **no están en este repositorio a
propósito**: pídeselos al dueño. Dos cosas que sí conviene que consten aquí
porque son errores que ya se han cometido:

- **Comprueba el hostname antes de tocar nada.** En la etapa anterior se
  perdió un rato entero diagnosticando en la máquina equivocada, que ni
  siquiera tenía Docker instalado.
- **Trabaja con el usuario de despliegue, nunca como root.** Un `git pull`
  como root deja ficheros suyos dentro de `.git` y el despliegue automático
  empieza a fallar por permisos.

---

## 3. Dónde vive cada cosa

| Qué | Dónde |
| --- | --- |
| Código | `github.com/josekgullon-sudo/pesca`, rama `claude/fishing-app-sevilla-mdhbzr` |
| Web | `https://mapadepesca.es` |
| Analítica | `https://analitica.mapadepesca.es` (Umami autoalojado, en el mismo VPS) |
| Base de datos | SQLite, dentro del volumen Docker `datos` |
| Fotos subidas | el mismo volumen `datos` |
| Search Console | propiedad `mapadepesca.es`, del dueño del proyecto |

**Lo único irreemplazable es el volumen `datos`**: base de datos y fotos. Hay
`docker/copia-de-seguridad.sh` y el despliegue la hace antes de reconstruir.

### Variables de entorno

Están en `.env` **del servidor**, no en el repo. `.env.example` las documenta
todas con comentarios. Las que importan:

- `AUTH_SECRET` — firma de sesiones.
- `URL_BASE` — de aquí salen sitemap, canónicas y tarjetas al compartir. Si se
  cambia por error, Google desindexa la web en días.
- `UMAMI_*` y `DOMINIO_ANALITICA` — la analítica. Umami va en un **perfil** de
  Compose (`docker compose --profile analitica up -d`) y ninguna de sus
  variables es obligatoria, a propósito: ver el comentario en `docker-compose.yml`.
- `RESPONSABLE_NOMBRE` / `RESPONSABLE_CONTACTO` / `LEGAL_NIF` /
  `LEGAL_DOMICILIO` — titular para el aviso legal, la política de privacidad
  y contacto (`src/lib/titular.ts`). **Son datos personales y por eso no
  están en el repo.** Un dato vacío no se pinta: la línea desaparece.
- `ADSENSE_ID` y `ADSENSE_SLOT*` — publicidad. Ver «AdSense y
  consentimiento» más abajo.

### AdSense y consentimiento (29 de diciembre de 2026)

- **ID de editor**: `ca-pub-5547030544454057`, valor por defecto en
  `src/lib/adsense.ts`. `ADSENSE_ID` en el `.env` lo sustituye sin
  recompilar (todas las páginas son dinámicas: basta con recrear el
  contenedor y vaciar la caché de nginx). `ADSENSE_ID=desactivado` lo apaga.
- Con ID se pintan en todas las páginas: `adsbygoogle.js?client=…`, la meta `google-adsense-account` y `/ads.txt` con
  `google.com, pub-…, DIRECT, f08c47fec0942fa0`. Sin ID, `/ads.txt` da 404 a
  propósito: un ads.txt vacío prohíbe vender anuncios y se olvida al activar.
- **adsbygoogle.js no va en el HTML**: lo inyecta `CargarAdSense` tras la
  hidratación, a la primera interacción o 3 s después de `load`. Con el
  `<script>` en el `<head>`, AdSense metía sus scripts antes de que React
  hidratara y daba el error #418 en 7 de 8 cargas (con repintado completo), y
  Lighthouse móvil de la portada bajaba de 90-96 a 57-86. La verificación del
  sitio va por la meta y por /ads.txt.
- **Huecos manuales** (`HuecoAnuncio`, en fichas, artículos y listados,
  siempre debajo de los datos clave): solo existen si hay `ADSENSE_SLOT` o
  `ADSENSE_SLOT_SITIO` / `_ARTICULO` / `_LISTADO` con un ID de bloque
  numérico. Sin bloque, ni caja ni altura. Con el script basta para la revisión
  y para los anuncios automáticos.
- **Consentimiento**: no hay banner propio (se retiró para no enseñar dos).
  `src/lib/consentimiento.ts` fija Consent Mode v2 con `ad_storage`,
  `ad_user_data`, `ad_personalization` y `analytics_storage` en
  `denied` antes de cualquier etiqueta. Lo actualiza el CMP certificado de
  Google (TCF v2.2), que llega con el script de AdSense.
- **Último paso, en AdSense** (lo hace el dueño): Privacidad y mensajes →
  Consentimiento europeo → crear y publicar el mensaje para mapadepesca.es,
  con la opción de «Gestionar opciones» y el enlace a /politica-privacidad.
  **Mientras no se publique, en el EEE no sale ningún banner, todo sigue
  denegado y GA4 solo recibe pings sin cookies**: las sesiones de GA4 caerán
  hasta entonces.
- «Gestionar cookies» (pie y /politica-cookies) llama a
  `googlefc.showRevocationMessage`; sin CMP, lleva a /politica-cookies#gestionar.
- Páginas legales: /sobre-nosotros, /contacto, /aviso-legal,
  /politica-privacidad y /politica-cookies, enlazadas desde el pie. Fecha de
  revisión en `src/lib/legal.ts`.

---

## 4. Cómo se opera

Para desplegar, ver «Cómo se despliega» en el apartado 2. Lo demás, desde el
servidor, dentro del contenedor:

```bash
docker/actualizar-niveles.sh --probar                             # nivel de embalses, en seco
docker/actualizar-niveles.sh                                      # lo aplica (cron: miércoles 07:20)
docker exec -t pesca-app-1 npm run fotos -- --solo=especies      # fotos de Commons
docker exec -t pesca-app-1 npm run admin -- correo@ejemplo.com   # da rol de administrador
docker exec pesca-app-1 printenv VERSION_APP                     # qué commit corre
```

**El nivel no se lanza con `docker exec` dentro de `pesca-app-1`**: leer el
boletín pasa de 1 GB y el contenedor de la web tiene ese límite, así que el OOM
mataba el proceso a medias y los 66 embalses se quedaban «sin dato de nivel».
`docker/actualizar-niveles.sh` lo corre en un contenedor aparte con 3 GB.

`VERSION_APP` lleva el SHA corto grabado en la imagen. Se añadió porque hubo
**tres diagnósticos falsos seguidos** por ejecutar comandos antes de que el
despliegue hubiera entrado. Úsalo siempre antes de concluir nada.

En local: `npm ci`, `cp .env.example .env`, generar `AUTH_SECRET`,
`npx prisma migrate deploy`, `npx tsx prisma/seed.ts`, `npm run dev`.
Tras cualquier migración, **`npx prisma generate`** o TypeScript falla.

---

## 5. Cómo está hecho

### Datos

El contenido no se edita en una interfaz: **vive en el seed**, en
`prisma/seed.ts` (Sevilla + especies + técnicas + aparejos),
`prisma/cadiz.ts`, `prisma/andalucia.ts` (las otras seis provincias) y
`prisma/articulos.ts` (el blog). El seed es idempotente y **se ejecuta en cada
arranque del contenedor**.

Eso tiene una consecuencia que ya ha causado un fallo: **lo que el seed incluye,
lo pisa en cada arranque**. Por eso:

- `imagenUrl` no está en los datos del seed: las fotos subidas a mano sobreviven.
- `capacidadHm3` solo se escribe si el embalse **no** ha emparejado con el
  boletín hidrológico. Si no, la ficha diría «40 de 113 hm³» al lado de un
  «40 %» calculado sobre 101.
- El rol y la contraseña de un usuario que ya existe no se tocan.

Modelos: `Usuario`, `Provincia`, `Sitio`, `Especie`, `SitioEspecie`, `Tecnica`,
`Aparejo`, `AparejoEspecie`, `AparejoSitio`, `Salida`, `Captura`, `FotoCaptura`,
`Articulo`.

### Lo que no es obvio en el código

- **`src/lib/solunar.ts`** — astronomía propia (Meeus), sin librerías: sol,
  luna, orto y ocaso, fases, periodos solunares y una nota del 0 al 100. Tiene
  15 pruebas que lo validan **contra hechos externos comprobables** (la duración
  del día según la fórmula del ángulo horario, el solsticio, las lunas nuevas
  reales de agosto de 2026), no contra sus propios resultados. Si lo tocas, esas
  pruebas son lo que impide que se rompa en silencio.
- **`src/lib/boletin-embalses.ts`** — lee el boletín del Ministerio, que es un
  ZIP con una base de Access dentro, en JavaScript puro. La tabla tiene 719.725
  filas; se leen solo 4 columnas. **`AGUA_TOTAL` es la capacidad y `AGUA_ACTUAL`
  el volumen de hoy**, no al revés: confundirlas deja todos los embalses al
  100 %, que es un fallo que además parece verosímil. Hay prueba con los nombres
  reales de las columnas.
- **`src/lib/historico-embalses.ts`** — la mediana de lo que lleva cada embalse
  por estas mismas fechas, sacada de los años anteriores del propio boletín.
  Sin esto, el ranking de embalses del calendario no ordenaba nada: en agosto
  casi todos los embalses andaluces van por encima del 60 %.
- **`src/lib/markdown.tsx`** — Markdown propio, a mano, sin librería y sin
  `dangerouslySetInnerHTML`. **No admite tablas, imágenes ni HTML, a propósito.**
  Si escribes una tabla en un artículo, sale como texto con tuberías.
- **`src/lib/filtros-sitios.ts`** — los filtros viven en la URL, no en estado de
  React. Funciona sin JavaScript y cada combinación se puede compartir.

### Pruebas

```bash
npm test        # 8 ficheros de pruebas
npm run lint
npx tsc --noEmit
npm run build
```

Las pruebas no son decorativas: han encontrado un `--solo=` vacío que se colaba
y bajaba todo igualmente, y un número mágico que hacía que «no lo sé» puntuara
peor que «sé que no». Antes de cualquier push, los cuatro comandos.

---

## 6. Las reglas del proyecto

Esto es lo más importante del traspaso y lo que no se deduce leyendo el código.
**La web se juega su valor en que acierte con la ley**, porque la respuesta
equivocada manda a alguien a sacrificar un pez protegido o a devolver uno
invasor, y las dos cosas se sancionan.

1. **Las áreas delimitadas de especies invasoras no se deducen, no se copian de
   la provincia de al lado y no se inventan.** Se leen de la Resolución de 19 de
   diciembre de 2019 y de la orden de vedas vigente. Una provincia sin ese
   listado **no se publica**, o se publica con un aviso en rojo arriba del todo.
2. **El silencio se lee como «no está en área delimitada»**, que es la respuesta
   que manda matar al pez. Por eso existe `eeiComprobado`: «no está en la lista»
   y «nadie lo ha mirado» son cosas distintas y la web dice cuál es cuál.
3. **Un dato con fecha no engaña; sin fecha, sí.** El nivel del embalse lleva
   pegado «medido el 4 de agosto». Los precios de la licencia llevan la fecha en
   que se comprobaron y la ley que los fijó. Si añades una cifra que caduca,
   ponle su fecha al lado.
4. **Las cifras de sanciones no se dan.** El precio de la licencia es un número
   único y publicado; una multa se mueve en una horquilla y depende del caso.
   Dar una cifra haría creer a alguien que sabe a qué se expone.
5. **Las capturas de ejemplo van marcadas como ejemplo**, en la base de datos y
   en la interfaz. Inventar actividad de usuarios para captar registros es
   publicidad engañosa. Hubo una petición expresa de poner un chat con mensajes
   fingidos de distintos usuarios para animar la conversación: **se declinó esa
   parte**, y la razón sigue en pie.
6. **No se publican páginas de relleno.** Cada embalse tiene notas propias de
   especies. Cuando se intentó publicar Córdoba con la plantilla común, eran
   siete copias de la misma página; se reescribieron las siete.

---

## 7. Estado del contenido (19 de septiembre de 2026)

| | |
| --- | --- |
| Provincias publicadas | 5 — Sevilla, Cádiz, Córdoba, Jaén, Huelva |
| En borrador | 3 — Málaga, Granada, Almería (sin su listado EEI) |
| Sitios publicados | 42 (de 55 en la base) |
| Especies | 15, con semáforo legal |
| Artículos | 16 |
| Señuelos y cebos | 19, con «cómo se monta» paso a paso |
| **Fotos** | **prácticamente ninguna.** El dueño las estaba subiendo a mano |

Las tres provincias en borrador necesitan **lo mismo que necesitaron las otras:
que el dueño pegue el listado de áreas delimitadas de esa provincia**. Es el
único dato que no se puede sacar del código. Málaga ya tiene preparado el caso
raro: El Chorro suma tres presas y lleva `nombreEnBoletin: "Guadalhorce-Guadalteba + Conde Guadalhorce"`.

---

## 8. El problema abierto: la caída del 7 de septiembre

**Esto es lo que está sin resolver y lo primero que hay que mirar.**

```
 5 sep    8 clics   274 impresiones   posición 19,5
 6 sep    8 clics   359 impresiones   posición 24,7   ← máximo histórico
 7 sep    0 clics    72 impresiones
 8 sep    1 clic      7 impresiones   posición 62
 9-16 sep 0 clics   1-9 impresiones/día
```

Caída del **98,1 %** en 48 horas. Media de 197,6 impresiones/día antes, 3,8
después. La posición media pasó de 9-12 a 43-67.

### Lo que ya está descartado, comprobado contra la web en producción

- La web responde `HTTP/2 200` en todas las páginas probadas.
- `<meta name="robots" content="index, follow">`.
- Canónica correcta a `https://mapadepesca.es`.
- `robots.txt` correcto, sin nada que bloquee.
- Sitemap con 160 direcciones.
- DNS correcto.
- El último despliegue fue el **12 de agosto**, casi un mes antes. El código no
  cambió ese fin de semana.

### Lo que quedó sin comprobar

1. **Search Console → Seguridad y Acciones manuales.** Se pidió tres veces y no
   se llegó a mirar. Es un clic y es lo único que distingue una penalización de
   una degradación algorítmica.
2. **Una segunda cosa que el dueño tiene que contarte, de los días previos a
   la caída, y que no va en este repositorio.** Pregúntale **antes** de
   ponerte con el SEO: si se confirma, el orden de prioridades cambia entero.

### La hipótesis que mejor encaja

La primera impresión de la web fue el **6 de agosto**. El desplome, el **7 de
septiembre**: **32 días exactos**. Un dominio nuevo no rankea en posición 9-12
desde el primer día sin que nadie lo enlace; Google se lo presta unas semanas
para medir cómo responde la gente y después lo reevalúa contra su autoridad
real, que aquí es cero porque **ninguna web enlaza a mapadepesca.es**.

Encaja con todo: sigue indexada, técnicamente impecable, duró exactamente un
mes, y el pico del 5-6 de septiembre fue con la posición *empeorando* de 9 a 24.

No está confirmado. Y no es excluyente con una segunda causa posible: en cinco
semanas se publicaron unas 160 páginas con estructura repetida, que es el perfil
al que apuntan las políticas de contenido generado a escala.

---

## 9. Qué haría yo ahora, por orden

1. **Mirar acciones manuales y el acceso de root.** Hasta saber eso, lo demás
   son conjeturas.
2. **Parar de publicar provincias.** Más páginas no construyen autoridad.
3. **Fotos.** Es lo que ya estaba en marcha y lo único que ninguna otra web
   tendrá. Una ficha con fotos propias del embalse vale por diez fichas nuevas.
4. **Enlaces, que es lo que falta de verdad.** No hay ni uno. Foros y clubes de
   pesca andaluces, asociaciones provinciales, ayuntamientos con embalse
   (Cazalla, Zufre, Aznalcóllar, que suelen tener sección de turismo).
5. **Profundizar donde ya elegían la web.** Estas tenían CTR alto de verdad:

   ```
   /sevilla/guadaira-oromana         14 clics   CTR 12,6 %
   /sevilla/cazalla-de-la-sierra     11 clics   CTR  8,7 %
   /jaen                             14 clics   CTR  4,7 %
   /cadiz/guadalcacin                           pos  6,6
   ```

6. **Repasar el mantenimiento del servidor con el dueño.**
7. Paciencia. Esto se mide en meses. Y no cambiar cinco cosas a la vez, porque
   entonces no se sabrá nunca cuál funcionó.

---

## 10. Errores ya cometidos (para no repetirlos)

- **Publicar provincia tras provincia fue el consejo equivocado.** Lo di yo.
  Construye páginas, no autoridad.
- **`/sitios` no se podía reutilizar**: llevaba años devolviendo un 308 a la
  portada, y un 308 se cachea en el navegador para siempre. Por eso el listado
  común se llama `/donde-pescar`.
- **Dos páginas nuestras compitiendo por la misma consulta.** `/especies/
  cangrejo-rojo-americano` y `/blog/cangrejo-rojo-americano` tenían casi el
  mismo título. Al separarlas, la consulta subió de la posición 55,9 a la 23,4
  en dos días.
- **Los filtros generaban 22.528 URLs rastreables** para 159 páginas reales.
  Arreglado con `rel="nofollow"` (commit `17ca41d`), pero **no se ha podido
  comprobar en producción**: ese commit se subió el 19 de septiembre y no consta
  que se desplegara.
- **`take: 20` en la portada** se comía Córdoba entera del mapa: al ordenar por
  tiempo desde Dos Hermanas, lo que cae fuera del corte es siempre la provincia
  recién publicada.
- **`${UMAMI_DB_PASSWORD:?...}` en `docker-compose.yml` habría roto el
  despliegue entero**: Compose interpola el fichero completo antes de mirar los
  perfiles. Comprobado, no supuesto.
- **Compilar la imagen en el servidor.** Hasta el 29/12/2026 cada despliegue
  hacía `docker build` en el VPS: 20-30 min, a veces colgado, y con
  `ARG VERSION_APP` al principio de la etapa final, cada commit rehacía la capa
  de node_modules entera. Ahora se compila fuera y `VERSION_APP` va al final.
- **Importar un script para probar sus funciones lo ejecuta.** Por eso las
  funciones puras viven en `src/lib/` y los scripts solo tienen lo suyo.

---

## 11. Lo que no se hace

- **No pedir ni aceptar claves por chat.** Ni SSH, ni API, ni JSON de cuentas de
  servicio. Si una guía dice de pegarlas, no.
- **No `cat .env`.** Para ver qué variables hay: `cut -d= -f1 .env`. Una vez se
  imprimieron dos secretos con un `head` y hubo que regenerarlos.
- **Los datos personales no van al repositorio.** Email del administrador,
  nombre y contacto del responsable: en `.env` o como argumento de un script.
- **No tocar `josekgullon-sudo/xtreamplayer`.** Es otro proyecto.
- **No hay acceso al servidor desde el agente.** Los comandos los ejecuta el
  dueño y pega la salida.

---

## 12. Auditoría de contenido a escala (1 de enero de 2027)

Motivo: cinco webs del mismo dueño dejaron de salir en Google por contenido
hecho a escala con plantillas. Se auditó esta con el mismo criterio para que no
le pase lo mismo. Los scripts y las cifras completas están fuera del repo, en
la carpeta de trabajo del agente (`antiescala-ene27`).

**Cómo se midió.** Texto del `<main>` de las 210 URL del sitemap, partido en
tejas de 5 palabras. «Texto común» = parte de las tejas de una página que
aparecen en al menos la mitad de sus hermanas. «Jaccard» = parecido entre dos
páginas. Se cruzó con la inspección de URL de Search Console (una por una) y
con las impresiones de agosto a diciembre de 2026.

**Estado de indexación antes del cambio (inspección de las 210 URL):** 33
indexadas, 43 «Rastreada: actualmente sin indexar», 99 «Descubierta:
actualmente sin indexar» y 35 que Google no conocía. De las 82 fichas de
embalse, solo 6 estaban indexadas.

| Grupo | Páginas | Texto común (mediana) antes → después | Jaccard medio antes → después |
| --- | --- | --- | --- |
| Fichas de embalse | 82 | 49 % → 42 % | 32,6 % → 27,5 % |
| /cerca-de | 26 | 29 % (hasta 46 % entre parejas) | se quedan 10 indexables |
| Calendarios por sitio | 4 | 55 % | todos con noindex |
| Mapas provinciales | 8 | 375-601 palabras | 6 con noindex |
| Especies | 15 | 19 % (cacho, tenca, lucioperca y siluro: 205-297 palabras) | las cuatro, 344-464 palabras |

**Qué se cambió:**

- **33 páginas con `noindex, follow` y fuera del sitemap**, sin borrar nada
  ni cambiar URL (listas en `src/lib/indexacion.ts`): 16 /cerca-de de
  ciudades satélite, 6 mapas provinciales sin impresiones (quedan Sevilla y
  Cádiz), los 4 calendarios que quedaban (Google ya los tenía como
  «rastreada sin indexar»), 5 fichas de aparejo (3 variantes de color de un
  mismo vinilo y 2 engodos puros) y 2 fichas de embalse casi gemelas
  (Calabazar y Campofrío, Huelva, 62 % de parecido, sin nivel ni impresiones).
  Para volver a indexar una, se añade o se quita de su lista.
- **Fichas de embalse, menos plantilla:** los consejos de época (iguales en
  60-70 fichas) pasan a la ficha de cada especie («Cómo come en cada
  estación», `#por-estaciones`); los cuatro cebos básicos van en una línea en
  vez de cuatro tarjetas con la misma nota; sin la sección vacía de capturas
  ni el anuncio del widget; avisos de coordenadas y abundancias en una frase.
  Los engodos ya no se recomiendan en ninguna ficha (art. 9.4).
- **Especies:** «Cómo no confundirla», origen y «Si cae por accidente» en
  cacho, tenca, lucioperca y siluro (`src/lib/identificacion.ts`: solo rasgos
  de campo comprobables y normas citadas). La nota legal de lucioperca y
  siluro decía «áreas delimitadas de Sevilla»: ahora dice Andalucía.
- **Fechas reales en el blog:** `datePublished` y la fecha visible salen del
  primer commit de cada artículo (`src/lib/fechas-articulos.ts`); antes
  salían de «hoy menos N días» al crear la base, y los artículos de julio y
  agosto decían diciembre. `dateModified` sale del registro de huellas del
  sitemap (solo cambia si cambia el texto), no de `updatedAt`, que el seed
  pisa en cada arranque.
- **Autor real:** los artículos firman con el titular de /sobre-nosotros
  (`Person` en el JSON-LD y «Por …» visible, enlazado). El nombre sale de
  `RESPONSABLE_NOMBRE` del `.env`; sin él, firma la web.
- **Guía de Granada:** añadidos Francisco Abellán y San Clemente, con los datos
  y la normativa de sus fichas.

**Lo que queda pendiente (no inventar para cerrarlo):** las fichas de embalse
siguen compartiendo un 42 % de texto porque su parte propia es corta (la
descripción media tiene unos 40 palabras). Se arregla con fotos y notas
propias, de 1 a 3 fichas por semana, empezando por las que ya tienen
impresiones (Cazalla, Los Molinos, La Minilla/Cala, Guadalcacín, Bornos). No
publicar páginas nuevas en 4-6 semanas salvo noticias reales.
