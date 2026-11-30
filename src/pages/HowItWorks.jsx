import { Link } from 'react-router-dom';
import { UserPlus, Search, Handshake, MessageSquare } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const steps = [
  { icon: UserPlus, title: 'Create your profile', desc: 'Sign up as a client, a producer or an influencer. Producers and influencers add their skills, portfolio and price in FCFA.' },
  { icon: Search, title: 'Find each other', desc: 'Clients filter by producers or influencers and by budget, or post a job and receive proposals.' },
  { icon: MessageSquare, title: 'Agree by message', desc: 'Talk in the app to agree on the price, the timeline and how to pay.' },
  { icon: Handshake, title: 'Work together', desc: 'Track the work as a mission, then leave each other a review.' },
];

export default function HowItWorks() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[700px] mx-auto px-5 lg:px-8 py-12 text-center">
          <h1 className="text-[28px] font-bold text-cream">{t('How it works')}</h1>
          <p className="mt-3 text-[14px] text-muted max-w-[440px] mx-auto">
            {t('Getting started is simple, whether you are a client, a producer or an influencer.')}
          </p>
        </div>
      </div>

      <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10">
        <div className="space-y-6">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-4 bg-card rounded-xl p-5">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <step.icon className="w-4 h-4 text-accent" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-accent">{i + 1}</span>
                  <h3 className="text-[14px] font-semibold text-cream">{t(step.title)}</h3>
                </div>
                <p className="mt-1 text-[13px] text-muted leading-relaxed">{t(step.desc)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-card rounded-2xl p-8 text-center">
          <h2 className="text-[18px] font-bold text-cream">{t('Ready to start?')}</h2>
          <p className="text-[13px] text-muted mt-1.5">{t('Creating an account is free.')}</p>
          <div className="mt-5 flex gap-3 justify-center">
            <Link to="/signup" className="px-5 py-2 bg-terra text-on-accent text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors">
              {t('Create account')}
            </Link>
            <Link to="/projects" className="px-5 py-2 bg-surface text-cream text-[13px] font-medium rounded-full hover:bg-surface-alt transition-colors">
              {t('Browse projects')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
