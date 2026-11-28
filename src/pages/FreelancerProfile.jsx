import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, Briefcase, MapPin } from 'lucide-react';
import Breadcrumbs from '../components/Breadcrumbs';
import ProjectCard from '../components/ProjectCard';
import HireModal from '../components/HireModal';
import MessageButton from '../components/MessageButton';
import { useAuth } from '../context/AuthContext';
import { getProfile, getProfileProjects, getReviews, normalizeProfile } from '../lib/profiles';
import { avatarFor, timeAgo } from '../lib/format';

function Stars({ value }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map(n => (
        <Star key={n} className={`w-3 h-3 ${n <= value ? 'text-yellow fill-yellow' : 'text-muted'}`} />
      ))}
    </span>
  );
}

export default function FreelancerProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [freelancer, setFreelancer] = useState(null);
  const [freelancerProjects, setFreelancerProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHire, setShowHire] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await getProfile(id);
        if (cancelled) return;
        setFreelancer(normalizeProfile(data));
        const [projects, revs] = await Promise.all([
          getProfileProjects(id).catch(() => []),
          getReviews(id).catch(() => []),
        ]);
        if (cancelled) return;
        setFreelancerProjects(projects);
        setReviews(revs);
      } catch {
        if (!cancelled) setFreelancer(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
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

  const isMe = user?.id === freelancer.id;
  const firstName = freelancer.name.split(' ')[0];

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
              {freelancer.location && (
                <p className="text-[12px] text-muted mt-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {freelancer.location}
                </p>
              )}
              <p className="text-[14px] text-muted mt-3 leading-relaxed">{freelancer.bio}</p>

              <div className="flex flex-wrap items-center gap-4 mt-4">
                <span className="flex items-center gap-1 text-[13px] text-muted">
                  <Star className="w-3.5 h-3.5 text-yellow fill-yellow" />
                  <span className="font-medium text-cream">{freelancer.rating ? freelancer.rating.toFixed(1) : 'New'}</span>
                  {reviews.length > 0 && <span>({reviews.length})</span>}
                </span>
                <span className="flex items-center gap-1 text-[13px] text-muted">
                  <Briefcase className="w-3.5 h-3.5" /> {freelancer.hires} {freelancer.hires === 1 ? 'job' : 'jobs'} completed
                </span>
                {freelancer.hourlyRate && (
                  <span className="text-[13px] font-semibold text-accent">{freelancer.hourlyRate}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {freelancer.skills.map(skill => (
                  <span key={skill} className="text-[11px] font-medium px-2.5 py-[3px] rounded-full bg-surface text-muted">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {isMe ? (
              <Link
                to="/dashboard/settings"
                className="shrink-0 px-5 py-2 bg-surface-alt border border-border text-cream text-[13px] font-semibold rounded-full"
              >
                Edit profile
              </Link>
            ) : (
              <div className="shrink-0 flex flex-col gap-2 w-full sm:w-auto">
                <button
                  onClick={() => setShowHire(true)}
                  className="px-5 py-2 bg-terra text-cream text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors"
                >
                  Hire {firstName}
                </button>
                <MessageButton userId={freelancer.id} name={freelancer.name} />
              </div>
            )}
          </div>
        </div>

        {/* Projects */}
        <div className="mt-8">
          <h2 className="text-[16px] font-semibold text-cream mb-4">Projects</h2>
          {freelancerProjects.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-4">
              {freelancerProjects.map(project => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-card rounded-2xl">
              <p className="text-[13px] text-muted">No projects published yet.</p>
            </div>
          )}
        </div>

        {/* Reviews */}
        <div className="mt-8">
          <h2 className="text-[16px] font-semibold text-cream mb-4">Reviews</h2>
          {reviews.length > 0 ? (
            <div className="space-y-3">
              {reviews.map(r => (
                <div key={r.id} className="bg-card rounded-2xl p-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={avatarFor(r.reviewer?.name, r.reviewer?.avatar_url)}
                      alt=""
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <Link to={`/people/${r.reviewer?.id}`} className="text-[13px] font-semibold text-cream hover:text-accent">
                        {r.reviewer?.name || 'Someone'}
                      </Link>
                      <div className="flex items-center gap-2">
                        <Stars value={r.rating} />
                        <span className="text-[11px] text-muted">{timeAgo(r.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  {r.comment && <p className="text-[13px] text-muted mt-3 leading-relaxed">{r.comment}</p>}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-card rounded-2xl">
              <p className="text-[13px] text-muted">No reviews yet.</p>
            </div>
          )}
        </div>
      </div>

      {showHire && <HireModal freelancer={freelancer} onClose={() => setShowHire(false)} />}
    </div>
  );
}
