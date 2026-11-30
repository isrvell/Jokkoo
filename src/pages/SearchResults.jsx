import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import ServiceCard from '../components/ServiceCard';
import { getServices } from '../lib/services';
import ProjectCard from '../components/ProjectCard';
import FreelancerCard from '../components/FreelancerCard';
import JobCard from '../components/JobCard';
import { searchProfiles } from '../lib/profiles';
import { searchProjects } from '../lib/projects';
import { getJobs } from '../lib/hiring';
import { PROFILE_TYPES, PROFILE_TYPE_PLURAL } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';

const EMPTY = { people: [], projects: [], jobs: [], services: [] };
const TYPE_TABS = ['all', ...PROFILE_TYPES];
const TYPE_TAB_LABEL = { all: 'Everyone', ...PROFILE_TYPE_PLURAL };

export default function SearchResults() {
  const { t, tn } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const type = TYPE_TABS.includes(searchParams.get('type')) ? searchParams.get('type') : 'all';
  const [results, setResults] = useState(EMPTY);
  const [input, setInput] = useState(query);
  useEffect(() => { setInput(query); }, [query]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!query) { setResults(EMPTY); return; }
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    Promise.all([
      searchProfiles(query, { type: type === 'all' ? undefined : type }),
      searchProjects(query),
      getJobs({ q: query, limit: 10 }),
      getServices({ q: query, limit: 8 }).catch(() => []),
    ])
      .then(([people, projects, jobs, services]) => { if (!cancelled) setResults({ people, projects, jobs, services }); })
      .catch(() => { if (!cancelled) { setFailed(true); setResults(EMPTY); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [query, type]);

  function setType(next) {
    const params = new URLSearchParams(searchParams);
    if (next === 'all') params.delete('type');
    else params.set('type', next);
    setSearchParams(params);
  }

  const { people, projects, jobs, services } = results;
  const total = people.length + projects.length + jobs.length + services.length;

  function submit(e) {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (input.trim()) params.set('q', input.trim()); else params.delete('q');
    setSearchParams(params);
  }

  let summary = t('Enter a search term.');
  if (query && loading) summary = t('Searching...');
  else if (query && failed) summary = t('Search is unavailable right now. Please try again.');
  else if (query && total === 0) summary = t('No results found.');
  else if (query) {
    summary = [
      tn(services.length, '{n} service', '{n} services'),
      tn(people.length, '{n} person', '{n} people'),
      tn(projects.length, '{n} project', '{n} projects'),
      tn(jobs.length, '{n} open job', '{n} open jobs'),
    ].join(', ');
  }

  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">
            {query ? t('Results for "{q}"', { q: query }) : t('Search')}
          </h1>
          <form onSubmit={submit} role="search" className="relative mt-3 max-w-[560px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="search"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={t('Services, people, jobs...')}
              aria-label={t('Search people, projects and jobs')}
              autoFocus={!query}
              className="w-full min-h-[46px] pl-10 pr-4 bg-surface-alt border border-transparent rounded-xl text-[15px] text-cream placeholder:text-muted focus:outline-none focus:border-terra focus:bg-card"
            />
          </form>
          <p className="text-[13px] text-muted mt-2">{summary}</p>
          {query && (
            <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar" role="tablist" aria-label={t('Profile type')}>
              {TYPE_TABS.map(tab => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={type === tab}
                  onClick={() => setType(tab)}
                  className={`shrink-0 px-3.5 py-[6px] rounded-full text-[12px] font-medium transition-colors ${
                    type === tab ? 'bg-terra text-on-accent' : 'bg-surface text-muted hover:text-cream'
                  }`}
                >
                  {t(TYPE_TAB_LABEL[tab])}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-8">
        {services.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-semibold text-cream">{t('Services')}</h2>
              <Link to={`/services?q=${encodeURIComponent(query)}`} className="text-[13px] text-terra font-semibold">{t('See all')}</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6">
              {services.map(sv => <ServiceCard key={sv.id} service={sv} />)}
            </div>
          </div>
        )}
        {people.length > 0 && (
          <div className="mb-10">
            <h2 className="text-[16px] font-semibold text-cream mb-4">{t('People')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {people.map(f => <FreelancerCard key={f.id} freelancer={f} />)}
            </div>
          </div>
        )}
        {jobs.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-semibold text-cream">{t('Open jobs')}</h2>
              <Link to={`/jobs?q=${encodeURIComponent(query)}`} className="text-[12px] text-terra font-medium">{t('See all')}</Link>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {jobs.map(j => <JobCard key={j.id} job={j} />)}
            </div>
          </div>
        )}
        {projects.length > 0 && (
          <div>
            <h2 className="text-[16px] font-semibold text-cream mb-4">{t('Projects')}</h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map(p => <ProjectCard key={p.id} project={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
