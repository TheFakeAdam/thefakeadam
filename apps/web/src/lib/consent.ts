// Consent for the optional preference cookies (CNIL guidance: refuse as easy as accept,
// nothing optional before a choice, the choice kept 6 months then asked again).
// `consent` itself is strictly necessary; `lang` and `intro` only exist after "accept".

export type Consent = "accepted" | "refused";

const SIX_MONTHS = 60 * 60 * 24 * 182;

export function readCookie(
  name: string,
  source = typeof document === "undefined" ? "" : document.cookie,
) {
  const hit = source.split("; ").find((c) => c.startsWith(`${name}=`));
  return hit ? decodeURIComponent(hit.slice(name.length + 1)) : undefined;
}

function writeCookie(name: string, value: string, maxAge = SIX_MONTHS) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
}

export function getConsent(): Consent | undefined {
  const value = readCookie("consent");
  return value === "accepted" || value === "refused" ? value : undefined;
}

export function setConsent(value: Consent, locale: string) {
  writeCookie("consent", value);
  reopened = false;
  if (value === "accepted") {
    writeCookie("lang", locale);
    if (sessionStorage.getItem("intro")) writeCookie("intro", "1");
  } else {
    writeCookie("lang", "", 0);
    writeCookie("intro", "", 0);
  }
  notify();
}

/** Saves a preference cookie, only if the visitor accepted them. */
export function rememberPreference(name: "lang" | "intro", value: string) {
  if (getConsent() === "accepted") writeCookie(name, value);
}

// A tiny store so the banner can read the cookie with useSyncExternalStore (no setState in effects).
const listeners = new Set<() => void>();
let reopened = false;
const notify = () => listeners.forEach((fn) => fn());

export const subscribeConsent = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
/** Banner is shown while there is no stored choice, or after "cookie settings" was pressed. */
export const bannerOpen = () => reopened || !getConsent();
export const openConsent = () => {
  reopened = true;
  notify();
};
