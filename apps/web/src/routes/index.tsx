import { createFileRoute, redirect } from "@tanstack/react-router";
import { defaultLocale } from "@thefakeadam/i18n";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/$locale", params: { locale: defaultLocale }, statusCode: 301 });
  },
});
