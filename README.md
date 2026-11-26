# thefakeadam

Adam's portfolio website. Bun monorepo following [`docs/stack-structure.md`](docs/stack-structure.md) (web only, no mobile).
UI rules: [`docs/design-guideline.md`](docs/design-guideline.md) · [`AGENTS.md`](AGENTS.md).

```bash
docker compose up -d     # Postgres 17, MinIO, Mailpit
bun install
bun run dev:web          # http://localhost:3001  → /fr
bun run dev:api          # http://localhost:3000  (needs apps/api/.env, see .env.example)
```

Production: `docker-compose.prod.yml` builds `apps/web/Dockerfile` (TanStack Start + Nitro, run with Bun on :3000).
