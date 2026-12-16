import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { fileURLToPath } from "node:url";
import { Pool } from "pg";
import * as schema from "./schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
export const db = drizzle(pool, { schema });
export type Db = typeof db;

/** Applies the SQL migrations in packages/db/drizzle (run by the API on boot). */
export const migrateDb = () =>
  migrate(db, { migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)) });

export * from "./schema";
