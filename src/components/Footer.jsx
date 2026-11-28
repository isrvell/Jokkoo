import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../i18n/I18nContext';
import LanguageSwitch from '../i18n/LanguageSwitch';

export default function Footer() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  // The chat fills the screen on its own; a footer under it is just in the way.
  if (pathname === '/messages') return null;
  return (
    <footer className="border-t border-border">
      <div className="max-w-[1200px] mx-auto px-5 lg:px-8 py-10 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-x-6 gap-y-8 md:gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-terra rounded-xl flex items-center justify-center">
                <span className="text-white text-[13px] font-extrabold">J</span>
              </div>
              <span className="text-[16px] font-bold text-cream tracking-tight">Jokkoo</span>
            </Link>
            <p className="mt-5 text-[13px] text-text-secondary leading-relaxed max-w-[200px]">
              {t('Where clients meet producers and influencers in Benin.')}
            </p>
            <a href="mailto:hello@jokkoo.com" className="inline-block mt-4 text-[13px] text-terra hover:text-terra-light transition-colors duration-300">
              hello@jokkoo.com
            </a>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-3 md:mb-5">{t('Platform')}</h4>
            <ul className="space-y-1 md:space-y-3">
              <li><Link to="/projects" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Projects')}</Link></li>
              <li><Link to="/people" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Find Talent')}</Link></li>
              <li><Link to="/how-it-works" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('How It Works')}</Link></li>
              <li><Link to="/pricing" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Pricing')}</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-3 md:mb-5">{t('Resources')}</h4>
            <ul className="space-y-1 md:space-y-3">
              <li><Link to="/blog" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Blog')}</Link></li>
              <li><Link to="/help" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Help Center')}</Link></li>
              <li><Link to="/community" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Community')}</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-3 md:mb-5">{t('Company')}</h4>
            <ul className="space-y-1 md:space-y-3">
              <li><Link to="/about" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('About')}</Link></li>
              <li><Link to="/careers" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Careers')}</Link></li>
              <li><Link to="/privacy" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Privacy')}</Link></li>
              <li><Link to="/terms" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Terms')}</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-text-secondary mb-3 md:mb-5">{t('Connect')}</h4>
            <ul className="space-y-1 md:space-y-3">
              <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Twitter</a></li>
              <li><a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">LinkedIn</a></li>
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="inline-block py-1 md:py-0 text-[13px] text-text-secondary hover:text-cream transition-colors duration-300">Instagram</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 md:mt-14 pt-6 md:pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-[12px] text-text-secondary">&copy; 2026 Jokkoo. {t('All rights reserved.')}</p>
          <div className="flex items-center gap-5 md:gap-6">
            <LanguageSwitch />
            <Link to="/privacy" className="text-[12px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Privacy')}</Link>
            <Link to="/terms" className="text-[12px] text-text-secondary hover:text-cream transition-colors duration-300">{t('Terms')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
