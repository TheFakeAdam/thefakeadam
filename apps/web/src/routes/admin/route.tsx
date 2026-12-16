import {
  Link,
  Outlet,
  createFileRoute,
  redirect,
  useLocation,
  useRouter,
} from "@tanstack/react-router";
import { tFor } from "@thefakeadam/i18n";
import { I18nextProvider, useTranslation } from "react-i18next";
import { ThemeToggle } from "../../components/ThemeToggle";
import { authClient } from "../../lib/auth-client";
import { AdminLocaleSwitch } from "../../components/admin/AdminLocaleSwitch";
import { getAdminLocale, subscribeAdminLocale } from "../../lib/admin-locale";
import { getI18n } from "../../lib/i18n";
import { localeParam } from "../../site";
import { dir, defaultLocale, type Locale } from "@thefakeadam/i18n";
import { useSyncExternalStore } from "react";

// The admin area: reachable only by typing /admin (no link anywhere), client-rendered,
// never indexed (x-robots-tag in vite.config.ts), and every API call is checked server-side.
export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: tFor("fr")("admin:meta.title") },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  beforeLoad: async ({ location }) => {
    if (location.pathname === "/admin/login") return { user: null };
    const { data } = await authClient.getSession();
    if (data?.user.role !== "admin")
      throw redirect({ to: "/admin/login", search: { next: location.pathname } });
    return { user: data.user };
  },
  component: AdminLayout,
});

const links = [
  ["/admin", "dashboard"],
  ["/admin/categories", "categories"],
  ["/admin/projects", "projects"],
  ["/admin/journey", "journey"],
  ["/admin/skills", "skills"],
  ["/admin/settings", "settings"],
] as const;

/** The admin's text comes from locales/<locale>/admin.json, in the language picked on the login page. */
function AdminLayout() {
  const locale = useSyncExternalStore(subscribeAdminLocale, getAdminLocale, () => defaultLocale);
  return (
    <I18nextProvider i18n={getI18n(locale)}>
      <div lang={locale} dir={dir(locale)} className="admin-root">
        <AdminShell />
      </div>
    </I18nextProvider>
  );
}

function AdminShell() {
  const { t, i18n } = useTranslation("admin");
  const { user } = Route.useRouteContext();
  const login = useLocation({ select: (l) => l.pathname === "/admin/login" });
  const router = useRouter();
  if (login || !user) return <Outlet />;
  const signOut = async () => {
    await authClient.signOut();
    await router.navigate({ to: "/admin/login" });
  };
  return (
    <div className="admin">
      <aside className="admin-side">
        <p className="admin-brand">
          Abdel<span className="dim">.</span> <span className="mono dim small">admin</span>
        </p>
        <nav aria-label={t("nav.label")}>
          {links.map(([to, key]) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              activeProps={{ "aria-current": "page" }}
            >
              {t(`nav.${key}`)}
            </Link>
          ))}
        </nav>
        <div className="admin-side-foot">
          <Link
            to="/{-$locale}"
            params={{ locale: localeParam(i18n.language as Locale) }}
            className="small"
          >
            {t("nav.site")}
          </Link>
          <p className="mono small dim admin-user">{user.email}</p>
          <div className="admin-side-tools">
            <AdminLocaleSwitch locale={i18n.language as Locale} />
            <ThemeToggle />
            <button type="button" className="pill" onClick={signOut}>
              {t("nav.signOut")}
            </button>
          </div>
        </div>
      </aside>
      <main className="admin-main" id="main">
        <Outlet />
      </main>
    </div>
  );
}
