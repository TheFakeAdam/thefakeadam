// The JSON catalogs, one file per locale and namespace.
import arAdmin from "./locales/ar/admin.json";
import arContent from "./locales/ar/content.json";
import arLegal from "./locales/ar/legal.json";
import arSite from "./locales/ar/site.json";
import enAdmin from "./locales/en/admin.json";
import enContent from "./locales/en/content.json";
import enLegal from "./locales/en/legal.json";
import enSite from "./locales/en/site.json";
import frAdmin from "./locales/fr/admin.json";
import frContent from "./locales/fr/content.json";
import frLegal from "./locales/fr/legal.json";
import frSite from "./locales/fr/site.json";

export const resources = {
  fr: { site: frSite, legal: frLegal, content: frContent, admin: frAdmin },
  en: { site: enSite, legal: enLegal, content: enContent, admin: enAdmin },
  ar: { site: arSite, legal: arLegal, content: arContent, admin: arAdmin },
} as const;
