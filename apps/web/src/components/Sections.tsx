import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { Locale } from "@thefakeadam/i18n";
import { useTranslation } from "react-i18next";
import { pick, type PublicContent } from "@thefakeadam/validation";
import { localeParam, site } from "../site";
import { Footer, Header } from "./Chrome";
import { Icon } from "./Icon";
import { Portrait } from "./Portrait";

// The landing page sections. Each one also stands alone on its own route (/projects, /en/projects, ...),
// where its title becomes the page's h1.

type Level = 1 | 2;
function Heading({
  level,
  children,
  ...props
}: {
  level: Level;
  id?: string;
  className: string;
  children: ReactNode;
}) {
  const Tag = level === 1 ? "h1" : "h2";
  return <Tag {...props}>{children}</Tag>;
}

/** Header + main + footer around one section page. */
export function SectionPage({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <div id="top" className="page">
      <a className="skip" href="#main">
        {t("ui.skip")}
      </a>
      <Header locale={locale} />
      <main id="main" className="page-main">
        {children}
      </main>
      <Footer locale={locale} />
    </div>
  );
}

/** 01: one row per category; a row opens the category's projects. */
export function ProjectsSection({
  locale,
  content,
  level = 2,
}: {
  locale: Locale;
  content: PublicContent;
  level?: Level;
}) {
  const { t } = useTranslation();
  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="label mono reveal">{t("work.label")}</p>
            <Heading level={level} id="work-title" className="title reveal">
              {t("work.title")}
            </Heading>
          </div>
          <p className="mono muted small">{t("work.school")}</p>
        </div>
        <ol className="projects">
          {content.categories.map((c, i) => (
            <li key={c.id} className="reveal">
              <Link
                to="/{-$locale}/projects/$category"
                params={{ locale: localeParam(locale), category: c.slug }}
                className="project category-row"
              >
                <span className="mono project-index">{String(i + 1).padStart(2, "0")}</span>
                <div className="project-main">
                  <h3>{pick(c.name, locale)}</h3>
                  <p>{c.projects.map((p) => pick(p.title, locale)).join(" · ")}</p>
                </div>
                <span className="mono tag">
                  {t("pages.projectCount", { count: c.projects.length })}
                </span>
                <span className="row-arrow" aria-hidden="true">
                  <Icon name="out" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The projects of one category (route /{-$locale}/projects/$category). */
export function CategoryProjects({
  locale,
  category,
}: {
  locale: Locale;
  category: PublicContent["categories"][number];
}) {
  const { t } = useTranslation();
  return (
    <section className="section" aria-labelledby="category-title">
      <div className="wrap">
        <Link
          to="/{-$locale}/projects"
          params={{ locale: localeParam(locale) }}
          className="back-link mono small"
        >
          <Icon name="back" />
          {t("pages.back")}
        </Link>
        <div className="section-head">
          <div>
            <p className="label mono reveal">{t("work.label")}</p>
            <h1 id="category-title" className="title reveal">
              {pick(category.name, locale)}
            </h1>
          </div>
          <p className="mono muted small">
            {t("pages.projectCount", { count: category.projects.length })}
          </p>
        </div>
        {category.projects.length === 0 ? (
          <p className="muted">{t("pages.empty")}</p>
        ) : (
          <ol className="projects">
            {category.projects.map((p, i) => (
              <li key={p.id} className="project reveal">
                <span className="mono project-index">{String(i + 1).padStart(2, "0")}</span>
                <div className="project-main">
                  <h2 className="project-title">{pick(p.title, locale)}</h2>
                  <p>{pick(p.text, locale)}</p>
                  {p.url && (
                    <a
                      className="project-link mono small"
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("pages.open")}
                      <Icon name="out" />
                    </a>
                  )}
                </div>
                <span className="mono project-stack">{pick(p.stack, locale)}</span>
                <span className="mono tag">{pick(p.tag, locale)}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** 02: about, with the portrait. */
export function AboutSection({ level = 2 }: { level?: Level }) {
  const { t } = useTranslation();
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <Portrait alt={t("about.portraitAlt")} />
        <div className="about-copy">
          <p className="label mono reveal">{t("about.label")}</p>
          <Heading level={level} id="about-title" className="title reveal">
            {t("about.title")}
            <br />
            <span className="dim-2">{t("about.aside")}</span>
          </Heading>
          <p className="body reveal">{t("about.body")}</p>
          <dl className="facts">
            {t("about.facts", { returnObjects: true }).map((f) => (
              <div key={f.k} className="reveal">
                <dt className="mono">{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** 03 + 03.1: journey timeline and skills, both from the database. */
export function JourneySection({
  locale,
  content,
  level = 2,
}: {
  locale: Locale;
  content: PublicContent;
  level?: Level;
}) {
  const { t } = useTranslation();
  return (
    <section id="journey" className="section journey" aria-labelledby="journey-title">
      <div className="wrap journey-grid">
        <div>
          <p className="label mono reveal">{t("journey.label")}</p>
          <Heading level={level} id="journey-title" className="title reveal">
            {t("journey.title")}
          </Heading>
          <ol className="timeline">
            {content.journey.map((j) => (
              <li key={j.id} className={j.current ? "reveal now" : "reveal"}>
                <p className="mono muted small">{pick(j.period, locale)}</p>
                <h3>{pick(j.title, locale)}</h3>
                <p>{pick(j.text, locale)}</p>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="label mono reveal">{t("skills.label")}</p>
          <h2 className="title reveal">{t("skills.title")}</h2>
          <dl className="skills">
            {content.skills.map((s) => (
              <div key={s.id} className="reveal">
                <dt className="mono">{pick(s.label, locale)}</dt>
                <dd>{pick(s.value, locale)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** 04: contact. */
export function ContactSection({ level = 2 }: { level?: Level }) {
  const { t } = useTranslation();
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="wrap contact-copy">
        <p className="label mono reveal">{t("contact.label")}</p>
        <Heading level={level} id="contact-title" className="display reveal">
          {t("contact.title")}
        </Heading>
        <p className="lede reveal">{t("contact.body")}</p>
        <div className="actions reveal">
          <a className="pill solid xl" href={`mailto:${site.email}`}>
            {t("contact.email")}
            <Icon name="out" size={18} />
          </a>
          <a className="pill xl" href={site.cv} download>
            <Icon name="download" />
            {t("contact.cv")}
          </a>
          <a className="pill xl" href={site.github} target="_blank" rel="noopener noreferrer">
            {t("contact.github")}
            <Icon name="out" />
          </a>
        </div>
      </div>
    </section>
  );
}
