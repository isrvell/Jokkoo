import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, Star, Briefcase } from '../components/icons';
import Breadcrumbs from '../components/Breadcrumbs';
import HireModal from '../components/HireModal';
import MessageButton from '../components/MessageButton';
import ShareButtons from '../components/ShareButtons';
import VerifiedBadge from '../components/VerifiedBadge';
import ReportButton from '../components/ReportButton';
import { useAuth } from '../context/AuthContext';
import { getProject, hasLiked, likeProject, unlikeProject, recordProjectView } from '../lib/projects';
import { formatPrice } from '../lib/format';
import { isTalent } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showHire, setShowHire] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const viewed = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProject(id)
      .then(data => { if (!cancelled) setProject(data); })
      .catch(() => { if (!cancelled) setProject(null); })
      .finally(() => { if (!cancelled) setLoading(false); });

    // Count one view per visit to this page.
    if (viewed.current !== id) {
      viewed.current = id;
      recordProjectView(id).catch(() => {});
    }
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (!user) { setLiked(false); return; }
    hasLiked(user.id, id).then(setLiked).catch(() => {});
  }, [user, id]);

  async function toggleLike() {
    if (!user) {
      navigate('/login', { state: { from: `/projects/${id}` } });
      return;
    }
    if (likeBusy) return;
    setLikeBusy(true);
    const next = !liked;
    setLiked(next);
    setProject(p => ({ ...p, likes: Math.max(0, p.likes + (next ? 1 : -1)) }));
    try {
      if (next) await likeProject(user.id, project.id);
      else await unlikeProject(user.id, project.id);
    } catch {
      setLiked(!next);
      setProject(p => ({ ...p, likes: Math.max(0, p.likes + (next ? -1 : 1)) }));
    } finally {
      setLikeBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-20 text-center">
        <p className="text-[14px] text-muted">{t('Project not found.')}</p>
        <Link to="/services" className="text-accent text-[13px] mt-4 inline-block">{t('See all services')}</Link>
      </div>
    );
  }

  const isMine = user?.id === project.creator.id;
  const firstName = project.creator.name.split(' ')[0];
  const creatorIsTalent = isTalent(project.creator.type);
  const creatorPrice = creatorIsTalent ? formatPrice(project.creator) : '';

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-[1000px] mx-auto px-5 lg:px-8 py-8">
        <Breadcrumbs items={[
          { label: project.creator.name, to: `/people/${project.creator.id}` },
          { label: project.title },
        ]} />

        {/* Project Image */}
        <div className="rounded-2xl overflow-hidden bg-card aspect-video">
          <img decoding="async" src={project.image} alt={project.title} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div className="mt-6 flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            {project.category && (
              <span className="text-[11px] font-medium text-accent bg-accent/10 px-2 py-[3px] rounded-full">
                {t(project.category)}
              </span>
            )}
            <h1 className="text-[24px] font-bold text-cream mt-3">{project.title}</h1>
            <div className="flex items-center gap-4 mt-3">
              <button
                type="button"
                onClick={toggleLike}
                disabled={isMine}
                aria-pressed={liked}
                title={isMine ? t('Your project') : liked ? t('Unlike') : t('Like')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] transition-colors ${
                  liked ? 'bg-pink-900/20 text-pink-400' : 'text-muted hover:text-cream'
                } disabled:cursor-default`}
              >
                <Heart className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} /> {project.likes}
              </button>
              <span className="flex items-center gap-1 text-[13px] text-muted">
                <Eye className="w-3.5 h-3.5" /> {project.views}
              </span>
            </div>
            {project.description && (
              <p className="mt-5 text-[14px] text-muted leading-relaxed whitespace-pre-line">{project.description}</p>
            )}
            {project.skills?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-5">
                {project.skills.map(s => (
                  <span key={s} className="text-[11px] font-medium px-2.5 py-[3px] rounded-full bg-card text-muted">{s}</span>
                ))}
              </div>
            )}
            <ShareButtons
              className="mt-5"
              path={`/projects/${project.id}`}
              text={t('{title} by {name} on Jokkoo', { title: project.title, name: project.creator.name })}
            />
          </div>

          {/* Creator */}
          <div className="lg:w-[280px] shrink-0">
            <div className="bg-card rounded-2xl p-5">
              <p className="text-[11px] uppercase tracking-wider text-muted font-medium mb-3">{t('Created by')}</p>
              <Link to={`/people/${project.creator.id}`} className="flex items-center gap-3 group">
                <img loading="lazy" decoding="async" src={project.creator.avatar} alt={project.creator.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-[13px] font-semibold text-cream group-hover:text-accent transition-colors flex items-center gap-1">
                    {project.creator.name}
                    {project.creator.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                  </p>
                  <p className="text-[11px] text-muted">{project.creator.role}</p>
                </div>
              </Link>

              <div className="mt-4 pt-3 border-t border-border space-y-2.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-muted flex items-center gap-1"><Star className="w-3 h-3 text-yellow fill-yellow" /> {t('Rating')}</span>
                  <span className="font-medium text-cream">{project.creator.rating ? project.creator.rating.toFixed(1) : t('New')}</span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-muted flex items-center gap-1"><Briefcase className="w-3 h-3" /> {t('Jobs completed')}</span>
                  <span className="font-medium text-cream">{project.creator.hires}</span>
                </div>
                {creatorPrice && (
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="text-muted">{t('Price')}</span>
                    <span className="font-semibold text-terra text-right">{creatorPrice}</span>
                  </div>
                )}
              </div>

              {!isMine && (
                <div className="mt-4 flex flex-col gap-2">
                  {creatorIsTalent && (
                    <button
                      onClick={() => setShowHire(true)}
                      className="w-full py-2 bg-terra text-on-accent text-[13px] font-medium rounded-full hover:bg-brand-light transition-colors"
                    >
                      {t('Hire {name}', { name: firstName })}
                    </button>
                  )}
                  <MessageButton userId={project.creator.id} name={project.creator.name} className="w-full" />
                </div>
              )}
              {!isMine && (
                <div className="mt-3 text-center">
                  <ReportButton targetType="project" targetId={project.id} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showHire && <HireModal freelancer={project.creator} onClose={() => setShowHire(false)} />}
    </div>
  );
}
