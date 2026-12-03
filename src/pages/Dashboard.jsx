import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Star, Tag, Settings, FileText, MessageSquare, Bell, Plus, Handshake, Store } from '../components/icons';
import { ServiceWall } from '../components/ServiceCard';
import EmptyState from '../components/EmptyState';
import { getTalentServices } from '../lib/services';
import { getUserProjects } from '../lib/projects';
import { getSuggestedProfiles } from '../lib/profiles';
import { getMyJobs } from '../lib/hiring';
import { formatPrice } from '../lib/format';
import { PROFILE_TYPE_LABEL, isTalent, normalizeType } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';

// Google sign-up skips the "I am a..." step, so everyone starts as a producer.
// New Google users get asked once, here.
function typeChoiceKey(userId) {
  return `jokkoo:type-chosen:${userId}`;
}

function needsTypeChoice(user, profile) {
  if (!user || !profile) return false;
  const viaGoogle = user.app_metadata?.provider === 'google';
  const isNew = Date.now() - new Date(profile.created_at).getTime() < 7 * 24 * 3600 * 1000;
  try {
    if (localStorage.getItem(typeChoiceKey(user.id))) return false;
  } catch { /* private mode: ask anyway */ }
  return viaGoogle && isNew;
}

function ChooseTypeCard({ onDone }) {
  const { user, profile, updateProfile } = useAuth();
  const { t } = useI18n();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  async function choose(type) {
    setBusy(type);
    setError('');
    try {
      if (type !== profile.type) await updateProfile({ type });
      try { localStorage.setItem(typeChoiceKey(user.id), '1'); } catch { /* ignore */ }
      onDone();
    } catch {
      setError(t('Something went wrong. Please try again.'));
      setBusy(null);
    }
  }

  const options = [
    { value: 'producer', label: t('Producer'), desc: t('I make things (video, music, design, photos...) and get hired') },
    { value: 'influencer', label: t('Influencer'), desc: t('I promote brands to my audience on social media') },
    { value: 'client', label: t('Client'), desc: t('I am looking for producers or influencers') },
  ];

  return (
    <div className="rounded-2xl p-5 stamp-card mb-8">
      <h2 className="text-[16px] font-bold text-cream">{t('How do you want to use Jokkoo?')}</h2>
      <p className="text-[13px] text-text-secondary mt-1">{t('You can change this later in your settings.')}</p>
      <div className="grid sm:grid-cols-3 gap-2.5 mt-4">
        {options.map(opt => (
          <button
            key={opt.value}
            type="button"
            disabled={!!busy}
            onClick={() => choose(opt.value)}
            className="text-left p-4 rounded-xl border bg-surface-alt border-border hover:border-terra/30 transition-all disabled:opacity-60"
          >
            <span className="text-[14px] font-bold text-cream">{busy === opt.value ? t('Saving...') : opt.label}</span>
            <span className="block text-[12px] text-text-secondary mt-0.5">{opt.desc}</span>
          </button>
        ))}
      </div>
      {error && <p className="text-[12px] text-red-400 mt-2">{error}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user, profile } = useAuth();
  const { t } = useI18n();
  const [openJobs, setOpenJobs] = useState(0);
  const [userProjects, setUserProjects] = useState(null);
  const [loading, setLoading] = useState(true);
  const [suggestedFreelancers, setSuggested] = useState([]);
  const [myServices, setMyServices] = useState([]);
  const [typeChosen, setTypeChosen] = useState(false);

  useEffect(() => {
    if (!user) return;
    getUserProjects(user.id)
      .then(data => setUserProjects(data?.length ? data : null))
      .catch(() => setUserProjects(null))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    getTalentServices(user.id).then(setMyServices).catch(() => setMyServices([]));
    getSuggestedProfiles({ excludeId: user.id }).then(setSuggested).catch(() => setSuggested([]));
    getMyJobs(user.id).then(jobs => setOpenJobs(jobs.filter(j => j.status === 'open').length)).catch(() => {});
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  const recentProjects = userProjects?.slice(0, 3) || [];
  const projectCount = userProjects?.length || 0;

  const type = normalizeType(profile?.type);
  const talent = isTalent(type);
  const myPrice = talent && profile
    ? formatPrice({ priceMin: profile.price_min, priceMax: profile.price_max, priceUnit: profile.price_unit })
    : '';

  // Earnings stay in the database (server-owned, in FCFA) but are not shown
  // while payments are off: nothing is paid through Jokkoo yet.
  const stats = [
    { label: t('Projects'), value: String(projectCount), icon: Briefcase, trend: projectCount > 0 ? `+${projectCount}` : '--' },
    { label: t('Jobs completed'), value: String(profile?.hires || 0), icon: Handshake, trend: '--' },
    { label: t('Rating'), value: Number(profile?.rating) ? Number(profile.rating).toFixed(1) : t('New'), icon: Star, trend: '--' },
    talent
      ? { label: t('Your price'), value: myPrice || t('Not set'), icon: Tag, trend: '--', to: myPrice ? null : '/dashboard/settings', small: true }
      : { label: t('Open job posts'), value: String(openJobs), icon: FileText, trend: '--', to: '/contracts' },
  ];
  const roleLine = profile?.role || t(PROFILE_TYPE_LABEL[type]);

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[1200px] mx-auto px-5 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-[22px] font-bold text-cream">
              {t('Welcome back, {name}', { name: profile?.name || user.email?.split('@')[0] })}
            </h1>
            <p className="text-[13px] text-text-secondary mt-1">
              {roleLine} &middot; {t("Here's what's happening")}
            </p>
          </div>
          <Link
            to="/dashboard/settings"
            aria-label={t('Settings')}
            className="p-2.5 bg-card rounded-xl border border-border hover:border-terra/20 transition-colors"
          >
            <Settings className="w-4 h-4 text-text-secondary" />
          </Link>
        </div>

        {!typeChosen && needsTypeChoice(user, profile) && <ChooseTypeCard onDone={() => setTypeChosen(true)} />}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {stats.map(stat => (
            <div key={stat.label} className="rounded-2xl p-4 stamp-card">
              <div className="flex items-center justify-between mb-3">
                <div className="w-8 h-8 bg-terra/[0.08] border border-terra/10 rounded-lg flex items-center justify-center">
                  <stat.icon className="w-4 h-4 text-terra" />
                </div>
                {stat.trend !== '--' && (
                  <span className="text-[11px] font-medium text-terra bg-terra/10 px-2 py-0.5 rounded-full">
                    {stat.trend}
                  </span>
                )}
              </div>
              <p className={`${stat.small ? 'text-[15px] leading-tight' : 'text-[20px]'} font-bold text-cream`}>
                {stat.to ? <Link to={stat.to} className="hover:text-terra">{stat.value}</Link> : stat.value}
              </p>
              <p className="text-[12px] text-text-secondary mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* My services (producers and influencers) */}
            {talent && (
              <div className="bg-card rounded-2xl p-5 border border-border">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-[15px] font-semibold text-cream">{t('My services')}</h2>
                  <Link to="/services/new" className="inline-flex items-center gap-1 min-h-[40px] text-[13px] text-terra font-semibold"><Plus className="w-4 h-4" />{t('Offer a service')}</Link>
                </div>
                {myServices.length > 0 ? (
                  <ServiceWall services={myServices} showTalent={false} />
                ) : (
                  <EmptyState
                    compact
                    title={t('You have no services yet')}
                    text={t('Clients browse services first. Publish one with a clear price.')}
                  />
                )}
              </div>
            )}

            {/* Quick Actions */}
            <div className="rounded-2xl p-5 stamp-card">
              <h2 className="text-[15px] font-semibold text-cream mb-4">{t('Quick Actions')}</h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-6 gap-3">
                {talent && (
                  <Link to="/services/new" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                    <Store className="w-5 h-5 text-terra" />
                    <span className="text-[12px] font-medium text-cream text-center">{t('New service')}</span>
                  </Link>
                )}
                <Link to="/dashboard/create" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Plus className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">{t('New Project')}</span>
                </Link>
                <Link to="/contracts" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Handshake className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">{t('Missions')}</span>
                </Link>
                <Link to="/messages" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <MessageSquare className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">{t('Messages')}</span>
                </Link>
                <Link to="/notifications" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Bell className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">{t('Notifications')}</span>
                </Link>
                <Link to="/dashboard/settings" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Settings className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">{t('Settings')}</span>
                </Link>
              </div>
            </div>

            {/* Recent Projects */}
            <div className="rounded-2xl p-5 stamp-card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-semibold text-cream">{t('Recent Projects')}</h2>
                <Link to={`/people/${user.id}`} className="text-[12px] text-terra font-medium">{t('View all')}</Link>
              </div>
              <div className="space-y-3">
                {recentProjects.map(project => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-alt transition-colors"
                  >
                    {project.image || project.images?.[0] ? (
                      <img loading="lazy" decoding="async"
                        src={project.image || project.images[0]}
                        alt={project.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-surface-alt flex items-center justify-center">
                        <FileText className="w-5 h-5 text-text-secondary" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-cream truncate">{project.title}</p>
                      <p className="text-[11px] text-text-secondary">{t(project.category)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px] font-medium text-cream">{t('{n} likes', { n: project.likes || 0 })}</p>
                      <p className="text-[11px] text-text-secondary">{t('{n} views', { n: project.views || 0 })}</p>
                    </div>
                  </Link>
                ))}
                {recentProjects.length === 0 && (
                  <div className="text-center py-6">
                    <p className="text-[13px] text-text-secondary">{t('No projects yet.')}</p>
                    <Link to="/dashboard/create" className="text-[12px] text-terra font-medium mt-1 inline-block">{t('Create your first project')}</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <div className="rounded-2xl p-5 stamp-card text-center">
              <div className="w-16 h-16 bg-terra/[0.08] border border-terra/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-[20px] font-bold text-terra">
                  {(profile?.name || user.email)?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <h3 className="text-[15px] font-semibold text-cream">{profile?.name || t('User')}</h3>
              <p className="text-[12px] text-text-secondary mt-0.5">{roleLine}</p>
              {myPrice && <p className="text-[12px] font-semibold text-terra mt-1">{myPrice}</p>}
              <p className="text-[12px] text-text-secondary">{user.email}</p>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-center gap-6 text-center">
                  <div>
                    <p className="text-[16px] font-bold text-cream">{projectCount}</p>
                    <p className="text-[11px] text-text-secondary">{t('Projects')}</p>
                  </div>
                  <div>
                    <p className="text-[16px] font-bold text-cream">{profile?.hires || 0}</p>
                    <p className="text-[11px] text-text-secondary">{t('Jobs done')}</p>
                  </div>
                  <div>
                    <p className="text-[16px] font-bold text-cream">{profile?.rating || '0.0'}</p>
                    <p className="text-[11px] text-text-secondary">{t('Rating')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Suggested */}
            <div className="rounded-2xl p-5 stamp-card">
              <h2 className="text-[15px] font-semibold text-cream mb-4">{t('Top producers and influencers')}</h2>
              <div className="space-y-3">
                {suggestedFreelancers.map(person => (
                  <Link
                    key={person.id}
                    to={`/people/${person.id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-alt transition-colors"
                  >
                    <img loading="lazy" decoding="async" src={person.avatar} alt={person.name} className="w-9 h-9 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-cream truncate">{person.name}</p>
                      <p className="text-[11px] text-text-secondary">{person.role}</p>
                    </div>
                  </Link>
                ))}
                {suggestedFreelancers.length === 0 && (
                  <p className="text-[12px] text-text-secondary">{t('No one to suggest yet.')}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
