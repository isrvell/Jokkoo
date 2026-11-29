import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Image, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createProject } from '../lib/projects';
import { categories } from '../lib/categories';
import { useI18n } from '../i18n/I18nContext';

export default function CreateProject() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useI18n();
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    budget: '',
    timeline: '',
    skills: [],
    images: [],
  });
  const [newSkill, setNewSkill] = useState('');
  const [publishing, setPublishing] = useState(false);

  function addSkill(e) {
    e.preventDefault();
    if (newSkill.trim() && !form.skills.includes(newSkill.trim())) {
      setForm({ ...form, skills: [...form.skills, newSkill.trim()] });
      setNewSkill('');
    }
  }

  function removeSkill(skill) {
    setForm({ ...form, skills: form.skills.filter(s => s !== skill) });
  }

  function addImage() {
    const id = Date.now();
    setForm({ ...form, images: [...form.images, { id, url: `https://picsum.photos/seed/${id}/600/400` }] });
  }

  function removeImage(id) {
    setForm({ ...form, images: form.images.filter(img => img.id !== id) });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setPublishing(true);
    try {
      await createProject({
        title: form.title,
        description: form.description,
        category: form.category,
        budget: form.budget,
        timeline: form.timeline,
        skills: form.skills,
        images: form.images.map(img => img.url),
        creator_id: user.id,
      });
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(t('Could not publish the project. Please try again.'));
      setPublishing(false);
    }
  }

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[680px] mx-auto px-5 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button type="button" onClick={() => navigate(-1)} aria-label={t('Back')} className="p-2 rounded-xl hover:bg-surface-alt transition-colors">
            <ArrowLeft className="w-4 h-4 text-cream" />
          </button>
          <div>
            <h1 className="text-[20px] font-bold text-cream">{t('Create Project')}</h1>
            <p className="text-[13px] text-text-secondary">{t('Showcase your work')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">{t('Project Images')}</h2>
            <div className="grid grid-cols-3 gap-3 mb-3">
              {form.images.map(img => (
                <div key={img.id} className="relative aspect-[3/2] rounded-xl overflow-hidden group">
                  <img loading="lazy" decoding="async" src={img.url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(img.id)}
                    className="absolute top-2 right-2 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={addImage}
                className="aspect-[3/2] rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1.5 hover:border-terra/50 transition-colors"
              >
                <Image className="w-5 h-5 text-text-secondary" />
                <span className="text-[11px] text-text-secondary">{t('Add image')}</span>
              </button>
            </div>
          </div>

          {/* Details */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">{t('Project Details')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Title')}</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                  placeholder={t('Give your project a name')}
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Description')}</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={4}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 resize-none"
                  placeholder={t('Describe your project, goals, and deliverables...')}
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Category')}</label>
                <select
                  value={form.category}
                  onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                  required
                >
                  <option value="">{t('Select a category')}</option>
                  {categories.map(cat => <option key={cat} value={cat}>{t(cat)}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">{t('Budget (FCFA)')}</label>
                  <input
                    type="text"
                    value={form.budget}
                    onChange={e => setForm({ ...form, budget: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder={t('e.g. 100 000 - 300 000')}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">{t('Timeline')}</label>
                  <input
                    type="text"
                    value={form.timeline}
                    onChange={e => setForm({ ...form, timeline: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder={t('e.g. 2-4 weeks')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Skills needed */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">{t('Skills')}</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {form.skills.map(skill => (
                <span key={skill} className="flex items-center gap-1 px-3 py-1.5 bg-terra/[0.08] text-terra text-[12px] font-medium rounded-full border border-terra/10">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)} aria-label={t('Remove {name}', { name: skill })}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill(e)}
                className="flex-1 min-w-0 px-3.5 py-2 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                placeholder={t('Add a skill tag...')}
              />
              <button type="button" onClick={addSkill} className="shrink-0 px-3 py-2 bg-terra text-cream rounded-xl text-[13px]">
                {t('Add')}
              </button>
            </div>
          </div>

          {error && <p className="text-[13px] text-red-400">{error}</p>}

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={publishing}
              className="flex items-center gap-2 px-6 py-2.5 bg-terra text-cream text-[13px] font-semibold rounded-full shadow-terra hover:shadow-terra-lg transition-all duration-500 active:scale-[0.98] disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              {publishing ? t('Publishing...') : t('Publish Project')}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 bg-surface-alt text-cream text-[13px] font-medium rounded-full border border-border hover:bg-surface-elevated transition-colors"
            >
              {t('Cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
