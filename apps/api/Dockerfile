# Build from the repo root: docker build -f apps/api/Dockerfile .
# Bun runs the TypeScript sources directly; migrations in packages/db/drizzle run on boot.
FROM oven/bun:1 AS deps
WORKDIR /app
COPY . .
# --ignore-scripts: skips native builds pulled in by dev tooling (better-sqlite3 via @better-auth/cli)
RUN bun install --frozen-lockfile --ignore-scripts

FROM oven/bun:1-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=deps /app ./
USER bun
EXPOSE 3000
CMD ["bun", "apps/api/src/index.ts"]
