# GAMEFIK Social Engine — Dockerfile
# Otimizado para Railway / Render / Fly.io

# ── Stage 1: deps ──────────────────────────────────────────────────────────
FROM node:22-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# ── Stage 2: runtime ───────────────────────────────────────────────────────
FROM node:22-alpine AS runtime

# Timezone para cron jobs no horário de São Paulo
# curl necessário para health check no Railway
RUN apk add --no-cache tzdata curl
ENV TZ=America/Sao_Paulo

WORKDIR /app

# Copiar dependências instaladas
COPY --from=deps /app/node_modules ./node_modules

# Copiar código-fonte (exceto o que está no .dockerignore)
COPY . .

# Criar diretórios necessários com permissão de escrita
RUN mkdir -p output .secrets && chmod -R 755 output

# Variável de porta (Railway injeta automaticamente)
ENV PORT=3000
ENV NODE_ENV=production

EXPOSE 3000

# Health check para Railway (verifica a cada 30s)
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -sf http://localhost:3000/health || exit 1

# Entry point
CMD ["node", "server.js"]
