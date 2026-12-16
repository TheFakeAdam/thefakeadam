import { createFileRoute, notFound } from "@tanstack/react-router";
import { isLocale } from "@thefakeadam/i18n";
import { pick } from "@thefakeadam/validation";
import { CategoryProjects, SectionPage } from "../../../components/Sections";
import { loadContent } from "../../../lib/content";
import { alternates, site } from "../../../site";

export const Route = createFileRoute("/$locale/projects/$category")({
  loader: async ({ params }) => {
    const content = await loadContent();
    const category = content.categories.find((c) => c.slug === params.category);
    if (!category) throw notFound();
    return category;
  },
  head: ({ params, loaderData }) => ({
    meta:
      loaderData && isLocale(params.locale)
        ? [{ title: `${pick(loaderData.name, params.locale)} — ${site.name}` }]
        : [],
    links: alternates(`/projects/${params.category}`),
  }),
  component: function CategoryPage() {
    const { locale } = Route.useRouteContext();
    return (
      <SectionPage locale={locale}>
        <CategoryProjects locale={locale} category={Route.useLoaderData()} />
      </SectionPage>
    );
  },
});
