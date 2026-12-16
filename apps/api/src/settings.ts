import { createTransport } from "nodemailer";
import { z } from "zod";
import {
  s3Input,
  settingsPublic,
  smtpInput,
  type S3Input,
  type SmtpInput,
} from "@thefakeadam/validation";
import { requireAdmin } from "./guards";
import { readSecret, writeSecret } from "./secrets";
import type { App } from "./types";

type Smtp = z.infer<typeof smtpInput>;
type S3 = z.infer<typeof s3Input>;
const result = z.object({ ok: z.boolean(), message: z.string() });

export const smtpTransport = (c: Smtp) =>
  createTransport({
    host: c.host,
    port: c.port,
    secure: c.secure,
    auth: c.user ? { user: c.user, pass: c.pass } : undefined,
    connectionTimeout: 10_000,
  });

const s3Client = (c: S3) =>
  new Bun.S3Client({
    endpoint: c.endpoint,
    region: c.region,
    bucket: c.bucket,
    accessKeyId: c.accessKeyId,
    secretAccessKey: c.secretAccessKey,
  });

const errorText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 300);

export function settingsRoutes(app: App) {
  const guard = { preHandler: requireAdmin };

  // Secrets never leave the server: only "a password is stored" is returned.
  app.get(
    "/api/admin/settings",
    { ...guard, schema: { response: { 200: settingsPublic } } },
    async () => {
      const smtp = await readSecret<Smtp>("smtp");
      const s3 = await readSecret<S3>("s3");
      return {
        smtp: smtp && { ...smtp, pass: undefined, hasPassword: Boolean(smtp.pass) },
        s3: s3 && { ...s3, secretAccessKey: undefined, hasSecret: Boolean(s3.secretAccessKey) },
      };
    },
  );

  app.put(
    "/api/admin/settings/smtp",
    { ...guard, schema: { body: smtpInput, response: { 200: result } } },
    async (req) => {
      const old = await readSecret<SmtpInput>("smtp");
      await writeSecret("smtp", { ...req.body, pass: req.body.pass || old?.pass || "" });
      return { ok: true, message: "SMTP enregistré." };
    },
  );

  app.put(
    "/api/admin/settings/s3",
    { ...guard, schema: { body: s3Input, response: { 200: result } } },
    async (req) => {
      const old = await readSecret<S3Input>("s3");
      await writeSecret("s3", {
        ...req.body,
        secretAccessKey: req.body.secretAccessKey || old?.secretAccessKey || "",
      });
      return { ok: true, message: "S3 enregistré." };
    },
  );

  app.post(
    "/api/admin/settings/smtp/test",
    {
      ...guard,
      config: { rateLimit: { max: 5, timeWindow: "1 minute" } },
      schema: { response: { 200: result } },
    },
    async (req) => {
      const c = await readSecret<Smtp>("smtp");
      if (!c) return { ok: false, message: "Aucune configuration SMTP enregistrée." };
      try {
        await smtpTransport(c).sendMail({
          from: c.from,
          to: req.admin!.email,
          subject: "Test SMTP — thefakeadam",
          text: "La configuration SMTP du portfolio fonctionne.",
        });
        return { ok: true, message: `E-mail de test envoyé à ${req.admin!.email}.` };
      } catch (e) {
        return { ok: false, message: errorText(e) };
      }
    },
  );

  app.post(
    "/api/admin/settings/s3/test",
    {
      ...guard,
      config: { rateLimit: { max: 5, timeWindow: "1 minute" } },
      schema: { response: { 200: result } },
    },
    async () => {
      const c = await readSecret<S3>("s3");
      if (!c) return { ok: false, message: "Aucune configuration S3 enregistrée." };
      try {
        await s3Client(c).list({ maxKeys: 1 });
        return { ok: true, message: `Bucket « ${c.bucket} » accessible.` };
      } catch (e) {
        return { ok: false, message: errorText(e) };
      }
    },
  );
}
