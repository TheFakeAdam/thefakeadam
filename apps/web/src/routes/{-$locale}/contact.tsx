import { createFileRoute } from "@tanstack/react-router";
import { ContactSection, SectionPage } from "../../components/Sections";
import { alternates, pageTitle } from "../../site";

export const Route = createFileRoute("/{-$locale}/contact")({
  head: ({ params }) => ({
    meta: [{ title: pageTitle(params.locale, "contact") }],
    links: alternates("/contact"),
  }),
  component: function ContactPage() {
    const { locale } = Route.useRouteContext();
    return (
      <SectionPage locale={locale}>
        <ContactSection level={1} />
      </SectionPage>
    );
  },
});
