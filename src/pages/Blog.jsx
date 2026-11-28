import { Calendar, Clock } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const posts = [
  { id: 1, title: 'The Rise of the Independent Professional', excerpt: 'How the freelance economy is reshaping the future of work.', date: 'Aug 5, 2026', readTime: '6 min', category: 'Industry', image: 'https://picsum.photos/seed/blog1/800/400' },
  { id: 2, title: '10 Tips to Build a Standout Portfolio', excerpt: 'What top freelancers do differently to attract premium clients.', date: 'Jul 28, 2026', readTime: '4 min', category: 'Tips', image: 'https://picsum.photos/seed/blog2/800/400' },
  { id: 3, title: 'Commission-Free: Why It Matters', excerpt: 'Why Jokkoo takes nothing and lets you agree on prices directly.', date: 'Jul 20, 2026', readTime: '5 min', category: 'Platform', image: 'https://picsum.photos/seed/blog3/800/400' },
  { id: 4, title: 'How to Set Your Prices in FCFA', excerpt: 'A simple approach to pricing your services in Benin.', date: 'Jul 12, 2026', readTime: '7 min', category: 'Tips', image: 'https://picsum.photos/seed/blog4/800/400' },
  { id: 5, title: 'Building Trust Remotely', excerpt: 'Strategies for establishing credibility in a distributed world.', date: 'Jul 5, 2026', readTime: '5 min', category: 'Guide', image: 'https://picsum.photos/seed/blog5/800/400' },
];

export default function Blog() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-6">
          <h1 className="text-[22px] font-bold text-cream">{t('Blog')}</h1>
          <p className="text-[13px] text-muted mt-1">{t('Insights for producers, influencers and their clients.')}</p>
        </div>
      </div>

      <div className="max-w-[900px] mx-auto px-5 lg:px-8 py-8">
        {/* Featured */}
        <div className="bg-card rounded-2xl overflow-hidden mb-6">
          <div className="aspect-[2.5/1]">
            <img loading="lazy" decoding="async" src={posts[0].image} alt={t(posts[0].title)} className="w-full h-full object-cover" />
          </div>
          <div className="p-5">
            <span className="text-[11px] font-medium text-accent">{t(posts[0].category)}</span>
            <h2 className="text-[18px] font-bold text-cream mt-1.5">{t(posts[0].title)}</h2>
            <p className="text-[13px] text-muted mt-1.5">{t(posts[0].excerpt)}</p>
            <div className="flex items-center gap-3 mt-3 text-[11px] text-muted">
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {t(posts[0].date)}</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {t(posts[0].readTime)}</span>
            </div>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {posts.slice(1).map(post => (
            <article key={post.id} className="bg-card rounded-xl overflow-hidden">
              <div className="aspect-[2/1]">
                <img loading="lazy" decoding="async" src={post.image} alt={t(post.title)} className="w-full h-full object-cover" />
              </div>
              <div className="p-4">
                <span className="text-[11px] font-medium text-accent">{t(post.category)}</span>
                <h3 className="text-[14px] font-semibold text-cream mt-1 line-clamp-2">{t(post.title)}</h3>
                <p className="text-[12px] text-muted mt-1 line-clamp-2">{t(post.excerpt)}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] text-muted">
                  <span>{t(post.date)}</span>
                  <span>{t(post.readTime)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
