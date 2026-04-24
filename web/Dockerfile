# -----------------------------------------------------------------------------
# Frontend statico: nginx unprivileged (non-root) su :8080
# -----------------------------------------------------------------------------
FROM nginxinc/nginx-unprivileged:1.27-alpine

# Copia config personalizzata
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

# Copia i file statici
COPY --chown=nginx:nginx public/ /usr/share/nginx/html/

EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
