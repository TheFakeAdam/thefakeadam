import { Link } from "@tanstack/react-router";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { Locale } from "@thefakeadam/i18n";
import { useTranslation } from "react-i18next";
import { localeParam } from "../site";
import {
  bannerOpen,
  getConsent,
  rememberPreference,
  setConsent,
  subscribeConsent,
} from "../lib/consent";

/**
 * Non-blocking consent banner: "Refuse all" and "Accept all" are identical buttons; "Customize"
 * lets the visitor pick each purpose. Client-only: it appears once the browser has read the cookie.
 */
export function CookieBanner({ locale }: { locale: Locale }) {
  const { t } = useTranslation(undefined, { keyPrefix: "consent" });
  const open = useSyncExternalStore(subscribeConsent, bannerOpen, () => false);
  const [custom, setCustom] = useState<{ preferences: boolean; analytics: boolean } | null>(null);

  // Keep the remembered language in step with the page, when the visitor allowed it.
  useEffect(() => rememberPreference("lang", locale), [locale]);

  if (!open) return null;
  const choose = (preferences: boolean, analytics: boolean) => {
    setConsent({ preferences, analytics }, locale);
    setCustom(null);
  };
  const toggles = ["preferences", "analytics"] as const;

  return (
    <dialog open className="consent" aria-labelledby="consent-title">
      <h2 id="consent-title">{t("title")}</h2>
      {custom ? (
        <ul className="consent-list">
          <li>
            <label>
              <span>
                <strong>{t("necessary.title")}</strong>
                <small>{t("necessary.text")}</small>
              </span>
              <input type="checkbox" role="switch" aria-checked="true" checked disabled readOnly />
            </label>
            <span className="mono small dim">{t("always")}</span>
          </li>
          {toggles.map((key) => (
            <li key={key}>
              <label>
                <span>
                  <strong>{t(`${key}.title`)}</strong>
                  <small>{t(`${key}.text`)}</small>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={custom[key]}
                  aria-checked={custom[key]}
                  onChange={(e) => setCustom({ ...custom, [key]: e.target.checked })}
                />
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {t("body")}{" "}
          <Link
            to="/{-$locale}/legal/$page"
            params={{ locale: localeParam(locale), page: "cookies" }}
          >
            {t("more")}
          </Link>
        </p>
      )}
      <div className="consent-actions">
        <button type="button" className="pill" onClick={() => choose(false, false)}>
          {t("refuse")}
        </button>
        {custom ? (
          <button
            type="button"
            className="pill"
            onClick={() => choose(custom.preferences, custom.analytics)}
          >
            {t("save")}
          </button>
        ) : (
          <button type="button" className="pill" onClick={() => choose(true, true)}>
            {t("accept")}
          </button>
        )}
      </div>
      {!custom && (
        <button
          type="button"
          className="link-button consent-customize"
          onClick={() => setCustom(getConsent() ?? { preferences: false, analytics: false })}
        >
          {t("customize")}
        </button>
      )}
    </dialog>
  );
}
