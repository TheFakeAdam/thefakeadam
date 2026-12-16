import { createFileRoute } from "@tanstack/react-router";
import { portfolio } from "@thefakeadam/i18n";
import { JourneySection, SectionPage } from "../../components/Sections";
import { loadContent } from "../../lib/content";
import { alternates, pageTitle } from "../../site";

export const Route = createFileRoute("/$locale/journey")({
  loader: loadContent,
  head: ({ params }) => ({
    meta: [{ title: pageTitle(params.locale, (l) => portfolio[l].nav.journey) }],
    links: alternates("/journey"),
  }),
  component: function JourneyPage() {
    const { locale } = Route.useRouteContext();
    return (
      <SectionPage locale={locale}>
        <JourneySection locale={locale} content={Route.useLoaderData()} level={1} />
      </SectionPage>
    );
  },
});
