import { defaultLocale, isLocale, type Locale } from "@thefakeadam/i18n";

// The admin's interface language. Chosen on the login page or in the sidebar and kept in this
// browser (localStorage): a setting the admin asked for, used for nothing else.
const KEY = "admin-lang";
const listeners = new Set<() => void>();

export const getAdminLocale = (): Locale => {
  try {
    const value = localStorage.getItem(KEY);
    return isLocale(value) ? value : defaultLocale;
  } catch {
    return defaultLocale;
  }
};

export const setAdminLocale = (locale: Locale) => {
  try {
    localStorage.setItem(KEY, locale);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  listeners.forEach((l) => l());
};

export const subscribeAdminLocale = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** "fr" → "fr-FR"; Arabic keeps Latin digits, like the public site. */
export const intlTag = (locale: Locale) =>
  ({ fr: "fr-FR", en: "en-GB", ar: "ar-u-nu-latn" })[locale];
