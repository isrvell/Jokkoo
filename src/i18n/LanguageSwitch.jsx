import { useI18n } from './I18nContext';

/** FR | EN toggle. */
export default function LanguageSwitch({ className = '' }) {
  const { lang, setLang, t } = useI18n();
  return (
    <div className={`flex items-center rounded-xl border border-border p-0.5 ${className}`} role="group" aria-label={t('Language')}>
      {[
        { code: 'fr', label: 'FR', name: 'Français' },
        { code: 'en', label: 'EN', name: 'English' },
      ].map(opt => (
        <button
          key={opt.code}
          type="button"
          onClick={() => setLang(opt.code)}
          aria-pressed={lang === opt.code}
          title={opt.name}
          lang={opt.code}
          className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
            lang === opt.code ? 'bg-terra text-on-accent' : 'text-text-secondary hover:text-cream'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
