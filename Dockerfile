# Next.js frontend. Build for the server's architecture: --platform linux/amd64
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# next.config.ts and the prerender read these at build time.
ARG CMS_MEDIA_URL
ARG SITE_URL
ENV CMS_MEDIA_URL=$CMS_MEDIA_URL SITE_URL=$SITE_URL CMS_URL=http://azat-cms:8000 DOCKER_BUILD=1 NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
CMD ["node", "server.js"]
