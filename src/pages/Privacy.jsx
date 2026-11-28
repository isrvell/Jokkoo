import { useI18n } from '../i18n/I18nContext';

const sections = [
  ['1. Information We Collect', 'We collect the information you give us: your name, email, profile type, price, portfolio content, messages and communication preferences.'],
  ['2. How We Use It', 'To run and improve the service, send notifications, and connect clients with producers and influencers. We do not sell your data.'],
  ['3. Sharing', 'Your public profile (name, role, type, price, portfolio, reviews) is visible to everyone. Messages are visible only to the people in the conversation. We may share anonymized data for analytics.'],
  ['4. Security', 'We use encryption, regular reviews and access controls. No method of transmission is 100% secure.'],
  ['5. Your Rights', 'Access or update your data in your profile settings. Ask us for a copy of your data or to delete your account.'],
  ['6. Contact', 'Questions? Email hello@jokkoo.com.'],
];

export default function Privacy() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10">
          <h1 className="text-[24px] font-bold text-cream">{t('Privacy Policy')}</h1>
          <p className="text-[12px] text-muted mt-1">{t('Last updated: November 28, 2026')}</p>
        </div>
      </div>
      <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-8">
        <div className="bg-card rounded-2xl p-6 space-y-6 text-[13px] text-muted leading-relaxed">
          {sections.map(([title, body]) => (
            <section key={title}>
              <h2 className="text-[14px] font-semibold text-cream mb-2">{t(title)}</h2>
              <p>{t(body)}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
