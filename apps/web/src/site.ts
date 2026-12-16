import { defaultLocale, isLocale, locales, tFor } from "@thefakeadam/i18n";

export const site = {
  name: "Abdelrahman Al-Khatib",
  url: "https://thefakeadam.fr",
  email: "alkabdel07@gmail.com",
  github: "https://github.com/TheFakeAdam",
  cv: "/cv-abdelrahman-al-khatib.pdf",
  portrait: "/art/portrait.webp",
};

/** hreflang links for one page (`path` after the locale, e.g. "/legal/privacy"). */
export const alternates = (path = "") => [
  ...locales.map((l) => ({ rel: "alternate", hrefLang: l, href: `${site.url}/${l}${path}` })),
  { rel: "alternate", hrefLang: "x-default", href: `${site.url}/${defaultLocale}${path}` },
];

/** "Projets — Abdelrahman Al-Khatib" for a section page. */
export const pageTitle = (locale: string, page: "work" | "about" | "journey" | "contact") =>
  `${tFor(isLocale(locale) ? locale : defaultLocale)(`nav.${page}`)} — ${site.name}`;
