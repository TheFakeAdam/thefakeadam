import { Link, createFileRoute } from "@tanstack/react-router";
import type { Stats } from "@thefakeadam/validation";
import { useState, type ReactNode } from "react";
import { z } from "zod";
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

const nf = new Intl.NumberFormat("fr-FR");
const pct = new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 0 });

/** 42_000 → "42 s", 312_000 → "5 min 12 s" */
function duration(ms: number) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${String(s % 60).padStart(2, "0")} s`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}

function Dashboard() {
  const stats = Route.useLoaderData();
  const days = Route.useSearch({ select: (s) => s.days ?? 30 });
  return (
    <section className="admin-page">
      <header className="admin-head">
        <div>
          <h1>Tableau de bord</h1>
          <p className="muted">
            Visiteurs ayant accepté la mesure d’audience uniquement. Données conservées 13 mois.
          </p>
        </div>
        <nav className="segmented" aria-label="Période">
          {periods.map((d) => (
            <Link
              key={d}
              to="/admin"
              search={d === 30 ? {} : { days: d }}
              aria-current={d === days ? "true" : undefined}
            >
              {d === 365 ? "1 an" : `${d} j`}
            </Link>
          ))}
        </nav>
      </header>

      {!stats ? (
        <p className="admin-notice">
          Impossible de charger les statistiques. L’API est-elle démarrée ?
        </p>
      ) : (
        <>
          <dl className="kpis">
            <Kpi label="Visiteurs" value={nf.format(stats.visitors)} />
            <Kpi label="Visites" value={nf.format(stats.sessions)} />
            <Kpi label="Pages vues" value={nf.format(stats.pageViews)} />
            <Kpi label="Durée moy. de visite" value={duration(stats.avgSessionMs)} />
            <Kpi label="Temps moy. par page" value={duration(stats.avgPageMs)} />
            <Kpi label="Rebond" value={pct.format(stats.bounceRate)} />
            <Kpi label="En ligne (5 min)" value={nf.format(stats.activeNow)} live />
          </dl>

          <DailyChart daily={stats.daily} />

          <div className="admin-grid">
            <Table
              title="Pages"
              head={["Page", "Vues", "Temps moy."]}
              rows={stats.pages.map((p) => [
                <code key="p">{p.path}</code>,
                nf.format(p.views),
                duration(p.avgMs),
              ])}
            />
            <Breakdown title="Provenance" rows={stats.referrers} empty="Accès direct uniquement" />
            <Breakdown title="Langues" rows={stats.locales} />
            <Breakdown title="Appareils" rows={stats.devices} />
            <Breakdown title="Navigateurs" rows={stats.browsers} />
          </div>

          <Table
            title="Dernières visites"
            head={["Début", "Langue", "Appareil", "Navigateur", "Provenance", "Pages", "Durée"]}
            rows={stats.recent.map((r) => [
              new Date(r.startedAt).toLocaleString("fr-FR", {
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
  const total = rows.reduce((n, r) => n + r.count, 0) || 1;
  return (
    <Table
      title={title}
      head={["", "Visites", "Part"]}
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
  empty = "Aucune donnée sur la période.",
}: {
  title: string;
  head: string[];
  rows: ReactNode[][];
  empty?: string;
}) {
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
                  {empty}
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
    new Date(`${d}T00:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const labelEvery = Math.ceil(daily.length / 8);
  const hovered = hover === null ? null : daily[hover];

  return (
    <section className="admin-card chart-card">
      <header className="chart-head">
        <h2>Visiteurs par jour</h2>
        <button
          type="button"
          className="pill"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
        >
          {asTable ? "Voir le graphique" : "Voir le tableau"}
        </button>
      </header>
      {asTable ? (
        <div className="table-wrap chart-table">
          <table className="admin-table compact">
            <thead>
              <tr>
                <th scope="col">Jour</th>
                <th scope="col">Visiteurs</th>
                <th scope="col">Visites</th>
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
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={`Visiteurs par jour, maximum ${max}`}
          >
            {[0, 0.5, 1].map((t) => {
              const y = pad.top + plotH * (1 - t);
              return (
                <g key={t} className="chart-grid">
                  <line x1={pad.left} x2={W} y1={y} y2={y} />
                  <text x={pad.left - 6} y={y} dy="0.32em" textAnchor="end">
                    {Math.round(nice * t)}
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
                {nf.format(hovered.visitors)} visiteur{hovered.visitors > 1 ? "s" : ""} ·{" "}
                {nf.format(hovered.sessions)} visite{hovered.sessions > 1 ? "s" : ""}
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
