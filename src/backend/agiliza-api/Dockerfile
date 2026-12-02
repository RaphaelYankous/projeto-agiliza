# syntax=docker/dockerfile:1

# ---- build: compila o TypeScript ----
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm prune --omit=dev

# ---- runtime: só o necessário para rodar ----
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production \
    TZ=America/Sao_Paulo
RUN apk add --no-cache tzdata
COPY --from=build --chown=node:node /app/package.json ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
  CMD wget -qO- http://127.0.0.1:${PORT:-3000}/api/health || exit 1
# Aplica as migrations pendentes e sobe a API.
CMD ["sh", "-c", "node node_modules/typeorm/cli.js migration:run -d dist/db/data-source.js && node dist/main"]
