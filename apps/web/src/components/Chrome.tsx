import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  legal,
  legalPages,
  locales,
  portfolio,
  type LegalPage,
  type Locale,
} from "@thefakeadam/i18n";
import { site } from "../site";
import { Icon } from "./Icon";

const langNames: Record<Locale, string> = { fr: "FR", en: "EN", ar: "ع" };

function LocaleSwitch({ locale, page }: { locale: Locale; page?: LegalPage }) {
  return (
    <nav className="locales" aria-label={portfolio[locale].ui.langLabel}>
      {locales.map((lang) =>
        page ? (
          <Link
            key={lang}
            to="/$locale/legal/$page"
            params={{ locale: lang, page }}
            lang={lang}
            hrefLang={lang}
            aria-current={lang === locale ? "page" : undefined}
          >
            {langNames[lang]}
          </Link>
        ) : (
          <Link
            key={lang}
            to="/$locale"
            params={{ locale: lang }}
            lang={lang}
            hrefLang={lang}
            aria-current={lang === locale ? "page" : undefined}
          >
            {langNames[lang]}
          </Link>
        ),
      )}
    </nav>
  );
}

export function Header({ locale, page }: { locale: Locale; page?: LegalPage }) {
  const t = portfolio[locale];
  const [open, setOpen] = useState(false);
  const base = page ? `/${locale}` : "";
  const nav = (["work", "about", "journey", "contact"] as const).map((id, i) => (
    <a key={id} href={`${base}#${id}`} onClick={() => setOpen(false)}>
      <span className="mono dim">0{i + 1} </span>
      {t.nav[id]}
    </a>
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
          <LocaleSwitch locale={locale} page={page} />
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
  const t = portfolio[locale].ui;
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
        </nav>
        <span className="mono muted small">{t.noTrackers}</span>
        <a className="pill icon-pill" href="#top" aria-label={t.top}>
          <Icon name="up" />
        </a>
      </div>
    </footer>
  );
}
