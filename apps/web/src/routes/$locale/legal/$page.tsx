import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { Fragment, type ReactNode } from "react";
import {
  isLocale,
  legal,
  legalPages,
  portfolio,
  type LegalPage,
  type Locale,
} from "@thefakeadam/i18n";
import { Footer, Header } from "../../../components/Chrome";
import { Icon } from "../../../components/Icon";
import { openConsent } from "../../../lib/consent";
import { alternates, site } from "../../../site";

const isPage = (page: string): page is LegalPage =>
  (legalPages as readonly string[]).includes(page);

export const Route = createFileRoute("/$locale/legal/$page")({
  beforeLoad: ({ params }) => {
    if (!isPage(params.page)) throw notFound();
    return { page: params.page };
  },
  head: ({ params }) =>
    isLocale(params.locale) && isPage(params.page)
      ? {
          meta: [{ title: `${legal[params.locale].titles[params.page]} — Abdelrahman Al-Khatib` }],
          links: alternates(`/legal/${params.page}`),
        }
      : {},
  component: LegalPage,
});

/** Turns the `{email}`, `{cnil}`, `{privacy}`, `{cookies}`, `{settings}` tokens into links / a button. */
function rich(text: string, locale: Locale): ReactNode {
  const links: Record<string, ReactNode> = {
    email: <a href={`mailto:${site.email}`}>{site.email}</a>,
    cnil: (
      <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">
        CNIL
      </a>
    ),
    privacy: (
      <Link to="/$locale/legal/$page" params={{ locale, page: "privacy" }}>
        {legal[locale].titles.privacy}
      </Link>
    ),
    cookies: (
      <Link to="/$locale/legal/$page" params={{ locale, page: "cookies" }}>
        {legal[locale].titles.cookies}
      </Link>
    ),
    settings: (
      <button type="button" className="link-button" onClick={openConsent}>
        {portfolio[locale].consent.settings}
      </button>
    ),
  };
  return text
    .split(/\{(\w+)\}/)
    .map((part, i) => <Fragment key={i}>{i % 2 ? links[part] : part}</Fragment>);
}

function LegalPage() {
  const { locale, page } = Route.useRouteContext();
  const t = legal[locale];
  return (
    <div id="top" className="page">
      <Header locale={locale} />
      <main id="main" className="wrap legal">
        <nav className="legal-side" aria-label={t.label}>
          <p className="mono dim small">{t.label}</p>
          {legalPages.map((p) => (
            <Link key={p} to="/$locale/legal/$page" params={{ locale, page: p }}>
              {t.titles[p]}
            </Link>
          ))}
          <Link
            to="/$locale"
            params={{ locale }}
            activeOptions={{ exact: true }}
            className="legal-back"
          >
            <Icon name="back" />
            {t.back}
          </Link>
        </nav>
        <article className="legal-body rise">
          <p className="mono muted small">{t.updated}</p>
          <h1 className="title">{t.titles[page]}</h1>
          {"prevails" in t && <p className="legal-note">{t.prevails}</p>}
          {t.pages[page].map((block, i) =>
            "h" in block ? (
              <h2 key={i}>{block.h}</h2>
            ) : "list" in block ? (
              <ul key={i}>
                {block.list.map((item) => (
                  <li key={item}>{rich(item, locale)}</li>
                ))}
              </ul>
            ) : (
              <p key={i}>{rich(block.p, locale)}</p>
            ),
          )}
        </article>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
