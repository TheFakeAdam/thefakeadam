# thefakeadam

Adam's portfolio website. Bun monorepo following [`docs/stack-structure.md`](docs/stack-structure.md) (web only, no mobile).
UI rules: [`docs/design-guideline.md`](docs/design-guideline.md) · [`AGENTS.md`](AGENTS.md).

```bash
docker compose up -d     # Postgres 17, MinIO, Mailpit
bun install
bun run dev:web          # http://localhost:3001  (French at /, English at /en, Arabic at /ar)
bun run dev:api          # http://localhost:3000  (needs apps/api/.env, see .env.example)
```

Copy `apps/api/.env.example` to `apps/api/.env` and set `ADMIN_EMAIL` / `ADMIN_PASSWORD` once: the API creates the only
admin account from them on first boot (sign-up is disabled). The admin lives at `/admin` (not linked from the site).

Production: `docker-compose.prod.yml` runs `web` (`apps/web/Dockerfile`, TanStack Start + Nitro on :3000, proxies `/api/**`),
`api` (`apps/api/Dockerfile`, Fastify + Better Auth, migrations on boot) and `postgres`. Set in Dokploy:
`POSTGRES_PASSWORD`, `BETTER_AUTH_SECRET` (`openssl rand -base64 32`), `SITE_URL` (public https origin),
`ADMIN_EMAIL`, `ADMIN_PASSWORD`.
