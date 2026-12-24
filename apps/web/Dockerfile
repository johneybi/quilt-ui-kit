FROM node:24.11.1-alpine3.22 AS base

WORKDIR /app
ENV COREPACK_HOME=/opt/corepack
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
RUN corepack enable && pnpm --version
COPY apps/web/package.json ./apps/web/

FROM base AS workspace
COPY apps/web ./apps/web
COPY docs/quilt_ui_inventory.md docs/quilt_motion_patterns.md ./docs/
RUN pnpm --filter web install --frozen-lockfile

FROM workspace AS development
RUN adduser -D -u 1001 -s /bin/sh devuser && chown -R devuser:devuser /app/apps/web
USER devuser
CMD ["pnpm", "--filter", "web", "run", "dev", "--host", "0.0.0.0", "--port", "3000"]

FROM workspace AS builder
RUN pnpm --filter web run build

FROM base AS production
RUN adduser -D -u 1001 -s /bin/sh nodeuser
# The production image only needs runtime packages and the adapter-node output.
RUN pnpm --filter web install --prod --frozen-lockfile --ignore-scripts
WORKDIR /app/apps/web
COPY --from=builder --chown=nodeuser:nodeuser /app/apps/web/build ./build

USER nodeuser

# Environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:3000/health || exit 1

# Start the application
CMD ["node", "build"]
