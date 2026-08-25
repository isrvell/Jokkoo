import { useSearchParams } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import FreelancerCard from '../components/FreelancerCard';
import { projects, freelancers } from '../data/mock';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const q = query.toLowerCase();

  const matchedProjects = projects.filter(p =>
    p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.creator.name.toLowerCase().includes(q)
  );
  const matchedFreelancers = freelancers.filter(f =>
    f.name.toLowerCase().includes(q) || f.role.toLowerCase().includes(q) || f.skills.some(s => s.toLowerCase().includes(q))
  );
  const hasResults = matchedProjects.length > 0 || matchedFreelancers.length > 0;

  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">
            {query ? `Results for "${query}"` : 'Search'}
          </h1>
          <p className="text-[13px] text-muted mt-1">
            {hasResults
              ? `${matchedProjects.length} projects, ${matchedFreelancers.length} people`
              : query ? 'No results found.' : 'Enter a search term.'}
          </p>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-8">
        {matchedFreelancers.length > 0 && (
          <div className="mb-8">
            <h2 className="text-[16px] font-semibold text-cream mb-4">People</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {matchedFreelancers.map(f => <FreelancerCard key={f.id} freelancer={f} />)}
            </div>
          </div>
        )}
        {matchedProjects.length > 0 && (
          <div>
            <h2 className="text-[16px] font-semibold text-cream mb-4">Projects</h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {matchedProjects.map(p => <ProjectCard key={p.id} project={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
