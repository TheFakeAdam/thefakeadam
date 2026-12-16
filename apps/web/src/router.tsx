import { createRouter } from "@tanstack/react-router";
import { PageSkeleton } from "./components/Skeleton";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    // Client-side cache: route code is fetched on hover/focus and kept, so navigating back and
    // forth (home, legal pages, languages) never reloads the document or replays the intro.
    defaultPreload: "intent",
    defaultStaleTime: Infinity,
    defaultPreloadStaleTime: Infinity,
    defaultGcTime: Infinity,
    defaultPendingMs: 150,
    defaultPendingMinMs: 300,
    defaultPendingComponent: PageSkeleton,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
