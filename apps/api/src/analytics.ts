import { eq, gte, lt, sql } from "drizzle-orm";
import { z } from "zod";
import { analyticsLeave, analyticsView, stats, statsQuery } from "@thefakeadam/validation";
import { analyticsPageView, analyticsSession, db } from "@thefakeadam/db";
import { requireAdmin } from "./guards";
import type { App } from "./types";

// Audience measurement. Only called by browsers whose visitor accepted "audience measurement".
// Stored: random visitor/session ids, path, locale, coarse device + browser, referrer host, durations.
// Not stored: IP address, user agent, precise location. Retention: 13 months.

const RETENTION = "13 months";

const device = (ua: string) =>
  /iPad|Tablet|Android(?!.*Mobile)/i.test(ua)
    ? "tablet"
    : /Mobi|iPhone|Android/i.test(ua)
      ? "mobile"
      : "desktop";
const browser = (ua: string) =>
  /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /SamsungBrowser/.test(ua)
        ? "Samsung"
        : /Firefox|FxiOS/.test(ua)
          ? "Firefox"
          : /Chrome|CriOS/.test(ua)
            ? "Chrome"
            : /Safari/.test(ua)
              ? "Safari"
              : "Other";
const isBot = (ua: string) => !ua || /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(ua);

const referrerHost = (ref: string | undefined, host: string | undefined) => {
  if (!ref) return null;
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "");
    return h && h !== host?.replace(/^www\./, "").split(":")[0] ? h : null;
  } catch {
    return null;
  }
};

export async function purgeOldAnalytics() {
  await db
    .delete(analyticsSession)
    .where(lt(analyticsSession.startedAt, sql`now() - ${RETENTION}::interval`));
}

export function analyticsRoutes(app: App) {
  const limited = { rateLimit: { max: 60, timeWindow: "1 minute" } };

  app.post(
    "/api/analytics/view",
    {
      config: limited,
      schema: { body: analyticsView, response: { 200: z.object({ id: z.uuid().nullable() }) } },
    },
    async (req) => {
      const ua = req.headers["user-agent"] ?? "";
      if (isBot(ua)) return { id: null };
      const { visitorId, sessionId, path, locale, referrer } = req.body;
      return db.transaction(async (tx) => {
        await tx
          .insert(analyticsSession)
          .values({
            id: sessionId,
            visitorId,
            locale,
            device: device(ua),
            browser: browser(ua),
            referrer: referrerHost(
              referrer,
              (req.headers["x-forwarded-host"] as string) ?? req.headers.host,
            ),
          })
          .onConflictDoUpdate({ target: analyticsSession.id, set: { lastSeenAt: sql`now()` } });
        const [row] = await tx
          .insert(analyticsPageView)
          .values({ sessionId, path })
          .returning({ id: analyticsPageView.id });
        return { id: row.id };
      });
    },
  );

  // Sent with navigator.sendBeacon when the page is hidden; the duration only grows.
  app.post(
    "/api/analytics/leave",
    { config: limited, schema: { body: analyticsLeave } },
    async (req, reply) => {
      const { id, durationMs } = req.body;
      const [view] = await db
        .update(analyticsPageView)
        .set({ durationMs: sql`greatest(${analyticsPageView.durationMs}, ${durationMs})` })
        .where(eq(analyticsPageView.id, id))
        .returning({ sessionId: analyticsPageView.sessionId });
      if (view)
        await db
          .update(analyticsSession)
          .set({
            lastSeenAt: sql`now()`,
            durationMs: sql`(select coalesce(sum(duration_ms), 0)::int from analytics_page_view where session_id = ${view.sessionId})`,
          })
          .where(eq(analyticsSession.id, view.sessionId));
      return reply.status(204).send();
    },
  );

  // Right to erasure: withdrawing consent deletes everything recorded for this browser.
  app.delete(
    "/api/analytics/visitor/:visitorId",
    { config: limited, schema: { params: z.object({ visitorId: z.uuid() }) } },
    async (req, reply) => {
      await db.delete(analyticsSession).where(eq(analyticsSession.visitorId, req.params.visitorId));
      return reply.status(204).send();
    },
  );

  app.get(
    "/api/admin/stats",
    { preHandler: requireAdmin, schema: { querystring: statsQuery, response: { 200: stats } } },
    async (req) => {
      const { days } = req.query;
      const since = sql`now() - ${`${days} days`}::interval`;
      const inRange = gte(analyticsSession.startedAt, since);
      const rows = <T>(q: ReturnType<typeof sql>) => db.execute(q).then((r) => r.rows as T[]);
      const s = analyticsSession;

      const [totals] = await rows<{
        visitors: number;
        sessions: number;
        avg_session: number;
        bounces: number;
      }>(sql`
        select count(distinct visitor_id)::int as visitors, count(*)::int as sessions,
          coalesce(avg(duration_ms), 0)::int as avg_session,
          count(*) filter (where (select count(*) from analytics_page_view v where v.session_id = s.id) <= 1)::int as bounces
        from analytics_session s where started_at >= ${since}`);
      const [views] = await rows<{ views: number; avg_page: number }>(sql`
        select count(*)::int as views, coalesce(avg(duration_ms) filter (where duration_ms > 0), 0)::int as avg_page
        from analytics_page_view where entered_at >= ${since}`);
      const [active] = await rows<{ n: number }>(sql`
        select count(distinct visitor_id)::int as n from analytics_session where last_seen_at >= now() - interval '5 minutes'`);
      const daily = await rows<{ date: string; visitors: number; sessions: number }>(sql`
        select to_char(d, 'YYYY-MM-DD') as date,
          count(distinct s.visitor_id)::int as visitors, count(s.id)::int as sessions
        from generate_series(date_trunc('day', now() - ${`${days - 1} days`}::interval), date_trunc('day', now()), interval '1 day') d
        left join analytics_session s on date_trunc('day', s.started_at) = d
        group by d order by d`);
      const pages = await rows<{ path: string; views: number; avgMs: number }>(sql`
        select path, count(*)::int as views, coalesce(avg(duration_ms) filter (where duration_ms > 0), 0)::int as "avgMs"
        from analytics_page_view where entered_at >= ${since} group by path order by views desc limit 10`);
      const group = (col: ReturnType<typeof sql>) =>
        rows<{ key: string; count: number }>(sql`
          select coalesce(${col}, 'direct') as key, count(*)::int as count
          from analytics_session where started_at >= ${since} group by 1 order by 2 desc limit 8`);
      const recent = await db
        .select({
          startedAt: s.startedAt,
          locale: s.locale,
          device: s.device,
          browser: s.browser,
          referrer: s.referrer,
          durationMs: s.durationMs,
          pages: sql<number>`(select count(*)::int from analytics_page_view v where v.session_id = "analytics_session"."id")`,
        })
        .from(s)
        .where(inRange)
        .orderBy(sql`${s.startedAt} desc`)
        .limit(20);

      return {
        days,
        activeNow: active.n,
        visitors: totals.visitors,
        sessions: totals.sessions,
        pageViews: views.views,
        avgSessionMs: totals.avg_session,
        avgPageMs: views.avg_page,
        bounceRate: totals.sessions ? totals.bounces / totals.sessions : 0,
        daily,
        pages,
        locales: await group(sql`locale`),
        devices: await group(sql`device`),
        browsers: await group(sql`browser`),
        referrers: await group(sql`referrer`),
        recent: recent.map((r) => ({ ...r, startedAt: r.startedAt.toISOString() })),
      };
    },
  );
}
