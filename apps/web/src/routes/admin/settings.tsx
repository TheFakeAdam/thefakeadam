import { createFileRoute, useRouter } from "@tanstack/react-router";
import { s3Input, smtpInput } from "@thefakeadam/validation";
import { useState, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";
import { api, errorMessage } from "../../lib/api";

export const Route = createFileRoute("/admin/settings")({
  loader: async () => (await api().GET("/api/admin/settings")).data ?? { smtp: null, s3: null },
  staleTime: 0,
  component: Settings,
});

type Status = { ok: boolean; message: string } | null;

function Settings() {
  const { smtp, s3 } = Route.useLoaderData();
  return (
    <section className="admin-page">
      <header className="admin-head">
        <div>
          <h1>SMTP &amp; S3</h1>
          <p className="muted">
            Les mots de passe et clés sont chiffrés (AES-256-GCM) avant d’être enregistrés et ne
            sont jamais renvoyés au navigateur. Laissez un champ secret vide pour conserver la
            valeur actuelle.
          </p>
        </div>
      </header>
      <div className="admin-grid two">
        <SettingsForm
          title="Serveur SMTP"
          schema={smtpInput}
          secretName="pass"
          hasSecret={smtp?.hasPassword ?? false}
          initial={{
            host: smtp?.host ?? "",
            port: smtp?.port ?? 587,
            secure: smtp?.secure ?? false,
            user: smtp?.user ?? "",
            pass: "",
            from: smtp?.from ?? "",
          }}
          fields={[
            ["host", "Hôte", "text", "smtp.hostinger.com"],
            ["port", "Port", "number", "465 (SSL) ou 587 (STARTTLS)"],
            ["secure", "Connexion SSL/TLS directe (port 465)", "bool"],
            ["user", "Utilisateur", "text"],
            ["pass", "Mot de passe", "password"],
            ["from", "Expéditeur", "text", "Abdel <contact@domaine.fr>"],
          ]}
          save={(body) => api().PUT("/api/admin/settings/smtp", { body: body as never })}
          test={() => api().POST("/api/admin/settings/smtp/test")}
          testLabel="Envoyer un e-mail de test"
        />
        <SettingsForm
          title="Stockage S3 / MinIO"
          schema={s3Input}
          secretName="secretAccessKey"
          hasSecret={s3?.hasSecret ?? false}
          initial={{
            endpoint: s3?.endpoint ?? "",
            region: s3?.region ?? "us-east-1",
            bucket: s3?.bucket ?? "",
            accessKeyId: s3?.accessKeyId ?? "",
            secretAccessKey: "",
          }}
          fields={[
            ["endpoint", "Endpoint", "url", "https://minio.domaine.fr"],
            ["region", "Région", "text"],
            ["bucket", "Bucket", "text"],
            ["accessKeyId", "Access key ID", "text"],
            ["secretAccessKey", "Secret access key", "password"],
          ]}
          save={(body) => api().PUT("/api/admin/settings/s3", { body: body as never })}
          test={() => api().POST("/api/admin/settings/s3/test")}
          testLabel="Tester l’accès au bucket"
        />
      </div>
    </section>
  );
}

type Kind = "text" | "number" | "url" | "password" | "bool";

function SettingsForm(props: {
  title: string;
  schema: z.ZodType;
  secretName: string;
  hasSecret: boolean;
  initial: Record<string, string | number | boolean>;
  fields: [name: string, label: string, kind: Kind, hint?: string][];
  save: (body: unknown) => Promise<{ error?: unknown }>;
  test: () => Promise<{ data?: { ok: boolean; message: string }; error?: unknown }>;
  testLabel: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState(props.initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const body = { ...values };
    if (!body[props.secretName]) delete body[props.secretName];
    const parsed = props.schema.safeParse(body);
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join("."), i.message])));
      return;
    }
    setErrors({});
    setBusy(true);
    const { error } = await props.save(parsed.data);
    setBusy(false);
    setStatus(
      error ? { ok: false, message: errorMessage(error) } : { ok: true, message: "Enregistré." },
    );
    if (!error) {
      setValues((v) => ({ ...v, [props.secretName]: "" }));
      await router.invalidate();
    }
  };

  const test = async () => {
    setBusy(true);
    setStatus(null);
    const { data, error } = await props.test();
    setBusy(false);
    setStatus(data ?? { ok: false, message: errorMessage(error) });
  };

  return (
    <form className="admin-card settings-form" onSubmit={submit} noValidate aria-busy={busy}>
      <h2>{props.title}</h2>
      {props.fields.map(([name, label, kind, hint]) => {
        const id = `${props.secretName}-${name}`;
        const error = errors[name];
        if (kind === "bool")
          return (
            <label key={name} className="field field-inline">
              <span>{label}</span>
              <input
                type="checkbox"
                role="switch"
                checked={Boolean(values[name])}
                aria-checked={Boolean(values[name])}
                onChange={(e) => setValues((v) => ({ ...v, [name]: e.target.checked }))}
              />
            </label>
          );
        const secret = kind === "password";
        let note: ReactNode = hint;
        if (secret)
          note = props.hasSecret
            ? "Enregistré · laissez vide pour le conserver"
            : "Aucune valeur enregistrée";
        return (
          <label key={name} className="field" htmlFor={id}>
            <span>{label}</span>
            <input
              id={id}
              name={name}
              type={kind}
              autoComplete={secret ? "new-password" : "off"}
              spellCheck={false}
              value={String(values[name] ?? "")}
              placeholder={secret && props.hasSecret ? "••••••••" : undefined}
              aria-invalid={Boolean(error) || undefined}
              onChange={(e) =>
                setValues((v) => ({
                  ...v,
                  [name]: kind === "number" ? Number(e.target.value) : e.target.value,
                }))
              }
            />
            {note && <small className="dim">{note}</small>}
            {error && <span className="form-error">{error}</span>}
          </label>
        );
      })}
      <output className={`form-status${status ? (status.ok ? " ok" : " ko") : ""}`}>
        {status?.message}
      </output>
      <div className="dialog-actions">
        <button type="button" className="pill" onClick={test} disabled={busy}>
          {props.testLabel}
        </button>
        <button type="submit" className="pill solid" disabled={busy}>
          Enregistrer
        </button>
      </div>
    </form>
  );
}
