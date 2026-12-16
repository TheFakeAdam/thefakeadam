import { locales, type Locale } from "@thefakeadam/i18n";
import { useTranslation } from "react-i18next";
import { setAdminLocale } from "../../lib/admin-locale";

const names: Record<Locale, string> = { fr: "FR", en: "EN", ar: "ع" };

/** FR / EN / ع, styled like the site header's language switch. */
export function AdminLocaleSwitch({ locale }: { locale: Locale }) {
  const { t } = useTranslation();
  return (
    <fieldset className="locales">
      <legend className="sr-only">{t("ui.langLabel")}</legend>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          onClick={() => setAdminLocale(l)}
        >
          {names[l]}
        </button>
      ))}
    </fieldset>
  );
}
