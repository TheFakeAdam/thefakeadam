import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import { legalPages, tFor, type LegalBlock, type LegalPage, type Locale } from "@thefakeadam/i18n";
import { useTranslation } from "react-i18next";
import { Footer, Header } from "../../../components/Chrome";
import { Icon } from "../../../components/Icon";
import { openConsent } from "../../../lib/consent";
import { alternates, localeParam, routeLocale, site } from "../../../site";

const isPage = (page: string): page is LegalPage =>
  (legalPages as readonly string[]).includes(page);

export const Route = createFileRoute("/{-$locale}/legal/$page")({
  beforeLoad: ({ params }) => {
    if (!isPage(params.page)) throw notFound();
    return { page: params.page };
  },
  head: ({ params }) =>
    isPage(params.page)
      ? {
          meta: [
            {
              title: `${tFor(routeLocale(params.locale))(`legal:titles.${params.page}`)} — ${site.name}`,
            },
          ],
          links: alternates(`/legal/${params.page}`),
        }
      : {},
  component: LegalPage,
});

/** Turns the `{email}`, `{cnil}`, `{privacy}`, `{cookies}`, `{settings}` tokens into links / a button. */
function Rich({ text, locale }: { text: string; locale: Locale }) {
  const { t } = useTranslation(["site", "legal"]);
  const links: Record<string, ReactNode> = {
    email: <a href={`mailto:${site.email}`}>{site.email}</a>,
    cnil: (
      <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">
        CNIL
      </a>
    ),
    privacy: (
      <Link to="/{-$locale}/legal/$page" params={{ locale: localeParam(locale), page: "privacy" }}>
        {t("legal:titles.privacy")}
      </Link>
    ),
    cookies: (
      <Link to="/{-$locale}/legal/$page" params={{ locale: localeParam(locale), page: "cookies" }}>
        {t("legal:titles.cookies")}
      </Link>
    ),
    settings: (
      <button type="button" className="link-button" onClick={openConsent}>
        {t("consent.settings")}
      </button>
    ),
  };
  return text
    .split(/\{(\w+)\}/)
    .map((part, i) => <Fragment key={i}>{i % 2 ? links[part] : part}</Fragment>);
}

function LegalPage() {
  const { locale, page } = Route.useRouteContext();
  const { t, i18n } = useTranslation("legal");
  // Read raw from the catalog: the {email}-style tokens are rendered by <Rich>, not interpolated.
  const blocks = i18n.getResource(locale, "legal", `pages.${page}`) as LegalBlock[];
  const prevails = i18n.getResource(locale, "legal", "prevails") as string | undefined;
  return (
    <div id="top" className="page">
      <Header locale={locale} />
      <main id="main" className="wrap legal">
        <nav className="legal-side" aria-label={t("label")}>
          <p className="mono dim small">{t("label")}</p>
          {legalPages.map((p) => (
            <Link
              key={p}
              to="/{-$locale}/legal/$page"
              params={{ locale: localeParam(locale), page: p }}
            >
              {t(`titles.${p}`)}
            </Link>
          ))}
          <Link
            to="/{-$locale}"
            params={{ locale: localeParam(locale) }}
            activeOptions={{ exact: true }}
            className="legal-back"
          >
            <Icon name="back" />
            {t("back")}
          </Link>
        </nav>
        <article className="legal-body rise">
          <p className="mono muted small">{t("updated")}</p>
          <h1 className="title">{t(`titles.${page}`)}</h1>
          {prevails && <p className="legal-note">{prevails}</p>}
          {blocks.map((block, i) =>
            "h" in block ? (
              <h2 key={i}>{block.h}</h2>
            ) : "list" in block ? (
              <ul key={i}>
                {block.list.map((item) => (
                  <li key={item}>
                    <Rich text={item} locale={locale} />
                  </li>
                ))}
              </ul>
            ) : (
              <p key={i}>
                <Rich text={block.p} locale={locale} />
              </p>
            ),
          )}
        </article>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
