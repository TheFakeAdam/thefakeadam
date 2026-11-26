import { Outlet, createFileRoute, notFound } from "@tanstack/react-router";
import { isLocale } from "@thefakeadam/i18n";

export const Route = createFileRoute("/$locale")({
  beforeLoad: ({ params }) => {
    if (!isLocale(params.locale)) throw notFound();
    return { locale: params.locale };
  },
  component: Outlet,
});
