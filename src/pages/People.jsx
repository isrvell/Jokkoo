import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import FreelancerCard from '../components/FreelancerCard';
import { getProfiles } from '../lib/profiles';
import { parseFCFA } from '../lib/format';
import { PROFILE_TYPE_PLURAL } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';

// 'talent' = producers and influencers together (the default view).
const TYPE_TABS = ['talent', 'producer', 'influencer', 'client'];
const TYPE_TAB_LABEL = { talent: 'All talent', ...PROFILE_TYPE_PLURAL };

const BUDGETS = [25000, 50000, 100000, 250000, 500000];

export default function People() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const type = TYPE_TABS.includes(searchParams.get('type')) ? searchParams.get('type') : 'talent';
  const q = searchParams.get('q') || '';
  const maxPrice = parseFCFA(searchParams.get('max'));
  const [input, setInput] = useState(q);
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setInput(q); }, [q]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProfiles({ type, q, maxPrice: type === 'client' ? null : maxPrice })
      .then(data => { if (!cancelled) setPeople(data); })
      .catch(() => { if (!cancelled) setPeople([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [type, q, maxPrice]);

  function update(changes) {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '' || (key === 'type' && value === 'talent')) next.delete(key);
      else next.set(key, String(value));
    });
    setSearchParams(next);
  }

  function handleSearch(e) {
    e.preventDefault();
    update({ q: input.trim() });
  }

  const chip = active =>
    `shrink-0 px-3.5 py-[6px] rounded-full text-[12px] font-medium transition-colors ${
      active ? 'bg-terra text-on-accent' : 'bg-surface text-muted hover:text-cream'
    }`;

  return (
    <div className="bg-surface min-h-screen">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">{t('People')}</h1>
          <p className="text-[13px] text-muted mt-1">{t('Find producers and influencers, see their prices, and message them.')}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border-b border-border sticky top-[96px] z-30">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-3 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex gap-2 overflow-x-auto no-scrollbar" role="tablist" aria-label={t('Profile type')}>
              {TYPE_TABS.map(tab => (
                <button key={tab} role="tab" aria-selected={type === tab} onClick={() => update({ type: tab })} className={chip(type === tab)}>
                  {t(TYPE_TAB_LABEL[tab])}
                </button>
              ))}
            </div>
            <form onSubmit={handleSearch} role="search" className="relative md:ml-auto md:w-[280px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
              <input
                type="search"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={t('Name, skill, city...')}
                aria-label={t('Search people')}
                className="w-full pl-9 pr-3 py-1.5 bg-surface border border-border rounded-full text-[12px] text-cream focus:outline-none focus:ring-2 focus:ring-terra/30"
              />
            </form>
          </div>
          {type !== 'client' && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="shrink-0 text-[11px] text-muted">{t('Budget up to')}</span>
              <button onClick={() => update({ max: null })} className={chip(!maxPrice)}>{t('Any')}</button>
              {BUDGETS.map(b => (
                <button key={b} onClick={() => update({ max: b })} className={chip(maxPrice === b)}>
                  {new Intl.NumberFormat('fr-FR').format(b).replace(/\s/g, ' ')} FCFA
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-8">
        {loading ? (
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {people.map(person => (
                <FreelancerCard key={person.id} freelancer={person} />
              ))}
            </div>

            {people.length === 0 && (
              <div className="text-center py-16">
                <p className="text-[14px] text-muted">{t('No one matches these filters yet.')}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
