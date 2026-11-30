import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock } from '../components/icons';
import { supabase } from '../lib/supabase';
import { useI18n } from '../i18n/I18nContext';

export default function ResetPassword() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!password || !confirmPassword) { setError(t('Please fill in both fields.')); return; }
    if (password.length < 8) { setError(t('Password must be at least 8 characters.')); return; }
    if (password !== confirmPassword) { setError(t('Passwords do not match.')); return; }
    setError('');
    setSubmitting(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      navigate('/dashboard');
    } catch (err) {
      setError(t(err.message || 'Something went wrong.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-brand min-h-[85vh] flex items-center justify-center px-5">
      <div className="w-full max-w-[400px]">
        <div className="bg-card rounded-3xl p-8 border border-border shadow-elevated">
          <div className="text-center mb-7">
            <div className="w-12 h-12 bg-terra/[0.08] border border-terra/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Lock className="w-6 h-6 text-terra" />
            </div>
            <h1 className="text-[22px] font-black text-cream">{t('Set new password')}</h1>
            <p className="text-[13px] text-text-secondary mt-1.5">{t('Choose a strong password for your account.')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-900/20 text-red-400 border border-red-900/30 text-[12px] px-4 py-2.5 rounded-xl font-medium">{error}</div>
            )}

            <div>
              <label className="block text-[12px] font-bold text-cream mb-1.5">{t('New password')}</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 pr-10 transition-all"
                  placeholder={t('Min 8 characters')}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-cream">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Confirm password')}</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 transition-all"
                placeholder={t('Repeat password')}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-[14px] font-bold text-on-accent bg-terra rounded-xl btn-glass shadow-terra hover:shadow-terra-lg transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] disabled:opacity-60 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {submitting ? t('Updating...') : t('Update password')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
