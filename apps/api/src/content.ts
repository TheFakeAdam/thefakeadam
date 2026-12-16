import { asc, eq } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import type { PgTable } from "drizzle-orm/pg-core";
import { z } from "zod";
import {
  category as categoryOut,
  categoryInput,
  journeyInput,
  journeyItem as journeyOut,
  project as projectOut,
  projectInput,
  publicContent,
  skill as skillOut,
  skillInput,
} from "@thefakeadam/validation";
import { category, db, journeyItem, project, skill } from "@thefakeadam/db";
import { requireAdmin } from "./guards";
import type { App } from "./types";

type Table = typeof category | typeof project | typeof journeyItem | typeof skill;
const idParams = z.object({ id: z.uuid() });
const error = z.object({ error: z.string() });

/** GET list, POST, PATCH /:id, DELETE /:id for one content table, admin only. */
function crud<I extends z.ZodObject, O extends z.ZodObject>(
  app: App,
  path: string,
  table: Table,
  input: I,
  output: O,
) {
  // Drizzle cannot narrow a union of tables; the Zod schemas are the real contract here.
  const t = table as PgTable & typeof skill;
  const guard = { preHandler: requireAdmin };
  // Generic over four tables, so handlers are typed loosely; Zod still validates every
  // body and response at runtime through the type provider's compilers.
  const r = app as unknown as FastifyInstance;

  r.get(path, { ...guard, schema: { response: { 200: z.array(output) } } }, () =>
    db.select().from(t).orderBy(asc(t.sortOrder), asc(t.createdAt)),
  );
  r.post(
    path,
    { ...guard, schema: { body: input, response: { 201: output, 409: error } } },
    async (req, reply) => {
      const [row] = await db
        .insert(t)
        .values(req.body as never)
        .returning();
      return reply.status(201).send(row);
    },
  );
  r.patch<{ Params: { id: string } }>(
    `${path}/:id`,
    {
      ...guard,
      schema: { params: idParams, body: input, response: { 200: output, 404: error, 409: error } },
    },
    async (req, reply) => {
      const [row] = await db
        .update(t)
        .set(req.body as never)
        .where(eq(t.id, req.params.id))
        .returning();
      return row ? reply.send(row) : reply.status(404).send({ error: "Not found" });
    },
  );
  r.delete<{ Params: { id: string } }>(
    `${path}/:id`,
    { ...guard, schema: { params: idParams, response: { 204: z.null(), 409: error } } },
    async (req, reply) => {
      await db.delete(t).where(eq(t.id, req.params.id));
      return reply.status(204).send(null);
    },
  );
}

export function contentRoutes(app: App) {
  // Public: everything the landing page and the section pages show.
  app.get("/api/content", { schema: { response: { 200: publicContent } } }, async (_req, reply) => {
    const [cats, projects, journey, skills] = await Promise.all([
      db.select().from(category).orderBy(asc(category.sortOrder), asc(category.createdAt)),
      db
        .select()
        .from(project)
        .where(eq(project.published, true))
        .orderBy(asc(project.sortOrder), asc(project.createdAt)),
      db.select().from(journeyItem).orderBy(asc(journeyItem.sortOrder), asc(journeyItem.createdAt)),
      db.select().from(skill).orderBy(asc(skill.sortOrder), asc(skill.createdAt)),
    ]);
    reply.header("cache-control", "public, max-age=30, stale-while-revalidate=300");
    return {
      categories: cats.map((c) => ({
        ...c,
        projects: projects.filter((p) => p.categoryId === c.id),
      })),
      journey,
      skills,
    };
  });

  crud(app, "/api/admin/categories", category, categoryInput, categoryOut);
  crud(app, "/api/admin/projects", project, projectInput, projectOut);
  crud(app, "/api/admin/journey", journeyItem, journeyInput, journeyOut);
  crud(app, "/api/admin/skills", skill, skillInput, skillOut);
}
