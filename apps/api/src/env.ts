import { z } from "zod";

/** Unset and "" (compose's `${VAR:-}`) both mean "not provided". */
const blank = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === "" ? undefined : v), schema.optional());

/** "https://Site.fr/" and "https://site.fr/fr" both become "https://site.fr": the browser's Origin never has a path. */
const origin = z.url().transform((v) => new URL(v.trim()).origin);

// Parsed once at boot; nothing else reads process.env directly.
const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().default(3000),
  DATABASE_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  /** Public origin the browser sees (the web app proxies /api to this server). */
  BETTER_AUTH_URL: origin,
  WEB_URL: origin,
  /** Extra origins allowed to sign in, comma-separated (e.g. a second domain). */
  TRUSTED_ORIGINS: z
    .string()
    .default("")
    .transform((v) =>
      v
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean),
    ),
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
