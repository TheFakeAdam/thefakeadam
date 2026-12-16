import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, setting } from "@thefakeadam/db";
import { env } from "./env";

// SMTP and S3 credentials are stored AES-256-GCM encrypted. The key is derived from
// BETTER_AUTH_SECRET, so a database dump alone does not reveal them.
const key = createHash("sha256").update(`${env.BETTER_AUTH_SECRET}:settings:v1`).digest();

const encrypt = (plain: string) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((b) => b.toString("base64")).join(".");
};

const decrypt = (stored: string) => {
  const [iv, tag, data] = stored.split(".").map((p) => Buffer.from(p, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
};

export async function readSecret<T>(name: string): Promise<T | null> {
  const [row] = await db.select().from(setting).where(eq(setting.key, name));
  if (!row) return null;
  try {
    return JSON.parse(decrypt(row.value)) as T;
  } catch {
    return null; // secret rotated: the admin has to enter the credentials again
  }
}

export async function writeSecret(name: string, value: unknown) {
  const encrypted = encrypt(JSON.stringify(value));
  await db
    .insert(setting)
    .values({ key: name, value: encrypted })
    .onConflictDoUpdate({ target: setting.key, set: { value: encrypted } });
}
