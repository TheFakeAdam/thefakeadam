import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import Fastify from "fastify";
import fastifyBetterAuth from "fastify-better-auth";
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from "fastify-type-provider-zod";
import { z } from "zod";
import { auth } from "./auth";
import { env } from "./env";

const app = Fastify({ logger: true });
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

await app.register(cors, {
  origin: [env.WEB_URL],
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
});

await app.register(swagger, {
  openapi: { info: { title: "thefakeadam API", version: "0.1.0" } },
  transform: jsonSchemaTransform,
});

if (process.env.NODE_ENV !== "production") {
  const swaggerUi = await import("@fastify/swagger-ui");
  await app.register(swaggerUi.default, { routePrefix: "/docs" });
}

await app.register(fastifyBetterAuth, { auth });

app.get("/openapi.json", () => app.swagger());

app
  .withTypeProvider<ZodTypeProvider>()
  .get(
    "/api/health",
    { schema: { response: { 200: z.object({ ok: z.boolean() }) } } },
    async () => ({ ok: true }),
  );

await app.listen({ port: env.PORT, host: "0.0.0.0" });
