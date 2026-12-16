import { Outlet, createFileRoute, notFound } from "@tanstack/react-router";
import { isLocale, tFor } from "@thefakeadam/i18n";
import { I18nextProvider } from "react-i18next";
import { Analytics } from "../../components/Analytics";
import { CookieBanner } from "../../components/CookieBanner";
import { getI18n } from "../../lib/i18n";
import { site } from "../../site";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.locale)) throw notFound();
    return { locale: params.locale };
  },
  head: ({ params }) => {
    if (!isLocale(params.locale)) return {};
    const t = tFor(params.locale);
    return {
      meta: [
        { title: t("meta.title") },
        { name: "description", content: t("meta.description") },
        { property: "og:title", content: t("meta.title") },
        { property: "og:description", content: t("meta.description") },
        { property: "og:image", content: `${site.url}${site.portrait}` },
        { property: "og:locale", content: { fr: "fr_FR", en: "en_GB", ar: "ar" }[params.locale] },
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
