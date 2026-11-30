import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Mail } from '../components/icons';
import { supabase } from '../lib/supabase';
import { useI18n } from '../i18n/I18nContext';

export default function ForgotPassword() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) { setError(t('Please enter your email.')); return; }
    setError('');
    setSubmitting(true);
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (resetError) throw resetError;
      setSent(true);
    } catch (err) {
      setError(t(err.message || 'Something went wrong.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-brand min-h-[85vh] flex items-center justify-center px-5">
        <div className="w-full max-w-[400px]">
          <div className="bg-card rounded-3xl p-8 border border-border shadow-elevated text-center">
            <div className="w-16 h-16 bg-terra/[0.08] border border-terra/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Mail className="w-7 h-7 text-terra" />
            </div>
            <h1 className="text-[22px] font-black text-cream">{t('Check your email')}</h1>
            <p className="text-[13px] text-text-secondary mt-3 leading-relaxed">
              {t('We sent a password reset link to')} <strong className="text-cream">{email}</strong>. {t('Click the link to set a new password.')}
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 mt-6 text-[13px] font-bold text-terra hover:text-terra-light"
            >
              <ArrowLeft className="w-4 h-4" /> {t('Back to login')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-brand min-h-[85vh] flex items-center justify-center px-5">
      <div className="w-full max-w-[400px]">
        <div className="bg-card rounded-3xl p-8 border border-border shadow-elevated">
          <div className="text-center mb-7">
            <h1 className="text-[22px] font-black text-cream">{t('Forgot password?')}</h1>
            <p className="text-[13px] text-text-secondary mt-1.5">{t("Enter your email and we'll send a reset link.")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-900/20 text-red-400 border border-red-900/30 text-[12px] px-4 py-2.5 rounded-xl font-medium">{error}</div>
            )}

            <div>
              <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Email')}</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 transition-all"
                placeholder={t('you@example.com')}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-[14px] font-bold text-on-accent bg-terra rounded-xl btn-glass shadow-terra hover:shadow-terra-lg transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] disabled:opacity-60 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? t('Sending...') : t('Send reset link')}
            </button>
          </form>

          <p className="text-center mt-6">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-terra hover:text-terra-light">
              <ArrowLeft className="w-3.5 h-3.5" /> {t('Back to login')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
