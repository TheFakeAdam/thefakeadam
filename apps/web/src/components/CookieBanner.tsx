import { Link } from "@tanstack/react-router";
import { useEffect, useSyncExternalStore } from "react";
import { portfolio, type Locale } from "@thefakeadam/i18n";
import {
  bannerOpen,
  rememberPreference,
  setConsent,
  subscribeConsent,
  type Consent,
} from "../lib/consent";

/** Non-blocking consent banner. Client-only: it appears once JS knows there is no stored choice. */
export function CookieBanner({ locale }: { locale: Locale }) {
  const t = portfolio[locale].consent;
  // Server snapshot is "closed": the banner only appears once the browser has read the cookie.
  const open = useSyncExternalStore(subscribeConsent, bannerOpen, () => false);

  // Keep the remembered language in step with the page, when the visitor allowed it.
  useEffect(() => rememberPreference("lang", locale), [locale]);

  if (!open) return null;
  const choose = (value: Consent) => setConsent(value, locale);
  return (
    <dialog open className="consent" aria-labelledby="consent-title">
      <h2 id="consent-title">{t.title}</h2>
      <p>
        {t.body}{" "}
        <Link to="/$locale/legal/$page" params={{ locale, page: "cookies" }}>
          {t.more}
        </Link>
      </p>
      <div className="consent-actions">
        <button type="button" className="pill" onClick={() => choose("refused")}>
          {t.refuse}
        </button>
        <button type="button" className="pill" onClick={() => choose("accepted")}>
          {t.accept}
        </button>
      </div>
    </dialog>
  );
}
