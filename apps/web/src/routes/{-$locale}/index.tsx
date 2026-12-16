import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { defaultLocale, isLocale } from "@thefakeadam/i18n";
import { useTranslation } from "react-i18next";
import { Footer, Header } from "../../components/Chrome";
import { Icon } from "../../components/Icon";
import { Loader } from "../../components/Loader";
import {
  AboutSection,
  ContactSection,
  JourneySection,
  ProjectsSection,
} from "../../components/Sections";
import { Statue } from "../../components/Statue";
import { loadContent } from "../../lib/content";
import { readCookie } from "../../lib/consent";
import { alternates, localeParam, site } from "../../site";

// The `lang` cookie only exists if the visitor accepted preference cookies.
const savedLang = createIsomorphicFn()
  .server(() => getCookie("lang"))
  .client(() => readCookie("lang"));

export const Route = createFileRoute("/{-$locale}/")({
  // A returning visitor who chose English or Arabic gets it on "/". 302: it depends on a cookie.
  beforeLoad: ({ params }) => {
    const lang = params.locale === undefined ? savedLang() : undefined;
    if (lang && isLocale(lang) && lang !== defaultLocale)
      throw redirect({ to: "/{-$locale}", params: { locale: lang }, statusCode: 302 });
  },
  head: () => ({ links: alternates() }),
  loader: loadContent,
  component: Home,
});

const tools = [
  "TypeScript",
  "Node.js",
  "Fastify",
  "PostgreSQL",
  "Docker",
  "Dokploy",
  "Figma",
  "After Effects",
  "Git",
  "MCP",
];

function Home() {
  const { locale } = Route.useRouteContext();
  const { t } = useTranslation();
  const content = Route.useLoaderData();
  return (
    <div id="top">
      <a className="skip" href="#main">
        {t("ui.skip")}
      </a>
      <Loader />
      <Header locale={locale} />
      <main id="main">
        <section className="hero cells" aria-labelledby="hero-title">
          {/* Three layers, all centred: the drawing, a low-opacity scrim, then the copy. */}
          <Statue />
          <div className="hero-scrim" aria-hidden="true" />
          <div className="wrap hero-copy">
            <p className="status mono rise">
              <span className="signal" aria-hidden="true" />
              {t("hero.status")}
            </p>
            <h1 id="hero-title" className="display rise d1">
              {t("hero.title")}
              <br />
              <span className="dim-2">{t("hero.subtitle")}</span>
            </h1>
            <p className="lede rise d2">{t("hero.lede")}</p>
            <div className="actions rise d3">
              <Link
                className="pill solid lg"
                to="/{-$locale}/projects"
                params={{ locale: localeParam(locale) }}
              >
                {t("hero.work")}
                <Icon name="out" />
              </Link>
              <a className="pill lg" href={site.cv} download>
                <Icon name="download" />
                {t("hero.cv")}
              </a>
            </div>
          </div>
        </section>

        {/* Two identical groups, each wider than any screen, slide by exactly one group: no seam, no end. */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track mono">
            {[0, 1].map((group) => (
              <div key={group} className="marquee-group">
                {[...tools, ...tools, ...tools].map((tool, i) => (
                  <span key={i}>{tool}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <ProjectsSection locale={locale} content={content} />
        <AboutSection />
        <JourneySection locale={locale} content={content} />
        <ContactSection />
      </main>
      <Footer locale={locale} />
    </div>
  );
}
