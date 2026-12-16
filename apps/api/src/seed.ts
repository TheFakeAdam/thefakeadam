import { omit } from "es-toolkit";
import { count, eq } from "drizzle-orm";
import { defaultContent } from "@thefakeadam/i18n";
import { category, db, journeyItem, project, skill, user } from "@thefakeadam/db";
import { auth } from "./auth";
import { env } from "./env";

/**
 * Creates the single admin account from ADMIN_EMAIL / ADMIN_PASSWORD, once. Sign-up is disabled,
 * so this is the only way an account can exist. Nothing about the account lives in the code.
 */
export async function seedAdmin(log: (msg: string) => void) {
  const [{ n }] = await db.select({ n: count() }).from(user);
  if (n > 0) return;
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    log("No admin account yet: set ADMIN_EMAIL and ADMIN_PASSWORD to create it.");
    return;
  }
  const ctx = await auth.$context;
  const created = await ctx.internalAdapter.createUser(
    {
      email: env.ADMIN_EMAIL.toLowerCase(),
      name: env.ADMIN_NAME,
      emailVerified: true,
      role: "admin",
    },
    { method: "admin" },
  );
  await ctx.internalAdapter.linkAccount({
    userId: created.id,
    accountId: created.id,
    providerId: "credential",
    password: await ctx.password.hash(env.ADMIN_PASSWORD),
  });
  log(`Admin account created for ${env.ADMIN_EMAIL}.`);
}

/** Fills empty content tables with what the landing page showed before the database existed. */
export async function seedContent(log: (msg: string) => void) {
  const [{ n }] = await db.select({ n: count() }).from(category);
  if (n > 0) return;
  await db.transaction(async (tx) => {
    for (const c of defaultContent.categories) {
      const [row] = await tx
        .insert(category)
        .values({ slug: c.slug, name: c.name, sortOrder: c.sortOrder })
        .returning({ id: category.id });
      if (c.projects.length)
        await tx
          .insert(project)
          .values(c.projects.map((p) => ({ ...omit(p, ["id"]), categoryId: row.id })));
    }
    const [{ j }] = await tx.select({ j: count() }).from(journeyItem);
    if (j === 0)
      await tx.insert(journeyItem).values(defaultContent.journey.map((r) => omit(r, ["id"])));
    const [{ s }] = await tx.select({ s: count() }).from(skill);
    if (s === 0) await tx.insert(skill).values(defaultContent.skills.map((r) => omit(r, ["id"])));
  });
  log("Portfolio content seeded.");
}

export const adminEmail = async () =>
  (await db.select({ email: user.email }).from(user).where(eq(user.role, "admin")).limit(1))[0]
    ?.email;
