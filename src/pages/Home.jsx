import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { ServiceWall } from '../components/ServiceCard';
import FreelancerCard from '../components/FreelancerCard';
import JobCard from '../components/JobCard';
import CategoryIcon from '../components/CategoryIcon';
import { getServices } from '../lib/services';
import { getProfiles } from '../lib/profiles';
import { getJobs } from '../lib/hiring';
import { categories } from '../lib/categories';
import { isTalent } from '../lib/profileTypes';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

// Category tabs over the wall of work: the ones people ask for most.
const TABS = ['Video Production', 'Photography', 'Music & Audio', 'Influencer Marketing', 'Brand Identity', 'Illustration'];

function SectionHeader({ title, to, linkLabel }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-5">
      <h2 className="text-[26px] lg:text-[36px] font-black text-cream tracking-[-0.04em] leading-none">{title}</h2>
      {to && (
        <Link to={to} className="shrink-0 inline-flex items-center gap-1 min-h-[44px] text-[14px] font-bold text-cream hover:text-terra">
          {linkLabel} <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('');
  const [services, setServices] = useState([]);
  const [talents, setTalents] = useState([]);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    let cancelled = false;
    getServices({ category: tab || undefined, limit: 12 })
      .then(d => { if (!cancelled) setServices(d); })
      .catch(() => { if (!cancelled) setServices([]); });
    return () => { cancelled = true; };
  }, [tab]);

  useEffect(() => {
    getProfiles({ type: 'talent', limit: 4 }).then(d => setTalents(d || [])).catch(() => setTalents([]));
    getJobs({ limit: 4 }).then(d => setJobs(d || [])).catch(() => setJobs([]));
  }, []);

  function search(e) {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? `/services?q=${encodeURIComponent(term)}` : '/services');
  }

  const sellerCta = user
    ? (isTalent(profile?.type) ? '/services/new' : '/dashboard/settings')
    : '/signup';

  return (
    <div className="bg-brand">
      {/* Hero: the headline is the design. Sized to its content. */}
      <section className="max-w-[1200px] mx-auto px-4 lg:px-8 pt-8 pb-6 lg:pt-16 lg:pb-10">
        <h1 className="text-[44px] sm:text-[64px] lg:text-[96px] font-black text-cream leading-[0.9] tracking-[-0.055em] max-w-[900px]">
          {t('Made in')} <span className="text-terra">{t('Benin')}</span>.<br />
          {t('Ready for your project.')}
        </h1>
        <p className="mt-4 text-[16px] lg:text-[18px] text-text-secondary max-w-[520px]">
          {t('Producers and influencers publish their services with a clear price in FCFA. You contact them directly, with no commission.')}
        </p>
        <form onSubmit={search} role="search" className="mt-6 flex max-w-[600px] gap-2">
          <label htmlFor="home-q" className="sr-only">{t('Search services')}</label>
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" aria-hidden="true" />
            <input
              id="home-q"
              type="search"
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder={t('Music video, logo, photo...')}
              className="w-full h-12 pl-11 pr-3 bg-surface-alt border-2 border-transparent rounded-full text-[16px] text-cream placeholder:text-muted focus:outline-none focus:border-cream focus:bg-card"
            />
          </div>
          <button type="submit" className="shrink-0 h-12 px-5 sm:px-7 rounded-full bg-terra hover:bg-terra-dark text-on-accent text-[15px] font-bold">
            {t('Search')}
          </button>
        </form>
      </section>

      {/* The wall of work, filtered by category tabs. */}
      <div className="sticky top-[var(--nav-h)] z-30 bg-brand border-b border-border">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 flex gap-6 overflow-x-auto no-scrollbar" role="tablist" aria-label={t('Category')}>
          {['', ...TABS].map(cat => (
            <button
              key={cat || 'all'}
              role="tab"
              aria-selected={tab === cat}
              onClick={() => setTab(cat)}
              className={`shrink-0 py-3.5 text-[14px] font-semibold border-b-2 ${
                tab === cat ? 'border-terra text-cream' : 'border-transparent text-text-secondary hover:text-cream'
              }`}
            >
              {cat ? t(cat) : t('For you')}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 pt-5 pb-10 lg:pb-16 flex flex-col gap-14 lg:gap-20">
        {services.length > 0 ? (
          <section aria-label={t('Latest services')}>
            <ServiceWall services={services} />
            <div className="flex justify-center">
              <Link to={tab ? `/services?category=${encodeURIComponent(tab)}` : '/services'} className="inline-flex items-center gap-1.5 min-h-[46px] px-6 rounded-full border-2 border-cream text-[14px] font-bold text-cream hover:bg-cream hover:text-brand">
                {t('See all services')} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        ) : (
          /* No services yet (or none in this tab): show where to go instead of a blank wall. */
          <section>
            <p className="text-[15px] text-text-secondary mb-4">
              {tab ? t('No services in this category yet. Browse the others:') : t('The first services are coming. Browse by category:')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-px bg-border border border-border rounded-lg overflow-hidden">
              {categories.map(cat => (
                <Link
                  key={cat}
                  to={`/services?category=${encodeURIComponent(cat)}`}
                  className="flex items-center gap-2.5 min-h-[60px] px-4 bg-card text-[14px] font-semibold text-cream hover:text-terra"
                >
                  <CategoryIcon category={cat} className="w-5 h-5 shrink-0" />
                  <span className="min-w-0">{t(cat)}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* For talents: the one ink block on the page. */}
        <section className="rounded-2xl bg-cream text-brand p-7 lg:p-12 flex flex-col lg:flex-row lg:items-end gap-6 lg:gap-12">
          <div className="flex-1">
            <h2 className="text-[30px] lg:text-[52px] font-black leading-[0.95] tracking-[-0.045em]">
              {t('Show your work.')}<br /><span className="text-terra">{t('Set your price.')}</span>
            </h2>
            <p className="mt-3 text-[15px] lg:text-[17px] opacity-75 max-w-[520px]">
              {t('Publish your services with your price. Clients find you and write to you directly, with no commission.')}
            </p>
          </div>
          <Link to={sellerCta} className="self-start lg:self-auto inline-flex items-center justify-center gap-1.5 min-h-[50px] px-7 rounded-full bg-brand text-cream text-[15px] font-bold hover:opacity-90">
            {t('Offer a service')} <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>

        {/* How it works: a real sequence, so the steps are numbered. */}
        <section>
          <SectionHeader title={t('How Jokkoo works')} />
          <ol className="grid sm:grid-cols-3 gap-8 sm:gap-6">
            {[
              { title: t('Find a service'), text: t('Search by category or budget and compare prices in FCFA.') },
              { title: t('Talk by message'), text: t('Ask your questions and agree on the price, the deadline and how to pay.') },
              { title: t('Work together'), text: t('Follow the mission on Jokkoo and leave a review at the end.') },
            ].map((step, i) => (
              <li key={step.title} className="border-t-2 border-cream pt-3">
                <span className="text-[44px] font-black leading-none tracking-[-0.05em] text-terra tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-[17px] font-bold text-cream">{step.title}</h3>
                <p className="mt-1 text-[14px] text-text-secondary">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {talents.length > 0 && (
          <section>
            <SectionHeader title={t('Producers and influencers')} to="/people" linkLabel={t('See all')} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {talents.map(f => <FreelancerCard key={f.id} freelancer={f} />)}
            </div>
          </section>
        )}

        {jobs.length > 0 && (
          <section>
            <SectionHeader title={t('Open jobs')} to="/jobs" linkLabel={t('See all')} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {jobs.map(j => <JobCard key={j.id} job={j} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
