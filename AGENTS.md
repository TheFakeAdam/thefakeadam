# AGENTS.md — thefakeadam

Adam's portfolio website (for his CV / internship search). **Web only — no mobile app.**

## Architecture (fixed)

Follow `docs/stack-structure.md` for every decision. Summary:

- Bun workspaces monorepo: `apps/web` (TanStack Start + shadcn/ui), `apps/api` (Fastify + Better Auth, REST + OpenAPI),
  `packages/db` (Drizzle + Postgres), `packages/validation` (Zod), `packages/api-client` (openapi-fetch),
  `packages/i18n` (fr default, en), `packages/auth` (shared RBAC).
- No business logic in TanStack Start server functions — Fastify owns it.
- i18n from the first route: public pages live under the optional `/{-$locale}` segment. French (default) has no prefix
  (`/`, `/projects`), English and Arabic do (`/en/projects`, `/ar/projects`); old `/fr/...` links 301 to the unprefixed page.
- All UI text lives in JSON catalogs, `packages/i18n/src/locales/<locale>/<namespace>.json` (`site`, `legal`, `content`,
  `admin`), read through i18next (`useTranslation()` in components, `tFor(locale)` outside React). Never hardcode copy in components.
- Postgres, MinIO, Zod, es-toolkit (never lodash), oxlint + oxfmt (Husky + lint-staged) are not negotiable.
- The `apps/mobile` / Expo parts of the stack doc are intentionally **not** used in this repo.

## Design (mandatory for any UI work)

Follow `docs/design-guideline.md` (Adam's Design Guideline) end to end: llm-council gate and theme decision,
Taste + Web Interface Guidelines, every layout animated (respect `prefers-reduced-motion`), context7 for
current APIs, ponytail implementation, Playwright evidence, council verdict, caveman summary.
Taste defaults (unless a project-specific design overrides): `docs/ui-taste.md`.

Current state: the portfolio is implemented in `apps/web` (fr default, en, ar with RTL), built from the design canvas recorded in `DESIGN.md`. Adam's own photos are appearance references only; never ship them or anything derived from them.

## Deploy

Dokploy project `adamPortofolio`, file `docker-compose.prod.yml`: `web` (public, proxies `/api/**`), `api` (Fastify, runs
migrations and seeds on boot), `postgres` (volume). Secrets come from Dokploy's environment (`POSTGRES_PASSWORD`,
`BETTER_AUTH_SECRET`, `SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`). The single admin account is created from those on first
boot only; never hardcode or commit admin credentials. SMTP / S3 credentials live encrypted in the database (`/admin/settings`).
