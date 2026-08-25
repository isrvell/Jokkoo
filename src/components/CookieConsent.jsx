import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function CookieConsent() {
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

  return (
    <div className="fixed bottom-5 left-5 right-5 md:left-auto md:right-6 md:max-w-[400px] z-[100] animate-[slideUp_0.3s_ease-out]">
      <div className="bg-card rounded-2xl p-5 border border-border shadow-glow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-semibold text-cream">We use cookies</p>
            <p className="text-[12px] text-muted mt-1 leading-relaxed">
              We use cookies to improve your experience. By continuing, you agree to our cookie policy.
            </p>
          </div>
          <button onClick={dismiss} className="p-1 text-muted hover:text-cream shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            onClick={accept}
            className="flex-1 py-2.5 text-[12px] font-bold text-cream bg-terra rounded-xl shadow-glow hover:shadow-glow-lg transition-all"
          >
            Accept all
          </button>
          <button
            onClick={dismiss}
            className="flex-1 py-2.5 text-[12px] font-semibold text-cream bg-surface border border-border rounded-xl hover:bg-surface-alt transition-colors"
          >
            Necessary only
          </button>
        </div>
      </div>
    </div>
  );
}
