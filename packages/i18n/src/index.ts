import { createInstance, type i18n as I18n } from "i18next";
import { resources } from "./resources";

// All text lives in JSON catalogs: locales/<locale>/<namespace>.json, read through i18next.
// site = the public pages, legal = mentions / privacy / cookies, content = the seed portfolio content,
// admin = the back office (French only; other locales fall back to it).

export const locales = ["fr", "en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";
export const isLocale = (value: unknown): value is Locale =>
  (locales as readonly unknown[]).includes(value);
export const dir = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

export const namespaces = ["site", "legal", "content", "admin"] as const;
export type Namespace = (typeof namespaces)[number];

export { resources };

/** A fresh, synchronously initialised i18next instance. Never share the global singleton across requests. */
export function createI18n(locale: Locale): I18n {
  const i18n = createInstance();
  void i18n.init({
    lng: locale,
    fallbackLng: defaultLocale,
    ns: [...namespaces],
    defaultNS: "site",
    resources,
    // Single braces, like the rest of the catalogs: "{count} projets".
    interpolation: { prefix: "{", suffix: "}", escapeValue: false },
    returnNull: false,
    initAsync: false,
  });
  return i18n;
}

const cache = new Map<Locale, I18n>();

/** One cached instance per locale, for code outside React (route head(), the API seed). */
export function i18nFor(locale: Locale): I18n {
  let i18n = cache.get(locale);
  if (!i18n) {
    i18n = createI18n(locale);
    cache.set(locale, i18n);
  }
  return i18n;
}

/** The typed t() of a locale, for code outside React: `tFor("en")("hero.work")`, `tFor(l)("legal:label")`. */
export const tFor = (locale: Locale) => i18nFor(locale).t;

export const legalPages = ["mentions", "privacy", "cookies"] as const;
export type LegalPage = (typeof legalPages)[number];

/** `{email}`, `{cnil}`, `{privacy}`, `{cookies}` render as links; `{settings}` as the button that reopens the consent banner. */
export type LegalBlock = { h: string } | { p: string } | { list: readonly string[] };

export { defaultContent } from "./content";

// Typed keys: t("hero.title") is checked against the French catalogs (the reference locale).
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "site";
    resources: (typeof resources)["fr"];
    returnNull: false;
  }
}
