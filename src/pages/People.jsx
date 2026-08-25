import { useState, useEffect } from 'react';
import FreelancerCard from '../components/FreelancerCard';
import { getProfiles } from '../lib/profiles';
import { freelancers as mockFreelancers } from '../data/mock';

const roles = ['All', 'Designer', 'Developer', 'Strategist', 'Engineer', 'Researcher'];

export default function People() {
  const [activeRole, setActiveRole] = useState('All');
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const role = activeRole === 'All' ? undefined : activeRole;
        const data = await getProfiles({ role });
        if (data && data.length > 0) {
          setPeople(data.map(p => ({
            id: p.id,
            name: p.name,
            role: p.role,
            avatar: p.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.name)}&background=c2703e&color=fff`,
            rating: p.rating || 0,
            earnings: p.earnings || '$0',
            hires: p.hires || 0,
            skills: p.skills || [],
            featured: p.featured || false,
            bio: p.bio || '',
          })));
        } else {
          const filtered = activeRole === 'All' ? mockFreelancers : mockFreelancers.filter(f => f.role.toLowerCase().includes(activeRole.toLowerCase()));
          setPeople(filtered);
        }
      } catch {
        const filtered = activeRole === 'All' ? mockFreelancers : mockFreelancers.filter(f => f.role.toLowerCase().includes(activeRole.toLowerCase()));
        setPeople(filtered);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [activeRole]);

  return (
    <div className="bg-surface min-h-screen">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">People</h1>
          <p className="text-[13px] text-muted mt-1">Find and hire top independent talent.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border-b border-border sticky top-[96px] z-30">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {roles.map(role => (
              <button
                key={role}
                onClick={() => setActiveRole(role)}
                className={`shrink-0 px-3.5 py-[6px] rounded-full text-[12px] font-medium transition-colors ${
                  activeRole === role
                    ? 'bg-terra text-cream'
                    : 'bg-surface text-muted hover:text-cream'
                }`}
              >
                {role}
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
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {people.map(freelancer => (
                <FreelancerCard key={freelancer.id} freelancer={freelancer} />
              ))}
            </div>

            {people.length === 0 && (
              <div className="text-center py-16">
                <p className="text-[14px] text-muted">No freelancers found for this role.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
