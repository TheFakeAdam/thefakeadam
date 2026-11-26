# Build from the repo root: docker build -f apps/web/Dockerfile .
FROM oven/bun:1 AS build
WORKDIR /app
COPY . .
# --ignore-scripts: the web image needs no native modules (avoids building better-sqlite3 from @better-auth/cli)
RUN bun install --frozen-lockfile --ignore-scripts
RUN bun run --cwd apps/web build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
COPY --from=build /app/apps/web/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
