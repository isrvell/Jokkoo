import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, X, Image, Loader2, AlertCircle } from '../components/icons';
import { useAuth } from '../context/AuthContext';
import { createProject } from '../lib/projects';
import { uploadImage, deleteImages, ImageError, MAX_PROJECT_IMAGES, ACCEPTED_IMAGE_TYPES } from '../lib/images';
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

  // Each image: { id, preview (local blob URL), url (once uploaded),
  // status: 'uploading' | 'done' | 'error', message }.
  const [imageError, setImageError] = useState('');
  const fileInput = useRef(null);
  // Uploaded URLs that are not part of a published project yet. If the person
  // leaves without publishing, they are deleted so no stray files pile up.
  const pendingUploads = useRef(new Set());
  const published = useRef(false);

  useEffect(() => () => {
    if (!published.current) deleteImages([...pendingUploads.current]);
  }, []);

  function updateImage(id, changes) {
    setForm(f => ({ ...f, images: f.images.map(img => (img.id === id ? { ...img, ...changes } : img)) }));
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setImageError('');

    const room = MAX_PROJECT_IMAGES - form.images.length;
    if (files.length > room) {
      setImageError(t('You can add up to {count} images.', { count: MAX_PROJECT_IMAGES }));
    }
    const items = files.slice(0, Math.max(0, room)).map(file => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      file,
      preview: URL.createObjectURL(file),
      status: 'uploading',
    }));
    if (!items.length) return;
    setForm(f => ({ ...f, images: [...f.images, ...items.map(({ file: _file, ...img }) => img)] }));

    // One at a time: on a slow mobile connection, parallel uploads all crawl.
    for (const item of items) {
      try {
        const url = await uploadImage(item.file, 'project', user.id);
        pendingUploads.current.add(url);
        updateImage(item.id, { status: 'done', url });
      } catch (err) {
        console.error(err);
        const message = err instanceof ImageError ? err.message : 'Upload failed. Check your connection and try again.';
        updateImage(item.id, { status: 'error', message });
      }
    }
  }

  function removeImage(id) {
    const img = form.images.find(i => i.id === id);
    if (!img) return;
    setForm(f => ({ ...f, images: f.images.filter(i => i.id !== id) }));
    if (img.preview) URL.revokeObjectURL(img.preview);
    if (img.url) {
      pendingUploads.current.delete(img.url);
      deleteImages([img.url]);
    }
  }

  const uploading = form.images.some(img => img.status === 'uploading');

  async function handleSubmit(e) {
    e.preventDefault();
    if (uploading) return;
    setPublishing(true);
    try {
      await createProject({
        title: form.title,
        description: form.description,
        category: form.category,
        budget: form.budget,
        timeline: form.timeline,
        skills: form.skills,
        images: form.images.filter(img => img.status === 'done').map(img => img.url),
        creator_id: user.id,
      });
      published.current = true;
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
            <p className="text-[12px] text-text-secondary -mt-2 mb-4">
              {t('Photos of your own work. JPG, PNG or WebP, up to {count} images.', { count: MAX_PROJECT_IMAGES })}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
              {form.images.map((img, index) => (
                <div key={img.id} className="relative aspect-[3/2] rounded-xl overflow-hidden bg-surface-alt border border-border">
                  <img decoding="async" src={img.url || img.preview} alt="" className={`w-full h-full object-cover ${img.status === 'done' ? '' : 'opacity-50'}`} />
                  {img.status === 'uploading' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-white animate-spin drop-shadow" />
                      <span className="sr-only">{t('Uploading...')}</span>
                    </div>
                  )}
                  {img.status === 'error' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 p-2 bg-black/60 text-center">
                      <AlertCircle className="w-4 h-4 text-red-300" />
                      <span className="text-[10px] leading-tight text-white">{t(img.message)}</span>
                    </div>
                  )}
                  {index === 0 && img.status === 'done' && (
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-black/55 text-[10px] font-medium text-white">{t('Cover')}</span>
                  )}
                  {img.status !== 'uploading' && (
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      aria-label={t('Remove image')}
                      className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center"
                    >
                      <X className="w-3.5 h-3.5 text-white" />
                    </button>
                  )}
                </div>
              ))}
              {form.images.length < MAX_PROJECT_IMAGES && (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="aspect-[3/2] rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1.5 hover:border-terra/50 transition-colors"
                >
                  <Image className="w-5 h-5 text-text-secondary" />
                  <span className="text-[11px] text-text-secondary">{t('Add image')}</span>
                </button>
              )}
            </div>
            <input
              ref={fileInput}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES}
              multiple
              onChange={handleFiles}
              className="hidden"
            />
            {imageError && <p className="text-[12px] text-red-400">{imageError}</p>}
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
              <button type="button" onClick={addSkill} className="shrink-0 px-3 py-2 bg-terra text-on-accent rounded-xl text-[13px]">
                {t('Add')}
              </button>
            </div>
          </div>

          {error && <p className="text-[13px] text-red-400">{error}</p>}

          {/* Submit */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={publishing || uploading}
              className="flex items-center gap-2 px-6 py-2.5 bg-terra text-on-accent text-[13px] font-semibold rounded-full shadow-terra hover:shadow-terra-lg transition-all duration-500 active:scale-[0.98] disabled:opacity-50"
            >
              <Upload className="w-4 h-4" />
              {publishing ? t('Publishing...') : uploading ? t('Uploading images...') : t('Publish Project')}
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
