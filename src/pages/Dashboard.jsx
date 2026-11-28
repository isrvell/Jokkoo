import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Users, Star, TrendingUp, Settings, FileText, MessageSquare, Bell, DollarSign, Plus, Handshake } from 'lucide-react';
import { getUserProjects } from '../lib/projects';
import { getSuggestedProfiles } from '../lib/profiles';

export default function Dashboard() {
  const { user, profile } = useAuth();
  const [userProjects, setUserProjects] = useState(null);
  const [loading, setLoading] = useState(true);
  const [suggestedFreelancers, setSuggested] = useState([]);

  useEffect(() => {
    if (!user) return;
    getUserProjects(user.id)
      .then(data => setUserProjects(data?.length ? data : null))
      .catch(() => setUserProjects(null))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!user) return;
    getSuggestedProfiles({ excludeId: user.id }).then(setSuggested).catch(() => setSuggested([]));
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  const recentProjects = userProjects?.slice(0, 3) || [];
  const projectCount = userProjects?.length || 0;

  const stats = [
    { label: 'Projects', value: String(projectCount), icon: Briefcase, trend: projectCount > 0 ? `+${projectCount}` : '--' },
    { label: 'Jobs completed', value: String(profile?.hires || 0), icon: Handshake, trend: '--' },
    { label: 'Rating', value: Number(profile?.rating) ? Number(profile.rating).toFixed(1) : 'New', icon: Star, trend: '--' },
    { label: 'Earnings', value: profile?.earnings || '$0', icon: TrendingUp, trend: '--' },
  ];

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[1200px] mx-auto px-5 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-[22px] font-bold text-cream">
              Welcome back, {profile?.name || user.email?.split('@')[0]}
            </h1>
            <p className="text-[13px] text-text-secondary mt-1">
              {profile?.role || 'Freelancer'} &middot; Here's what's happening
            </p>
          </div>
          <Link
            to="/dashboard/settings"
            className="p-2.5 bg-card rounded-xl border border-border hover:border-terra/20 transition-colors"
          >
            <Settings className="w-4 h-4 text-text-secondary" />
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {stats.map(stat => (
            <div key={stat.label} className="bg-card rounded-2xl p-4 border border-border shadow-ambient">
              <div className="flex items-center justify-between mb-3">
                <div className="w-8 h-8 bg-terra/[0.08] border border-terra/10 rounded-lg flex items-center justify-center">
                  <stat.icon className="w-4 h-4 text-terra" />
                </div>
                {stat.trend !== '--' && (
                  <span className="text-[11px] font-medium text-emerald-400 bg-emerald-900/20 px-2 py-0.5 rounded-full">
                    {stat.trend}
                  </span>
                )}
              </div>
              <p className="text-[20px] font-bold text-cream">{stat.value}</p>
              <p className="text-[12px] text-text-secondary mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient">
              <h2 className="text-[15px] font-semibold text-cream mb-4">Quick Actions</h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-7 gap-3">
                <Link to="/dashboard/create" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Plus className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">New Project</span>
                </Link>
                <Link to="/people" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Users className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">Find Talent</span>
                </Link>
                <Link to="/contracts" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Handshake className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">Hiring</span>
                </Link>
                <Link to="/messages" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <MessageSquare className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">Messages</span>
                </Link>
                <Link to="/notifications" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Bell className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">Notifications</span>
                </Link>
                <Link to="/payments" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <DollarSign className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">Payments</span>
                </Link>
                <Link to="/dashboard/settings" className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-alt hover:bg-surface-elevated transition-colors">
                  <Settings className="w-5 h-5 text-terra" />
                  <span className="text-[12px] font-medium text-cream">Settings</span>
                </Link>
              </div>
            </div>

            {/* Recent Projects */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[15px] font-semibold text-cream">Recent Projects</h2>
                <Link to="/projects" className="text-[12px] text-terra font-medium">View all</Link>
              </div>
              <div className="space-y-3">
                {recentProjects.map(project => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface-alt transition-colors"
                  >
                    {project.image || project.images?.[0] ? (
                      <img
                        src={project.image || project.images[0]}
                        alt={project.title}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-surface-alt flex items-center justify-center">
                        <FileText className="w-5 h-5 text-text-secondary" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-cream truncate">{project.title}</p>
                      <p className="text-[11px] text-text-secondary">{project.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px] font-medium text-cream">{project.likes || 0} likes</p>
                      <p className="text-[11px] text-text-secondary">{project.views || 0} views</p>
                    </div>
                  </Link>
                ))}
                {recentProjects.length === 0 && (
                  <div className="text-center py-6">
                    <p className="text-[13px] text-text-secondary">No projects yet.</p>
                    <Link to="/dashboard/create" className="text-[12px] text-terra font-medium mt-1 inline-block">Create your first project</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient text-center">
              <div className="w-16 h-16 bg-terra/[0.08] border border-terra/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-[20px] font-bold text-terra">
                  {(profile?.name || user.email)?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>
              <h3 className="text-[15px] font-semibold text-cream">{profile?.name || 'User'}</h3>
              <p className="text-[12px] text-text-secondary mt-0.5">{profile?.role || 'Freelancer'}</p>
              <p className="text-[12px] text-text-secondary">{user.email}</p>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-center gap-6 text-center">
                  <div>
                    <p className="text-[16px] font-bold text-cream">{projectCount}</p>
                    <p className="text-[11px] text-text-secondary">Projects</p>
                  </div>
                  <div>
                    <p className="text-[16px] font-bold text-cream">{profile?.hires || 0}</p>
                    <p className="text-[11px] text-text-secondary">Jobs done</p>
                  </div>
                  <div>
                    <p className="text-[16px] font-bold text-cream">{profile?.rating || '0.0'}</p>
                    <p className="text-[11px] text-text-secondary">Rating</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Suggested */}
            <div className="bg-card rounded-2xl p-5 border border-border shadow-ambient">
              <h2 className="text-[15px] font-semibold text-cream mb-4">Top freelancers</h2>
              <div className="space-y-3">
                {suggestedFreelancers.map(person => (
                  <Link
                    key={person.id}
                    to={`/people/${person.id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-alt transition-colors"
                  >
                    <img src={person.avatar} alt={person.name} className="w-9 h-9 rounded-full object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-cream truncate">{person.name}</p>
                      <p className="text-[11px] text-text-secondary">{person.role}</p>
                    </div>
                  </Link>
                ))}
                {suggestedFreelancers.length === 0 && (
                  <p className="text-[12px] text-text-secondary">No one to suggest yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
