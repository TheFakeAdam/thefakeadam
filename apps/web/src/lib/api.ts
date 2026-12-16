import { tFor } from "@thefakeadam/i18n";
import { createIsomorphicFn } from "@tanstack/react-start";
import { createApiClient } from "@thefakeadam/api-client";

// In the browser the API is same-origin (/api is proxied by Nitro, see vite.config.ts);
// during SSR the web server calls the API container directly.
const baseUrl = createIsomorphicFn()
  .server(() => process.env.API_URL ?? "http://localhost:3000")
  .client(() => window.location.origin);

export const api = () => createApiClient(baseUrl(), { credentials: "include" });

/** Reads `{ error }` from a failed call, for forms. */
export const errorMessage = (error: unknown, fallback = tFor("fr")("admin:errors.generic")) =>
  (error as { error?: string; message?: string } | undefined)?.error ??
  (error as { message?: string } | undefined)?.message ??
  fallback;
