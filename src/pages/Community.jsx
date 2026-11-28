import { Link } from 'react-router-dom';
import { MessageSquare, Users, TrendingUp, ChevronRight } from 'lucide-react';
import TopicCard from '../components/TopicCard';
import FreelancerCard from '../components/FreelancerCard';
import { topics, freelancers } from '../data/mock';
import { useI18n } from '../i18n/I18nContext';

export default function Community() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">{t('Community')}</h1>
          <p className="text-[13px] text-muted mt-1">{t('Connect, learn and grow with other producers and influencers.')}</p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="bg-card rounded-xl p-4 text-center">
            <Users className="w-4 h-4 text-accent mx-auto mb-1.5" />
            <div className="text-[18px] font-bold text-cream">50K+</div>
            <div className="text-[11px] text-muted">{t('Members')}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <MessageSquare className="w-4 h-4 text-accent mx-auto mb-1.5" />
            <div className="text-[18px] font-bold text-cream">12K+</div>
            <div className="text-[11px] text-muted">{t('Posts/month')}</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center">
            <TrendingUp className="w-4 h-4 text-accent mx-auto mb-1.5" />
            <div className="text-[18px] font-bold text-cream">6</div>
            <div className="text-[11px] text-muted">{t('Trending')}</div>
          </div>
        </div>

        {/* Topics */}
        <div className="mb-8">
          <h2 className="text-[16px] font-semibold text-cream mb-4">{t('Trending topics')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topics.map(topic => <TopicCard key={topic.name} topic={topic} />)}
          </div>
        </div>

        {/* Active Members */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[16px] font-semibold text-cream">{t('Most active')}</h2>
            <Link to="/people" className="flex items-center gap-0.5 text-[12px] font-medium text-muted hover:text-cream transition-colors">
              {t('View all')} <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {freelancers.slice(0, 4).map(f => <FreelancerCard key={f.id} freelancer={f} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
