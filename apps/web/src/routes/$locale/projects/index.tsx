import { createFileRoute } from "@tanstack/react-router";
import { portfolio } from "@thefakeadam/i18n";
import { ProjectsSection, SectionPage } from "../../../components/Sections";
import { loadContent } from "../../../lib/content";
import { alternates, pageTitle } from "../../../site";

export const Route = createFileRoute("/$locale/projects/")({
  loader: loadContent,
  head: ({ params }) => ({
    meta: [{ title: pageTitle(params.locale, (l) => portfolio[l].nav.work) }],
    links: alternates("/projects"),
  }),
  component: function ProjectsPage() {
    const { locale } = Route.useRouteContext();
    return (
      <SectionPage locale={locale}>
        <ProjectsSection locale={locale} content={Route.useLoaderData()} level={1} />
      </SectionPage>
    );
  },
});
