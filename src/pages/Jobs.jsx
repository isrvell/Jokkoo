import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search } from '../components/icons';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import { getJobs } from '../lib/hiring';
import { useI18n } from '../i18n/I18nContext';

export default function Jobs() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const [input, setInput] = useState(q);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getJobs({ q })
      .then(data => { if (!cancelled) setJobs(data); })
      .catch(() => { if (!cancelled) setJobs([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [q]);

  function handleSearch(e) {
    e.preventDefault();
    setSearchParams(input.trim() ? { q: input.trim() } : {});
  }

  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[1000px] mx-auto px-5 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-[22px] font-bold text-cream">{t('Jobs')}</h1>
            <p className="text-[13px] text-muted mt-1">{t('Open work from clients. Send a proposal to get hired.')}</p>
          </div>
          <Link
            to={user ? '/jobs/new' : '/login'}
            state={user ? undefined : { from: '/jobs/new' }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-terra text-on-accent text-[13px] font-semibold rounded-full self-start"
          >
            <Plus className="w-3.5 h-3.5" /> {t('Post a job')}
          </Link>
        </div>
      </div>

      <div className="max-w-[1000px] mx-auto px-5 lg:px-8 py-6">
        <form onSubmit={handleSearch} className="relative mb-6">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="search"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={t('Search jobs by title, skill or category')}
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-full text-[13px] text-cream focus:outline-none focus:ring-2 focus:ring-terra/30"
          />
        </form>

        {loading ? (
          <div className="py-20 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
          </div>
        ) : jobs.length > 0 ? (
          <div className="space-y-3">
            {jobs.map(job => <JobCard key={job.id} job={job} />)}
          </div>
        ) : (
          <div className="text-center py-16 bg-card rounded-2xl">
            <p className="text-[14px] text-muted">{q ? t('No open jobs match "{q}".', { q }) : t('No open jobs yet.')}</p>
            {user && <Link to="/jobs/new" className="text-[13px] text-terra font-medium mt-2 inline-block">{t('Post the first one')}</Link>}
          </div>
        )}
      </div>
    </div>
  );
}
