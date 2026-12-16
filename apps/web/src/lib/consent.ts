// Consent (CNIL guidance): refusing is as easy as accepting, nothing optional is stored before
// a choice, the choice is kept 6 months then asked again, and it can be changed at any time.
//
// Cookie `consent=v2.p<0|1>.a<0|1>`: p = preferences (`lang`, `intro` cookies),
// a = audience measurement (`vid` random visitor id, `sid` session id in sessionStorage).
// Any other value (e.g. the v1 "accepted"/"refused") counts as no choice: new purposes, new question.

export type Consent = { preferences: boolean; analytics: boolean };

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
const deleteCookie = (name: string) => writeCookie(name, "", 0);

const parse = (raw: string | undefined): Consent | undefined => {
  const m = raw && /^v2\.p([01])\.a([01])$/.exec(raw);
  return m ? { preferences: m[1] === "1", analytics: m[2] === "1" } : undefined;
};

export const getConsent = () => parse(readCookie("consent"));

// --- store for useSyncExternalStore (snapshots are strings, so they compare stably) ---
const listeners = new Set<() => void>();
let reopened = false;
const notify = () => listeners.forEach((fn) => fn());
export const subscribeConsent = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
/** "" when no choice yet, else the cookie value. */
export const consentSnapshot = () => (getConsent() ? readCookie("consent")! : "");
export const parseSnapshot = (snapshot: string) => parse(snapshot);
/** Banner is shown while there is no stored choice, or after "cookie settings" was pressed. */
export const bannerOpen = () => reopened || !getConsent();
export const openConsent = () => {
  reopened = true;
  notify();
};

export function setConsent(next: Consent, locale: string) {
  const before = getConsent();
  writeCookie("consent", `v2.p${next.preferences ? 1 : 0}.a${next.analytics ? 1 : 0}`);
  reopened = false;

  if (next.preferences) {
    writeCookie("lang", locale);
    if (sessionStorage.getItem("intro")) writeCookie("intro", "1");
  } else {
    deleteCookie("lang");
    deleteCookie("intro");
  }

  const vid = readCookie("vid");
  if (next.analytics) {
    if (!vid) writeCookie("vid", crypto.randomUUID());
  } else if (vid || before?.analytics) {
    // Withdrawal also erases what was measured for this browser (right to erasure).
    if (vid) void fetch(`/api/analytics/visitor/${vid}`, { method: "DELETE", keepalive: true });
    deleteCookie("vid");
    sessionStorage.removeItem("sid");
  }
  notify();
}

/** Saves a preference cookie, only if the visitor accepted preferences. */
export function rememberPreference(name: "lang" | "intro", value: string) {
  if (getConsent()?.preferences) writeCookie(name, value);
}
