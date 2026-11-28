import { useI18n } from '../i18n/I18nContext';

const sections = [
  ['1. Acceptance', "By using our platform, you agree to these Terms. If you don't agree, don't use the platform."],
  ['2. Accounts', "Provide accurate information. You're responsible for your account security and all activity under it."],
  ['3. Platform Use', 'Jokkoo connects clients with producers and influencers and provides tools to talk and work together. We are not a party to the agreements between users.'],
  ['4. Prices and Payments', 'Prices shown on profiles are an indication in FCFA. Jokkoo does not process payments for now: clients and producers or influencers agree on the price and how to pay directly with each other.'],
  ['5. Content', 'You retain ownership of your content. By posting, you grant us a non-exclusive license to display it for operating the service.'],
  ['6. Prohibited Conduct', 'No illegal use, harassment, misleading information, or scams.'],
  ['7. Termination', 'We may suspend accounts that violate these terms. You may delete your account at any time.'],
  ['8. Contact', 'Questions? Email hello@jokkoo.com.'],
];

export default function Terms() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-screen">
      <div className="bg-card border-b border-border">
        <div className="max-w-[600px] mx-auto px-5 lg:px-8 py-10">
          <h1 className="text-[24px] font-bold text-cream">{t('Terms of Service')}</h1>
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
