import createClient, { type ClientOptions } from "openapi-fetch";
import type { paths } from "./schema";

export function createApiClient(baseUrl: string, options?: ClientOptions) {
  return createClient<paths>({ baseUrl, ...options });
}
export type { paths };
