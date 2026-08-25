import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'For independents getting started.',
    features: ['Profile & portfolio', 'Apply to opportunities', 'Commission-free payments', 'Basic analytics', 'Community access'],
    cta: 'Get started',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/mo',
    desc: 'For serious freelancers.',
    features: ['Everything in Free', 'Priority in search', 'Pro badge', 'Advanced analytics', 'Custom URL', 'Priority support'],
    cta: 'Go Pro',
    highlighted: true,
  },
  {
    name: 'Business',
    price: '$49',
    period: '/mo',
    desc: 'For teams hiring talent.',
    features: ['Unlimited postings', 'Team tools', 'Advanced filtering', 'Account manager', 'API access', 'Custom contracts'],
    cta: 'Contact sales',
    highlighted: false,
  },
];

const faqs = [
  {
    q: 'Is Jokkoo really commission-free?',
    a: 'Yes. Freelancers keep 100% of their earnings on all plans. We make money through Pro subscriptions and Business plans, not by taking a cut of your work.',
  },
  {
    q: 'Can I switch plans at any time?',
    a: 'Absolutely. Upgrade or downgrade whenever you want. If you downgrade mid-cycle, your Pro features stay active until the end of the billing period.',
  },
  {
    q: 'How does payment protection work?',
    a: 'Clients fund milestones before work begins. Once you deliver and the client approves, funds are released to your account within 2-3 business days.',
  },
  {
    q: 'What happens to my projects if I cancel Pro?',
    a: 'All your projects, portfolio, and connections stay intact. You just lose access to Pro-only features like priority search placement and advanced analytics.',
  },
  {
    q: 'Do you offer refunds?',
    a: 'We offer a full refund within the first 14 days of any paid plan. After that, you can cancel anytime but the current period is non-refundable.',
  },
];

function FAQItem({ faq }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-surface/50 transition-colors"
      >
        <span className="text-[14px] font-semibold text-cream pr-4">{faq.q}</span>
        <ChevronDown className={`w-4 h-4 text-muted shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-5 pb-5 -mt-1">
          <p className="text-[13px] text-muted leading-relaxed">{faq.a}</p>
        </div>
      )}
    </div>
  );
}

export default function Pricing() {
  return (
    <div className="bg-surface min-h-screen">
      <div className="relative overflow-hidden">
        
        <div className="relative max-w-[700px] mx-auto px-5 lg:px-8 py-14 text-center">
          <h1 className="text-[32px] font-black text-cream">Simple, transparent pricing</h1>
          <p className="mt-3 text-[15px] text-muted">No hidden fees. Freelancers keep 100%.</p>
        </div>
      </div>

      <div className="max-w-[900px] mx-auto px-5 lg:px-8 py-10">
        <div className="grid md:grid-cols-3 gap-5">
          {plans.map(plan => (
            <div key={plan.name} className={`bg-card rounded-2xl p-6 border card-hover ${plan.highlighted ? 'border-accent shadow-glow' : 'border-border'}`}>
              {plan.highlighted && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-cream bg-terra px-3 py-1 rounded-full mb-3 inline-block">
                  Popular
                </span>
              )}
              <h3 className="text-[16px] font-bold text-cream">{plan.name}</h3>
              <div className="mt-2 flex items-baseline gap-0.5">
                <span className="text-[32px] font-black text-cream">{plan.price}</span>
                <span className="text-[13px] text-muted">{plan.period}</span>
              </div>
              <p className="mt-1 text-[13px] text-muted">{plan.desc}</p>

              <ul className="mt-6 space-y-2.5">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2.5 text-[13px] text-muted">
                    <div className="w-4 h-4 rounded-md bg-accent/15 flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 text-accent" />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>

              <Link to="/signup" className={`mt-6 block text-center py-3 rounded-xl text-[13px] font-bold transition-all ${plan.highlighted ? 'bg-terra text-cream shadow-glow hover:shadow-glow-lg' : 'bg-surface text-cream border border-border hover:border-accent/30'}`}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div className="max-w-[640px] mx-auto px-5 lg:px-8 py-14">
        <h2 className="text-[22px] font-black text-cream text-center mb-8">Frequently asked questions</h2>
        <div className="space-y-3">
          {faqs.map(faq => <FAQItem key={faq.q} faq={faq} />)}
        </div>
      </div>
    </div>
  );
}
