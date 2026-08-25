import { Link } from 'react-router-dom';
import { Users, MessageSquare, TrendingUp } from 'lucide-react';

export default function TopicCard({ topic, index = 0 }) {
  return (
    <Link
      to={`/topics/${topic.name.toLowerCase().replace(/\s+/g, '-')}`}
      className="group flex items-center gap-4 p-1 bg-surface-alt border border-border rounded-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-terra/20 hover:shadow-elevated"
    >
      <div className="flex items-center gap-4 bg-card rounded-[calc(1rem-2px)] px-5 py-4 w-full shadow-[inset_0_1px_0_rgba(255,255,255,0.02)]">
        <div className="w-11 h-11 rounded-xl bg-terra/10 border border-terra/10 flex items-center justify-center shrink-0">
          <TrendingUp className="w-5 h-5 text-terra" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-bold text-cream truncate">{topic.name}</h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-[11px] text-text-secondary">
              <MessageSquare className="w-3 h-3" /> {topic.posts.toLocaleString()}
            </span>
            <span className="flex items-center gap-1 text-[11px] text-text-secondary">
              <Users className="w-3 h-3" /> {topic.contributors}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
