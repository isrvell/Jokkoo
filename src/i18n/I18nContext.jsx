import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getLang, setCurrentLang, translate, translatePlural } from './translate';

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(getLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(next => {
    setCurrentLang(next);
    setLangState(getLang());
  }, []);

  // `lang` is in the deps so every consumer re-renders when it changes.
  const value = useMemo(() => ({
    lang,
    setLang,
    t: (text, vars) => translate(text, vars),
    tn: (n, one, other, vars) => translatePlural(n, one, other, vars),
  }), [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within I18nProvider');
  return context;
}
