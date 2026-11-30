import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronRight, MessageSquare, BadgePercent, Wallet } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';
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

// Quick searches under the search bar: categories people ask for most.
const QUICK = ['Video Production', 'Photography', 'Influencer Marketing', 'Brand Identity'];

function SectionHeader({ title, to, linkLabel }) {
  return (
    <div className="flex items-end justify-between gap-3 mb-4">
      <h2 className="text-[20px] lg:text-[24px] font-extrabold text-cream tracking-tight">{title}</h2>
      {to && (
        <Link to={to} className="shrink-0 inline-flex items-center gap-0.5 min-h-[44px] text-[14px] font-semibold text-terra">
          {linkLabel} <ChevronRight className="w-4 h-4" aria-hidden="true" />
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
  const [services, setServices] = useState([]);
  const [talents, setTalents] = useState([]);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    getServices({ limit: 8 }).then(setServices).catch(() => setServices([]));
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
      {/* Hero: one question and the search bar, sized to its content. */}
      <section className="bg-[#0b3d2a] text-white">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 pt-8 pb-7 lg:pt-16 lg:pb-14">
          <h1 className="text-[30px] sm:text-[40px] lg:text-[52px] font-extrabold leading-[1.05] tracking-[-0.03em] max-w-[680px] text-balance">
            {t('Find the right service for your project, in Benin.')}
          </h1>
          <p className="mt-3 text-[15px] lg:text-[17px] text-white/80 max-w-[520px]">
            {t('Producers and influencers publish their services with a clear price in FCFA. You contact them directly.')}
          </p>
          <form onSubmit={search} role="search" className="mt-5 flex max-w-[620px] bg-white rounded-xl p-1.5 gap-1.5">
            <label htmlFor="home-q" className="sr-only">{t('Search services')}</label>
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6e7572]" aria-hidden="true" />
              <input
                id="home-q"
                type="search"
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder={t('Music video, logo, photo...')}
                className="w-full h-11 pl-10 pr-2 bg-transparent text-[16px] text-[#141615] placeholder:text-[#6e7572] focus:outline-none"
              />
            </div>
            <button type="submit" className="shrink-0 h-11 px-4 sm:px-6 rounded-lg bg-terra hover:bg-terra-dark text-white text-[15px] font-bold">
              {t('Search')}
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {QUICK.map(cat => (
              <Link
                key={cat}
                to={`/services?category=${encodeURIComponent(cat)}`}
                className="inline-flex items-center min-h-[36px] px-3.5 rounded-full border border-white/30 text-[13px] font-medium text-white hover:bg-white hover:text-[#0b3d2a]"
              >
                {t(cat)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* What makes Jokkoo different, in one line each. */}
      <section className="border-b border-border">
        <ul className="max-w-[1200px] mx-auto px-4 lg:px-8 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13px] text-text-secondary">
          <li className="flex items-center gap-2"><Wallet className="w-5 h-5 text-terra shrink-0" aria-hidden="true" />{t('Prices shown in FCFA')}</li>
          <li className="flex items-center gap-2"><BadgePercent className="w-5 h-5 text-terra shrink-0" aria-hidden="true" />{t('0 FCFA commission, free to use')}</li>
          <li className="flex items-center gap-2"><MessageSquare className="w-5 h-5 text-terra shrink-0" aria-hidden="true" />{t('Agree on the details by message')}</li>
        </ul>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8 lg:py-12 flex flex-col gap-10 lg:gap-14">
        {/* Categories */}
        <section>
          <SectionHeader title={t('Browse by category')} />
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {categories.map(cat => (
              <Link
                key={cat}
                to={`/services?category=${encodeURIComponent(cat)}`}
                className="flex flex-col items-center justify-center gap-2 min-h-[92px] px-2 py-3 rounded-xl border border-border bg-card text-center hover:border-terra hover:text-terra"
              >
                <CategoryIcon category={cat} className="w-6 h-6 text-terra" />
                <span className="text-[12px] leading-tight font-semibold text-cream">{t(cat)}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Services: shown only once there are some. */}
        {services.length > 0 && (
          <section>
            <SectionHeader title={t('Latest services')} to="/services" linkLabel={t('See all')} />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6">
              {services.map(s => <ServiceCard key={s.id} service={s} />)}
            </div>
          </section>
        )}

        {/* How it works: a real sequence, so the steps are numbered. */}
        <section>
          <SectionHeader title={t('How Jokkoo works')} />
          <ol className="grid sm:grid-cols-3 gap-3">
            {[
              { title: t('Find a service'), text: t('Search by category or budget and compare prices in FCFA.') },
              { title: t('Talk by message'), text: t('Ask your questions and agree on the price, the deadline and how to pay.') },
              { title: t('Work together'), text: t('Follow the mission on Jokkoo and leave a review at the end.') },
            ].map((step, i) => (
              <li key={step.title} className="flex gap-3 p-4 rounded-xl bg-surface">
                <span className="shrink-0 w-8 h-8 rounded-full bg-terra text-on-accent text-[14px] font-bold flex items-center justify-center">{i + 1}</span>
                <div>
                  <h3 className="text-[15px] font-bold text-cream">{step.title}</h3>
                  <p className="mt-0.5 text-[14px] text-text-secondary">{step.text}</p>
                </div>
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

        {/* For talents */}
        <section className="rounded-2xl bg-surface-alt p-6 lg:p-10 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-10">
          <div className="flex-1">
            <h2 className="text-[22px] lg:text-[28px] font-extrabold text-cream tracking-tight">{t('Are you a producer or an influencer?')}</h2>
            <p className="mt-1.5 text-[15px] text-text-secondary max-w-[520px]">
              {t('Publish your services with your price. Clients find you and write to you directly, with no commission.')}
            </p>
          </div>
          <Link to={sellerCta} className="self-start lg:self-auto inline-flex items-center justify-center min-h-[48px] px-6 rounded-xl bg-terra hover:bg-terra-dark text-on-accent text-[15px] font-bold">
            {t('Offer a service')}
          </Link>
        </section>
      </div>
    </div>
  );
}
