import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, MessageSquare, TrendingUp } from 'lucide-react';
import { topics, projects, freelancers } from '../data/mock';
import ProjectCard from '../components/ProjectCard';
import FreelancerCard from '../components/FreelancerCard';
import { useI18n } from '../i18n/I18nContext';

export default function TopicDetail() {
  const { t } = useI18n();
  const { name } = useParams();
  const topic = topics.find(t => t.name.toLowerCase().replace(/\s+/g, '-') === name);

  if (!topic) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-20 text-center">
        <p className="text-[14px] text-muted">{t('Topic not found.')}</p>
        <Link to="/community" className="text-accent text-[13px] mt-4 inline-block">{t('Back')}</Link>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-8">
        <Link to="/community" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-cream transition-colors mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> {t('Back')}
        </Link>

        {/* Header */}
        <div className="bg-brand rounded-2xl px-6 sm:px-10 py-8 text-cream">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-accent" />
            <span className="text-[12px] text-gray-400">{t('Trending Topic')}</span>
          </div>
          <h1 className="text-[26px] font-bold">{topic.name}</h1>
          <div className="flex items-center gap-5 mt-3">
            <span className="flex items-center gap-1.5 text-[13px] text-gray-400">
              <MessageSquare className="w-3.5 h-3.5" /> {t('{n} posts', { n: topic.posts.toLocaleString('fr-FR') })}
            </span>
            <span className="flex items-center gap-1.5 text-[13px] text-gray-400">
              <Users className="w-3.5 h-3.5" /> {t('{n} contributors', { n: topic.contributors })}
            </span>
          </div>
        </div>

        {/* Related Projects */}
        <div className="mt-8">
          <h2 className="text-[16px] font-semibold text-cream mb-4">{t('Projects')}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {projects.slice(0, 4).map(p => <ProjectCard key={p.id} project={p} />)}
          </div>
        </div>

        {/* Contributors */}
        <div className="mt-8">
          <h2 className="text-[16px] font-semibold text-cream mb-4">{t('Top contributors')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {freelancers.slice(0, 3).map(f => <FreelancerCard key={f.id} freelancer={f} />)}
          </div>
        </div>
      </div>
    </div>
  );
}
