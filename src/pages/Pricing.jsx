import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

// Jokkoo is free while it is a connection platform. Paid plans and in-app
// payments can come back later (see src/lib/features.js).

const features = [
  'Profile and portfolio',
  'Show your price or price range in FCFA',
  'Post jobs and send proposals',
  'Unlimited messages',
  'Missions and reviews',
  'French and English',
];

const faqs = [
  {
    q: 'Is Jokkoo really free?',
    a: 'Yes. Creating a profile, posting a job, sending proposals and messaging are all free, with no commission.',
  },
  {
    q: 'How do I pay a producer or influencer?',
    a: 'Jokkoo does not handle payments for now. You agree on the price and how to pay (cash, Mobile Money, bank transfer...) directly with each other in Messages.',
  },
  {
    q: 'Are the prices on profiles fixed?',
    a: 'No. They are an indication in FCFA. The final price depends on the work, and you agree on it together.',
  },
  {
    q: 'Will there be payments in the app later?',
    a: 'Yes, we plan to add them in a later update. Until then, nothing changes for your profile, missions or reviews.',
  },
];

function FAQItem({ faq }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-surface/50 transition-colors"
      >
        <span className="text-[14px] font-semibold text-cream pr-4">{t(faq.q)}</span>
        <ChevronDown className={`w-4 h-4 text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 -mt-1">
          <p className="text-[13px] text-muted leading-relaxed">{t(faq.a)}</p>
        </div>
      )}
    </div>
  );
}

export default function Pricing() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      <div className="relative max-w-[700px] mx-auto px-5 lg:px-8 py-14 text-center">
        <h1 className="text-[32px] font-black text-cream">{t('Free for everyone')}</h1>
        <p className="mt-3 text-[15px] text-muted">{t('Jokkoo connects people. No fees, no commission.')}</p>
      </div>

      <div className="max-w-[420px] mx-auto px-5 lg:px-8">
        <div className="bg-card rounded-2xl p-6 border border-accent shadow-glow">
          <h3 className="text-[16px] font-bold text-cream">Jokkoo</h3>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-[32px] font-black text-cream">0 FCFA</span>
          </div>
          <p className="mt-1 text-[13px] text-muted">{t('For clients, producers and influencers.')}</p>

          <ul className="mt-6 space-y-2.5">
            {features.map(f => (
              <li key={f} className="flex items-center gap-2.5 text-[13px] text-muted">
                <div className="w-4 h-4 rounded-md bg-accent/15 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 text-accent" />
                </div>
                {t(f)}
              </li>
            ))}
          </ul>

          <Link to="/signup" className="mt-6 block text-center py-3 rounded-xl text-[13px] font-bold bg-terra text-on-accent shadow-glow hover:shadow-glow-lg transition-all">
            {t('Get started')}
          </Link>
        </div>
      </div>

      {/* FAQs */}
      <div className="max-w-[640px] mx-auto px-5 lg:px-8 py-14">
        <h2 className="text-[22px] font-black text-cream text-center mb-8">{t('Frequently asked questions')}</h2>
        <div className="space-y-3">
          {faqs.map(faq => <FAQItem key={faq.q} faq={faq} />)}
        </div>
      </div>
    </div>
  );
}
