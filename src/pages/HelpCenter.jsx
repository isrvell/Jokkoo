import { useState } from 'react';
import { Search, ChevronDown, ChevronUp, Mail } from 'lucide-react';

const faqs = [
  {
    category: 'Getting Started',
    items: [
      { q: 'How do I create an account?', a: 'Click "Sign up" in the navigation, fill out your details, and choose whether you want to hire or offer services.' },
      { q: 'Is it really commission-free?', a: 'Yes. Freelancers keep 100% of their earnings. We monetize through optional Pro subscriptions and business plans.' },
      { q: 'How do I get verified?', a: 'Complete your profile, add portfolio pieces, and maintain a positive track record. Verification is reviewed within 48 hours.' },
    ],
  },
  {
    category: 'Payments',
    items: [
      { q: 'How do payments work?', a: 'Clients fund milestones upfront. When you deliver and the client approves, payment is released within 2-3 business days.' },
      { q: 'What payment methods are supported?', a: 'Bank transfers, PayPal, Wise, and major debit/credit cards.' },
      { q: 'What about disputes?', a: 'Our resolution team mediates disputes. Both parties submit evidence, and a resolution is reached within 5 business days.' },
    ],
  },
  {
    category: 'For Clients',
    items: [
      { q: 'How do I find the right freelancer?', a: 'Use search and filters to narrow by skill, budget, availability, and rating.' },
      { q: 'Can I hire a team?', a: 'Yes — browse Verified Studios or upgrade to Business for team collaboration features.' },
    ],
  },
];

export default function HelpCenter() {
  const [search, setSearch] = useState('');
  const [openItem, setOpenItem] = useState(null);

  const filtered = faqs.map(cat => ({
    ...cat,
    items: cat.items.filter(item =>
      item.q.toLowerCase().includes(search.toLowerCase()) || item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10 text-center">
          <h1 className="text-[24px] font-bold text-cream">Help Center</h1>
          <p className="text-[13px] text-muted mt-1.5">Find answers or contact our team.</p>
          <div className="relative mt-5 max-w-[360px] mx-auto">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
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
            <p className="text-[13px] text-muted">No results for "{search}"</p>
          </div>
        )}

        <div className="mt-10 bg-card rounded-2xl p-6 text-center">
          <Mail className="w-6 h-6 text-accent mx-auto mb-2" />
          <h3 className="text-[14px] font-semibold text-cream">Still need help?</h3>
          <p className="text-[12px] text-muted mt-1">We respond within 24 hours.</p>
          <a href="mailto:support@contra.com" className="inline-block mt-3 px-5 py-2 bg-terra text-cream text-[13px] font-medium rounded-full hover:bg-brand-light transition-colors">
            Contact support
          </a>
        </div>
      </div>
    </div>
  );
}
