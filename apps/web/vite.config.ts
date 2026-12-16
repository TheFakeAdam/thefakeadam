import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Privacy by design (GDPR art. 25 / 32): strict headers on every response.
const security = {
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "cross-origin-opener-policy": "same-origin",
  "permissions-policy":
    "camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
};

export default defineConfig({
  plugins: [
    tsconfigPaths(),
    tailwindcss(),
    tanstackStart(),
    nitro({
      routeRules: {
        "/**": { headers: security },
        // HTTP cache: hashed build files never change; art and CV are revalidated weekly / daily.
        "/assets/**": { headers: { "cache-control": "public, max-age=31536000, immutable" } },
        "/art/**": {
          headers: { "cache-control": "public, max-age=604800, stale-while-revalidate=86400" },
        },
        "/*.pdf": { headers: { "cache-control": "public, max-age=86400" } },
      },
    }),
    viteReact(),
  ],
});
