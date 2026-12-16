import { Outlet, createFileRoute, notFound } from "@tanstack/react-router";
import { isLocale, portfolio } from "@thefakeadam/i18n";
import { Analytics } from "../../components/Analytics";
import { CookieBanner } from "../../components/CookieBanner";
import { site } from "../../site";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.locale)) throw notFound();
    return { locale: params.locale };
  },
  head: ({ params }) => {
    if (!isLocale(params.locale)) return {};
    const t = portfolio[params.locale].meta;
    return {
      meta: [
        { title: t.title },
        { name: "description", content: t.description },
        { property: "og:title", content: t.title },
        { property: "og:description", content: t.description },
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
    <>
      <Outlet />
      <CookieBanner locale={locale} />
      <Analytics locale={locale} />
    </>
  );
}
