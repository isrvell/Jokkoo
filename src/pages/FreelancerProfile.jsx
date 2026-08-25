import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Briefcase } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import ProjectCard from '../components/ProjectCard';
import HireModal from '../components/HireModal';
import { getProfile, getProfileProjects } from '../lib/profiles';
import { freelancers as mockFreelancers, projects as mockProjects } from '../data/mock';

export default function FreelancerProfile() {
  const { id } = useParams();
  const [freelancer, setFreelancer] = useState(null);
  const [freelancerProjects, setFreelancerProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHire, setShowHire] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const data = await getProfile(id);
        if (data) {
          setFreelancer({
            id: data.id,
            name: data.name,
            role: data.role,
            avatar: data.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=c2703e&color=fff`,
            rating: data.rating || 0,
            earnings: data.earnings || '$0',
            hires: data.hires || 0,
            skills: data.skills || [],
            featured: data.featured || false,
            bio: data.bio || '',
          });
          const projects = await getProfileProjects(id);
          setFreelancerProjects(projects || []);
        } else {
          throw new Error('not found');
        }
      } catch {
        const mock = mockFreelancers.find(f => f.id === Number(id));
        setFreelancer(mock || null);
        if (mock) {
          setFreelancerProjects(mockProjects.filter(p => p.creator.id === mock.id));
        }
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

  if (!freelancer) {
    return (
      <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-20 text-center">
        <p className="text-[14px] text-muted">Profile not found.</p>
        <Link to="/people" className="text-accent text-[13px] mt-4 inline-block">Back to People</Link>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-[900px] mx-auto px-5 lg:px-8 py-8">
        <Breadcrumbs items={[
          { label: 'People', to: '/people' },
          { label: freelancer.name },
        ]} />

        {/* Profile Card */}
        <div className="bg-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <img
              src={freelancer.avatar}
              alt={freelancer.name}
              className="w-20 h-20 rounded-full object-cover"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[20px] font-bold text-cream">{freelancer.name}</h1>
                {freelancer.featured && (
                  <span className="w-5 h-5 bg-yellow rounded-full flex items-center justify-center">
                    <span className="text-[10px] font-bold text-cream">&#x2713;</span>
                  </span>
                )}
              </div>
              <p className="text-[13px] text-muted mt-0.5">{freelancer.role}</p>
              <p className="text-[14px] text-muted mt-3 leading-relaxed">{freelancer.bio}</p>

              <div className="flex flex-wrap items-center gap-4 mt-4">
                <span className="flex items-center gap-1 text-[13px] text-muted">
                  <Star className="w-3.5 h-3.5 text-yellow fill-yellow" />
                  <span className="font-medium text-cream">{freelancer.rating}</span>
                </span>
                <span className="flex items-center gap-1 text-[13px] text-muted">
                  <Briefcase className="w-3.5 h-3.5" /> {freelancer.hires} hires
                </span>
                <span className="text-[13px] font-semibold text-accent">{freelancer.earnings}</span>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {freelancer.skills.map(skill => (
                  <span key={skill} className="text-[11px] font-medium px-2.5 py-[3px] rounded-full bg-surface text-muted">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowHire(true)}
              className="shrink-0 px-5 py-2 bg-terra text-cream text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors"
            >
              Hire {freelancer.name.split(' ')[0]}
            </button>
          </div>
        </div>

        {/* Projects */}
        {freelancerProjects.length > 0 && (
          <div className="mt-8">
            <h2 className="text-[16px] font-semibold text-cream mb-4">Projects</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {freelancerProjects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}

        {freelancerProjects.length === 0 && (
          <div className="mt-8 text-center py-10 bg-card rounded-2xl">
            <p className="text-[13px] text-muted">No projects published yet.</p>
          </div>
        )}
      </div>

      {showHire && <HireModal freelancer={freelancer} onClose={() => setShowHire(false)} />}
    </div>
  );
}
