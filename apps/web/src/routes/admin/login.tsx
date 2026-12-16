import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { signInInput } from "@thefakeadam/validation";
import { useTranslation } from "react-i18next";
import { authClient } from "../../lib/auth-client";

export const Route = createFileRoute("/admin/login")({
  validateSearch: z.object({ next: z.string().startsWith("/admin").optional() }),
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (data?.user.role === "admin") throw redirect({ to: "/admin" });
  },
  component: Login,
});

function Login() {
  const { t } = useTranslation("admin", { keyPrefix: "login" });
  const { next } = Route.useSearch();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = signInInput.safeParse(form);
    if (!parsed.success) return setError(t("invalid"));
    setBusy(true);
    setError("");
    const { error: err } = await authClient.signIn.email(parsed.data);
    setBusy(false);
    // No attempt counter or countdown is shown: only what happened.
    if (err)
      return setError(
        err.status === 429
          ? t("rateLimited")
          : err.status === 401
            ? t("wrong")
            : err.status === 403
              ? t("origin")
              : t("failed"),
      );
    await router.navigate({ href: next ?? "/admin" });
  };

  return (
    <main className="admin-login" id="main" lang="fr">
      <form className="admin-card" onSubmit={submit} noValidate>
        <p className="mono small dim">{t("kicker")}</p>
        <h1>{t("title")}</h1>
        <label className="field">
          <span>{t("email")}</span>
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label className="field">
          <span>{t("password")}</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <p className="form-error" role="alert">
          {error}
        </p>
        <button type="submit" className="pill solid lg" disabled={busy}>
          {busy ? t("busy") : t("submit")}
        </button>
      </form>
    </main>
  );
}
