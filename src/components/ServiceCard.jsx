import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { formatFCFA } from '../lib/format';
import VerifiedBadge from './VerifiedBadge';
import CategoryIcon from './CategoryIcon';

/**
 * A service on the photo wall: the work first, then title, price and who
 * sells it. Cover photos keep their own shape, so a grid of them reads like a
 * wall of work (use it inside ServiceWall). Without a cover it shows a light
 * panel with the category icon, which costs almost nothing to load.
 */
export default function ServiceCard({ service, showTalent = true }) {
  const { t } = useI18n();
  return (
    <Link
      to={`/services/${service.id}`}
      className="group block break-inside-avoid mb-5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terra"
    >
      <div className="relative rounded-lg overflow-hidden bg-surface-alt">
        {service.cover ? (
          <img
            loading="lazy"
            decoding="async"
            src={service.cover}
            alt=""
            className="w-full h-auto min-h-[120px] max-h-[420px] object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="aspect-[4/5] flex flex-col items-center justify-center gap-2 text-text-secondary">
            <CategoryIcon category={service.category} className="w-8 h-8" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em]">{t(service.category)}</span>
          </div>
        )}
        {!service.active && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-semibold text-white">{t('Paused')}</span>
        )}
      </div>

      <div className="mt-2 flex items-start justify-between gap-2">
        <h3 className="min-w-0 text-[13px] font-bold leading-snug text-cream line-clamp-2 group-hover:underline underline-offset-2">{service.title}</h3>
        <span className="shrink-0 text-[13px] font-bold text-terra tabular-nums whitespace-nowrap">{formatFCFA(service.price).replace(' FCFA', ' F')}</span>
      </div>

      {showTalent && service.talent?.name && (
        <div className="mt-1 flex items-center gap-1.5 min-w-0 text-[12px] text-text-secondary">
          <img loading="lazy" decoding="async" src={service.talent.avatar} alt="" className="w-4 h-4 rounded-full object-cover shrink-0" />
          <span className="truncate">{service.talent.name}</span>
          {service.talent.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
          {service.talent.rating ? (
            <span className="ml-auto shrink-0 inline-flex items-center gap-0.5 text-cream font-semibold">
              <Star className="w-3 h-3 text-cream fill-current" aria-hidden="true" />{service.talent.rating.toFixed(1)}
            </span>
          ) : (
            <span className="ml-auto shrink-0">{t('New')}</span>
          )}
        </div>
      )}
    </Link>
  );
}

/** Masonry wall of service cards: 2 columns on phones, up to 4 on desktop. */
export function ServiceWall({ services, showTalent = true, className = '' }) {
  return (
    <div className={`columns-2 md:columns-3 lg:columns-4 gap-3 lg:gap-5 ${className}`}>
      {services.map(s => <ServiceCard key={s.id} service={s} showTalent={showTalent} />)}
    </div>
  );
}
