import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SocialAuth from '../components/SocialAuth';
import { useI18n } from '../i18n/I18nContext';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  // Send people back where they were (e.g. a profile they wanted to message).
  const from = typeof location.state?.from === 'string' && location.state.from.startsWith('/') ? location.state.from : '/dashboard';
  const { login } = useAuth();
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  // Set when a Google/GitHub sign-in bounced back with an error.
  const [error, setError] = useState(() =>
    location.state?.authError ? `${t('Sign-in failed:')} ${location.state.authError.replace(/\+/g, ' ')}` : ''
  );
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError(t('Please fill in all fields.'));
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await login({ email: form.email, password: form.password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(t(err.message || 'Invalid credentials. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-brand min-h-[85vh] flex items-center justify-center px-5">
      <div className="w-full max-w-[400px]">
        <div className="bg-card rounded-3xl p-8 border border-border shadow-elevated">
          <div className="text-center mb-7">
            <div className="w-12 h-12 bg-terra rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-terra">
              <span className="text-cream text-lg font-black">J</span>
            </div>
            <h1 className="text-[22px] font-black text-cream">{t('Welcome back')}</h1>
            <p className="text-[13px] text-text-secondary mt-1.5">{t('Sign in to continue to Jokkoo.')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-900/20 text-red-400 border border-red-900/30 text-[12px] px-4 py-2.5 rounded-xl font-medium">{error}</div>
            )}

            <div>
              <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Email')}</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 transition-all"
                placeholder={t('you@example.com')}
              />
            </div>

            <div>
              <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Password')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 pr-10 transition-all"
                  placeholder={t('Your password')}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-cream">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link to="/forgot-password" className="text-[12px] font-medium text-terra hover:text-terra-light">
                {t('Forgot password?')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-[14px] font-bold text-cream bg-terra/80 rounded-xl btn-glass shadow-terra hover:shadow-terra-lg transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] disabled:opacity-60 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? t('Signing in...') : t('Sign in')}
            </button>
          </form>

          <div className="mt-6 mb-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
              <div className="relative flex justify-center"><span className="px-3 bg-card text-[11px] font-semibold text-text-secondary uppercase">{t('or')}</span></div>
            </div>
          </div>

          <SocialAuth />

          <p className="text-center mt-6 text-[13px] text-text-secondary">
            {t("Don't have an account?")} <Link to="/signup" className="text-terra font-bold hover:text-terra-light">{t('Sign up free')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
