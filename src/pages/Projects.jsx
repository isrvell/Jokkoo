import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import { getProjects } from '../lib/projects';
import { projects as mockProjects, categories } from '../data/mock';

export default function Projects() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [projectList, setProjectList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const category = activeCategory === 'All' ? undefined : activeCategory;
        const data = await getProjects({ category });
        setProjectList(data && data.length > 0 ? data : mockProjects.filter(p => activeCategory === 'All' || p.category === activeCategory));
      } catch {
        const filtered = activeCategory === 'All' ? mockProjects : mockProjects.filter(p => p.category === activeCategory);
        setProjectList(filtered);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeCategory]);

  return (
    <div className="bg-surface min-h-screen">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">Projects</h1>
          <p className="text-[13px] text-muted mt-1">Discover outstanding work from independents.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border-b border-border sticky top-[96px] z-30">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveCategory('All')}
              className={`shrink-0 px-3.5 py-[6px] rounded-full text-[12px] font-medium transition-colors ${
                activeCategory === 'All'
                  ? 'bg-terra text-cream'
                  : 'bg-surface text-muted hover:text-cream'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-3.5 py-[6px] rounded-full text-[12px] font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-terra text-cream'
                    : 'bg-surface text-muted hover:text-cream'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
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
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {projectList.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>

            {projectList.length === 0 && (
              <div className="text-center py-16">
                <p className="text-[14px] text-muted">No projects found in this category.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
