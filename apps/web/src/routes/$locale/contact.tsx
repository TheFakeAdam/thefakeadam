import { createFileRoute } from "@tanstack/react-router";
import { portfolio } from "@thefakeadam/i18n";
import { ContactSection, SectionPage } from "../../components/Sections";
import { alternates, pageTitle } from "../../site";

export const Route = createFileRoute("/$locale/contact")({
  head: ({ params }) => ({
    meta: [{ title: pageTitle(params.locale, (l) => portfolio[l].nav.contact) }],
    links: alternates("/contact"),
  }),
  component: function ContactPage() {
    const { locale } = Route.useRouteContext();
    return (
      <SectionPage locale={locale}>
        <ContactSection locale={locale} level={1} />
      </SectionPage>
    );
  },
});
