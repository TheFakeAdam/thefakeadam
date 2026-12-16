import { createFileRoute, redirect } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { defaultLocale, isLocale } from "@thefakeadam/i18n";
import { readCookie } from "../lib/consent";

// The `lang` cookie only exists if the visitor accepted preference cookies.
const savedLang = createIsomorphicFn()
  .server(() => getCookie("lang"))
  .client(() => readCookie("lang"));

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    const lang = savedLang();
    // 302, not 301: the target depends on a cookie, so browsers must not cache it.
    throw redirect({
      to: "/$locale",
      params: { locale: lang && isLocale(lang) ? lang : defaultLocale },
      statusCode: 302,
    });
  },
});
