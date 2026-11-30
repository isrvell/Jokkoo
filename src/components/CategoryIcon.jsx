import { Video, Camera, Music, Megaphone, Palette, Type, Briefcase } from 'lucide-react';

const ICONS = {
  'Video Production': Video,
  'Photography': Camera,
  'Music & Audio': Music,
  'Influence & Social Media': Megaphone,
  'Graphic Design': Palette,
  'Writing': Type,
};

/** Small line icon for a category (see src/lib/categories.js). */
export default function CategoryIcon({ category, className = 'w-5 h-5' }) {
  const Icon = ICONS[category] || Briefcase;
  return <Icon className={className} aria-hidden="true" />;
}
