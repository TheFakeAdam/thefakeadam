import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { signInInput } from "@thefakeadam/validation";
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
  const { next } = Route.useSearch();
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = signInInput.safeParse(form);
    if (!parsed.success) return setError("E-mail ou mot de passe invalide.");
    setBusy(true);
    setError("");
    const { error: err } = await authClient.signIn.email(parsed.data);
    setBusy(false);
    if (err)
      return setError(
        err.status === 429
          ? "Trop de tentatives. Réessayez dans 15 minutes."
          : "Identifiants incorrects.",
      );
    await router.navigate({ href: next ?? "/admin" });
  };

  return (
    <main className="admin-login" id="main" lang="fr">
      <form className="admin-card" onSubmit={submit} noValidate>
        <p className="mono small dim">thefakeadam · admin</p>
        <h1>Connexion</h1>
        <label className="field">
          <span>E-mail</span>
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label className="field">
          <span>Mot de passe</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <p className="form-error" role="alert">
          {error}
        </p>
        <button type="submit" className="pill solid lg" disabled={busy}>
          {busy ? "Connexion…" : "Se connecter"}
        </button>
      </form>
    </main>
  );
}
