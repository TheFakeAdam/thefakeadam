import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export type I18nText = { fr: string; en: string; ar: string };

const i18n = (name: string) => jsonb(name).$type<I18nText>().notNull();
const at = (name: string) => timestamp(name, { withTimezone: true }).notNull().defaultNow();
const base = {
  id: uuid("id").primaryKey().defaultRandom(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: at("created_at"),
  updatedAt: at("updated_at").$onUpdate(() => new Date()),
};

// --- Portfolio content (section 01 projects, 03 journey, 03.1 skills) ---------

export const category = pgTable("category", {
  ...base,
  slug: text("slug").notNull().unique(),
  name: i18n("name"),
});

export const project = pgTable(
  "project",
  {
    ...base,
    categoryId: uuid("category_id")
      .notNull()
      .references(() => category.id, { onDelete: "restrict" }),
    title: i18n("title"),
    text: i18n("text"),
    tag: i18n("tag"),
    stack: i18n("stack"),
    url: text("url"),
    published: boolean("published").notNull().default(true),
  },
  (t) => [index("project_category_idx").on(t.categoryId)],
);

export const journeyItem = pgTable("journey_item", {
  ...base,
  period: i18n("period"),
  title: i18n("title"),
  text: i18n("text"),
  current: boolean("current").notNull().default(false),
});

export const skill = pgTable("skill", {
  ...base,
  label: i18n("label"),
  value: i18n("value"),
});

// --- Admin settings: value is AES-256-GCM encrypted JSON (apps/api/src/secrets.ts) ---

export const setting = pgTable("setting", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: at("updated_at").$onUpdate(() => new Date()),
});

// --- Audience measurement, only for visitors who consented ---------------------
// Pseudonymous: a random visitor id, coarse device/browser, referrer host. No IP, no user agent.
// Rows older than 13 months are purged (apps/api/src/analytics.ts).

export const analyticsSession = pgTable(
  "analytics_session",
  {
    id: uuid("id").primaryKey(),
    visitorId: uuid("visitor_id").notNull(),
    locale: text("locale").notNull(),
    device: text("device").notNull(),
    browser: text("browser").notNull(),
    referrer: text("referrer"),
    startedAt: at("started_at"),
    lastSeenAt: at("last_seen_at"),
    durationMs: integer("duration_ms").notNull().default(0),
  },
  (t) => [
    index("analytics_session_visitor_idx").on(t.visitorId),
    index("analytics_session_started_idx").on(t.startedAt),
  ],
);

export const analyticsPageView = pgTable(
  "analytics_page_view",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`gen_random_uuid()`),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => analyticsSession.id, { onDelete: "cascade" }),
    path: text("path").notNull(),
    enteredAt: at("entered_at"),
    durationMs: integer("duration_ms").notNull().default(0),
  },
  (t) => [
    index("analytics_page_view_session_idx").on(t.sessionId),
    index("analytics_page_view_entered_idx").on(t.enteredAt),
  ],
);
