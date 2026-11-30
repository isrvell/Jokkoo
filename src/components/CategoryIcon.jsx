import {
  Video, Camera, Music, Megaphone, Share2, Palette, PenTool, Code, LayoutTemplate,
  Smartphone, Type, Sparkles, Briefcase,
} from 'lucide-react';

const ICONS = {
  'Video Production': Video,
  'Photography': Camera,
  'Music & Audio': Music,
  'Influencer Marketing': Megaphone,
  'Social Media': Share2,
  'Brand Identity': Palette,
  'Illustration': PenTool,
  'Web Development': Code,
  'UI/UX Design': LayoutTemplate,
  'Mobile Development': Smartphone,
  'Copywriting': Type,
  'AI & Machine Learning': Sparkles,
};

/** Small line icon for a category (see src/lib/categories.js). */
export default function CategoryIcon({ category, className = 'w-5 h-5' }) {
  const Icon = ICONS[category] || Briefcase;
  return <Icon className={className} aria-hidden="true" />;
}
