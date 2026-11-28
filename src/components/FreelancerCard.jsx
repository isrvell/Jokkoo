import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { formatPrice } from '../lib/format';
import { PROFILE_TYPE_LABEL, isTalent } from '../lib/profileTypes';
import VerifiedBadge from './VerifiedBadge';

export default function FreelancerCard({ freelancer }) {
  const { t, tn } = useI18n();
  const price = isTalent(freelancer.type) ? formatPrice(freelancer) : '';
  const typeLabel = freelancer.type ? PROFILE_TYPE_LABEL[freelancer.type] : null;

  return (
    <Link to={`/people/${freelancer.id}`} className="group block">
      <div className="p-1 bg-surface-alt border border-border rounded-[1.5rem] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:border-terra/20 group-hover:shadow-elevated">
        <div className="bg-card rounded-[calc(1.5rem-4px)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <img loading="lazy" decoding="async"
                src={freelancer.avatar}
                alt={freelancer.name}
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-border"
              />
              {freelancer.featured && (
                <div title={t('Featured')} className="absolute -bottom-1 -right-1 w-5 h-5 bg-terra rounded-md flex items-center justify-center border-2 border-card">
                  <Star className="w-2.5 h-2.5 text-white fill-white" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1 min-w-0">
                <h3 className="text-[14px] font-bold text-cream truncate">{freelancer.name}</h3>
                {freelancer.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
              </div>
              <p className="text-[12px] text-text-secondary truncate">{freelancer.role}</p>
            </div>
            {typeLabel && (
              <span className="shrink-0 self-start text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-alt text-text-secondary border border-border">
                {t(typeLabel)}
              </span>
            )}
          </div>

          {freelancer.skills?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-4">
              {freelancer.skills.slice(0, 3).map(skill => (
                <span key={skill} className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-terra/10 text-terra border border-terra/10">
                  {skill}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border">
            <span className="flex items-center gap-1 text-[12px]">
              <Star className="w-3.5 h-3.5 text-gold fill-gold" />
              <span className="font-bold text-cream">{freelancer.rating ? Number(freelancer.rating).toFixed(1) : t('New')}</span>
            </span>
            {isTalent(freelancer.type) && freelancer.hires > 0 && (
              <span className="text-[11px] text-text-secondary">{tn(freelancer.hires || 0, '{n} job done', '{n} jobs done')}</span>
            )}
            {price && <span className="text-[12px] font-bold text-terra ml-auto text-right">{price}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
