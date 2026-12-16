import { defaultContent } from "@thefakeadam/i18n";
import type { PublicContent } from "@thefakeadam/validation";
import { api } from "./api";

/**
 * Portfolio content from the API (admin-editable). If the API is unreachable the site still
 * renders, from the content that ships with the code (the same data the database was seeded with).
 */
export async function loadContent(): Promise<PublicContent> {
  try {
    const { data } = await api().GET("/api/content", { signal: AbortSignal.timeout(3000) });
    if (data) return data;
  } catch {}
  return defaultContent;
}
