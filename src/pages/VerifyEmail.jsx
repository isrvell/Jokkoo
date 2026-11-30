import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from '../components/icons';
import { useI18n } from '../i18n/I18nContext';

export default function VerifyEmail() {
  const { t } = useI18n();
  return (
    <div className="bg-brand min-h-[85vh] flex items-center justify-center px-5">
      <div className="w-full max-w-[400px]">
        <div className="bg-card rounded-3xl p-8 border border-border shadow-elevated text-center">
          <div className="w-16 h-16 bg-terra/[0.08] border border-terra/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Mail className="w-7 h-7 text-terra" />
          </div>
          <h1 className="text-[22px] font-black text-cream">{t('Check your email')}</h1>
          <p className="text-[13px] text-text-secondary mt-3 leading-relaxed">
            {t('We sent a confirmation link to your email address. Click the link to verify your account and get started.')}
          </p>
          <div className="mt-6 p-4 bg-surface-alt border border-border rounded-xl">
            <p className="text-[12px] text-text-secondary">
              {t("Didn't receive the email? Check your spam folder or try signing up again.")}
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 text-[13px] font-bold text-on-accent bg-terra rounded-xl btn-glass shadow-terra hover:shadow-terra-lg transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]"
          >
            {t('Go to login')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
