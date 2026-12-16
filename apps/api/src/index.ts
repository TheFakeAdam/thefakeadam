import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import swagger from "@fastify/swagger";
import Fastify, { type FastifyError } from "fastify";
import { fromNodeHeaders } from "better-auth/node";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { z } from "zod";
import { migrateDb } from "@thefakeadam/db";
import { analyticsRoutes, purgeOldAnalytics } from "./analytics";
import { tFor } from "@thefakeadam/i18n";
import { auth, trustedOrigins } from "./auth";
import { contentRoutes } from "./content";
import { env } from "./env";
import { clientIp } from "./guards";
import { seedAdmin, seedContent } from "./seed";
import { settingsRoutes } from "./settings";

const app = Fastify({ logger: true, trustProxy: true }).withTypeProvider<ZodTypeProvider>();
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await migrateDb();
await seedAdmin((m) => app.log.info(m));
await seedContent((m) => app.log.info(m));
// Logged so a sign-in "Invalid origin" is easy to diagnose: the browser's origin must be in this list.
app.log.info(`Sign-in allowed from: ${trustedOrigins.join(", ")}`);
await purgeOldAnalytics();
setInterval(() => purgeOldAnalytics().catch((e) => app.log.error(e)), 24 * 60 * 60 * 1000).unref();

await app.register(cors, {
  origin: [env.WEB_URL],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
});

// Every route: 300 requests / minute / IP. Analytics and setting tests are stricter (per route);
// sign-in has its own Better Auth limit (5 / 15 min, src/auth.ts).
// Messages come from packages/i18n (admin.json). A limited request learns only that it was limited:
// no remaining-attempts counter and no countdown in the answer.
const tr = tFor("fr");
await app.register(rateLimit, {
  max: 300,
  timeWindow: "1 minute",
  keyGenerator: clientIp,
  addHeaders: {
    "x-ratelimit-limit": false,
    "x-ratelimit-remaining": false,
    "x-ratelimit-reset": false,
    "retry-after": false,
  },
  errorResponseBuilder: () => ({ statusCode: 429, message: tr("admin:errors.rateLimited") }),
});

await app.register(swagger, {
  openapi: { info: { title: "thefakeadam API", version: "0.2.0" } },
  transform: jsonSchemaTransform,
});

if (env.NODE_ENV !== "production") {
  const swaggerUi = await import("@fastify/swagger-ui");
  await app.register(swaggerUi.default, { routePrefix: "/docs" });
}

// Better Auth, mounted as in its Fastify guide (Fetch Request in, Fetch Response out).
app.route({
  method: ["GET", "POST"],
  url: "/api/auth/*",
  schema: { hide: true },
  async handler(req, reply) {
    const response = await auth.handler(
      new Request(new URL(req.url, env.BETTER_AUTH_URL).toString(), {
        method: req.method,
        headers: fromNodeHeaders(req.headers),
        body: req.body ? JSON.stringify(req.body) : undefined,
      }),
    );
    reply.status(response.status);
    response.headers.forEach((value, key) => key !== "set-cookie" && reply.header(key, value));
    const cookies = response.headers.getSetCookie();
    if (cookies.length) reply.header("set-cookie", cookies);
    return reply.send(response.body ? await response.text() : null);
  },
});

// Postgres constraint errors become readable 409s for the admin forms.
app.setErrorHandler((err: FastifyError, _req, reply) => {
  const code =
    (err as { cause?: { code?: string }; code?: string }).cause?.code ??
    (err as { code?: string }).code;
  if (code === "23505") return reply.status(409).send({ error: tr("admin:errors.duplicate") });
  if (code === "23503") return reply.status(409).send({ error: tr("admin:errors.inUse") });
  if (err.validation) return reply.status(400).send({ error: err.message });
  if ((err.statusCode ?? 500) < 500)
    return reply.status(err.statusCode!).send({ error: err.message });
  app.log.error(err);
  return reply.status(500).send({ error: "Internal error" });
});

app.get("/openapi.json", { schema: { hide: true } }, () => app.swagger());
app.get(
  "/api/health",
  { schema: { response: { 200: z.object({ ok: z.boolean() }) } } },
  async () => ({ ok: true }),
);
contentRoutes(app);
analyticsRoutes(app);
settingsRoutes(app);

await app.listen({ port: env.PORT, host: "0.0.0.0" });
