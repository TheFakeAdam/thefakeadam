import { Outlet, createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { defaultLocale, isLocale, tFor } from "@thefakeadam/i18n";
import { I18nextProvider } from "react-i18next";
import { Analytics } from "../../components/Analytics";
import { CookieBanner } from "../../components/CookieBanner";
import { getI18n } from "../../lib/i18n";
import { routeLocale, site } from "../../site";

export const Route = createFileRoute("/{-$locale}")({
  // French has no prefix: /projects is French, /en/projects English, /ar/projects Arabic.
  beforeLoad: ({ params, location }) => {
    if (params.locale === defaultLocale) {
      // Old /fr/... links: same page without the prefix, permanently.
      const rest = location.href.slice(defaultLocale.length + 1);
      throw redirect({ href: rest.startsWith("/") ? rest : `/${rest}`, statusCode: 301 });
    }
    if (params.locale !== undefined && !isLocale(params.locale)) throw notFound();
    return { locale: routeLocale(params.locale) };
  },
  head: ({ params }) => {
    const locale = routeLocale(params.locale);
    const t = tFor(locale);
    return {
      meta: [
        { title: t("meta.title") },
        { name: "description", content: t("meta.description") },
        { property: "og:title", content: t("meta.title") },
        { property: "og:description", content: t("meta.description") },
        { property: "og:image", content: `${site.url}${site.portrait}` },
        { property: "og:locale", content: { fr: "fr_FR", en: "en_GB", ar: "ar" }[locale] },
      ],
    };
  },
  component: LocaleLayout,
});

function LocaleLayout() {
  const { locale } = Route.useRouteContext();
  return (
    <I18nextProvider i18n={getI18n(locale)}>
      <Outlet />
      <CookieBanner locale={locale} />
      <Analytics locale={locale} />
    </I18nextProvider>
  );
}
