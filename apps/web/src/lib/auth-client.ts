import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Same origin: /api/auth is proxied to the Fastify API (vite.config.ts). Admin pages are client-only.
export const authClient = createAuthClient({ basePath: "/api/auth", plugins: [adminClient()] });
