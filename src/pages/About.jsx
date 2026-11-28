import { Link } from 'react-router-dom';
import { Globe, Users, Zap, Heart } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

const stats = [
  { label: 'Made for', value: 'Bénin' },
  { label: 'Profile types', value: '3' },
  { label: 'Languages', value: 'FR · EN' },
  { label: 'Commission', value: '0 FCFA' },
];

const values = [
  { icon: Globe, title: 'Local first', desc: 'Built for the talent and businesses of Benin.' },
  { icon: Users, title: 'Community driven', desc: 'Powered by the people who use it.' },
  { icon: Zap, title: 'No middlemen', desc: 'Clients and talent talk directly, always.' },
  { icon: Heart, title: 'Fair by design', desc: 'Commission-free because it should be.' },
];

export default function About() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      {/* Hero */}
      <div className="bg-brand">
        <div className="max-w-[700px] mx-auto px-5 lg:px-8 py-14 text-center">
          <h1 className="text-[28px] font-bold text-cream">{t('Connecting the talent of Benin')}</h1>
          <p className="mt-3 text-[14px] text-gray-400 max-w-[480px] mx-auto">
            {t('Jokkoo brings clients, producers and influencers together so they can find each other and work together.')}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-[800px] mx-auto px-5 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map(s => (
            <div key={s.label} className="bg-card rounded-xl p-4 text-center">
              <div className="text-[22px] font-bold text-cream">{s.value}</div>
              <div className="text-[12px] text-muted mt-0.5">{t(s.label)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Values */}
      <div className="max-w-[800px] mx-auto px-5 lg:px-8 pb-10">
        <h2 className="text-[18px] font-bold text-cream mb-5 text-center">{t('Our values')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {values.map(v => (
            <div key={v.title} className="bg-card rounded-xl p-5 flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <v.icon className="w-4 h-4 text-accent" />
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-cream">{t(v.title)}</h3>
                <p className="text-[12px] text-muted mt-0.5">{t(v.desc)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-[800px] mx-auto px-5 lg:px-8 pb-12">
        <div className="bg-card rounded-2xl p-8 text-center">
          <h2 className="text-[18px] font-bold text-cream">{t('Join us')}</h2>
          <p className="text-[13px] text-muted mt-1">{t('Be part of the community.')}</p>
          <div className="mt-5 flex gap-3 justify-center">
            <Link to="/signup" className="px-5 py-2 bg-terra text-cream text-[13px] font-semibold rounded-full hover:bg-brand-light transition-colors">{t('Get started')}</Link>
            <Link to="/careers" className="px-5 py-2 bg-surface text-cream text-[13px] font-medium rounded-full hover:bg-surface-alt transition-colors">{t("We're hiring")}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
