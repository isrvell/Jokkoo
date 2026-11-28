import { BadgeCheck } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

/** Shown next to the name of people the Jokkoo team has checked. */
export default function VerifiedBadge({ className = 'w-4 h-4' }) {
  const { t } = useI18n();
  const label = t('Verified by Jokkoo');
  return (
    <span title={label} aria-label={label} role="img" className="inline-flex shrink-0">
      <BadgeCheck className={`${className} text-sky-400`} aria-hidden="true" />
    </span>
  );
}
