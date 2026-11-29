import { useState } from 'react';
import { Link2, Check } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { trackShare } from '../lib/analytics';

function WhatsAppIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.23-9.42 9.44-9.42a9.4 9.4 0 0 1 9.42 9.43c0 5.2-4.23 9.43-9.43 9.43m8.02-17.45A11.27 11.27 0 0 0 12.05.75C5.8.75.7 5.84.7 12.1c0 2 .52 3.95 1.52 5.67L.6 23.65l6.02-1.58a11.33 11.33 0 0 0 5.42 1.38h.01c6.25 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.33-8.03" />
    </svg>
  );
}

/**
 * "Share on WhatsApp" and "Copy link" for the page at `path`.
 * `text` is the message that goes before the link in WhatsApp. The link
 * preview (title, description, picture) comes from api/share.js, which
 * WhatsApp reads when it sees the link.
 */
export default function ShareButtons({ path, text, className = '' }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}${path}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;

  async function copy() {
    trackShare('copy_link', path);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers: fall back to a hidden text field.
      const field = document.createElement('textarea');
      field.value = url;
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <a
        href={waHref}
        onClick={() => trackShare('share_whatsapp', path)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#25D366] text-[#0b2e1a] text-[13px] font-semibold rounded-full hover:brightness-95 transition"
      >
        <WhatsAppIcon className="w-4 h-4" />
        {t('Share on WhatsApp')}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-surface-alt border border-border text-cream text-[13px] font-semibold rounded-full hover:border-terra/30 transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-terra" /> : <Link2 className="w-3.5 h-3.5" />}
        {copied ? t('Link copied') : t('Copy link')}
      </button>
    </div>
  );
}
