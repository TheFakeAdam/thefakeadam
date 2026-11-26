# Project Stack Documentation

**Stack:** Bun · TanStack Start · shadcn/ui · Fastify · REST + OpenAPI · Better Auth (RBAC + Admin) · Drizzle ORM · Zod · Expo

**Fixed choices (all projects):** database is always **PostgreSQL**; object storage is always **MinIO** (S3-compatible, self-hosted on a VPS); validation is always **Zod**, with schemas shared across web, mobile, and API; email goes out via **SMTP (Nodemailer + React Email)**; **i18n is mandatory** and designed in from the first route; utilities come from **es-toolkit** (never lodash); linting/formatting is **oxlint + oxfmt**, enforced pre-commit via Husky + lint-staged.

---

## 1. Architecture Overview

One API, two clients. The Fastify server owns all business logic and authentication. The web app (TanStack Start) and the mobile app (Expo) are both clients of that API.

```
┌─────────────────┐     ┌─────────────────┐
│  apps/web        │     │  apps/mobile     │
│  TanStack Start  │     │  Expo (RN)       │
│  + shadcn/ui     │     │                  │
└───────┬─────────┘     └────────┬────────┘
        │  REST (cookies)          │  REST (secure store)
        └───────────┬────────────┘
                    ▼
        ┌───────────────────────┐
        │  apps/api              │
        │  Fastify (Bun runtime) │
        │  Better Auth           │
        │  (RBAC + admin + expo) │
        └───────────┬───────────┘
                    ▼
        ┌───────────────────────┐
        │  packages/db           │
        │  Drizzle ORM → Postgres│
        └───────────────────────┘
```

**Rule to enforce from day one:** no business logic in TanStack Start server functions. Start's server side is used only for SSR/data prefetching against the Fastify API. This prevents a split-brain backend once the mobile app exists.

### Monorepo layout (Bun workspaces)

```
.
├── apps/
│   ├── api/          # Fastify + Better Auth
│   ├── web/          # TanStack Start + shadcn/ui
│   └── mobile/       # Expo
├── packages/
│   ├── db/           # Drizzle schema, client, migrations
│   ├── validation/   # Zod schemas shared by web, mobile, and API
│   ├── api-client/   # OpenAPI-generated types + typed fetch client
│   ├── i18n/         # Locale catalogs shared by web and mobile
│   └── auth/         # Better Auth server config (shared types)
├── package.json      # workspace root
└── bun.lock
```

Root `package.json`:

```json
{
  "name": "myapp",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "dev": "bun run --filter '*' dev",
    "dev:api": "bun run --filter @myapp/api dev",
    "dev:web": "bun run --filter @myapp/web dev",
    "dev:mobile": "bun run --filter @myapp/mobile dev",
    "db:generate": "bun run --filter @myapp/db db:generate",
    "db:migrate": "bun run --filter @myapp/db db:migrate",
    "db:push": "bun run --filter @myapp/db db:push",
    "db:studio": "bun run --filter @myapp/db db:studio",
    "auth:schema": "bun run --filter @myapp/api auth:schema",
    "api:types": "bun run --filter @myapp/api-client generate"
  }
}
```

---

## 2. Prerequisites

- Bun ≥ 1.2 (`curl -fsSL https://bun.sh/install | bash`)
- PostgreSQL ≥ 17 (local or Docker) — Postgres is the only supported database
- MinIO (production: on the VPS; local dev: Docker)
- For mobile: Xcode / Android Studio, or a device with Expo Go

Local infra runs through Docker Compose — one command, committed to the repo, identical on every machine.

`docker-compose.yml` (repo root):

```yaml
services:
  postgres:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: myapp
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  minio:
    image: minio/minio
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    ports:
      - "9000:9000"   # S3 API
      - "9001:9001"   # Console
    volumes:
      - miniodata:/data

  mailpit:
    image: axllent/mailpit
    ports:
      - "1025:1025"   # SMTP (dev)
      - "8025:8025"   # Web UI to inspect sent mail

volumes:
  pgdata:
  miniodata:
```

```bash
docker compose up -d
```

---

## 3. Database Package — `packages/db`

```bash
mkdir -p packages/db/src && cd packages/db
bun add drizzle-orm pg
bun add -d drizzle-kit @types/pg
```

`packages/db/package.json`:

```json
{
  "name": "@myapp/db",
  "type": "module",
  "exports": {
    ".": "./src/index.ts",
    "./schema": "./src/schema/index.ts"
  },
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio"
  }
}
```

Script meanings:

| Script | What it does | When to use |
|---|---|---|
| `db:generate` | Diffs your TS schema against previous snapshots and writes SQL migration files to `./drizzle` | After every schema change |
| `db:migrate` | Applies pending migration files to the database | Local + CI/CD deploys |
| `db:push` | Pushes schema directly without migration files | Rapid prototyping only — never in prod |
| `db:studio` | Opens Drizzle Studio (DB browser UI) | Debugging |

`packages/db/drizzle.config.ts`:

```ts
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

`packages/db/src/index.ts`:

```ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });
export * from "./schema";
```

`packages/db/src/schema/index.ts` re-exports every schema file:

```ts
export * from "./auth";   // generated by Better Auth CLI (see §5.4)
export * from "./app";    // your domain tables
```

---

## 4. Validation — `packages/validation` (Zod)

One Zod schema per input, defined once, consumed three times: web forms, mobile forms, and Fastify route validation. Never duplicate a schema in an app.

```bash
mkdir -p packages/validation/src && cd packages/validation
bun add zod
```

`packages/validation/package.json`:

```json
{
  "name": "@myapp/validation",
  "type": "module",
  "exports": { ".": "./src/index.ts" }
}
```

Example schema — `packages/validation/src/project.ts`:

```ts
import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(80),
  description: z.string().max(500).optional(),
  visibility: z.enum(["private", "public"]).default("private"),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
```

### 4.1 Fastify — validate routes with the same schemas

```bash
cd apps/api && bun add @myapp/validation fastify-type-provider-zod
```

```ts
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { createProjectSchema } from "@myapp/validation";

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.withTypeProvider<ZodTypeProvider>().post(
  "/api/projects",
  { schema: { body: createProjectSchema }, preHandler: requireAuth },
  async (req) => {
    // req.body is fully typed AND runtime-validated
    return createProject(req.session.user.id, req.body);
  },
);
```

Invalid payloads are rejected with a 400 before your handler runs. Client-side validation is UX; this is the actual security boundary.

### 4.2 Web forms — react-hook-form + shadcn `Form`

```bash
cd apps/web && bun add @myapp/validation react-hook-form @hookform/resolvers
bunx shadcn@latest add form
```

```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProjectSchema, type CreateProjectInput } from "@myapp/validation";

const form = useForm<CreateProjectInput>({
  resolver: zodResolver(createProjectSchema),
  defaultValues: { name: "", visibility: "private" },
});

// shadcn <Form {...form}> + <FormField> render errors from the
// same messages the API enforces.
```

### 4.3 Mobile forms

Same pattern: `react-hook-form` + `zodResolver` + `@myapp/validation` in Expo. One schema, identical error messages on both platforms.

### 4.4 Deriving schemas from Drizzle (optional)

For CRUD inputs that mirror a table, `drizzle-zod` generates the base schema from the Drizzle table definition (`createInsertSchema(projects)`), which you then refine. Use it to avoid drift between DB columns and validation; hand-write schemas for anything that isn't a direct table mapping.

---

## 5. API — `apps/api` (Fastify + Better Auth)

```bash
mkdir -p apps/api/src && cd apps/api
bun add fastify @fastify/cors better-auth fastify-better-auth @myapp/db
bun add -d @better-auth/cli
```

`apps/api/package.json`:

```json
{
  "name": "@myapp/api",
  "type": "module",
  "scripts": {
    "dev": "bun --watch src/index.ts",
    "start": "bun src/index.ts",
    "auth:schema": "bunx @better-auth/cli generate --config src/auth.ts --output ../../packages/db/src/schema/auth.ts"
  }
}
```

Note: `bun --watch src/index.ts` runs Fastify directly on the Bun runtime — no `tsc`, no `nodemon`, no build step in dev.

### 5.1 RBAC — access control definition

`apps/api/src/permissions.ts`:

```ts
import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access";

// Merge Better Auth's built-in statements (user/session management)
// with your domain resources.
const statement = {
  ...defaultStatements,
  project: ["create", "read", "update", "delete", "share"],
  billing: ["read", "manage"],
} as const;

export const ac = createAccessControl(statement);

export const roles = {
  user: ac.newRole({
    project: ["create", "read", "update"],
  }),
  moderator: ac.newRole({
    project: ["create", "read", "update", "delete"],
  }),
  admin: ac.newRole({
    ...adminAc.statements, // full user/session admin powers
    project: ["create", "read", "update", "delete", "share"],
    billing: ["read", "manage"],
  }),
};
```

### 5.2 Better Auth server config

`apps/api/src/auth.ts`:

```ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { expo } from "@better-auth/expo";
import { db } from "@myapp/db";
import { ac, roles } from "./permissions";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,       // e.g. http://localhost:3000
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg" }),

  emailAndPassword: { enabled: true },

  trustedOrigins: [
    process.env.WEB_URL!,   // http://localhost:3001 (TanStack Start)
    "myapp://",             // Expo app scheme
  ],

  plugins: [
    admin({
      ac,
      roles,
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
    expo(),
  ],
});

export type Auth = typeof auth;
```

The `admin` plugin (active by default here) gives you: ban/unban users, impersonation, create/list/delete users, set roles, revoke sessions — all permission-checked against the RBAC definition above.

### 5.3 Fastify server

`apps/api/src/index.ts`:

```ts
import Fastify from "fastify";
import cors from "@fastify/cors";
import fastifyBetterAuth, { getSession } from "fastify-better-auth";
import { auth } from "./auth";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: [process.env.WEB_URL!],
  credentials: true, // required for cookie-based web sessions
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
});

// Mounts all Better Auth routes under /api/auth/*
await app.register(fastifyBetterAuth, { auth });

// --- Auth guard hook (reusable) ---
app.decorateRequest("session", null);
const requireAuth = async (req: any, reply: any) => {
  const session = await getSession(req);
  if (!session) return reply.status(401).send({ error: "Unauthorized" });
  req.session = session;
};

// --- Example: protected route ---
app.get("/api/me", { preHandler: requireAuth }, async (req: any) => {
  return req.session;
});

// --- Example: permission-checked route ---
app.delete("/api/projects/:id", { preHandler: requireAuth }, async (req: any, reply) => {
  const allowed = await auth.api.userHasPermission({
    body: {
      userId: req.session.user.id,
      permissions: { project: ["delete"] },
    },
  });
  if (!allowed.success) return reply.status(403).send({ error: "Forbidden" });
  // ... delete the project
  return { ok: true };
});

await app.listen({ port: 3000, host: "0.0.0.0" });
```

> If you prefer zero third-party glue, Better Auth's official Fastify guide shows how to mount `auth.handler` manually with `fromNodeHeaders`. `fastify-better-auth` just packages that pattern (compatible with Fastify 5.x / Better Auth 1.x).

### 5.4 Generate the auth schema

Better Auth needs its own tables (user, session, account, verification + admin fields like `role`, `banned`). Generate them into the db package, then migrate:

```bash
bun run auth:schema     # writes packages/db/src/schema/auth.ts
bun run db:generate     # creates SQL migration
bun run db:migrate      # applies it
```

### 5.5 Email delivery — Nodemailer + React Email

Better Auth's email verification and password reset are no-ops until you wire a sender.

```bash
cd apps/api && bun add nodemailer @react-email/components @react-email/render
bun add -d @types/nodemailer react-email
```

`apps/api/src/mailer.ts`:

```ts
import nodemailer from "nodemailer";
import { render } from "@react-email/render";
import { env } from "./env";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

export async function sendMail(to: string, subject: string, email: React.ReactElement) {
  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    html: await render(email),
  });
}
```

Templates live in `apps/api/src/emails/` as React components:

```tsx
// apps/api/src/emails/verify-email.tsx
import { Html, Button, Text, Container } from "@react-email/components";

export function VerifyEmail({ url, name }: { url: string; name: string }) {
  return (
    <Html lang="fr">
      <Container>
        <Text>Bonjour {name},</Text>
        <Text>Confirmez votre adresse e-mail :</Text>
        <Button href={url}>Confirmer mon e-mail</Button>
      </Container>
    </Html>
  );
}
```

Wire into Better Auth (`apps/api/src/auth.ts`):

```ts
export const auth = betterAuth({
  // ...existing config
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, url }) => {
      await sendMail(user.email, "Réinitialisation du mot de passe", ResetPassword({ url, name: user.name }));
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await sendMail(user.email, "Confirmez votre e-mail", VerifyEmail({ url, name: user.name }));
    },
  },
});
```

Local template preview: add `"email:dev": "email dev --dir src/emails"` to the API scripts — opens a browser previewer with hot reload. In dev, point SMTP at Mailpit (add it to `docker-compose.yml`, port 1025/8025) so no real mail leaves your machine.

---

## 6. Typed API — REST + OpenAPI

All business logic is plain Fastify REST routes, validated with the shared Zod schemas (§4.1). Type safety for the clients comes from the OpenAPI spec that those same schemas generate — no RPC layer, standard HTTP, debuggable with curl.

The chain: Zod route schemas → `@fastify/swagger` emits `openapi.json` → `openapi-typescript` generates types → `openapi-fetch` gives web and Expo fully typed clients.

### 6.1 Emit the spec — `@fastify/swagger`

```bash
cd apps/api && bun add @fastify/swagger
bun add -d @fastify/swagger-ui
```

`apps/api/src/index.ts`, before registering routes:

```ts
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { jsonSchemaTransform } from "fastify-type-provider-zod";

await app.register(swagger, {
  openapi: {
    info: { title: "MyApp API", version: "1.0.0" },
  },
  transform: jsonSchemaTransform, // converts the Zod route schemas
});

if (process.env.NODE_ENV !== "production") {
  await app.register(swaggerUi, { routePrefix: "/docs" }); // browsable API docs
}

// Serve the raw spec for codegen
app.get("/openapi.json", () => app.swagger());
```

For response types to reach the clients, routes must declare a `response` schema — make this a hard convention:

```ts
app.withTypeProvider<ZodTypeProvider>().post(
  "/api/projects",
  {
    schema: {
      body: createProjectSchema,
      response: { 201: projectSchema }, // ← without this, clients get `unknown`
    },
    preHandler: requireAuth,
  },
  async (req, reply) => {
    const project = await createProject(req.session.user.id, req.body);
    return reply.status(201).send(project);
  },
);
```

### 6.2 Generate types — `packages/api-client`

One shared package holds the generated types and a client factory; web and mobile only differ in how they attach the session.

```bash
mkdir -p packages/api-client/src && cd packages/api-client
bun add openapi-fetch
bun add -d openapi-typescript typescript
```

`packages/api-client/package.json`:

```json
{
  "name": "@myapp/api-client",
  "type": "module",
  "exports": { ".": "./src/index.ts" },
  "scripts": {
    "generate": "openapi-typescript http://localhost:3000/openapi.json -o src/schema.d.ts"
  }
}
```

`packages/api-client/src/index.ts`:

```ts
import createClient, { type ClientOptions } from "openapi-fetch";
import type { paths } from "./schema";

export function createApiClient(baseUrl: string, options?: ClientOptions) {
  return createClient<paths>({ baseUrl, ...options });
}
export type { paths };
```

Root `package.json` script:

```json
"api:types": "bun run --filter @myapp/api-client generate"
```

Workflow: change a Zod schema or route → API restarts → `bun run api:types` → client types update. Run it in CI-less discipline: the generated `schema.d.ts` is committed, so a stale one shows up in the diff.

### 6.3 Web client

```bash
cd apps/web && bun add @myapp/api-client
```

```ts
// src/lib/api.ts
import { createApiClient } from "@myapp/api-client";

export const api = createApiClient(import.meta.env.VITE_API_URL, {
  credentials: "include", // send the session cookie
});
```

```tsx
// Usage — paths, params, body, and response are all typed
const { data, error } = await api.POST("/api/projects", {
  body: { name: "New site", visibility: "private" },
});

// With TanStack Query (openapi-react-query, same ecosystem):
// const $api = createClient(api); $api.useQuery("get", "/api/projects")
```

A typo in the path, a missing body field, or reading a property that isn't in the response schema is a compile error.

### 6.4 Expo client

```bash
cd apps/mobile && bun add @myapp/api-client
```

```ts
// lib/api.ts
import { createApiClient } from "@myapp/api-client";
import { authClient } from "./auth-client";

export const api = createApiClient(process.env.EXPO_PUBLIC_API_URL!, {
  headers: () => ({ Cookie: authClient.getCookie() }), // stored session cookie
});
```

Same generated types, same call signatures as web.

### 6.5 What this buys

- Standard REST: any consumer works — curl, Postman, a partner integration, a future non-TS client.
- `/docs` gives a browsable, always-current API reference in dev.
- The OpenAPI spec is a deliverable in itself (client handoffs, API documentation).
- The trade-off vs an RPC layer: types refresh via a codegen step (`api:types`) instead of instantly, and you write explicit paths instead of calling functions. Accepted — boring wins.

---

## 7. Web — `apps/web` (TanStack Start + shadcn/ui)

```bash
cd apps
bunx create-start-app@latest web
cd web
bun add better-auth
bunx shadcn@latest init
bunx shadcn@latest add button input card form dropdown-menu table dialog
```

Run the dev server on a distinct port (e.g. 3001) so it doesn't clash with the API.

### 7.1 Auth client

`apps/web/src/lib/auth-client.ts`:

```ts
import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";
import { ac, roles } from "@myapp/api/permissions"; // or copy into a shared package

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_URL, // http://localhost:3000
  plugins: [adminClient({ ac, roles })],
});

export const { signIn, signUp, signOut, useSession } = authClient;
```

Usage in components:

```tsx
// Sign in
await signIn.email({ email, password });

// Session hook
const { data: session, isPending } = useSession();

// Client-side permission check (UI gating only — the API re-checks)
const canDelete = authClient.admin.checkRolePermission({
  role: "moderator",
  permissions: { project: ["delete"] },
});

// Admin actions (requires admin role)
await authClient.admin.listUsers({ query: { limit: 50 } });
await authClient.admin.banUser({ userId });
await authClient.admin.setRole({ userId, role: "moderator" });
```

### 7.2 Protecting routes (SSR-aware)

TanStack Start route guard using `beforeLoad`:

```tsx
// src/routes/_authed.tsx
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed")({
  beforeLoad: async ({ context }) => {
    const { data: session } = await authClient.getSession();
    if (!session) throw redirect({ to: "/login" });
    return { session };
  },
});
```

During SSR, forward the incoming request cookies to the API when prefetching (`getSession({ fetchOptions: { headers } })`), otherwise the server render will see an anonymous user.

### 7.3 SEO pages

Public/SEO routes get server rendering by default. Use the route `head` option for titles/meta, and keep private app routes under a layout with `ssr: false` if you want them fully client-side.

---

## 8. Mobile — `apps/mobile` (Expo)

```bash
cd apps
bunx create-expo-app@latest mobile
cd mobile
bun add better-auth @better-auth/expo
bunx expo install expo-secure-store expo-network
```

### 8.1 Auth client

`apps/mobile/lib/auth-client.ts`:

```ts
import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import { adminClient } from "better-auth/client/plugins";
import * as SecureStore from "expo-secure-store";

export const authClient = createAuthClient({
  baseURL: process.env.EXPO_PUBLIC_API_URL, // your Fastify server
  plugins: [
    expoClient({
      scheme: "myapp",        // must match app.json "scheme"
      storagePrefix: "myapp",
      storage: SecureStore,   // sessions/cookies in the device keychain
    }),
    adminClient(),
  ],
});
```

### 8.2 Config requirements

- `app.json` → `"scheme": "myapp"` (must match the `trustedOrigins` entry `myapp://` on the server).
- Metro config: enable package exports resolution if needed (`config.resolver.unstable_enablePackageExports = true`) so `better-auth` client imports resolve.
- Authenticated fetches: the Expo plugin stores the session cookie; attach it to your own API calls with `authClient.getCookie()`:

```ts
const cookies = authClient.getCookie();
const res = await fetch(`${API_URL}/api/me`, {
  headers: { Cookie: cookies },
});
```

- On a physical device, `localhost` is the phone — point `EXPO_PUBLIC_API_URL` at your machine's LAN IP (e.g. `http://192.168.1.20:3000`) in dev.

---

## 9. Internationalization — i18n (must-have)

Locale support is designed in from day one — retrofitting locale-aware routing onto an existing route tree is one of the worst migrations there is. Message catalogs live in a shared package; web and mobile consume the same keys.

### 9.1 Shared catalogs — `packages/i18n`

```bash
mkdir -p packages/i18n/src/locales/{fr,en}
cd packages/i18n && bun add i18next
```

```
packages/i18n/src/locales/
├── fr/common.json     # { "nav.projects": "Projets", ... }
└── en/common.json     # { "nav.projects": "Projects", ... }
```

```ts
// packages/i18n/src/index.ts
export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";
export { default as fr } from "./locales/fr/common.json";
export { default as en } from "./locales/en/common.json";
```

### 9.2 Web — locale in the URL (SEO requirement)

```bash
cd apps/web && bun add @myapp/i18n i18next react-i18next
```

Every public page exists under a locale prefix (`/fr/...`, `/en/...`). Structure the TanStack Start route tree with a `$locale` segment:

```
src/routes/
└── $locale/
    ├── route.tsx          # validates the param, sets up i18n
    ├── index.tsx          # /fr, /en
    └── projects.tsx       # /fr/projects, /en/projects
```

```tsx
// src/routes/$locale/route.tsx
import { createFileRoute, notFound } from "@tanstack/react-router";
import { locales, type Locale } from "@myapp/i18n";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    if (!locales.includes(params.locale as Locale)) throw notFound();
    return { locale: params.locale as Locale };
  },
});
```

SEO essentials on every public route's `head`:

- `<html lang>` set from the locale (root shell).
- `hreflang` alternates linking each locale version of the page + `x-default`.
- Localized `title`/`description` pulled from the catalogs.
- Redirect `/` → `/${defaultLocale}` (301 in production).

App-only routes behind auth don't need the prefix — locale can come from user preference there.

### 9.3 Mobile — device locale

```bash
cd apps/mobile && bun add @myapp/i18n i18next react-i18next
bunx expo install expo-localization
```

Initialize i18next with `getLocales()[0].languageCode` from `expo-localization`, falling back to `defaultLocale`. Same keys, same catalogs, no URL concerns.

---

## 10. Object Storage — MinIO (S3-compatible)

MinIO runs self-hosted on a VPS and is accessed through the standard S3 API. Only `apps/api` holds the credentials; web and mobile never talk to MinIO with keys — they receive short-lived presigned URLs from the API.

```bash
cd apps/api && bun add @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```

`apps/api/src/storage.ts`:

```ts
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,        // https://minio.example.com
  region: "us-east-1",                      // arbitrary but required
  forcePathStyle: true,                     // REQUIRED for MinIO
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY!,
    secretAccessKey: process.env.S3_SECRET_KEY!,
  },
});

const BUCKET = process.env.S3_BUCKET!;

export function presignUpload(key: string, contentType: string) {
  return getSignedUrl(
    s3,
    new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType }),
    { expiresIn: 300 }, // 5 min
  );
}

export function presignDownload(key: string) {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), {
    expiresIn: 3600,
  });
}
```

Upload flow (identical for web and Expo):

```
client ──POST /api/uploads {filename, contentType}──▶ API
       ◀── { url: presigned PUT, key } ─────────────
client ──PUT file directly to MinIO via url ────────▶ MinIO
client ──POST /api/... { key } (attach to record) ──▶ API
```

The presign endpoint is where you enforce auth, file-type allowlists, and size limits — validate its body with a Zod schema (`contentType: z.enum([...])`, `size: z.number().max(...)`).

**VPS deployment notes:**

- Put MinIO behind a reverse proxy (Caddy/Nginx) with TLS; presigned URLs embed the endpoint hostname, so it must be the public one.
- Set bucket CORS to allow `PUT` from your web origin, otherwise browser presigned uploads fail.
- Create a dedicated access key per environment (`mc admin user add`), never the root user.
- Back up the MinIO data directory — it's on your VPS, so durability is your responsibility.

### 10.1 Image pipeline — sharp

Variants are generated at attach time, not lazily — retrofitting thumbnails onto thousands of stored originals is painful.

```bash
cd apps/api && bun add sharp
```

Flow: after the client confirms an upload (`{ key }`), the API pulls the original from MinIO, verifies it, generates variants, and writes them back under the same prefix:

```ts
import sharp from "sharp";

const VARIANTS = [
  { name: "thumb", width: 320 },
  { name: "md", width: 1024 },
] as const;

export async function processImage(key: string) {
  const original = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
  const buffer = Buffer.from(await original.Body!.transformToByteArray());

  // Trust the bytes, not the Content-Type header the client sent
  const meta = await sharp(buffer).metadata();
  if (!["jpeg", "png", "webp"].includes(meta.format ?? "")) {
    throw new Error("Unsupported image format");
  }

  const prefix = key.replace(/\/original\.[^.]+$/, "");
  await Promise.all(
    VARIANTS.map(async ({ name, width }) => {
      const out = await sharp(buffer)
        .rotate() // respect EXIF orientation
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: `${prefix}/${name}.webp`,
        Body: out,
        ContentType: "image/webp",
      }));
    }),
  );
}
```

Key convention: `uploads/{entityId}/original.jpg` → `uploads/{entityId}/thumb.webp`, `uploads/{entityId}/md.webp`. Clients always request variants; the original is kept as the source of truth. If processing time becomes a problem (large images, many uploads), move this call into a background job — the function doesn't change.

---

## 11. Environment Variables

`apps/api/.env`:

```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/myapp
BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000
WEB_URL=http://localhost:3001

# MinIO (S3-compatible)
S3_ENDPOINT=http://localhost:9000        # prod: https://minio.example.com
S3_ACCESS_KEY=minioadmin                 # prod: dedicated key, not root
S3_SECRET_KEY=minioadmin
S3_BUCKET=myapp

# SMTP (dev: Mailpit — host localhost, port 1025, no auth)
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASS=
EMAIL_FROM="MyApp <no-reply@example.com>"
```

### 11.1 Validate at boot (Zod)

A missing `S3_SECRET_KEY` must crash at startup with a clear message, not fail on the first upload. Each app parses its env once; everything imports the parsed object — `process.env` is never read directly outside this file.

`apps/api/src/env.ts`:

```ts
import { z } from "zod";

const EnvSchema = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  WEB_URL: z.string().url(),
  S3_ENDPOINT: z.string().url(),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().min(1),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("❌ Invalid environment:", z.treeifyError(parsed.error));
  process.exit(1);
}
export const env = parsed.data;
```

Same pattern in `apps/web` for `import.meta.env` (`VITE_API_URL`) and in `apps/mobile` for `EXPO_PUBLIC_*` vars — smaller schemas, same rule.

`apps/web/.env`:

```env
VITE_API_URL=http://localhost:3000
```

`apps/mobile/.env`:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.20:3000
```

Bun loads `.env` automatically — no `dotenv` needed on the API.

---

## 12. Code Quality — oxlint, oxfmt, Husky + lint-staged

Lint and format with the Oxc toolchain (Rust, single binaries, no plugin maze): **oxlint** for linting, **oxfmt** for formatting. Both run at the monorepo root across all apps and packages.

Status check: oxlint is stable (1.x). oxfmt is still pre-1.0 beta — but it passes 100% of Prettier's JS/TS conformance tests, runs up to 36x faster, and is already used by Turborepo and Hugging Face, so the risk is low; pin its version and update deliberately.

```bash
# repo root
bun add -d oxlint oxfmt husky lint-staged
```

`.oxlintrc.json` at the root:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "categories": { "correctness": "error", "suspicious": "warn" },
  "plugins": ["react", "typescript", "import", "jsx-a11y"],
  "ignorePatterns": ["**/dist", "**/.output", "**/drizzle", "**/schema.d.ts"]
}
```

Root `package.json` additions:

```json
{
  "scripts": {
    "lint": "oxlint",
    "lint:fix": "oxlint --fix",
    "format": "oxfmt",
    "format:check": "oxfmt --check",
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{ts,tsx,js,jsx}": ["oxlint --fix", "oxfmt"],
    "*.{json,yml,yaml}": ["oxfmt"]
  }
}
```

Pre-commit hook — `bunx husky init` creates `.husky/`, then set `.husky/pre-commit` to:

```bash
bunx lint-staged
```

Every commit now lints (with autofix) and formats only the staged files — fast enough with Oxc that the hook is never worth skipping. `bun install` runs `prepare` automatically, so hooks are installed for anyone who clones the repo.

### 12.1 Utility functions — es-toolkit, never lodash

When a utility library is needed (`debounce`, `groupBy`, `pick`, `cloneDeep`...), use **es-toolkit** (https://es-toolkit.dev). It's the modern replacement for lodash: fully tree-shakeable ESM, TypeScript-native types, smaller bundles, and faster implementations. That matters twice in this stack — web bundle size (SEO/perf) and Expo bundle size.

```bash
bun add es-toolkit
```

```ts
import { debounce, groupBy } from "es-toolkit";
```

If a dependency or copied snippet expects lodash semantics, `es-toolkit/compat` provides lodash-compatible drop-ins — use it as a migration shim only, not as the default import path. Never add `lodash` or `lodash-es` to a `package.json`.

---

## 13. Bootstrap Checklist

```bash
# 1. Infra (Postgres + MinIO + Mailpit)
docker compose up -d

# 2. Install everything
bun install

# 3. Auth schema → migration → apply
bun run auth:schema
bun run db:generate
bun run db:migrate

# 4. Run
bun run dev:api      # :3000
bun run dev:web      # :3001
bun run dev:mobile   # Expo dev server

# 5. Generate typed clients from the running API (re-run after route changes)
bun run api:types

# 6. Create the first admin (one-off script or Drizzle Studio)
# Set user.role = 'admin' on your account after signup:
bun run db:studio
```

---

## 14. Production Notes

- **Same-site cookies:** deploy web at `app.example.com` and API at `api.example.com`, then set Better Auth `advanced.crossSubDomainCookies` so the session cookie is shared. Avoid completely different domains — third-party cookie restrictions will hurt you.
- **Migrations in CI:** run `db:migrate` as a deploy step; never `db:push` in production.
- **Fastify on Bun:** works well, but Fastify's official test matrix is Node. Smoke-test your exact plugin set (`@fastify/cors`, multipart, etc.) under Bun early; if a plugin misbehaves, `bun build --target=node` + Node runtime is a zero-code-change fallback.
- **Rate limiting:** add `@fastify/rate-limit` on `/api/auth/*` (login/signup endpoints are brute-force targets).
- **Expo builds:** use EAS Build; `EXPO_PUBLIC_API_URL` becomes your production API URL per build profile.
