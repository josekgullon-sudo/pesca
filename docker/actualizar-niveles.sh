#!/bin/sh
# Nivel de los embalses con el boletín hidrológico semanal del Ministerio.
#
#   docker/actualizar-niveles.sh            lo aplica
#   docker/actualizar-niveles.sh --probar   en seco, sin escribir
#
# Va en un contenedor aparte y no con `docker exec` en el de la web: leer el
# boletín (un ZIP con una base de Access de ~720.000 filas) pasa de 1 GB de
# memoria, que es el límite del contenedor de la app, y el OOM lo mataba a
# mitad. Por eso la web enseñaba «sin dato de nivel» en los 66 embalses.
#
# Lo lanza el cron del servidor los miércoles (el boletín sale los martes).
set -eu
IMAGEN="${IMAGEN:-mapadepesca-app:latest}"
VOLUMEN="${VOLUMEN:-pesca_datos}"
echo "== $(date '+%Y-%m-%d %H:%M') niveles"
exec docker run --rm --name mapadepesca-niveles --memory=3g --cpus=1.5 \
  -v "$VOLUMEN:/app/datos" -e DATABASE_URL=file:/app/datos/pesca.db \
  --entrypoint npx "$IMAGEN" tsx scripts/niveles.ts "$@"
