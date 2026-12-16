import { createI18n, type Locale } from "@thefakeadam/i18n";
import type { i18n as I18n } from "i18next";

const browserCache = new Map<Locale, I18n>();

/**
 * One i18next instance per locale in the browser; a fresh one per render on the server, so requests in
 * different languages never share state. It reaches components through <I18nextProvider>.
 */
export function getI18n(locale: Locale): I18n {
  if (typeof window === "undefined") return createI18n(locale);
  let i18n = browserCache.get(locale);
  if (!i18n) {
    i18n = createI18n(locale);
    browserCache.set(locale, i18n);
  }
  return i18n;
}
