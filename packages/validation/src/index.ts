import { z } from "zod";

// Shared Zod schemas: the API validates with them, the web forms reuse them.

export const localeSchema = z.enum(["fr", "en", "ar"]);
export type Locale = z.infer<typeof localeSchema>;

/** Translated text. French is required; English and Arabic fall back to French when empty. */
export const i18nText = (max: number) =>
  z.object({
    fr: z.string().trim().min(1, "Requis").max(max),
    en: z.string().trim().max(max).default(""),
    ar: z.string().trim().max(max).default(""),
  });
export type I18nText = { fr: string; en: string; ar: string };

/** Picks the visitor's language, falling back to French. */
export const pick = (text: I18nText, locale: Locale) => text[locale] || text.fr;

const sortOrder = z.coerce.number().int().min(0).max(9999).default(0);
const id = z.uuid();
const httpUrl = z
  .url({ protocol: /^https?$/ })
  .max(300)
  .nullable()
  .or(z.literal("").transform(() => null));

// --- Content -----------------------------------------------------------------

export const categoryInput = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Minuscules, chiffres et tirets"),
  name: i18nText(80),
  sortOrder,
});
export const category = categoryInput.extend({ id });

export const projectInput = z.object({
  categoryId: id,
  title: i18nText(120),
  text: i18nText(600),
  tag: i18nText(40),
  stack: i18nText(200),
  url: httpUrl.default(null),
  published: z.boolean().default(true),
  sortOrder,
});
export const project = projectInput.extend({ id });

export const journeyInput = z.object({
  period: i18nText(80),
  title: i18nText(120),
  text: i18nText(600),
  current: z.boolean().default(false),
  sortOrder,
});
export const journeyItem = journeyInput.extend({ id });

export const skillInput = z.object({
  label: i18nText(60),
  value: i18nText(400),
  sortOrder,
});
export const skill = skillInput.extend({ id });

export const publicContent = z.object({
  categories: z.array(category.extend({ projects: z.array(project) })),
  journey: z.array(journeyItem),
  skills: z.array(skill),
});

export type CategoryInput = z.input<typeof categoryInput>;
export type Category = z.infer<typeof category>;
export type ProjectInput = z.input<typeof projectInput>;
export type Project = z.infer<typeof project>;
export type JourneyInput = z.input<typeof journeyInput>;
export type JourneyItem = z.infer<typeof journeyItem>;
export type SkillInput = z.input<typeof skillInput>;
export type Skill = z.infer<typeof skill>;
export type PublicContent = z.infer<typeof publicContent>;

// --- Settings (secrets are write-only: an empty secret keeps the stored one) ---

export const smtpInput = z.object({
  host: z.string().trim().min(1).max(200),
  port: z.coerce.number().int().min(1).max(65535),
  secure: z.boolean(),
  user: z.string().trim().max(200),
  pass: z.string().max(200).optional(),
  from: z.string().trim().min(3).max(200),
});
export const smtpPublic = smtpInput.omit({ pass: true }).extend({ hasPassword: z.boolean() });

export const s3Input = z.object({
  endpoint: z.url({ protocol: /^https?$/ }).max(300),
  region: z.string().trim().max(60).default("us-east-1"),
  bucket: z.string().trim().min(3).max(63),
  accessKeyId: z.string().trim().min(1).max(200),
  secretAccessKey: z.string().max(200).optional(),
});
export const s3Public = s3Input.omit({ secretAccessKey: true }).extend({ hasSecret: z.boolean() });

export const settingsPublic = z.object({
  smtp: smtpPublic.nullable(),
  s3: s3Public.nullable(),
});
export type SmtpInput = z.input<typeof smtpInput>;
export type S3Input = z.input<typeof s3Input>;
export type SettingsPublic = z.infer<typeof settingsPublic>;

// --- Audience measurement (only sent after consent) -------------------------

export const analyticsView = z.object({
  visitorId: id,
  sessionId: id,
  path: z
    .string()
    .max(200)
    .regex(/^\/[\w\-/]*$/),
  locale: localeSchema,
  referrer: z.string().max(300).optional(),
});
export const analyticsLeave = z.object({
  id,
  durationMs: z.coerce
    .number()
    .int()
    .min(0)
    .max(30 * 60 * 1000),
});

const countRow = z.object({ key: z.string(), count: z.number() });
export const statsQuery = z.object({ days: z.coerce.number().int().min(1).max(395).default(30) });
export const stats = z.object({
  days: z.number(),
  activeNow: z.number(),
  visitors: z.number(),
  sessions: z.number(),
  pageViews: z.number(),
  avgSessionMs: z.number(),
  avgPageMs: z.number(),
  bounceRate: z.number(),
  daily: z.array(z.object({ date: z.string(), visitors: z.number(), sessions: z.number() })),
  pages: z.array(z.object({ path: z.string(), views: z.number(), avgMs: z.number() })),
  locales: z.array(countRow),
  devices: z.array(countRow),
  browsers: z.array(countRow),
  referrers: z.array(countRow),
  recent: z.array(
    z.object({
      startedAt: z.string(),
      locale: z.string(),
      device: z.string(),
      browser: z.string(),
      referrer: z.string().nullable(),
      pages: z.number(),
      durationMs: z.number(),
    }),
  ),
});
export type Stats = z.infer<typeof stats>;

// --- Misc ---------------------------------------------------------------------

export const signInInput = z.object({
  email: z.email(),
  password: z.string().min(1).max(200),
});

export const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.email(),
  message: z.string().min(10).max(2000),
});
export type ContactInput = z.infer<typeof contactSchema>;
