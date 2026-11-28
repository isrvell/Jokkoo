import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SocialAuth from '../components/SocialAuth';
import { useI18n } from '../i18n/I18nContext';

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { t } = useI18n();
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '', type: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleStep1(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { setError(t('Please fill in all fields.')); return; }
    if (form.password.length < 8) { setError(t('Password must be at least 8 characters.')); return; }
    setError('');
    setStep(2);
  }

  async function handleStep2(e) {
    e.preventDefault();
    if (!form.type) { setError(t('Please select how you want to use Jokkoo.')); return; }
    setError('');
    setSubmitting(true);
    try {
      await signup({
        email: form.email,
        password: form.password,
        name: form.name,
        role: form.role,
        type: form.type,
      });
      navigate('/verify-email');
    } catch (err) {
      setError(t(err.message || 'Something went wrong. Please try again.'));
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
            <h1 className="text-[22px] font-black text-cream">
              {step === 1 ? t('Create your account') : t('About you')}
            </h1>
            <p className="text-[13px] text-text-secondary mt-1.5">
              {step === 1 ? t('Join the Jokkoo network.') : t('Personalize your experience.')}
            </p>
          </div>

          {/* Progress */}
          <div className="flex gap-2 mb-6">
            <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-terra' : 'bg-border'}`} />
            <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-terra' : 'bg-border'}`} />
          </div>

          {error && <div className="bg-red-900/20 text-red-400 border border-red-900/30 text-[12px] px-4 py-2.5 rounded-xl font-medium mb-4">{error}</div>}

          {step === 1 && (
            <>
            <SocialAuth />
            <div className="my-5">
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center"><span className="px-3 bg-card text-[11px] font-semibold text-text-secondary uppercase">{t('or')}</span></div>
              </div>
            </div>
            </>
          )}

          {step === 1 && (
            <form onSubmit={handleStep1} className="space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Full name')}</label>
                <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 transition-all" placeholder={t('Your name')} />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Email')}</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 transition-all" placeholder={t('you@example.com')} />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Password')}</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 pr-10 transition-all" placeholder={t('Min 8 characters')} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-cream">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" className="w-full py-3 text-[14px] font-bold text-cream bg-terra/80 rounded-xl btn-glass shadow-terra hover:shadow-terra-lg transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]">
                {t('Continue')}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep2} className="space-y-4">
              <div>
                <label className="block text-[12px] font-bold text-cream mb-2.5">{t('I am a...')}</label>
                <div className="space-y-2.5">
                  {[
                    { value: 'producer', label: t('Producer'), desc: t('I make things (video, music, design, photos...) and get hired') },
                    { value: 'influencer', label: t('Influencer'), desc: t('I promote brands to my audience on social media') },
                    { value: 'client', label: t('Client'), desc: t('I am looking for producers or influencers') },
                  ].map(opt => (
                    <label key={opt.value} className={`block p-4 rounded-xl cursor-pointer transition-all border ${form.type === opt.value ? 'bg-terra/[0.06] border-terra/30 ring-glow' : 'bg-surface-alt border-border hover:border-terra/20'}`}>
                      <input type="radio" name="type" value={opt.value} checked={form.type === opt.value} onChange={e => setForm({ ...form, type: e.target.value })} className="sr-only" />
                      <span className="text-[14px] font-bold text-cream">{opt.label}</span>
                      <span className="block text-[12px] text-text-secondary mt-0.5">{opt.desc}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-bold text-cream mb-1.5">{t('Your role (optional)')}</label>
                <input type="text" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full px-4 py-3 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 transition-all" placeholder={t('e.g. Videographer, Fashion influencer')} />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="flex-1 py-3 text-[14px] font-bold text-cream bg-surface-alt border border-border rounded-xl hover:bg-surface-elevated transition-all active:scale-[0.98]">
                  {t('Back')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 text-[14px] font-bold text-cream bg-terra/80 rounded-xl btn-glass shadow-terra hover:shadow-terra-lg transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] disabled:opacity-60 active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? t('Creating...') : t('Create account')}
                </button>
              </div>
            </form>
          )}

          <p className="text-center mt-6 text-[13px] text-text-secondary">
            {t('Already have an account?')} <Link to="/login" className="text-terra font-bold hover:text-terra-light">{t('Sign in')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
