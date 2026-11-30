import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';
import EmptyState from '../components/EmptyState';
import { getServices } from '../lib/services';
import { categories } from '../lib/categories';
import { parseFCFA } from '../lib/format';
import { isTalent } from '../lib/profileTypes';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

const BUDGETS = [10000, 25000, 50000, 100000, 250000];
const PAGE = 24;

export default function Services() {
  const { t } = useI18n();
  const { profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = categories.includes(searchParams.get('category')) ? searchParams.get('category') : '';
  const q = searchParams.get('q') || '';
  const maxPrice = parseFCFA(searchParams.get('max'));
  const [input, setInput] = useState(q);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => { setInput(q); }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    getServices({ category, q, maxPrice, limit: PAGE })
      .then(data => { if (!cancelled) { setServices(data); setMore(data.length === PAGE); } })
      .catch(() => { if (!cancelled) { setServices([]); setError(true); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [category, q, maxPrice]);

  async function loadMore() {
    const next = await getServices({ category, q, maxPrice, limit: PAGE, offset: services.length }).catch(() => []);
    setServices(s => [...s, ...next]);
    setMore(next.length === PAGE);
  }

  function update(changes) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') next.delete(key);
      else next.set(key, String(value));
    });
    setSearchParams(next);
  }

  const canSell = isTalent(profile?.type);
  const filtered = Boolean(category || q || maxPrice);
  const chip = active =>
    `shrink-0 min-h-[36px] px-3.5 rounded-full text-[13px] font-medium transition-colors ${
      active ? 'bg-terra text-on-accent' : 'bg-surface-alt text-text-secondary hover:text-cream'
    }`;

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 pt-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[24px] font-extrabold text-cream tracking-tight">{t('Services')}</h1>
            <p className="text-[14px] text-text-secondary mt-0.5">{t('Fixed-price services from producers and influencers in Benin.')}</p>
          </div>
          {canSell && (
            <Link to="/services/new" className="hidden sm:inline-flex shrink-0 items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-terra text-on-accent text-[13px] font-bold">
              <Plus className="w-4 h-4" /> {t('Offer a service')}
            </Link>
          )}
        </div>
        <form onSubmit={e => { e.preventDefault(); update({ q: input.trim() }); }} role="search" className="relative mt-4">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="search"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('What do you need? Clip, logo, sponsored post...')}
            aria-label={t('Search services')}
            className="w-full min-h-[46px] pl-10 pr-4 bg-surface-alt border border-transparent rounded-xl text-[15px] text-cream placeholder:text-muted focus:outline-none focus:border-terra focus:bg-card"
          />
        </form>
      </div>

      {/* Categories: underlined tabs, as on most marketplaces. */}
      <div className="sticky top-[var(--nav-h)] z-30 bg-brand border-b border-border">
        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 flex gap-5 overflow-x-auto no-scrollbar" role="tablist" aria-label={t('Category')}>
          {['', ...categories].map(cat => (
            <button
              key={cat || 'all'}
              role="tab"
              aria-selected={category === cat}
              onClick={() => update({ category: cat })}
              className={`shrink-0 py-3 text-[13px] border-b-2 transition-colors ${
                category === cat ? 'border-terra text-cream font-bold' : 'border-transparent text-text-secondary hover:text-cream'
              }`}
            >
              {cat ? t(cat) : t('All')}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
        <span className="shrink-0 text-[12px] text-muted">{t('Budget up to')}</span>
        <button onClick={() => update({ max: null })} className={chip(!maxPrice)}>{t('Any')}</button>
        {BUDGETS.map(b => (
          <button key={b} onClick={() => update({ max: b })} className={chip(maxPrice === b)}>
            {new Intl.NumberFormat('fr-FR').format(b).replace(/\s/g, ' ')} F
          </button>
        ))}
      </div>

      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 pb-10">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 pt-2" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="aspect-[4/3] rounded-xl bg-surface-alt animate-pulse" />
                <div className="h-3 w-2/3 rounded bg-surface-alt" />
                <div className="h-3 w-1/2 rounded bg-surface-alt" />
              </div>
            ))}
          </div>
        ) : services.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 pt-2">
              {services.map(s => <ServiceCard key={s.id} service={s} />)}
            </div>
            {more && (
              <div className="flex justify-center mt-8">
                <button onClick={loadMore} className="min-h-[44px] px-5 rounded-xl border border-border text-[14px] font-semibold text-cream hover:bg-surface-alt">
                  {t('Show more')}
                </button>
              </div>
            )}
          </>
        ) : error ? (
          <EmptyState title={t('Could not load services')} text={t('Check your connection and try again.')} />
        ) : filtered ? (
          <EmptyState
            title={t('No service matches these filters')}
            text={t('Try another category or a higher budget.')}
            action={<button onClick={() => setSearchParams({})} className="min-h-[44px] px-5 rounded-xl border border-border text-[14px] font-semibold text-cream">{t('Clear filters')}</button>}
          />
        ) : (
          <EmptyState
            title={t('No services yet')}
            text={canSell
              ? t('Be the first: publish a service with a clear price, clients will see it here.')
              : t('Producers and influencers will publish their services here soon. You can already post a job.')}
            action={canSell
              ? <Link to="/services/new" className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-terra text-on-accent text-[14px] font-bold"><Plus className="w-4 h-4" />{t('Offer a service')}</Link>
              : <Link to="/jobs/new" className="inline-flex items-center min-h-[44px] px-5 rounded-xl bg-terra text-on-accent text-[14px] font-bold">{t('Post a job')}</Link>}
          />
        )}
      </div>
    </div>
  );
}
