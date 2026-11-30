import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Briefcase, MapPin } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import ProjectCard from '../components/ProjectCard';
import HireModal from '../components/HireModal';
import MessageButton from '../components/MessageButton';
import ShareButtons from '../components/ShareButtons';
import VerifiedBadge from '../components/VerifiedBadge';
import ReportButton from '../components/ReportButton';
import ServiceCard from '../components/ServiceCard';
import EmptyState from '../components/EmptyState';
import { getTalentServices } from '../lib/services';
import { useAuth } from '../context/AuthContext';
import { getProfile, getProfileProjects, getReviews, normalizeProfile } from '../lib/profiles';
import { avatarFor, formatPrice, timeAgo } from '../lib/format';
import { PROFILE_TYPE_LABEL, isTalent } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';

function Stars({ value }) {
  const { t } = useI18n();
  return (
    <span className="flex items-center gap-0.5" aria-label={t('{n} out of 5', { n: value })}>
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} className={`w-3 h-3 ${n <= value ? 'text-gold fill-gold' : 'text-muted'}`} />
      ))}
    </span>
  );
}

export default function FreelancerProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const { t, tn } = useI18n();
  const [freelancer, setFreelancer] = useState(null);
  const [freelancerProjects, setFreelancerProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHire, setShowHire] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await getProfile(id);
        if (cancelled) return;
        setFreelancer(normalizeProfile(data));
        const [projects, revs, svcs] = await Promise.all([
          getProfileProjects(id).catch(() => []),
          getReviews(id).catch(() => []),
          getTalentServices(id).catch(() => []),
        ]);
        if (cancelled) return;
        setServices(svcs);
        setFreelancerProjects(projects);
        setReviews(revs);
      } catch {
        if (!cancelled) setFreelancer(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  if (!freelancer) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-20 text-center">
        <p className="text-[14px] text-muted">{t('Profile not found.')}</p>
        <Link to="/people" className="text-terra text-[13px] mt-4 inline-block">{t('Back to People')}</Link>
      </div>
    );
  }

  const isMe = user?.id === freelancer.id;
  const firstName = freelancer.name.split(' ')[0];
  const talent = isTalent(freelancer.type);
  const price = talent ? formatPrice(freelancer) : '';

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-[900px] mx-auto px-5 lg:px-8 py-8">
        <Breadcrumbs items={[
          { label: t('People'), to: '/people' },
          { label: freelancer.name },
        ]} />

        {/* Profile Card */}
        <div className="bg-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <img decoding="async"
              src={freelancer.avatar}
              alt={freelancer.name}
              className="w-20 h-20 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[20px] font-bold text-cream">{freelancer.name}</h1>
                {freelancer.verified && <VerifiedBadge className="w-5 h-5" />}
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-alt text-text-secondary border border-border">
                  {t(PROFILE_TYPE_LABEL[freelancer.type])}
                </span>
                {freelancer.featured && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-terra/10 text-terra border border-terra/20">
                    <Star className="w-3 h-3 fill-current" aria-hidden="true" /> {t('Featured')}
                  </span>
                )}
              </div>
              <p className="text-[13px] text-muted mt-0.5">{freelancer.role}</p>
              {freelancer.location && (
                <p className="text-[12px] text-muted mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {freelancer.location}
                </p>
              )}
              <p className="text-[14px] text-muted mt-3 leading-relaxed whitespace-pre-line">{freelancer.bio}</p>

              {talent && (
                <div className="mt-4 p-3 rounded-xl bg-surface border border-border">
                  <p className="text-[11px] uppercase tracking-wider text-muted font-medium">{t('Price')}</p>
                  <p className="text-[16px] font-bold text-terra mt-0.5">{price || t('Price on request')}</p>
                  <p className="text-[11px] text-muted mt-1">{t('An indication only. Agree on the final price together in Messages.')}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-4">
                <span className="flex items-center gap-1 text-[13px] text-muted">
                  <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                  <span className="font-medium text-cream">{freelancer.rating ? freelancer.rating.toFixed(1) : t('New')}</span>
                  {reviews.length > 0 && <span>({reviews.length})</span>}
                </span>
                {talent && (
                  <span className="flex items-center gap-1 text-[13px] text-muted">
                    <Briefcase className="w-3.5 h-3.5" /> {tn(freelancer.hires, '{n} job completed', '{n} jobs completed')}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {freelancer.skills.map(skill => (
                  <span key={skill} className="text-[11px] font-medium px-2.5 py-[3px] rounded-full bg-surface text-muted">
                    {skill}
                  </span>
                ))}
              </div>

              <ShareButtons
                className="mt-5"
                path={`/people/${freelancer.id}`}
                text={isMe
                  ? t('My profile on Jokkoo: {name}', { name: freelancer.name })
                  : t('{name} on Jokkoo', { name: freelancer.name })}
              />
            </div>

            {isMe ? (
              <Link
                to="/dashboard/settings"
                className="shrink-0 px-5 py-2 bg-surface-alt border border-border text-cream text-[13px] font-semibold rounded-full"
              >
                {t('Edit profile')}
              </Link>
            ) : (
              <div className="shrink-0 flex flex-col gap-2 w-full sm:w-auto">
                {talent && (
                  <button
                    onClick={() => setShowHire(true)}
                    className="px-5 py-2 bg-terra text-on-accent text-[13px] font-semibold rounded-full hover:bg-terra-dark transition-colors"
                  >
                    {t('Hire {name}', { name: firstName })}
                  </button>
                )}
                <MessageButton userId={freelancer.id} name={freelancer.name} />
                <ReportButton targetType="profile" targetId={freelancer.id} className="self-center mt-1" />
              </div>
            )}
          </div>
        </div>

        {/* Services */}
        {talent && (services.length > 0 || isMe) && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-semibold text-cream">{t('Services')}</h2>
              {isMe && services.length > 0 && (
                <Link to="/services/new" className="text-[13px] font-semibold text-terra">{t('Offer a service')}</Link>
              )}
            </div>
            {services.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-3 gap-y-6">
                {services.map(sv => <ServiceCard key={sv.id} service={sv} showTalent={false} />)}
              </div>
            ) : (
              <EmptyState
                compact
                title={t('You have no services yet')}
                text={t('Clients browse services first. Publish one with a clear price.')}
                action={<Link to="/services/new" className="inline-flex items-center min-h-[44px] px-5 rounded-xl bg-terra text-on-accent text-[14px] font-bold">{t('Offer a service')}</Link>}
              />
            )}
          </div>
        )}

        {/* Projects */}
        <div className="mt-8">
          <h2 className="text-[16px] font-semibold text-cream mb-4">{t('Projects')}</h2>
          {freelancerProjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {freelancerProjects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-card rounded-2xl">
              <p className="text-[13px] text-muted">{t('No projects published yet.')}</p>
            </div>
          )}
        </div>

        {/* Reviews */}
        <div className="mt-8">
          <h2 className="text-[16px] font-semibold text-cream mb-4">{t('Reviews')}</h2>
          {reviews.length > 0 ? (
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r.id} className="bg-card rounded-2xl p-5">
                  <div className="flex items-center gap-3">
                    <img loading="lazy" decoding="async"
                      src={avatarFor(r.reviewer?.name, r.reviewer?.avatar_url)}
                      alt=""
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <Link to={`/people/${r.reviewer?.id}`} className="text-[13px] font-semibold text-cream hover:text-terra">
                        {r.reviewer?.name || t('Someone')}
                      </Link>
                      <div className="flex items-center gap-2">
                        <Stars value={r.rating} />
                        <span className="text-[11px] text-muted">{timeAgo(r.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  {r.comment && <p className="text-[13px] text-muted mt-3 leading-relaxed">{r.comment}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-card rounded-2xl">
              <p className="text-[13px] text-muted">{t('No reviews yet.')}</p>
            </div>
          )}
        </div>
      </div>

      {showHire && <HireModal freelancer={freelancer} onClose={() => setShowHire(false)} />}
    </div>
  );
}
