import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from '../components/icons';
import { useI18n } from '../i18n/I18nContext';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="bg-surface min-h-[80vh] flex items-center justify-center px-5">
      <div className="text-center max-w-[400px]">
        <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <span className="text-[28px] font-bold text-accent">404</span>
        </div>
        <h1 className="text-[22px] font-bold text-cream mb-2">{t('Page not found')}</h1>
        <p className="text-[14px] text-muted mb-8">
          {t("The page you're looking for doesn't exist or has been moved.")}
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium text-cream bg-card border border-border rounded-full hover:border-brand/20 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('Go back')}
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold text-white bg-brand rounded-full hover:bg-brand-light transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            {t('Home')}
          </Link>
        </div>
      </div>
    </div>
  );
}
