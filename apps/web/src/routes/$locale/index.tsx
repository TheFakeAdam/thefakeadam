import { createFileRoute } from "@tanstack/react-router";
import { en, fr } from "@thefakeadam/i18n";

const catalogs = { fr, en } as const;

export const Route = createFileRoute("/$locale/")({
  component: Home,
});

function Home() {
  const { locale } = Route.useRouteContext();
  return (
    <main className="grid min-h-dvh place-items-center">
      <h1 className="text-4xl font-medium">{catalogs[locale]["home.title"]}</h1>
    </main>
  );
}
