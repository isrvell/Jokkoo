import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, Mail } from '../components/icons';
import { useI18n } from '../i18n/I18nContext';

// One page for everything that used to be spread over "About", "How it
// works", "Pricing" and "Help": what Jokkoo is, the three steps, the price
// (free) and the questions people ask.

const STEPS = [
  { title: 'Find a service', text: 'Search by category or budget and compare prices in FCFA.' },
  { title: 'Talk by message', text: 'Ask your questions and agree on the price, the deadline and how to pay.' },
  { title: 'Work together', text: 'Follow the mission on Jokkoo and leave a review at the end.' },
];

const faqs = [
  {
    category: 'Getting Started',
    items: [
      { q: 'How do I create an account?', a: 'Click "Get started", fill in your details, and choose whether you are a client, a producer or an influencer.' },
      { q: 'How do I offer a service?', a: 'Sign up as a producer or an influencer, then tap "Offer a service". Give it a clear title, a starting price in FCFA and a photo of your work.' },
      { q: 'How do I get verified?', a: 'Complete your profile, add portfolio pieces, and maintain a positive track record. Verification is reviewed within 48 hours.' },
    ],
  },
  {
    category: 'Prices and agreements',
    items: [
      { q: 'Is Jokkoo really free?', a: 'Yes. Creating a profile, posting a job, sending proposals and messaging are all free, with no commission.' },
      { q: 'How do I pay a producer or influencer?', a: 'Jokkoo does not handle payments for now. You agree on the price and how to pay (cash, Mobile Money, bank transfer...) directly with each other in Messages.' },
      { q: 'Are the prices fixed?', a: 'A service shows a starting price in FCFA. The final price depends on the work, and you agree on it together.' },
      { q: 'What about disputes?', a: 'Keep your agreement in writing in Messages. If something goes wrong, contact us and we will look at the conversation with you.' },
    ],
  },
  {
    category: 'For Clients',
    items: [
      { q: 'How do I find the right person?', a: 'Open Services, pick a category or a budget, and compare offers. Each service links to the profile and portfolio of the person behind it.' },
      { q: 'Can I post a job instead?', a: 'Yes. Post a job and producers and influencers will send you proposals.' },
      { q: 'Where do I follow my missions?', a: 'In your Profile, under Missions. You find the people you hired and can leave a review when the work is done.' },
    ],
  },
];

export default function HelpCenter() {
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [openItem, setOpenItem] = useState(null);

  const needle = search.trim().toLowerCase();
  const filtered = faqs.map(cat => ({
    category: t(cat.category),
    items: cat.items
      .map(item => ({ q: t(item.q), a: t(item.a) }))
      .filter(item => item.q.toLowerCase().includes(needle) || item.a.toLowerCase().includes(needle)),
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[720px] mx-auto px-4 lg:px-8 pt-8 pb-12 flex flex-col gap-12">
        {/* What Jokkoo is */}
        <section>
          <h1 className="text-[40px] lg:text-[56px] font-black text-cream leading-[0.95] tracking-[-0.045em]">{t('Help')}</h1>
          <p className="mt-3 text-[16px] text-text-secondary">
            {t('Jokkoo brings clients, producers and influencers in Benin together so they can find each other and work together. It is free, with no commission.')}
          </p>
        </section>

        {/* How it works */}
        <section>
          <h2 className="text-[24px] font-black text-cream tracking-[-0.03em]">{t('How Jokkoo works')}</h2>
          <ol className="mt-4 grid sm:grid-cols-3 gap-6">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-t-2 border-cream pt-3">
                <span className="text-[32px] font-black leading-none tracking-[-0.05em] text-terra tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-1.5 text-[15px] font-bold text-cream">{t(step.title)}</h3>
                <p className="mt-1 text-[14px] text-text-secondary">{t(step.text)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Questions */}
        <section>
          <h2 className="text-[24px] font-black text-cream tracking-[-0.03em]">{t('Frequently asked questions')}</h2>
          <div className="relative mt-4">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              id="help-search"
              type="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t('Search...')}
              aria-label={t('Search the help')}
              className="w-full min-h-[46px] pl-10 pr-4 bg-surface-alt border-2 border-transparent rounded-full text-[15px] text-cream placeholder:text-muted focus:outline-none focus:border-cream focus:bg-card"
            />
          </div>

          <div className="mt-6 flex flex-col gap-7">
            {filtered.map(cat => (
              <div key={cat.category}>
                <h3 className="text-[12px] font-bold uppercase tracking-[0.1em] text-text-secondary mb-2">{cat.category}</h3>
                <div className="border-t border-border">
                  {cat.items.map((item, i) => {
                    const key = `${cat.category}-${i}`;
                    const isOpen = openItem === key;
                    return (
                      <div key={key} className="border-b border-border">
                        <button
                          onClick={() => setOpenItem(isOpen ? null : key)}
                          aria-expanded={isOpen}
                          className="w-full min-h-[52px] flex items-center justify-between gap-3 py-3 text-left"
                        >
                          <span className="text-[15px] font-semibold text-cream">{item.q}</span>
                          <ChevronDown className={`w-4 h-4 text-muted shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && <p className="pb-4 text-[14px] text-text-secondary leading-relaxed">{item.a}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <p className="text-[14px] text-text-secondary">{t('No results for "{q}"', { q: search })}</p>
            )}
          </div>
        </section>

        {/* Contact */}
        <section className="rounded-2xl bg-surface-alt p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <Mail className="w-6 h-6 text-terra shrink-0" aria-hidden="true" />
          <div className="flex-1">
            <h2 className="text-[16px] font-bold text-cream">{t('Still need help?')}</h2>
            <p className="text-[14px] text-text-secondary">{t('Write to us at')} <span className="font-semibold text-cream select-all">hello@jokkoo.com</span>. {t('We respond within 24 hours.')}</p>
          </div>
          <Link to="/services" className="self-start sm:self-auto inline-flex items-center min-h-[44px] px-5 rounded-full bg-terra text-on-accent text-[14px] font-bold">
            {t('See all services')}
          </Link>
        </section>
      </div>
    </div>
  );
}
