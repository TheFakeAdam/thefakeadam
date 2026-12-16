import { Link, createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import type { Locale } from "@thefakeadam/i18n";
import { signInInput } from "@thefakeadam/validation";
import { useTranslation } from "react-i18next";
import { AdminLocaleSwitch } from "../../components/admin/AdminLocaleSwitch";
import { Icon } from "../../components/Icon";
import { ThemeToggle } from "../../components/ThemeToggle";
import { authClient } from "../../lib/auth-client";
import { localeParam } from "../../site";

export const Route = createFileRoute("/admin/login")({
  validateSearch: z.object({ next: z.string().startsWith("/admin").optional() }),
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (data?.user.role === "admin") throw redirect({ to: "/admin" });
  },
  component: Login,
});

// Same look as the public site: header with the name, language and theme; the grid of the hero
// behind a centred card; mono label, display title, pill button.
function Login() {
  const { t, i18n } = useTranslation("admin", { keyPrefix: "login" });
  const { t: tSite } = useTranslation();
  const locale = i18n.language as Locale;
  const { next } = Route.useSearch();
  const router = useRouter();
  // The message key, not the text, so switching language re-translates a shown error.
  const [error, setError] = useState<"" | "invalid" | "wrong" | "origin" | "failed">("");
  const [busy, setBusy] = useState(false);
  const [reveal, setReveal] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = signInInput.safeParse(form);
    if (!parsed.success) return setError("invalid");
    setBusy(true);
    setError("");
    const { error: err } = await authClient.signIn.email(parsed.data);
    setBusy(false);
    if (err)
      return setError(err.status === 401 ? "wrong" : err.status === 403 ? "origin" : "failed");
    await router.navigate({ href: next ?? "/admin" });
  };

  return (
    <div className="admin-login">
      <header className="masthead">
        <div className="wrap masthead-row">
          <Link to="/{-$locale}" params={{ locale: localeParam(locale) }} className="brand">
            <span className="brand-long">{tSite("brand.long")}</span>
            <span className="brand-short">{tSite("brand.short")}</span>
            <span className="dim">.</span>
          </Link>
          <div className="masthead-tools">
            <AdminLocaleSwitch locale={locale} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="login-main cells">
        <form className="login-card" onSubmit={submit} noValidate>
          <p className="label mono rise">{t("kicker")}</p>
          <h1 className="login-title rise d1">
            {t("title")}
            <br />
            <span className="dim-2">{t("subtitle")}</span>
          </h1>
          <div className="login-fields rise d2">
            <label className="field">
              <span>{t("email")}</span>
              <input
                name="email"
                type="email"
                autoComplete="username"
                spellCheck={false}
                dir="ltr"
                required
              />
            </label>
            <label className="field" htmlFor="login-password">
              <span>{t("password")}</span>
              <span className="password-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={reveal ? "text" : "password"}
                  autoComplete="current-password"
                  spellCheck={false}
                  dir="ltr"
                  required
                />
                <button
                  type="button"
                  className="pw-toggle"
                  aria-pressed={reveal}
                  aria-controls="login-password"
                  aria-label={reveal ? t("hide") : t("show")}
                  title={reveal ? t("hide") : t("show")}
                  onClick={() => setReveal((v) => !v)}
                >
                  <svg
                    aria-hidden="true"
                    width="18"
                    height="18"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1.5 10S4.5 4 10 4s8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6Z" />
                    <circle cx="10" cy="10" r="2.5" />
                    {reveal && <path d="M3 17 17 3" />}
                  </svg>
                </button>
              </span>
            </label>
          </div>
          <p className="form-error" role="alert">
            {error && t(error)}
          </p>
          <button type="submit" className="pill solid lg login-submit rise d3" disabled={busy}>
            {busy ? t("busy") : t("submit")}
            {!busy && <Icon name="out" />}
          </button>
          <Link
            to="/{-$locale}"
            params={{ locale: localeParam(locale) }}
            className="back-link mono small login-back"
          >
            <Icon name="back" />
            {t("back")}
          </Link>
        </form>
      </main>
    </div>
  );
}
