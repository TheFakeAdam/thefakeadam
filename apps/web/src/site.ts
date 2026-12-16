import { defaultLocale, isLocale, locales, tFor, type Locale } from "@thefakeadam/i18n";

export const site = {
  name: "Abdelrahman Al-Khatib",
  url: "https://thefakeadam.fr",
  email: "alkabdel07@gmail.com",
  github: "https://github.com/TheFakeAdam",
  cv: "/cv-abdelrahman-al-khatib.pdf",
  portrait: "/art/portrait.webp",
};

// French, the default language, lives at the root (/projects); the others keep a prefix (/en/projects).

/** The URL segment for a language: none for French. Use as `params={{ locale: localeParam(l) }}`. */
export const localeParam = (l: Locale) => (l === defaultLocale ? undefined : l);

/** The language of a route whose `{-$locale}` segment may be absent. */
export const routeLocale = (param: string | undefined): Locale =>
  param && isLocale(param) ? param : defaultLocale;

/** "/en/legal/privacy", "/legal/privacy", or "/" for the French home page. */
export const localePath = (l: Locale, path = "") =>
  (l === defaultLocale ? "" : `/${l}`) + path || "/";

/** hreflang links for one page (`path` after the locale, e.g. "/legal/privacy"). */
export const alternates = (path = "") => [
  ...locales.map((l) => ({ rel: "alternate", hrefLang: l, href: site.url + localePath(l, path) })),
  { rel: "alternate", hrefLang: "x-default", href: site.url + localePath(defaultLocale, path) },
];

/** "Projets — Abdelrahman Al-Khatib" for a section page. */
export const pageTitle = (
  locale: string | undefined,
  page: "work" | "about" | "journey" | "contact",
) => `${tFor(routeLocale(locale))(`nav.${page}`)} — ${site.name}`;
