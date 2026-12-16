import { Link, createFileRoute } from "@tanstack/react-router";
import type { Stats } from "@thefakeadam/validation";
import { useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@thefakeadam/i18n";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { intlTag } from "../../lib/admin-locale";
import { api } from "../../lib/api";

const periods = [7, 30, 90, 365] as const;

export const Route = createFileRoute("/admin/")({
  validateSearch: z.object({
    days: z.coerce.number().int().min(1).max(395).optional().catch(undefined),
  }),
  loaderDeps: ({ search }) => ({ days: search.days ?? 30 }),
  loader: async ({ deps }) => {
    const { data } = await api().GET("/api/admin/stats", {
      params: { query: { days: deps.days } },
    });
    return data ?? null;
  },
  staleTime: 0,
  component: Dashboard,
});

/** Numbers, percentages, dates and durations in the admin's language. */
function useFormat() {
  const { t, i18n } = useTranslation("admin", { keyPrefix: "dashboard.time" });
  const tag = intlTag(i18n.language as Locale);
  return useMemo(() => {
    const nf = new Intl.NumberFormat(tag);
    const pct = new Intl.NumberFormat(tag, { style: "percent", maximumFractionDigits: 0 });
    /** 42_000 → "42 s", 312_000 → "5 min 12 s" */
    const duration = (ms: number) => {
      const s = Math.round(ms / 1000);
      if (s < 60) return t("seconds", { s });
      const m = Math.floor(s / 60);
      if (m < 60) return t("minutes", { m, s: String(s % 60).padStart(2, "0") });
      return t("hours", { h: Math.floor(m / 60), m: String(m % 60).padStart(2, "0") });
    };
    return { tag, nf, pct, duration };
  }, [tag, t]);
}

function Dashboard() {
  const { t } = useTranslation("admin", { keyPrefix: "dashboard" });
  const { tag, nf, pct, duration } = useFormat();
  const stats = Route.useLoaderData();
  const days = Route.useSearch({ select: (s) => s.days ?? 30 });
  return (
    <section className="admin-page">
      <header className="admin-head">
        <div>
          <h1>{t("title")}</h1>
          <p className="muted">{t("intro")}</p>
        </div>
        <nav className="segmented" aria-label={t("period")}>
          {periods.map((d) => (
            <Link
              key={d}
              to="/admin"
              search={d === 30 ? {} : { days: d }}
              aria-current={d === days ? "true" : undefined}
            >
              {d === 365 ? t("year") : t("days", { count: d })}
            </Link>
          ))}
        </nav>
      </header>

      {!stats ? (
        <p className="admin-notice">{t("unavailable")}</p>
      ) : (
        <>
          <dl className="kpis">
            <Kpi label={t("kpi.visitors")} value={nf.format(stats.visitors)} />
            <Kpi label={t("kpi.sessions")} value={nf.format(stats.sessions)} />
            <Kpi label={t("kpi.pageViews")} value={nf.format(stats.pageViews)} />
            <Kpi label={t("kpi.avgSession")} value={duration(stats.avgSessionMs)} />
            <Kpi label={t("kpi.avgPage")} value={duration(stats.avgPageMs)} />
            <Kpi label={t("kpi.bounce")} value={pct.format(stats.bounceRate)} />
            <Kpi label={t("kpi.online")} value={nf.format(stats.activeNow)} live />
          </dl>

          <DailyChart daily={stats.daily} />

          <div className="admin-grid">
            <Table
              title={t("pages")}
              head={[t("page"), t("views"), t("avgTime")]}
              rows={stats.pages.map((p) => [
                <code key="p">{p.path}</code>,
                nf.format(p.views),
                duration(p.avgMs),
              ])}
            />
            <Breakdown title={t("referrers")} rows={stats.referrers} empty={t("directOnly")} />
            <Breakdown title={t("locales")} rows={stats.locales} />
            <Breakdown title={t("devices")} rows={stats.devices} />
            <Breakdown title={t("browsers")} rows={stats.browsers} />
          </div>

          <Table
            title={t("recent")}
            head={[
              t("started"),
              t("locale"),
              t("device"),
              t("browser"),
              t("referrer"),
              t("pages"),
              t("duration"),
            ]}
            rows={stats.recent.map((r) => [
              new Date(r.startedAt).toLocaleString(tag, {
                dateStyle: "short",
                timeStyle: "short",
              }),
              r.locale.toUpperCase(),
              r.device,
              r.browser,
              r.referrer ?? "—",
              nf.format(r.pages),
              duration(r.durationMs),
            ])}
          />
        </>
      )}
    </section>
  );
}

function Kpi({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div className="kpi">
      <dt className="mono small dim">
        {live && <span className="live-dot" aria-hidden="true" />}
        {label}
      </dt>
      <dd>{value}</dd>
    </div>
  );
}

function Breakdown({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: Stats["locales"];
  empty?: string;
}) {
  const { t } = useTranslation("admin", { keyPrefix: "dashboard" });
  const { nf, pct } = useFormat();
  const total = rows.reduce((n, r) => n + r.count, 0) || 1;
  return (
    <Table
      title={title}
      head={["", t("kpi.sessions"), t("share")]}
      empty={empty}
      rows={rows.map((r) => [
        <span key="k" className="share">
          <span className="share-bar" style={{ inlineSize: `${(r.count / total) * 100}%` }} />
          <span>{r.key}</span>
        </span>,
        nf.format(r.count),
        pct.format(r.count / total),
      ])}
    />
  );
}

function Table({
  title,
  head,
  rows,
  empty,
}: {
  title: string;
  head: string[];
  rows: ReactNode[][];
  empty?: string;
}) {
  const { t } = useTranslation("admin", { keyPrefix: "dashboard" });
  return (
    <section className="admin-card">
      <h2>{title}</h2>
      <div className="table-wrap">
        <table className="admin-table compact">
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={i} scope="col">
                  {h || <span className="sr-only">{title}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={head.length} className="muted">
                  {empty ?? t("noData")}
                </td>
              </tr>
            )}
            {rows.map((cells, i) => (
              <tr key={i}>
                {cells.map((c, j) => (
                  <td key={j}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Single series (visitors per day): neutral ink bars, 4px rounded tops anchored on the baseline,
// a 2px gap between bars, a per-bar tooltip, and a table view for screen readers / exact values.
function DailyChart({ daily }: { daily: Stats["daily"] }) {
  const { t } = useTranslation("admin", { keyPrefix: "dashboard" });
  const { tag, nf } = useFormat();
  const [hover, setHover] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const W = 720;
  const H = 180;
  const pad = { top: 12, bottom: 22, left: 32 };
  const max = Math.max(1, ...daily.map((d) => d.visitors));
  const nice = niceMax(max);
  const plotW = W - pad.left;
  const plotH = H - pad.top - pad.bottom;
  const step = plotW / Math.max(1, daily.length);
  const barW = Math.max(1, step - 2);
  const r = Math.min(4, barW / 2);
  const fmtDay = (d: string) =>
    new Date(`${d}T00:00:00`).toLocaleDateString(tag, { day: "numeric", month: "short" });
  const labelEvery = Math.ceil(daily.length / 8);
  const hovered = hover === null ? null : daily[hover];

  return (
    <section className="admin-card chart-card">
      <header className="chart-head">
        <h2>{t("chart.title")}</h2>
        <button
          type="button"
          className="pill"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
        >
          {asTable ? t("chart.showChart") : t("chart.showTable")}
        </button>
      </header>
      {asTable ? (
        <div className="table-wrap chart-table">
          <table className="admin-table compact">
            <thead>
              <tr>
                <th scope="col">{t("chart.day")}</th>
                <th scope="col">{t("kpi.visitors")}</th>
                <th scope="col">{t("kpi.sessions")}</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((d) => (
                <tr key={d.date}>
                  <td>{fmtDay(d.date)}</td>
                  <td>{nf.format(d.visitors)}</td>
                  <td>{nf.format(d.sessions)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="chart" onMouseLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t("chart.label", { max })}>
            {[0, 0.5, 1].map((share) => {
              const y = pad.top + plotH * (1 - share);
              return (
                <g key={share} className="chart-grid">
                  <line x1={pad.left} x2={W} y1={y} y2={y} />
                  <text x={pad.left - 6} y={y} dy="0.32em" textAnchor="end">
                    {Math.round(nice * share)}
                  </text>
                </g>
              );
            })}
            {daily.map((d, i) => {
              const h = (d.visitors / nice) * plotH;
              const x = pad.left + i * step + 1;
              const y = pad.top + plotH - h;
              return (
                <g key={d.date}>
                  {h > 0 && (
                    <path
                      className="chart-bar"
                      data-active={hover === i || undefined}
                      d={topRounded(x, y, barW, h, Math.min(r, h))}
                      style={{ animationDelay: `${Math.min(i * 12, 400)}ms` }}
                    />
                  )}
                  {/* Hit target: the full column, bigger than the mark. */}
                  <rect
                    x={pad.left + i * step}
                    y={pad.top}
                    width={step}
                    height={plotH}
                    fill="transparent"
                    onMouseEnter={() => setHover(i)}
                  />
                  {i % labelEvery === 0 && (
                    <text className="chart-x" x={x + barW / 2} y={H - 6} textAnchor="middle">
                      {fmtDay(d.date)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          {hovered && hover !== null && (
            <div
              className="chart-tip"
              style={{ insetInlineStart: `${((pad.left + (hover + 0.5) * step) / W) * 100}%` }}
            >
              <strong>{fmtDay(hovered.date)}</strong>
              <span>
                {t("chart.visitors", { count: hovered.visitors })} ·{" "}
                {t("chart.sessions", { count: hovered.sessions })}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function niceMax(n: number) {
  if (n <= 4) return 4;
  const mag = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((v) => v >= n) ?? n;
}

/** A bar whose top corners are rounded and whose bottom sits square on the baseline. */
function topRounded(x: number, y: number, w: number, h: number, r: number) {
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}
