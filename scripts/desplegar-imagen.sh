#!/usr/bin/env bash
# Despliegue de Mapa de Pesca con la imagen compilada FUERA del servidor.
#
#   scripts/desplegar-imagen.sh [--limpiar] [--sin-prueba] [--modo registro|archivo]
#
# Compila la imagen Docker en el ordenador que despliega, la sube al servidor
# y allí solo se carga y se recrea el contenedor. El servidor ya no compila:
# compilar allí tardaba 20-30 min (comparte máquina con servicios pesados) y a
# veces se quedaba colgado. Ver TRASPASO.md, «Cómo se despliega».
#
# Orden: árbol limpio y rama correcta -> build local (VERSION_APP=<commit>) ->
# subida -> copias (BD, .env, vhost) -> etiqueta pre-<tag> -> prueba previa con
# una copia de los datos en otro puerto -> recrear solo el contenedor de la web
# -> comprobaciones -> si algo falla, vuelta automática a pre-<tag>.
#
# Subida, dos modos:
#   registro (por defecto) un registro Docker en este ordenador (127.0.0.1) y
#            un túnel SSH inverso; el servidor hace docker pull y solo baja
#            las capas que no tiene (normalmente .next y src, decenas de MB).
#   archivo  docker save | zstd | ssh y docker load allí: sube la imagen
#            entera (~0,5 GB comprimida). Para cuando el túnel no funcione.
#
# Accesos, IPs y rutas del servidor NO están aquí: salen de un fichero de
# configuración fuera del repo (CONFIG, por defecto
# /workspace/mapadepesca-deploy/config.env). Variables que tiene que definir:
#   REPO           copia local del repositorio
#   HELPER_SSH     'helper "comando"'  -> ejecuta como el usuario de despliegue
#   HELPER_SUDO    'helper "comando"'  -> ejecuta como root
#   HELPER_IN      'helper "comando" < fichero' -> como HELPER_SSH, con stdin
#   HELPER_TUNEL   abre el túnel inverso del registro (-R) y se queda en primer plano
#   DIR_PROYECTO DIR_BACKUPS VHOST CACHE_NGINX   rutas en el servidor
#   URL_PUBLICA    https://mapadepesca.es
set -Eeuo pipefail

RAMA=claude/fishing-app-sevilla-mdhbzr
IMAGEN=mapadepesca-app
CONFIG=${CONFIG:-/workspace/mapadepesca-deploy/config.env}
# shellcheck disable=SC1090
source "$CONFIG"
: "${REPO:?}" "${HELPER_SSH:?}" "${HELPER_SUDO:?}" "${HELPER_IN:?}" "${DIR_PROYECTO:?}" "${DIR_BACKUPS:?}" "${VHOST:?}" "${CACHE_NGINX:?}" "${URL_PUBLICA:?}"
PUERTO_REGISTRO=${PUERTO_REGISTRO:-5055}
ID_ADSENSE=${ID_ADSENSE:-pub-5547030544454057}
ARTICULO=${ARTICULO:-/blog/black-bass-sevilla}
FICHA=${FICHA:-}   # vacío: la primera ficha /<provincia>/<sitio> del propio sitemap
REGISTROS=${REGISTROS:-/workspace/mapadepesca-deploy/registros}
SERVIDOR_SH="$(dirname "$(readlink -f "$0")")/desplegar-imagen-servidor.sh"

MODO=registro; LIMPIAR=0; PRUEBA=1
while (($#)); do
  case $1 in
    --limpiar) LIMPIAR=1 ;;
    --sin-prueba) PRUEBA=0 ;;
    --modo) MODO=$2; shift ;;
    *) echo "opción desconocida: $1" >&2; exit 2 ;;
  esac; shift
done

mkdir -p "$REGISTROS"
LOG="$REGISTROS/despliegue-$(date +%Y%m%d-%H%M%S).log"
exec > >(tee -a "$LOG") 2>&1
T0=$SECONDS
paso() { printf '[%s +%ss] %s\n' "$(date '+%F %T %Z')" "$((SECONDS - T0))" "$*"; }
falla() { paso "ERROR: $*"; paso "registro: $LOG"; exit 1; }

if docker info >/dev/null 2>&1; then D=docker; else D="sudo docker"; fi
if ! $D info >/dev/null 2>&1; then   # este ordenador no arranca con systemd
  paso "arrancando dockerd"
  sudo sh -c 'nohup dockerd >/var/log/dockerd.log 2>&1 &'
  for _ in $(seq 30); do $D info >/dev/null 2>&1 && break; sleep 1; done
  $D info >/dev/null 2>&1 || falla "no arranca dockerd"
fi

ENV_REMOTO="DIR_PROYECTO=$(printf %q "$DIR_PROYECTO") DIR_BACKUPS=$(printf %q "$DIR_BACKUPS") VHOST=$(printf %q "$VHOST") CACHE_NGINX=$(printf %q "$CACHE_NGINX") REGISTRO=127.0.0.1:$PUERTO_REGISTRO"
REMOTO=/tmp/mdp-desplegar-servidor.sh
servidor() { "$HELPER_SUDO" "env $ENV_REMOTO bash $REMOTO $*"; }

# 1. Árbol limpio, rama correcta ------------------------------------------------
cd "$REPO"
[[ $(git branch --show-current) == "$RAMA" ]] || falla "no estás en $RAMA"
[[ -z $(git status --porcelain) ]] || { git status --short; falla "el árbol tiene cambios sin commit"; }
COMMIT=$(git rev-parse --short=7 HEAD)
TAG=$COMMIT
env -u GITHUB_TOKEN git fetch -q origin "$RAMA" || true
if git merge-base --is-ancestor HEAD "origin/$RAMA" 2>/dev/null; then EN_GITHUB=1; else EN_GITHUB=0; paso "AVISO: $COMMIT no está en GitHub; la copia del servidor no se actualizará"; fi
paso "desplegando $COMMIT ($(git log -1 --format=%s | cut -c1-80))"

# 2. Compilar aquí ---------------------------------------------------------------
paso "compilando $IMAGEN:$TAG (linux/amd64)"
git archive --format=tar HEAD | DOCKER_BUILDKIT=1 $D build -q --platform linux/amd64 \
  --build-arg VERSION_APP="$COMMIT" -t "$IMAGEN:$TAG" - >/dev/null || falla "falló la compilación"
[[ $($D run --rm --entrypoint printenv "$IMAGEN:$TAG" VERSION_APP) == "$COMMIT" ]] || falla "VERSION_APP no coincide"
paso "compilada ($($D image inspect -f '{{.Size}}' "$IMAGEN:$TAG" | awk '{printf "%.2f GB", $1/1e9}'))"

# 3. Subir -----------------------------------------------------------------------
"$HELPER_IN" "cat > $REMOTO && chmod 700 $REMOTO" < "$SERVIDOR_SH" || falla "no se pudo subir el script del servidor"
if [[ $MODO == registro ]]; then
  if ! $D ps --format '{{.Names}}' | grep -qx registro-mdp; then
    $D rm -f registro-mdp >/dev/null 2>&1 || true
    $D run -d --name registro-mdp --restart unless-stopped -p "127.0.0.1:$PUERTO_REGISTRO:5000" \
      -v /workspace/mapadepesca-deploy/registro:/var/lib/registry registry:2 >/dev/null
    sleep 2
  fi
  paso "subiendo al registro local"
  $D tag "$IMAGEN:$TAG" "127.0.0.1:$PUERTO_REGISTRO/$IMAGEN:$TAG"
  $D push -q "127.0.0.1:$PUERTO_REGISTRO/$IMAGEN:$TAG" >/dev/null || falla "push al registro local"
  paso "abriendo túnel y descargando en el servidor (solo capas nuevas)"
  "$HELPER_TUNEL" & TUNEL=$!
  trap 'kill $TUNEL 2>/dev/null || true' EXIT
  sleep 5
  servidor cargar-registro "$TAG" || falla "el servidor no pudo descargar la imagen"
  kill $TUNEL 2>/dev/null || true; trap - EXIT
else
  paso "subiendo la imagen entera (docker save | zstd)"
  F=/tmp/mdp-imagen-$TAG.tar.zst
  $D save "$IMAGEN:$TAG" | zstd -T0 -3 -q | "$HELPER_IN" "cat > $F" || falla "subida"
  servidor cargar-archivo "$F" || falla "docker load"
fi
paso "imagen en el servidor"

# 4. Copias y etiqueta pre-<tag> -------------------------------------------------
servidor respaldar "$TAG" || falla "no se pudieron hacer las copias"

# 5. Prueba previa sin tocar la web ----------------------------------------------
if ((PRUEBA)); then
  paso "prueba previa en un puerto aparte con una copia de los datos"
  servidor probar "$IMAGEN:$TAG" || falla "la imagen nueva no arranca; la web no se ha tocado"
fi

# 6. Cambio ----------------------------------------------------------------------
comprobar() {
  # Sin «curl | grep -q»: con pipefail, grep -q cierra el tubo antes de que
  # curl termine, curl sale con 23 y la comprobación falla aunque esté bien.
  local u="$URL_PUBLICA" ficha c url qa portada ads mapa
  [[ $(servidor version | tr -d '\r') == "$COMMIT" ]] || { echo "  VERSION_APP no es $COMMIT"; return 1; }
  qa=$(curl -s -m 30 "$u/?mdp_qa=1"); portada=$(curl -s -m 30 "$u/")
  ads=$(curl -s -m 30 "$u/ads.txt"); mapa=$(curl -s -m 30 "$u/sitemap.xml")
  [[ $qa == *google-adsense-account* ]] || { echo "  falta la meta de AdSense"; return 1; }
  [[ $portada == *"googletagmanager.com/gtag/js?id=G-"* ]] || { echo "  falta GA4"; return 1; }
  [[ $ads == *"$ID_ADSENSE, DIRECT"* ]] || { echo "  /ads.txt incorrecto"; return 1; }
  if [[ -n $FICHA ]]; then
    ficha="$u$FICHA"
    [[ $mapa == *"<loc>$ficha</loc>"* ]] || { echo "  la ficha $FICHA no está en el sitemap"; return 1; }
  else
    ficha=$(grep -o "<loc>[^<]*" <<<"$mapa" | sed 's/<loc>//' \
      | grep -E "^$u/(almeria|cadiz|cordoba|granada|huelva|jaen|malaga|sevilla)/[a-z0-9-]+$" \
      | grep -v -E "/(mapa|calendario)$" | head -n 1 || true)
    [[ -n $ficha ]] || { echo "  el sitemap no tiene ninguna ficha /<provincia>/<sitio>"; return 1; }
  fi
  for url in "$u/?mdp_qa=1" "$u/sitemap.xml" "$u/ads.txt" "$ficha?mdp_qa=1" "$u$ARTICULO?mdp_qa=1"; do
    c=$(curl -s -o /dev/null -m 30 -w '%{http_code}' "$url")
    echo "  $c $url"; [[ $c == 200 ]] || return 1
  done
}

paso "recreando el contenedor de la web con $IMAGEN:$TAG"
if servidor cambiar "$IMAGEN:$TAG" && servidor purgar && comprobar; then
  "$HELPER_SUDO" "docker tag $IMAGEN:$TAG $IMAGEN:latest"   # la usa el cron del nivel de embalses
  paso "OK: en producción $COMMIT"
else
  paso "FALLO: volviendo a $IMAGEN:pre-$TAG"
  servidor cambiar "$IMAGEN:pre-$TAG" || true
  servidor purgar || true
  falla "despliegue revertido a la imagen anterior (pre-$TAG)"
fi

# 7. Copia del repo en el servidor (scripts del cron), como usuario normal -------
if ((EN_GITHUB)); then
  "$HELPER_SSH" "cd $(printf %q "$DIR_PROYECTO") && git fetch -q origin $RAMA && git merge -q --ff-only $COMMIT && git log --oneline -1" \
    || paso "AVISO: no se pudo actualizar la copia del repo en el servidor"
fi

if ((LIMPIAR)); then servidor limpiar 3; fi
paso "terminado en $((SECONDS - T0)) s; registro: $LOG"
