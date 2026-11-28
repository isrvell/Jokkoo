import { Link } from 'react-router-dom';
import { Clock, Wallet } from 'lucide-react';
import { avatarFor, timeAgo } from '../lib/format';

export default function JobCard({ job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="block bg-card rounded-2xl p-5 border border-border hover:border-terra/20 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-cream">{job.title}</h3>
          <p className="text-[12px] text-muted mt-0.5">
            {job.category ? `${job.category} · ` : ''}Posted {timeAgo(job.created_at)}
          </p>
        </div>
        {job.status !== 'open' && (
          <span className="shrink-0 text-[11px] font-medium px-2 py-[3px] rounded-full bg-surface text-muted">
            {job.status === 'in_progress' ? 'Hired' : 'Closed'}
          </span>
        )}
      </div>
      <p className="text-[13px] text-muted mt-3 line-clamp-3">{job.description}</p>
      <div className="flex flex-wrap items-center gap-4 mt-4 text-[12px] text-muted">
        {job.budget && <span className="flex items-center gap-1"><Wallet className="w-3.5 h-3.5" /> {job.budget}</span>}
        {job.timeline && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {job.timeline}</span>}
        {job.client && (
          <span className="flex items-center gap-1.5 ml-auto">
            <img src={avatarFor(job.client.name, job.client.avatar_url)} alt="" className="w-5 h-5 rounded-full object-cover" />
            {job.client.name}
          </span>
        )}
      </div>
      {job.skills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {job.skills.slice(0, 5).map(s => (
            <span key={s} className="text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-terra/10 text-terra">{s}</span>
          ))}
        </div>
      )}
    </Link>
  );
}
