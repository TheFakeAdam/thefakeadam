import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { ac, roles } from "@thefakeadam/auth";
import { db } from "@thefakeadam/db";
import { env } from "./env";

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  basePath: "/api/auth",
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg" }),
  // One admin account, seeded from the environment (src/seed.ts). Nobody can sign up.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 8 },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  trustedOrigins: [env.WEB_URL, env.BETTER_AUTH_URL],
  // Brute-force protection: 5 sign-in attempts per 15 minutes per IP, stored in Postgres.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 15 * 60, max: 5 },
      "/get-session": { window: 60, max: 120 },
    },
  },
  advanced: {
    useSecureCookies: env.NODE_ENV === "production",
    // Traefik (Dokploy) sets X-Real-Ip; the API is only reachable through the web proxy.
    ipAddress: { ipAddressHeaders: ["x-real-ip", "x-forwarded-for"] },
  },
  telemetry: { enabled: false },
  plugins: [admin({ ac, roles, defaultRole: "user", adminRoles: ["admin"] })],
});

export type Auth = typeof auth;
