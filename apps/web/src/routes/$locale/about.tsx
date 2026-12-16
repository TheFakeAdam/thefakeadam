import { createFileRoute } from "@tanstack/react-router";
import { portfolio } from "@thefakeadam/i18n";
import { AboutSection, SectionPage } from "../../components/Sections";
import { alternates, pageTitle } from "../../site";

export const Route = createFileRoute("/$locale/about")({
  head: ({ params }) => ({
    meta: [{ title: pageTitle(params.locale, (l) => portfolio[l].nav.about) }],
    links: alternates("/about"),
  }),
  component: function AboutPage() {
    const { locale } = Route.useRouteContext();
    return (
      <SectionPage locale={locale}>
        <AboutSection locale={locale} level={1} />
      </SectionPage>
    );
  },
});
