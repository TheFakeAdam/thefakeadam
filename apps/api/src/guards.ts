import type { FastifyReply, FastifyRequest } from "fastify";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "./auth";

declare module "fastify" {
  interface FastifyRequest {
    admin?: { id: string; email: string };
  }
}

/** Every /api/admin route: a valid session of the admin account, or 401. */
export async function requireAdmin(req: FastifyRequest, reply: FastifyReply) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session || session.user.role !== "admin")
    return reply.status(401).send({ error: "Unauthorized" });
  req.admin = { id: session.user.id, email: session.user.email };
}

/** Client IP for rate limiting: Traefik sets X-Real-Ip; the API is only reached via the web proxy. */
export const clientIp = (req: FastifyRequest) =>
  (req.headers["x-real-ip"] as string | undefined) ??
  (req.headers["x-forwarded-for"] as string | undefined)?.split(",")[0]?.trim() ??
  req.ip;
