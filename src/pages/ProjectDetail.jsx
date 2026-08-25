import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Heart, Eye, ExternalLink, Star, Briefcase } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import HireModal from '../components/HireModal';
import { getProject } from '../lib/projects';
import { projects as mockProjects } from '../data/mock';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showHire, setShowHire] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getProject(id);
        if (data) {
          setProject({
            ...data,
            image: data.images?.[0] || `https://picsum.photos/seed/proj${id}/600/400`,
            creator: {
              id: data.creator?.id,
              name: data.creator?.name || 'Unknown',
              role: data.creator?.role || 'Freelancer',
              avatar: data.creator?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.creator?.name || 'U')}&background=c2703e&color=fff`,
              rating: 4.9,
              hires: 20,
              earnings: '$10,000+',
            },
          });
        } else {
          throw new Error('not found');
        }
      } catch {
        const mock = mockProjects.find(p => p.id === Number(id));
        setProject(mock || null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-20 text-center">
        <p className="text-[14px] text-muted">Project not found.</p>
        <Link to="/projects" className="text-accent text-[13px] mt-4 inline-block">Back to Projects</Link>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-[1000px] mx-auto px-5 lg:px-8 py-8">
        <Breadcrumbs items={[
          { label: 'Projects', to: '/projects' },
          { label: project.title },
        ]} />

        {/* Project Image */}
        <div className="rounded-2xl overflow-hidden bg-card aspect-video">
          <img src={project.image} alt={project.title} className="w-full h-full object-cover" />
        </div>

        {/* Info */}
        <div className="mt-6 flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <span className="text-[11px] font-medium text-accent bg-accent/10 px-2 py-[3px] rounded-full">
              {project.category}
            </span>
            <h1 className="text-[24px] font-bold text-cream mt-3">{project.title}</h1>
            <div className="flex items-center gap-4 mt-3">
              <span className="flex items-center gap-1 text-[13px] text-muted">
                <Heart className="w-3.5 h-3.5" /> {project.likes}
              </span>
              <span className="flex items-center gap-1 text-[13px] text-muted">
                <Eye className="w-3.5 h-3.5" /> {project.views}
              </span>
            </div>
            <p className="mt-5 text-[14px] text-muted leading-relaxed">
              {project.description || 'This project showcases exceptional craftsmanship and attention to detail. Built with modern tools and a clear focus on user experience, it demonstrates the kind of quality work that defines top independent professionals.'}
            </p>

            <button className="mt-5 inline-flex items-center gap-2 px-5 py-2 bg-terra text-cream text-[13px] font-medium rounded-full hover:bg-brand-light transition-colors">
              <ExternalLink className="w-3.5 h-3.5" /> View live
            </button>
          </div>

          {/* Creator */}
          <div className="lg:w-[280px] shrink-0">
            <div className="bg-card rounded-2xl p-5">
              <p className="text-[11px] uppercase tracking-wider text-muted font-medium mb-3">Created by</p>
              <Link to={`/people/${project.creator.id}`} className="flex items-center gap-3 group">
                <img src={project.creator.avatar} alt={project.creator.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="text-[13px] font-semibold text-cream group-hover:text-accent transition-colors">{project.creator.name}</p>
                  <p className="text-[11px] text-muted">{project.creator.role}</p>
                </div>
              </Link>

              <div className="mt-4 pt-3 border-t border-border space-y-2.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-muted flex items-center gap-1"><Star className="w-3 h-3 text-yellow fill-yellow" /> Rating</span>
                  <span className="font-medium text-cream">{project.creator.rating}</span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-muted flex items-center gap-1"><Briefcase className="w-3 h-3" /> Hires</span>
                  <span className="font-medium text-cream">{project.creator.hires}</span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-muted">Earned</span>
                  <span className="font-semibold text-accent">{project.creator.earnings}</span>
                </div>
              </div>

              <button
                onClick={() => setShowHire(true)}
                className="w-full mt-4 py-2 bg-terra text-cream text-[13px] font-medium rounded-full hover:bg-brand-light transition-colors"
              >
                Hire {project.creator.name.split(' ')[0]}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showHire && <HireModal freelancer={project.creator} onClose={() => setShowHire(false)} />}
    </div>
  );
}
