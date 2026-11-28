import { MapPin, Clock, ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const openings = [
  { id: 1, title: 'Senior Frontend Engineer', team: 'Engineering', location: 'Remote', type: 'Full-time' },
  { id: 2, title: 'Product Designer', team: 'Design', location: 'Remote', type: 'Full-time' },
  { id: 3, title: 'Growth Marketing Manager', team: 'Marketing', location: 'Remote', type: 'Full-time' },
  { id: 4, title: 'Backend Engineer (Python)', team: 'Engineering', location: 'Remote', type: 'Full-time' },
  { id: 5, title: 'Customer Success Lead', team: 'Operations', location: 'Remote', type: 'Full-time' },
  { id: 6, title: 'Content Strategist', team: 'Marketing', location: 'Remote', type: 'Contract' },
];

const perks = ['Fully remote', 'Competitive salary + equity', 'Unlimited PTO', 'Home office stipend', 'L&D budget', 'Health & wellness'];

export default function Careers() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-brand">
        <div className="max-w-[700px] mx-auto px-5 lg:px-8 py-14 text-center">
          <h1 className="text-[28px] font-bold text-cream">{t('Work with us')}</h1>
          <p className="mt-3 text-[14px] text-gray-400 max-w-[400px] mx-auto">
            {t('Help build the platform that connects the talent of Benin.')}
          </p>
        </div>
      </div>

      <div className="max-w-[800px] mx-auto px-5 lg:px-8 py-10">
        {/* Perks */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-10">
          {perks.map(p => (
            <div key={p} className="flex items-center gap-2 bg-card rounded-lg px-3 py-2.5">
              <div className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
              <span className="text-[12px] text-cream">{t(p)}</span>
            </div>
          ))}
        </div>

        {/* Openings */}
        <h2 className="text-[16px] font-semibold text-cream mb-4">{t('Open positions')}</h2>
        <div className="space-y-2">
          {openings.map(job => (
            <div key={job.id} className="bg-card rounded-xl p-4 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-[14px] font-semibold text-cream">{t(job.title)}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-[11px] text-muted">{t(job.team)}</span>
                  <span className="flex items-center gap-0.5 text-[11px] text-muted"><MapPin className="w-3 h-3" /> {t(job.location)}</span>
                  <span className="flex items-center gap-0.5 text-[11px] text-muted"><Clock className="w-3 h-3" /> {t(job.type)}</span>
                </div>
              </div>
              <button className="shrink-0 flex items-center gap-1 text-[12px] font-medium text-accent hover:text-accent-hover transition-colors">
                {t('Apply')} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
