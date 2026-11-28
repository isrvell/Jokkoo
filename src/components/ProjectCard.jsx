import { Link } from 'react-router-dom';
import { Heart, Eye } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export default function ProjectCard({ project }) {
  const { t } = useI18n();
  return (
    <Link to={`/projects/${project.id}`} className="group block">
      {/* Outer shell */}
      <div className="p-1 bg-surface-alt border border-border rounded-[1.5rem] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:border-terra/20 group-hover:shadow-elevated">
        {/* Inner */}
        <div className="bg-card rounded-[calc(1.5rem-4px)] overflow-hidden">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img loading="lazy" decoding="async"
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-2 group-hover:translate-y-0">
              <span className="px-3 py-1 bg-card/90 backdrop-blur-sm rounded-lg text-[10px] font-bold text-cream uppercase tracking-wide">{t(project.category)}</span>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-[11px] text-white/90 font-medium">
                  <Heart className="w-3 h-3" /> {project.likes}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-white/90 font-medium">
                  <Eye className="w-3 h-3" /> {project.views}
                </span>
              </div>
            </div>
          </div>
          <div className="p-4">
            <div className="flex items-center gap-3">
              <img loading="lazy" decoding="async"
                src={project.creator.avatar}
                alt={project.creator.name}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-border"
              />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-cream truncate">{project.title}</p>
                <p className="text-[11px] text-text-secondary">{project.creator.name}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
