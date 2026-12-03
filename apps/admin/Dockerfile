FROM node:24.11.1-alpine3.22 AS base

WORKDIR /app
ENV COREPACK_HOME=/opt/corepack
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
RUN corepack enable && pnpm --version
COPY apps/admin/package.json ./apps/admin/

FROM base AS workspace
COPY apps/admin ./apps/admin
RUN pnpm --filter admin install --frozen-lockfile

FROM workspace AS development
RUN adduser -D -u 1001 -s /bin/sh devuser && chown -R devuser:devuser /app/apps/admin
USER devuser
CMD ["pnpm", "--filter", "admin", "run", "dev", "--host", "0.0.0.0", "--port", "80"]

FROM workspace AS builder
RUN pnpm --filter admin run build

# Production stage
FROM caddy:2.10-alpine AS production

# Install dumb-init for proper signal handling
RUN apk update && apk add dumb-init

# Create non-root user
RUN adduser -D -u 1001 -s /bin/sh caddyadmin
RUN chown -R caddyadmin:caddyadmin /config/caddy /data/caddy

# Set working directory
WORKDIR /app

COPY --chown=caddyadmin:caddyadmin apps/admin/Caddyfile /etc/caddy/Caddyfile

# Copy built application from builder
COPY --from=builder --chown=caddyadmin:caddyadmin /app/apps/admin/build ./build

# Switch to non-root user
USER caddyadmin

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:80/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start the application
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
