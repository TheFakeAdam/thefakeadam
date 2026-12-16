import { Link, useLocation, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { legal, legalPages, locales, portfolio, type Locale } from "@thefakeadam/i18n";
import { openConsent } from "../lib/consent";
import { site } from "../site";
import { Icon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

const langNames: Record<Locale, string> = { fr: "FR", en: "EN", ar: "ع" };

/** Same page, other language: swaps the first path segment (/fr/journey -> /en/journey). */
function LocaleSwitch({ locale }: { locale: Locale }) {
  const pathname = useLocation({ select: (l) => l.pathname });
  const router = useRouter();
  return (
    <nav className="locales" aria-label={portfolio[locale].ui.langLabel}>
      {locales.map((lang) => (
        <a
          key={lang}
          href={pathname.replace(/^\/(fr|en|ar)(?=\/|$)/, `/${lang}`)}
          onClick={(e) => {
            e.preventDefault();
            void router.navigate({ href: e.currentTarget.getAttribute("href")! });
          }}
          lang={lang}
          hrefLang={lang}
          aria-current={lang === locale ? "page" : undefined}
        >
          {langNames[lang]}
        </a>
      ))}
    </nav>
  );
}

export function Header({ locale }: { locale: Locale }) {
  const t = portfolio[locale];
  const [open, setOpen] = useState(false);
  // Each section has its own page: /fr/projects, /fr/about, /fr/journey, /fr/contact.
  const nav = (
    [
      ["work", "/$locale/projects"],
      ["about", "/$locale/about"],
      ["journey", "/$locale/journey"],
      ["contact", "/$locale/contact"],
    ] as const
  ).map(([id, to], i) => (
    <Link
      key={id}
      to={to}
      params={{ locale }}
      activeProps={{ "aria-current": "page" }}
      onClick={() => setOpen(false)}
    >
      <span className="mono dim">0{i + 1} </span>
      {t.nav[id]}
    </Link>
  ));
  return (
    <header className="masthead">
      <div className="wrap masthead-row">
        <Link to="/$locale" params={{ locale }} activeOptions={{ exact: true }} className="brand">
          <span className="brand-long">
            {locale === "ar" ? "عبد الرحمن الخطيب" : "Abdelrahman Al-Khatib"}
          </span>
          <span className="brand-short">{locale === "ar" ? "عبد الخطيب" : "Abdel Al-Khatib"}</span>
          <span className="dim">.</span>
        </Link>
        <nav className="desktop-nav" aria-label={t.ui.navLabel}>
          {nav}
        </nav>
        <div className="masthead-tools">
          <LocaleSwitch locale={locale} />
          <ThemeToggle locale={locale} />
          <a className="pill cv-pill" href={site.cv} download>
            <Icon name="download" />
            CV
          </a>
          <button
            type="button"
            className="pill icon-pill menu-button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.ui.menuClose : t.ui.menuOpen}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} size={18} />
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav" aria-label={t.ui.navLabel} hidden={!open}>
        {nav}
        <a href={site.cv} download>
          <Icon name="download" /> CV
        </a>
      </nav>
    </header>
  );
}

export function Footer({ locale }: { locale: Locale }) {
  const { ui: t, consent } = portfolio[locale];
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <span className="footer-name">
          {locale === "ar" ? "عبد الرحمن الخطيب" : "Abdelrahman Al-Khatib"}
          <span className="dim">.</span> <span className="muted">© 2026</span>
        </span>
        <nav aria-label={t.legalNav} className="footer-links">
          {legalPages.map((page) => (
            <Link key={page} to="/$locale/legal/$page" params={{ locale, page }}>
              {legal[locale].titles[page]}
            </Link>
          ))}
          <button type="button" className="link-button" onClick={openConsent}>
            {consent.settings}
          </button>
        </nav>
        <span className="mono muted small">{t.noTrackers}</span>
        <a className="pill icon-pill" href="#top" aria-label={t.top}>
          <Icon name="up" />
        </a>
      </div>
    </footer>
  );
}
