/// <reference types="vite/client" />
import { HeadContent, Scripts, createRootRoute, useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { defaultLocale, dir, isLocale } from "@thefakeadam/i18n";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#000000" },
      { name: "color-scheme", content: "dark" },
      { title: "Abdelrahman Al-Khatib" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootDocument,
});

// Runs before first paint: hide the intro if it already played this session (or, with consent, before).
const introScript = `var d=document.documentElement;d.dataset.js="";try{if(sessionStorage.getItem("intro")||/(?:^|; )intro=1/.test(document.cookie))d.dataset.intro="seen"}catch(e){}`;

function RootDocument({ children }: { children: ReactNode }) {
  const { locale } = useParams({ strict: false }) as { locale?: string };
  const lang = locale && isLocale(locale) ? locale : defaultLocale;
  return (
    <html lang={lang} dir={dir(lang)} suppressHydrationWarning>
      <head>
        {/* oxlint-disable-next-line react/no-danger -- static, first-party, no user input */}
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
