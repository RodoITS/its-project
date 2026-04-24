# -----------------------------------------------------------------------------
# API Node.js - multistage build, non-root, solo deps di produzione
# -----------------------------------------------------------------------------

# --- Stage 1: install deps ---------------------------------------------------
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# --- Stage 2: runtime --------------------------------------------------------
FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app

# Utente non-root (immagine node ne ha già uno: `node`, UID 1000)
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node package.json ./
COPY --chown=node:node src/ ./src/

USER node

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --start-period=15s --retries=5 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# dumb-init via tini già incluso in node:alpine con --init (usato da compose)
CMD ["node", "src/index.js"]
