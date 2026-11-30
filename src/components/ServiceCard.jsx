import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { formatFCFA } from '../lib/format';
import VerifiedBadge from './VerifiedBadge';
import CategoryIcon from './CategoryIcon';

/**
 * A service in a grid: cover, who sells it, title, rating, starting price.
 * Without a cover photo it shows a light tinted panel with the category icon,
 * so a list of services costs almost nothing to load.
 */
export default function ServiceCard({ service, showTalent = true }) {
  const { t } = useI18n();
  return (
    <Link to={`/services/${service.id}`} className="group flex flex-col gap-2 min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terra">
      <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-terra/[0.07] border border-border">
        {service.cover ? (
          <img
            loading="lazy"
            decoding="async"
            src={service.cover}
            alt=""
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-terra">
            <CategoryIcon category={service.category} className="w-7 h-7" />
            <span className="text-[11px] font-semibold">{t(service.category)}</span>
          </div>
        )}
        {!service.active && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/65 text-[10px] font-semibold text-white">{t('Paused')}</span>
        )}
      </div>

      {showTalent && service.talent?.name && (
        <div className="flex items-center gap-1.5 min-w-0">
          <img loading="lazy" decoding="async" src={service.talent.avatar} alt="" className="w-5 h-5 rounded-full object-cover shrink-0" />
          <span className="text-[12px] font-semibold text-cream truncate">{service.talent.name}</span>
          {service.talent.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
        </div>
      )}

      <h3 className="text-[14px] leading-snug text-cream line-clamp-2 group-hover:underline underline-offset-2">{service.title}</h3>

      <div className="flex items-center gap-1 text-[12px] text-text-secondary">
        {service.talent?.rating ? (
          <>
            <Star className="w-3.5 h-3.5 text-gold fill-gold" aria-hidden="true" />
            <span className="font-bold text-cream">{service.talent.rating.toFixed(1)}</span>
          </>
        ) : (
          <span>{t('New on Jokkoo')}</span>
        )}
      </div>

      <p className="mt-auto text-[12px] text-text-secondary">
        {t('From')} <span className="text-[15px] font-bold text-cream tabular-nums">{formatFCFA(service.price)}</span>
      </p>
    </Link>
  );
}
