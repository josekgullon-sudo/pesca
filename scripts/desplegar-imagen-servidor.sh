#!/usr/bin/env bash
# Parte del despliegue que corre en el servidor, como root.
#
# No se ejecuta a mano: la sube y la llama scripts/desplegar-imagen.sh. Las
# rutas llegan por variables de entorno desde el fichero de configuración del
# ordenador que despliega (fuera del repo: aquí no van rutas del servidor).
#
# Subcomandos:
#   respaldar <tag>        copia BD (sqlite3 .backup), .env y vhost; etiqueta
#                          la imagen en marcha como mapadepesca-app:pre-<tag>
#   cargar-registro <tag>  docker pull desde el registro del túnel SSH
#   cargar-archivo <fich>  zstd -dc <fich> | docker load
#   probar <imagen>        arranca la imagen nueva en un puerto aparte con una
#                          COPIA del volumen y comprueba que contesta
#   cambiar <imagen>       recrea el contenedor con los parámetros de siempre
#   purgar                 vacía solo la caché de nginx de esta web
#   limpiar <n>            borra etiquetas viejas de mapadepesca-app (deja las
#                          <n> últimas, las pre-*, latest y la que está en uso)
#   version                VERSION_APP del contenedor en marcha
set -Eeuo pipefail

: "${DIR_PROYECTO:?}" "${DIR_BACKUPS:?}" "${VHOST:?}" "${CACHE_NGINX:?}"
CONTENEDOR=${CONTENEDOR:-pesca-app-1}
VOLUMEN=${VOLUMEN:-pesca_datos}
PUERTO=${PUERTO:-3040}
PUERTO_PRUEBA=${PUERTO_PRUEBA:-3041}
REGISTRO=${REGISTRO:-127.0.0.1:5055}
REPO_IMAGEN=mapadepesca-app

log() { echo "  [servidor $(TZ=Europe/Madrid date '+%H:%M:%S')] $*"; }

esperar() { # esperar <puerto> <segundos>: 0 cuando /ads.txt y / dan 200
  local p=$1 max=$2 t0=$SECONDS c1 c2
  while (( SECONDS - t0 < max )); do
    c1=$(curl -s -o /dev/null -m 10 -w '%{http_code}' "http://127.0.0.1:$p/ads.txt" || true)
    if [[ $c1 == 200 ]]; then
      c2=$(curl -s -o /dev/null -m 30 -w '%{http_code}' "http://127.0.0.1:$p/?mdp_qa=1" || true)
      [[ $c2 == 200 ]] && return 0
    fi
    sleep 1
  done
  return 1
}

arrancar() { # los mismos parámetros exactos que el contenedor de siempre
  docker run -d --name "$CONTENEDOR" --restart unless-stopped --cpus 1.5 --memory 1g \
    -p "127.0.0.1:$PUERTO:3000" -v "$VOLUMEN:/app/datos" \
    --env-file "$DIR_PROYECTO/.env" "$1" >/dev/null
}

cmd=${1:?subcomando}; shift || true
case $cmd in
  respaldar)
    tag=${1:?tag}; sello=$(date +%Y%m%d-%H%M%S)
    mkdir -p "$DIR_BACKUPS"
    datos=$(docker volume inspect -f '{{.Mountpoint}}' "$VOLUMEN")
    sqlite3 "$datos/pesca.db" ".backup '$DIR_BACKUPS/pesca.db.pre-$tag-$sello'"
    if [[ -f $datos/huellas-sitemap.json ]]; then cp -a "$datos/huellas-sitemap.json" "$DIR_BACKUPS/huellas-sitemap.json.pre-$tag-$sello"; fi
    install -m 600 "$DIR_PROYECTO/.env" "$DIR_BACKUPS/env.pre-$tag-$sello"
    cp -a "$VHOST" "$DIR_BACKUPS/vhost.pre-$tag-$sello"
    actual=$(docker inspect -f '{{.Config.Image}}' "$CONTENEDOR")
    docker tag "$(docker inspect -f '{{.Image}}' "$CONTENEDOR")" "$REPO_IMAGEN:pre-$tag"
    log "copias en $DIR_BACKUPS (*pre-$tag-$sello); en marcha: $actual, etiquetada $REPO_IMAGEN:pre-$tag"
    ;;
  cargar-registro)
    tag=${1:?tag}
    docker pull -q "$REGISTRO/$REPO_IMAGEN:$tag" >/dev/null
    docker tag "$REGISTRO/$REPO_IMAGEN:$tag" "$REPO_IMAGEN:$tag"
    docker rmi "$REGISTRO/$REPO_IMAGEN:$tag" >/dev/null   # solo quita el alias
    log "imagen $REPO_IMAGEN:$tag cargada desde el registro"
    ;;
  cargar-archivo)
    f=${1:?fichero}
    zstd -dc "$f" | docker load -q
    rm -f "$f"
    ;;
  probar)
    img=${1:?imagen}; dir=$(mktemp -d /tmp/mdp-prueba-XXXX)
    datos=$(docker volume inspect -f '{{.Mountpoint}}' "$VOLUMEN")
    cp -a "$datos/." "$dir/"
    sqlite3 "$datos/pesca.db" ".backup '$dir/pesca.db'"
    docker rm -f mdp-prueba >/dev/null 2>&1 || true
    docker run -d --name mdp-prueba --cpus 1.5 --memory 1g -p "127.0.0.1:$PUERTO_PRUEBA:3000" \
      -v "$dir:/app/datos" --env-file "$DIR_PROYECTO/.env" "$img" >/dev/null
    ok=0; esperar "$PUERTO_PRUEBA" 240 && ok=1
    [[ $ok == 1 ]] || docker logs --tail 40 mdp-prueba 2>&1 | sed 's/^/    /'
    docker rm -f mdp-prueba >/dev/null; rm -rf "$dir"
    if [[ $ok == 1 ]]; then log "prueba previa OK en :$PUERTO_PRUEBA"; else log "la imagen nueva NO arranca"; exit 1; fi
    ;;
  cambiar)
    img=${1:?imagen}
    docker image inspect "$img" >/dev/null
    t0=$(date +%s.%N)
    docker stop -t 20 "$CONTENEDOR" >/dev/null 2>&1 || true
    docker rm "$CONTENEDOR" >/dev/null 2>&1 || true
    arrancar "$img"
    if esperar "$PUERTO" 240; then
      t1=$(date +%s.%N)
      log "$CONTENEDOR con $img da 200; sin servicio $(awk -v a="$t0" -v b="$t1" 'BEGIN{printf "%.1f", b-a}') s"
    else
      docker logs --tail 40 "$CONTENEDOR" 2>&1 | sed 's/^/    /'
      log "$CONTENEDOR con $img NO contesta"; exit 1
    fi
    ;;
  purgar)
    if [[ -d $CACHE_NGINX ]]; then find "$CACHE_NGINX" -type f -delete; fi
    log "caché de nginx vaciada"
    ;;
  limpiar)
    n=${1:-3}; uso=$(docker inspect -f '{{.Config.Image}}' "$CONTENEDOR")
    docker images "$REPO_IMAGEN" --format '{{.CreatedAt}}|{{.Tag}}' | sort -r | cut -d'|' -f2 \
      | grep -v -E '^(pre-.*|latest|<none>)$' | grep -v -x -F "${uso#*:}" | tail -n +"$((n))" \
      | while read -r t; do docker rmi "$REPO_IMAGEN:$t" >/dev/null && log "borrada etiqueta $REPO_IMAGEN:$t"; done || true
    ;;
  version)
    docker exec "$CONTENEDOR" printenv VERSION_APP
    ;;
  *) echo "subcomando desconocido: $cmd" >&2; exit 2 ;;
esac
