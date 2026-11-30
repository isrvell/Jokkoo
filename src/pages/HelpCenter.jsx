import { useState } from 'react';
import { Search, ChevronDown, ChevronUp, Mail } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const faqs = [
  {
    category: 'Getting Started',
    items: [
      { q: 'How do I create an account?', a: 'Click "Get started", fill in your details, and choose whether you are a client, a producer or an influencer.' },
      { q: 'Is it really free?', a: 'Yes. Jokkoo takes no commission and charges no fees.' },
      { q: 'How do I get verified?', a: 'Complete your profile, add portfolio pieces, and maintain a positive track record. Verification is reviewed within 48 hours.' },
    ],
  },
  {
    category: 'Prices and agreements',
    items: [
      { q: 'How do payments work?', a: 'Jokkoo does not handle payments for now. You agree on the price and how to pay directly with each other in Messages.' },
      { q: 'What do the prices on profiles mean?', a: 'Producers and influencers show a price or a price range in FCFA as an indication. The final price is agreed together.' },
      { q: 'What about disputes?', a: 'Keep your agreement in writing in Messages. If something goes wrong, contact us and we will look at the conversation with you.' },
    ],
  },
  {
    category: 'For Clients',
    items: [
      { q: 'How do I find the right person?', a: 'On People, choose producers or influencers, set a budget, and search by name, skill or city.' },
      { q: 'Can I post a job instead?', a: 'Yes. Post a job and producers and influencers will send you proposals.' },
    ],
  },
];

export default function HelpCenter() {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [openItem, setOpenItem] = useState(null);

  const needle = search.toLowerCase();
  const filtered = faqs.map(cat => ({
    category: t(cat.category),
    items: cat.items
      .map(item => ({ q: t(item.q), a: t(item.a) }))
      .filter(item => item.q.toLowerCase().includes(needle) || item.a.toLowerCase().includes(needle)),
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10 text-center">
          <h1 className="text-[24px] font-bold text-cream">{t('Help Center')}</h1>
          <p className="text-[13px] text-muted mt-1.5">{t('Find answers or contact our team.')}</p>
          <div className="relative mt-5 max-w-[360px] mx-auto">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('Search...')}
              className="w-full pl-9 pr-3 py-2 bg-surface border-none rounded-full text-[13px] focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
          </div>
        </div>
      </div>

      <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-8">
        <div className="space-y-6">
          {filtered.map(cat => (
            <div key={cat.category}>
              <h2 className="text-[14px] font-semibold text-cream mb-3">{cat.category}</h2>
              <div className="space-y-1.5">
                {cat.items.map((item, i) => {
                  const key = `${cat.category}-${i}`;
                  const isOpen = openItem === key;
                  return (
                    <div key={key} className="bg-card rounded-xl overflow-hidden">
                      <button onClick={() => setOpenItem(isOpen ? null : key)} className="w-full flex items-center justify-between p-3.5 text-left">
                        <span className="text-[13px] font-medium text-cream">{item.q}</span>
                        {isOpen ? <ChevronUp className="w-3.5 h-3.5 text-muted shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-muted shrink-0" />}
                      </button>
                      {isOpen && (
                        <div className="px-3.5 pb-3.5">
                          <p className="text-[13px] text-muted leading-relaxed">{item.a}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-10">
            <p className="text-[13px] text-muted">{t('No results for "{q}"', { q: search })}</p>
          </div>
        )}

        <div className="mt-10 bg-card rounded-2xl p-6 text-center">
          <Mail className="w-6 h-6 text-accent mx-auto mb-2" />
          <h3 className="text-[14px] font-semibold text-cream">{t('Still need help?')}</h3>
          <p className="text-[12px] text-muted mt-1">{t('We respond within 24 hours.')}</p>
          <a href="mailto:hello@jokkoo.com" className="inline-block mt-3 px-5 py-2 bg-terra text-on-accent text-[13px] font-medium rounded-full hover:bg-brand-light transition-colors">
            {t('Contact support')}
          </a>
        </div>
      </div>
    </div>
  );
}
