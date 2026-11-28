import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import FreelancerCard from '../components/FreelancerCard';
import JobCard from '../components/JobCard';
import { searchProfiles } from '../lib/profiles';
import { searchProjects } from '../lib/projects';
import { getJobs } from '../lib/hiring';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const [results, setResults] = useState({ people: [], projects: [], jobs: [] });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!query) { setResults({ people: [], projects: [], jobs: [] }); return; }
    let cancelled = false;
    setLoading(true);
    setFailed(false);
    Promise.all([
      searchProfiles(query),
      searchProjects(query),
      getJobs({ q: query, limit: 10 }),
    ])
      .then(([people, projects, jobs]) => { if (!cancelled) setResults({ people, projects, jobs }); })
      .catch(() => { if (!cancelled) { setFailed(true); setResults({ people: [], projects: [], jobs: [] }); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [query]);

  const { people, projects, jobs } = results;
  const total = people.length + projects.length + jobs.length;

  let summary = 'Enter a search term.';
  if (query && loading) summary = 'Searching...';
  else if (query && failed) summary = 'Search is unavailable right now. Please try again.';
  else if (query && total === 0) summary = 'No results found.';
  else if (query) summary = `${people.length} people, ${projects.length} projects, ${jobs.length} open jobs`;

  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">
            {query ? `Results for "${query}"` : 'Search'}
          </h1>
          <p className="text-[13px] text-muted mt-1">{summary}</p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-8">
        {people.length > 0 && (
          <div className="mb-10">
            <h2 className="text-[16px] font-semibold text-cream mb-4">People</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {people.map(f => <FreelancerCard key={f.id} freelancer={f} />)}
            </div>
          </div>
        )}
        {jobs.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[16px] font-semibold text-cream">Open jobs</h2>
              <Link to={`/jobs?q=${encodeURIComponent(query)}`} className="text-[12px] text-terra font-medium">See all</Link>
            </div>
            <div className="grid lg:grid-cols-2 gap-3">
              {jobs.map(j => <JobCard key={j.id} job={j} />)}
            </div>
          </div>
        )}
        {projects.length > 0 && (
          <div>
            <h2 className="text-[16px] font-semibold text-cream mb-4">Projects</h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map(p => <ProjectCard key={p.id} project={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
