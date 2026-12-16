export const locales = ["fr", "en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";
export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
export const dir = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");
export { default as fr } from "./locales/fr/common.json";
export { default as en } from "./locales/en/common.json";
export { portfolio } from "./portfolio";
export { legal, legalPages, type LegalPage, type LegalBlock } from "./legal";
export { defaultContent } from "./content";
