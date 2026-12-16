import { z } from "zod";

/** Unset and "" (compose's `${VAR:-}`) both mean "not provided". */
const blank = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" ? undefined : v), schema.optional());

// Parsed once at boot; nothing else reads process.env directly.
const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  /** Public origin the browser sees (the web app proxies /api to this server). */
  BETTER_AUTH_URL: z.url(),
  WEB_URL: z.url(),
  /** The one admin account, created in the database on first boot. Never committed. */
  ADMIN_EMAIL: blank(z.email()),
  ADMIN_PASSWORD: blank(z.string().min(8)),
  ADMIN_NAME: z.string().default("Abdelrahman Al-Khatib"),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment:", z.treeifyError(parsed.error));
  process.exit(1);
}
export const env = parsed.data;
