// Light / dark / system. The choice is a `theme` cookie: a user-requested interface setting,
// strictly necessary (CNIL exemption), 6 months. "system" deletes the cookie.

export type Theme = "system" | "light" | "dark";
const listeners = new Set<() => void>();

export const getTheme = (): Theme => {
  const t = document.documentElement.dataset.theme;
  return t === "light" || t === "dark" ? t : "system";
};

export function setTheme(theme: Theme) {
  const root = document.documentElement;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  if (theme === "system") {
    delete root.dataset.theme;
    document.cookie = `theme=; Max-Age=0; Path=/; SameSite=Lax${secure}`;
  } else {
    root.dataset.theme = theme;
    document.cookie = `theme=${theme}; Max-Age=${60 * 60 * 24 * 182}; Path=/; SameSite=Lax${secure}`;
  }
  listeners.forEach((fn) => fn());
}

export const subscribeTheme = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
