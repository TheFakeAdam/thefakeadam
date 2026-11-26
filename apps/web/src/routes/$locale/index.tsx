import { createFileRoute } from "@tanstack/react-router";
import { portfolio } from "@thefakeadam/i18n";
import { Footer, Header } from "../../components/Chrome";
import { Icon } from "../../components/Icon";
import { DripEdge, InkPool, PortraitDrips } from "../../components/Ink";
import { Loader } from "../../components/Loader";
import { Statue } from "../../components/Statue";
import { alternates, site } from "../../site";

export const Route = createFileRoute("/$locale/")({
  head: () => ({ links: alternates() }),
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
  return (
    <div id="top">
      <a className="skip" href="#main">
        {t.ui.skip}
      </a>
      <Loader locale={locale} />
      <Header locale={locale} />
      <main id="main">
        <section className="hero cells" aria-labelledby="hero-title">
          <div className="wrap hero-grid">
            <div className="hero-copy">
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
                <a className="pill solid lg" href="#work">
                  {t.hero.work}
                  <Icon name="down" />
                </a>
                <a className="pill lg" href={site.cv} download>
                  <Icon name="download" />
                  {t.hero.cv}
                </a>
              </div>
              <dl className="hero-facts mono rise d4">
                {t.hero.facts.map((f) => (
                  <div key={f.k}>
                    <dt>{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <Statue locale={locale} />
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track mono">
            {[...tools, ...tools].map((tool, i) => (
              <span key={i}>{tool}</span>
            ))}
          </div>
        </div>

        <section id="work" className="section" aria-labelledby="work-title">
          <div className="wrap">
            <div className="section-head">
              <div>
                <p className="label mono reveal">{t.work.label}</p>
                <h2 id="work-title" className="title reveal">
                  {t.work.title}
                </h2>
              </div>
              <p className="mono muted small">{t.work.school}</p>
            </div>
            <ol className="projects">
              {t.work.projects.map((p, i) => (
                <li key={p.title} className="project reveal">
                  <span className="mono project-index">{String(i + 1).padStart(2, "0")}</span>
                  <div className="project-main">
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                  <span className="mono project-stack">{p.stack}</span>
                  <span className="mono tag">{p.tag}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" className="section about" aria-labelledby="about-title">
          <div className="wrap about-grid">
            <figure className="portrait reveal">
              <img
                src={site.portrait}
                width="1086"
                height="1448"
                loading="lazy"
                decoding="async"
                alt={t.about.portraitAlt}
              />
              <PortraitDrips />
            </figure>
            <div className="about-copy">
              <p className="label mono reveal">{t.about.label}</p>
              <h2 id="about-title" className="title reveal">
                {t.about.title}
                <br />
                <span className="dim-2">{t.about.aside}</span>
              </h2>
              <p className="body reveal">{t.about.body}</p>
              <dl className="facts">
                {t.about.facts.map((f) => (
                  <div key={f.k} className="reveal">
                    <dt className="mono">{f.k}</dt>
                    <dd>{f.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="journey" className="section journey" aria-labelledby="journey-title">
          <DripEdge />
          <div className="wrap journey-grid">
            <div>
              <p className="label mono reveal">{t.journey.label}</p>
              <h2 id="journey-title" className="title reveal">
                {t.journey.title}
              </h2>
              <ol className="timeline">
                {t.journey.items.map((j, i) => (
                  <li key={j.title} className={i === 0 ? "reveal now" : "reveal"}>
                    <p className="mono muted small">{j.when}</p>
                    <h3>{j.title}</h3>
                    <p>{j.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <p className="label mono reveal">{t.skills.label}</p>
              <h2 className="title reveal">{t.skills.title}</h2>
              <dl className="skills">
                {t.skills.items.map((s) => (
                  <div key={s.k} className="reveal">
                    <dt className="mono">{s.k}</dt>
                    <dd>{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="contact" className="contact" aria-labelledby="contact-title">
          <div className="wrap contact-copy">
            <p className="label mono reveal">{t.contact.label}</p>
            <h2 id="contact-title" className="display reveal">
              {t.contact.title}
            </h2>
            <p className="lede reveal">{t.contact.body}</p>
            <div className="actions reveal">
              <a className="pill solid xl" href={`mailto:${site.email}`}>
                {t.contact.email}
                <Icon name="out" size={18} />
              </a>
              <a className="pill xl" href={site.cv} download>
                <Icon name="download" />
                {t.contact.cv}
              </a>
              <a className="pill xl" href={site.github} target="_blank" rel="noreferrer">
                {t.contact.github}
                <Icon name="out" />
              </a>
            </div>
          </div>
          <InkPool />
        </section>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
