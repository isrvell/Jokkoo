import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Loader2, X } from '../components/icons';
import { useAuth } from '../context/AuthContext';
import { getService, createService, updateService, SERVICE_TITLE_MIN, SERVICE_TITLE_MAX } from '../lib/services';
import { uploadImage, deleteImages, ImageError, ACCEPTED_IMAGE_TYPES } from '../lib/images';
import { categories } from '../lib/categories';
import { parseFCFA, errorText, PRICE_UNITS, unitLabel } from '../lib/format';
import { isTalent } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';

const field = 'w-full min-h-[46px] px-3.5 bg-card border border-border-light rounded-xl text-cream text-[15px] placeholder:text-muted focus:outline-none focus:border-terra focus:ring-2 focus:ring-terra/20';
const label = 'block text-[14px] font-semibold text-cream mb-1.5';
const hint = 'mt-1 text-[12px] text-muted';

/** Create a service (/services/new) or edit one (/services/:id/edit). */
export default function ServiceForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { t } = useI18n();

  const [form, setForm] = useState({ title: '', category: '', description: '', price: '', price_unit: 'project', delivery_days: '' });
  const [cover, setCover] = useState({ url: null, preview: null, status: 'idle', message: '' });
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef(null);
  // A cover uploaded in this visit and not saved yet is deleted on leave.
  const pending = useRef(null);
  const originalCover = useRef(null);
  const saved = useRef(false);

  useEffect(() => () => {
    if (!saved.current && pending.current) deleteImages([pending.current]);
  }, []);

  useEffect(() => {
    if (!editing) return;
    getService(id)
      .then(s => {
        if (s.talent_id !== user.id) { navigate(`/services/${id}`, { replace: true }); return; }
        setForm({
          title: s.title,
          category: s.category,
          description: s.description || '',
          price: String(s.price),
          price_unit: s.price_unit,
          delivery_days: s.delivery_days ? String(s.delivery_days) : '',
        });
        originalCover.current = s.cover_url;
        if (s.cover_url) setCover({ url: s.cover_url, preview: null, status: 'done', message: '' });
      })
      .catch(() => setError(t('This service is no longer available')))
      .finally(() => setLoading(false));
  }, [editing, id, user.id, navigate, t]);

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  async function pickCover(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setCover({ url: null, preview, status: 'uploading', message: '' });
    try {
      const url = await uploadImage(file, 'service', user.id);
      if (pending.current) deleteImages([pending.current]);
      pending.current = url;
      setCover({ url, preview, status: 'done', message: '' });
    } catch (err) {
      const message = err instanceof ImageError ? err.message : 'Upload failed. Check your connection and try again.';
      setCover({ url: null, preview, status: 'error', message });
    }
  }

  function removeCover() {
    if (cover.url && cover.url === pending.current) {
      deleteImages([pending.current]);
      pending.current = null;
    }
    if (cover.preview) URL.revokeObjectURL(cover.preview);
    setCover({ url: null, preview: null, status: 'idle', message: '' });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const price = parseFCFA(form.price);
    const title = form.title.trim();
    if (title.length < SERVICE_TITLE_MIN) return setError(t('Give your service a title of at least {n} characters.', { n: SERVICE_TITLE_MIN }));
    if (!price || price < 500) return setError(t('Enter a price in FCFA (at least 500).'));
    const days = form.delivery_days ? parseInt(form.delivery_days, 10) : null;
    if (days !== null && !(days >= 1 && days <= 90)) return setError(t('Delivery time must be between 1 and 90 days.'));

    const row = {
      title,
      category: form.category,
      description: form.description.trim(),
      price,
      price_unit: form.price_unit,
      delivery_days: days,
      cover_url: cover.status === 'done' ? cover.url : null,
    };
    setSaving(true);
    try {
      const result = editing
        ? await updateService(id, row)
        : await createService({ ...row, talent_id: user.id });
      saved.current = true;
      // The old cover was replaced or removed: delete the file.
      if (editing && originalCover.current && originalCover.current !== row.cover_url) deleteImages([originalCover.current]);
      navigate(`/services/${result.id}`);
    } catch (err) {
      console.error(err);
      setError(errorText(err, 'Could not save the service. Please try again.'));
      setSaving(false);
    }
  }

  if (!editing && profile && !isTalent(profile.type)) {
    return (
      <div className="max-w-[520px] mx-auto px-4 py-16 text-center">
        <h1 className="text-[20px] font-bold text-cream">{t('Services are for producers and influencers')}</h1>
        <p className="mt-2 text-[15px] text-text-secondary">{t('Your profile is set as a client. Change your profile type in your settings to offer services, or post a job to find someone.')}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link to="/dashboard/settings" className="inline-flex items-center min-h-[44px] px-5 rounded-xl border border-border text-[14px] font-semibold text-cream">{t('Settings')}</Link>
          <Link to="/jobs/new" className="inline-flex items-center min-h-[44px] px-5 rounded-full  bg-terra text-on-accent text-[14px] font-bold">{t('Post a job')}</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  const coverSrc = cover.url || cover.preview;

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[640px] mx-auto px-4 lg:px-8 py-5">
        <div className="flex items-center gap-2 mb-5">
          <button type="button" onClick={() => navigate(-1)} aria-label={t('Back')} className="w-11 h-11 -ml-2 flex items-center justify-center rounded-xl hover:bg-surface-alt">
            <ArrowLeft className="w-5 h-5 text-cream" />
          </button>
          <div>
            <h1 className="text-[20px] font-extrabold text-cream">{editing ? t('Edit your service') : t('Offer a service')}</h1>
            <p className="text-[13px] text-text-secondary">{t('One clear service, one starting price. Clients contact you by message.')}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label htmlFor="sv-title" className={label}>{t('Title')}</label>
            <input
              id="sv-title"
              type="text"
              value={form.title}
              onChange={set('title')}
              maxLength={SERVICE_TITLE_MAX}
              placeholder={t('e.g. I edit your music video (up to 4 minutes)')}
              className={field}
              required
            />
            <p className={hint}>{t('Say exactly what the client gets.')} {form.title.length}/{SERVICE_TITLE_MAX}</p>
          </div>

          <div>
            <label htmlFor="sv-category" className={label}>{t('Category')}</label>
            <select id="sv-category" value={form.category} onChange={set('category')} className={field} required>
              <option value="">{t('Select a category')}</option>
              {categories.map(c => <option key={c} value={c}>{t(c)}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-[1fr_auto] gap-3">
            <div className="min-w-0">
              <label htmlFor="sv-price" className={label}>{t('Starting price (FCFA)')}</label>
              <input id="sv-price" type="text" inputMode="numeric" value={form.price} onChange={set('price')} placeholder="25 000" className={field} required />
            </div>
            <div>
              <label htmlFor="sv-unit" className={label}>{t('Per')}</label>
              <select id="sv-unit" value={form.price_unit} onChange={set('price_unit')} className={field}>
                {PRICE_UNITS.map(u => <option key={u} value={u}>{unitLabel(u).replace(/^\/\s*/, '')}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="sv-days" className={label}>{t('Delivery time in days')} <span className="font-normal text-muted">({t('optional')})</span></label>
            <input id="sv-days" type="number" min="1" max="90" inputMode="numeric" value={form.delivery_days} onChange={set('delivery_days')} placeholder="3" className={`${field} max-w-[140px]`} />
          </div>

          <div>
            <label htmlFor="sv-desc" className={label}>{t('Description')}</label>
            <textarea
              id="sv-desc"
              value={form.description}
              onChange={set('description')}
              rows={6}
              maxLength={2000}
              placeholder={t('What is included, what you need from the client, how many revisions...')}
              className={`${field} py-3 resize-y`}
            />
          </div>

          <div>
            <span className={label}>{t('Cover photo')} <span className="font-normal text-muted">({t('optional')})</span></span>
            {coverSrc ? (
              <div className="relative aspect-[4/3] max-w-[360px] rounded-xl overflow-hidden border border-border bg-surface-alt">
                <img src={coverSrc} alt="" className={`w-full h-full object-cover ${cover.status === 'done' ? '' : 'opacity-50'}`} />
                {cover.status === 'uploading' && (
                  <div className="absolute inset-0 flex items-center justify-center"><Loader2 className="w-6 h-6 text-white animate-spin drop-shadow" /><span className="sr-only">{t('Uploading...')}</span></div>
                )}
                {cover.status === 'error' && (
                  <div className="absolute inset-0 flex items-center justify-center p-3 bg-black/60 text-center text-[12px] text-white">{t(cover.message)}</div>
                )}
                {cover.status !== 'uploading' && (
                  <button type="button" onClick={removeCover} aria-label={t('Remove image')} className="absolute top-2 right-2 w-9 h-9 bg-black/60 rounded-full flex items-center justify-center">
                    <X className="w-4 h-4 text-white" />
                  </button>
                )}
              </div>
            ) : (
              <button type="button" onClick={() => fileInput.current?.click()} className="w-full max-w-[360px] aspect-[4/3] rounded-xl border-2 border-dashed border-border-light flex flex-col items-center justify-center gap-2 text-text-secondary hover:border-terra hover:text-terra">
                <ImagePlus className="w-6 h-6" />
                <span className="text-[13px] font-semibold">{t('Add a photo of your work')}</span>
              </button>
            )}
            <input ref={fileInput} type="file" accept={ACCEPTED_IMAGE_TYPES} onChange={pickCover} className="hidden" />
            <p className={hint}>{t('Without a photo, your service shows the category icon.')}</p>
          </div>

          {error && <p className="text-[14px] text-red-600" role="alert">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={saving || cover.status === 'uploading'} className="flex-1 sm:flex-none min-h-[48px] px-6 rounded-full  bg-terra text-on-accent text-[15px] font-bold disabled:opacity-50">
              {saving ? t('Saving...') : cover.status === 'uploading' ? t('Uploading images...') : editing ? t('Save changes') : t('Publish the service')}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="min-h-[48px] px-5 rounded-xl border border-border text-[15px] font-semibold text-cream">
              {t('Cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
