import { useSyncExternalStore } from "react";
import { portfolio, type Locale } from "@thefakeadam/i18n";
import { getTheme, setTheme, subscribeTheme, type Theme } from "../lib/theme";

const next: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };
const icons: Record<Theme, React.ReactNode> = {
  system: <path d="M3 4h14v9H3zM7 17h6M10 13v4" />,
  light: (
    <>
      <circle cx="10" cy="10" r="3.5" />
      <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2M4 4l1.4 1.4M14.6 14.6 16 16M4 16l1.4-1.4M14.6 5.4 16 4" />
    </>
  ),
  dark: <path d="M16.5 12.5A7 7 0 0 1 7.5 3.5a7 7 0 1 0 9 9Z" />,
};

/** Cycles system → light → dark. Its label always says the current theme. */
export function ThemeToggle({ locale }: { locale: Locale | "fr" }) {
  const t = portfolio[locale].theme;
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => "system" as Theme);
  return (
    <button
      type="button"
      className="pill icon-pill theme-toggle"
      aria-label={`${t.label} : ${t[theme]}`}
      title={`${t.label} : ${t[theme]}`}
      onClick={() => setTheme(next[theme])}
    >
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {icons[theme]}
      </svg>
    </button>
  );
}
