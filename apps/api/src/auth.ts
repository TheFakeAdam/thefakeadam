import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { ac, roles } from "@thefakeadam/auth";
import { db } from "@thefakeadam/db";
import { env } from "./env";

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg" }),
  emailAndPassword: { enabled: true },
  trustedOrigins: [env.WEB_URL],
  plugins: [admin({ ac, roles, defaultRole: "user", adminRoles: ["admin"] })],
});

export type Auth = typeof auth;
