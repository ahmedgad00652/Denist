import { useEffect, useState } from 'react';
import { AR_LABELS, AR_TO_EN } from './i18n-dict';

/** Current interface language. The choice is a UI preference stored in the browser. */
export type UiLanguage = 'ar' | 'en';
const LANGUAGE_KEY = 'dentalpro.ui.language';
let language: UiLanguage = (() => {
  try { return window.localStorage.getItem(LANGUAGE_KEY) === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
})();
const listeners = new Set<() => void>();

export function getLanguage(): UiLanguage { return language; }

export function setLanguage(next: UiLanguage) {
  language = next;
  try { window.localStorage.setItem(LANGUAGE_KEY, next); } catch { /* ignore storage errors */ }
  listeners.forEach((listener) => listener());
}

export function toggleLanguage() { setLanguage(language === 'ar' ? 'en' : 'ar'); }

export function useLanguage(): UiLanguage {
  const [lang, setLang] = useState<UiLanguage>(language);
  useEffect(() => {
    const listener = () => setLang(language);
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  }, []);
  return lang;
}

/**
 * Translates a display string to the current interface language.
 * Arabic mode: English keys (statuses, methods, menus) become Arabic.
 * English mode: translated Arabic texts are shown back in English.
 * Unknown strings pass through unchanged.
 */
export function tr<T>(value: T): T | string {
  if (typeof value !== 'string') return value;
  if (language === 'ar') return AR_LABELS[value] ?? value;
  if (/[\u0600-\u06FF]/.test(value)) return AR_TO_EN[value] ?? value;
  return value;
}
