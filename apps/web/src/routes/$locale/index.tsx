import { Link, createFileRoute } from "@tanstack/react-router";
import { portfolio } from "@thefakeadam/i18n";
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
import { alternates, site } from "../../site";

export const Route = createFileRoute("/$locale/")({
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
  const t = portfolio[locale];
  const content = Route.useLoaderData();
  return (
    <div id="top">
      <a className="skip" href="#main">
        {t.ui.skip}
      </a>
      <Loader locale={locale} />
      <Header locale={locale} />
      <main id="main">
        <section className="hero cells" aria-labelledby="hero-title">
          {/* Three layers, all centred: the drawing, a low-opacity scrim, then the copy. */}
          <Statue locale={locale} />
          <div className="hero-scrim" aria-hidden="true" />
          <div className="wrap hero-copy">
            <p className="status mono rise">
              <span className="signal" aria-hidden="true" />
              {t.hero.status}
            </p>
            <h1 id="hero-title" className="display rise d1">
              {t.hero.title[0]}
              <br />
              <span className="dim-2">{t.hero.title[1]}</span>
            </h1>
            <p className="lede rise d2">{t.hero.lede}</p>
            <div className="actions rise d3">
              <Link className="pill solid lg" to="/$locale/projects" params={{ locale }}>
                {t.hero.work}
                <Icon name="out" />
              </Link>
              <a className="pill lg" href={site.cv} download>
                <Icon name="download" />
                {t.hero.cv}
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
        <AboutSection locale={locale} />
        <JourneySection locale={locale} content={content} />
        <ContactSection locale={locale} />
      </main>
      <Footer locale={locale} />
    </div>
  );
}
