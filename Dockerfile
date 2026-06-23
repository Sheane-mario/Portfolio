# syntax=docker/dockerfile:1

FROM node:24.17.0-bookworm-slim AS base

ENV NEXT_TELEMETRY_DISABLED=1

RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates openssl \
    && rm -rf /var/lib/apt/lists/* \
    && npm install --global npm@11.13.0 \
    && groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

FROM base AS dependencies

WORKDIR /app

COPY package.json package-lock.json prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/schema.prisma

# Prisma's postinstall and Next.js validate server configuration. These
# deliberately non-secret placeholders exist only for this command and are not
# persisted in image metadata or copied into either production target.
RUN DATABASE_URL="postgresql://build_user:build_password@127.0.0.1:5432/build_db?schema=public" \
    CANONICAL_URL="https://example.invalid" \
    AUTH_SECRET="docker-build-only-placeholder-secret-32-chars" \
    AUTH_GITHUB_ID="docker-build-placeholder" \
    AUTH_GITHUB_SECRET="docker-build-placeholder" \
    AUTH_TRUST_HOST="false" \
    ADMIN_EMAIL="build@example.invalid" \
    UPLOADS_ENABLED="false" \
    npm ci

FROM dependencies AS builder

WORKDIR /app

COPY . .
RUN export DATABASE_URL="postgresql://build_user:build_password@127.0.0.1:5432/build_db?schema=public" \
    CANONICAL_URL="https://example.invalid" \
    AUTH_SECRET="docker-build-only-placeholder-secret-32-chars" \
    AUTH_GITHUB_ID="docker-build-placeholder" \
    AUTH_GITHUB_SECRET="docker-build-placeholder" \
    AUTH_TRUST_HOST="false" \
    ADMIN_EMAIL="build@example.invalid" \
    UPLOADS_ENABLED="false"; \
    npm run db:generate \
    && npm run build

# Build this target separately for an explicit deployment migration job:
# docker build --target migrator -t portfolio-cms-migrator .
# docker run --rm --env DATABASE_URL=... portfolio-cms-migrator
FROM base AS migrator

WORKDIR /app
ENV NODE_ENV=production

COPY --from=dependencies --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --chown=nextjs:nodejs package.json package-lock.json prisma.config.ts ./
COPY --chown=nextjs:nodejs prisma ./prisma

USER nextjs

CMD ["npm", "run", "db:migrate:deploy"]

FROM base AS runner

WORKDIR /app

ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
