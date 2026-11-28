import fr from './fr';

// Simple i18n: English text is the key, `fr.js` maps it to French.
// A string missing from fr.js falls back to English rather than breaking.

export const LANGUAGES = ['fr', 'en'];
export const DEFAULT_LANG = 'fr';

const dictionaries = { fr };

function readStoredLang() {
  try {
    const stored = localStorage.getItem('lang');
    return LANGUAGES.includes(stored) ? stored : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

let currentLang = typeof window === 'undefined' ? DEFAULT_LANG : readStoredLang();

export function getLang() {
  return currentLang;
}

export function setCurrentLang(lang) {
  currentLang = LANGUAGES.includes(lang) ? lang : DEFAULT_LANG;
  try {
    localStorage.setItem('lang', currentLang);
  } catch {
    // Private mode: the choice just won't be remembered.
  }
  if (typeof document !== 'undefined') document.documentElement.lang = currentLang;
}

function interpolate(text, vars) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}

/** Translate an English string into the current language. `{name}` placeholders are filled from `vars`. */
export function translate(text, vars) {
  const dict = dictionaries[currentLang];
  const value = dict && Object.prototype.hasOwnProperty.call(dict, text) ? dict[text] : text;
  return interpolate(value, vars);
}

/**
 * Pick the singular or plural English key for `n`, then translate it.
 * French treats 0 and 1 as singular, English only 1.
 */
export function translatePlural(n, one, other, vars) {
  const singular = currentLang === 'fr' ? n === 0 || n === 1 : n === 1;
  return translate(singular ? one : other, { n, ...vars });
}

/** Locale tag for Intl and toLocale* calls. */
export function locale() {
  return currentLang === 'fr' ? 'fr-FR' : 'en-GB';
}
