# Imagen de producción de Mapa de Pesca.
#
# Va con node_modules completos en vez de con la salida `standalone` de Next a
# propósito: la app usa dos módulos nativos (better-sqlite3 y sharp) y el CLI de
# Prisma para migrar al arrancar, y armar eso a mano sobre standalone es una
# fuente constante de fallos raros en producción. La imagen pesa más, pero
# arranca y migra sola.

FROM node:22-slim AS deps
WORKDIR /app

# openssl lo necesita Prisma; el resto, por si algún módulo nativo no tiene
# binario precompilado para esta plataforma y hay que compilarlo.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# El postinstall ejecuta `prisma generate`, así que el schema tiene que estar
# antes de instalar.
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci --no-audit --no-fund


FROM node:22-slim AS builder
WORKDIR /app
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# En el build no se toca la base de datos (todas las páginas son dinámicas),
# pero el CLI de Prisma exige que la variable exista.
ENV DATABASE_URL="file:./prisma/dev.db"
ENV NEXT_TELEMETRY_DISABLED=1
RUN npx prisma generate && npm run build


FROM node:22-slim AS runner
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# Todo lo que hay que conservar vive aquí: la base de datos y las fotos.
ENV DATABASE_URL="file:/app/datos/pesca.db"

# node_modules sale de `deps`, no de `builder`: el contenido es idéntico (el
# cliente de Prisma se genera en src/generated, no en node_modules), pero la
# capa de `builder` se rehace en cada commit y cambiaba de huella. Desde `deps`
# solo cambia cuando cambia package-lock.json, y el servidor no tiene que
# volver a descargar ~300 MB en cada despliegue.
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
# `public/` está vacío (las imágenes van en datos/, ver src/lib/imagenes.ts),
# pero tiene que existir o este COPY falla. Git no versiona directorios vacíos,
# así que se sostiene con public/.gitkeep. No lo borres.
COPY --from=builder /app/public ./public
COPY --from=builder /app/src ./src
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/scripts ./scripts
COPY --from=builder /app/package.json /app/prisma.config.ts /app/next.config.ts ./
COPY docker/arranque.sh /arranque.sh
RUN chmod +x /arranque.sh && mkdir -p /app/datos

# Qué commit es esta imagen.
#
# Sin esto no hay forma de saber desde dentro del contenedor qué versión se
# está ejecutando, y eso ha costado ya tres diagnósticos equivocados: se
# lanzaba un comando antes de que el despliegue hubiera entrado y el resultado
# parecía un fallo del código cuando era el código de antes.
#
# Va al final a propósito: cada commit cambia este valor, y todo lo que hay
# debajo de un ARG que cambia se reconstruye. Arriba invalidaba también la capa
# de node_modules (~1,3 GB) y cada despliegue tenía que subirla entera al
# servidor; aquí solo cambia una capa de metadatos.
ARG VERSION_APP="desconocida"
ENV VERSION_APP=$VERSION_APP

EXPOSE 3000
CMD ["/arranque.sh"]
