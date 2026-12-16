import {
  Link,
  Outlet,
  createFileRoute,
  redirect,
  useLocation,
  useRouter,
} from "@tanstack/react-router";
import { ThemeToggle } from "../../components/ThemeToggle";
import { authClient } from "../../lib/auth-client";

// The admin area: reachable only by typing /admin (no link anywhere), client-rendered,
// never indexed (x-robots-tag in vite.config.ts), and every API call is checked server-side.
export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Administration — thefakeadam" },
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
  ["/admin", "Tableau de bord"],
  ["/admin/categories", "Catégories"],
  ["/admin/projects", "Projets"],
  ["/admin/journey", "Parcours"],
  ["/admin/skills", "Compétences"],
  ["/admin/settings", "SMTP & S3"],
] as const;

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const login = useLocation({ select: (l) => l.pathname === "/admin/login" });
  const router = useRouter();
  if (login || !user) return <Outlet />;
  const signOut = async () => {
    await authClient.signOut();
    await router.navigate({ to: "/admin/login" });
  };
  return (
    <div className="admin" lang="fr">
      <aside className="admin-side">
        <p className="admin-brand">
          Abdel<span className="dim">.</span> <span className="mono dim small">admin</span>
        </p>
        <nav aria-label="Administration">
          {links.map(([to, label]) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              activeProps={{ "aria-current": "page" }}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="admin-side-foot">
          <Link to="/$locale" params={{ locale: "fr" }} className="small">
            Voir le site
          </Link>
          <p className="mono small dim admin-user">{user.email}</p>
          <div className="admin-side-tools">
            <ThemeToggle locale="fr" />
            <button type="button" className="pill" onClick={signOut}>
              Déconnexion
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
