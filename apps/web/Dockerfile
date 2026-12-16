# Build from the repo root: docker build -f apps/web/Dockerfile .
FROM oven/bun:1 AS build
WORKDIR /app
COPY . .
# --ignore-scripts: the web image needs no native modules (avoids building better-sqlite3 from @better-auth/cli)
RUN bun install --frozen-lockfile --ignore-scripts
# /api/** is proxied to the API container; the target is baked into the Nitro route rules.
ARG API_URL=http://api:3000
ENV API_URL=$API_URL
RUN bun run --cwd apps/web build

# Nitro picks the Bun preset when built under Bun, so run the output with Bun.
FROM oven/bun:1-slim
WORKDIR /app
ARG API_URL=http://api:3000
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0 API_URL=$API_URL
COPY --from=build /app/apps/web/.output ./.output
EXPOSE 3000
CMD ["bun", ".output/server/index.mjs"]
