import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs({ items }) {
  return (
    <nav className="flex items-center gap-1.5 text-[12px] mb-6">
      <Link to="/" className="text-muted hover:text-accent transition-colors">
        <Home className="w-3.5 h-3.5" />
      </Link>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight className="w-3 h-3 text-border" />
          {item.to ? (
            <Link to={item.to} className="text-muted hover:text-accent font-medium transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-cream font-semibold">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
