import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, X } from '../components/icons';
import { createJob } from '../lib/hiring';
import { useAuth } from '../context/AuthContext';
import { categories } from '../lib/categories';
import { errorText } from '../lib/format';
import { useI18n } from '../i18n/I18nContext';

const inputClass =
  'w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30';

export default function PostJob() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useI18n();
  const [form, setForm] = useState({ title: '', description: '', category: '', budget: '', timeline: '', skills: [] });
  const [newSkill, setNewSkill] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function addSkill(e) {
    e.preventDefault();
    const s = newSkill.trim();
    if (s && !form.skills.includes(s)) setForm({ ...form, skills: [...form.skills, s] });
    setNewSkill('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const job = await createJob({ ...form, client_id: user.id });
      navigate(`/jobs/${job.id}`);
    } catch (err) {
      setError(errorText(err, 'Could not post the job.'));
      setSaving(false);
    }
  }

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[680px] mx-auto px-5 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-surface-alt transition-colors" aria-label={t('Back')}>
            <ArrowLeft className="w-4 h-4 text-cream" />
          </button>
          <div>
            <h1 className="text-[20px] font-bold text-cream">{t('Post a job')}</h1>
            <p className="text-[13px] text-text-secondary">{t('Describe the work. Producers and influencers will send you proposals.')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-cream mb-1">{t('Title')}</label>
              <input
                type="text" required minLength={3} maxLength={140}
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className={inputClass}
                placeholder={t('e.g. Logo and brand colours for a restaurant in Cotonou')}
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-cream mb-1">{t('Description')}</label>
              <textarea
                required rows={6} maxLength={5000}
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                className={`${inputClass} resize-none`}
                placeholder={t("What needs doing, what you'll provide, and what you expect at the end.")}
              />
            </div>
            <div>
              <label className="block text-[12px] font-medium text-cream mb-1">{t('Category')}</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                <option value="">{t('Select a category')}</option>
                {categories.map(c => <option key={c} value={c}>{t(c)}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Budget (FCFA)')}</label>
                <input
                  type="text" value={form.budget}
                  onChange={e => setForm({ ...form, budget: e.target.value })}
                  className={inputClass} placeholder={t('e.g. 200 000')}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Timeline')}</label>
                <input
                  type="text" value={form.timeline}
                  onChange={e => setForm({ ...form, timeline: e.target.value })}
                  className={inputClass} placeholder={t('e.g. 3 weeks')}
                />
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">{t('Skills needed')}</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {form.skills.map(skill => (
                <span key={skill} className="flex items-center gap-1 px-3 py-1.5 bg-terra/[0.08] text-terra text-[12px] font-medium rounded-full border border-terra/10">
                  {skill}
                  <button type="button" onClick={() => setForm({ ...form, skills: form.skills.filter(s => s !== skill) })} aria-label={t('Remove {name}', { name: skill })}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text" value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill(e)}
                className={`flex-1 ${inputClass}`}
                placeholder={t('Add a skill, e.g. Video editing')}
              />
              <button type="button" onClick={addSkill} className="px-3 py-2 bg-terra text-on-accent rounded-xl text-[13px]">{t('Add')}</button>
            </div>
          </div>

          {error && <p className="text-[13px] text-red-400">{error}</p>}

          <div className="flex gap-3">
            <button
              type="submit" disabled={saving}
              className="px-6 py-2.5 bg-terra text-on-accent text-[13px] font-semibold rounded-full disabled:opacity-50"
            >
              {saving ? t('Posting...') : t('Post job')}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="px-6 py-2.5 bg-surface-alt text-cream text-[13px] font-medium rounded-full border border-border">
              {t('Cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
