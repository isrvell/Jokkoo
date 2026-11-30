import { useState, useEffect } from 'react';
import { useI18n } from '../i18n/I18nContext';

export default function CookieConsent() {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('cookieConsent');
    if (!accepted) setVisible(true);
  }, []);

  function accept() {
    localStorage.setItem('cookieConsent', 'accepted');
    setVisible(false);
  }

  function dismiss() {
    localStorage.setItem('cookieConsent', 'dismissed');
    setVisible(false);
  }

  if (!visible) return null;

  // A thin bar above the tab bar, so it never covers the page content.
  return (
    <div role="region" aria-label={t('We use cookies')} className="fixed inset-x-0 bottom-[var(--tab-h)] z-[60] bg-card border-t border-border shadow-elevated">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="flex-1 min-w-[220px] text-[13px] text-text-secondary">
          {t('We use cookies to improve your experience. By continuing, you agree to our cookie policy.')}
        </p>
        <div className="flex gap-2">
          <button onClick={dismiss} className="min-h-[40px] px-3.5 text-[13px] font-semibold text-cream rounded-lg border border-border">
            {t('Necessary only')}
          </button>
          <button onClick={accept} className="min-h-[40px] px-3.5 text-[13px] font-bold text-on-accent bg-terra rounded-full">
            {t('Accept all')}
          </button>
        </div>
      </div>
    </div>
  );
}
