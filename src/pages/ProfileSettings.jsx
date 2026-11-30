import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Camera, Save, ArrowLeft, Plus, X, Loader2, Mail } from '../components/icons';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';
import { PROFILE_TYPES, PROFILE_TYPE_LABEL, isTalent } from '../lib/profileTypes';
import { PRICE_UNITS, formatPrice, parseFCFA } from '../lib/format';
import { uploadImage, deleteImages, ImageError, ACCEPTED_IMAGE_TYPES } from '../lib/images';

const UNIT_OPTION = {
  project: 'Per project',
  hour: 'Per hour',
  day: 'Per day',
  post: 'Per post',
  month: 'Per month',
};

const TYPE_HELP = {
  producer: 'You make things: video, music, design, photos, websites...',
  influencer: 'You promote brands to your audience on social media.',
  client: 'You are looking for producers or influencers.',
};

export default function ProfileSettings() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, profileLoading, profileError, refreshProfile, updateProfile } = useAuth();
  const { t } = useI18n();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  // null until the real profile has been loaded into the form. The form is not
  // rendered (and cannot be saved) before that, so a save after a page refresh
  // can never overwrite the profile with empty values.
  const [form, setForm] = useState(null);
  const [newSkill, setNewSkill] = useState('');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const avatarInput = useRef(null);

  // The photo is saved on its own, right away: it does not wait for the
  // "Save" button and never touches the rest of the form.
  async function setAvatar(file) {
    const previous = profile?.avatar_url;
    setAvatarBusy(true);
    setAvatarError('');
    let url = '';
    try {
      if (file) url = await uploadImage(file, 'avatar', profile.id);
      await updateProfile({ avatar_url: url });
      if (previous) deleteImages([previous]);
    } catch (err) {
      console.error(err);
      if (url) deleteImages([url]);
      setAvatarError(err instanceof ImageError ? err.message : 'Could not update your photo. Please try again.');
    } finally {
      setAvatarBusy(false);
    }
  }

  function handleAvatarFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) setAvatar(file);
  }

  useEffect(() => {
    if (profile && form === null) {
      setForm(profileToForm(profile));
    }
  }, [profile, form]);

  // Links in emails open /dashboard/settings#notifications: scroll there
  // once the form is on screen.
  const formReady = form !== null;
  useEffect(() => {
    if (!formReady || !location.hash) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [formReady, location.hash]);

  async function handleSave(e) {
    e.preventDefault();
    if (!form || !profile) return;
    const priceMin = parseFCFA(form.price_min);
    const priceMax = parseFCFA(form.price_max);
    if (priceMin !== null && priceMax !== null && priceMax < priceMin) {
      setSaveError(t('The highest price must be at least the lowest price.'));
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      const updated = await updateProfile(formToUpdate(form));
      if (updated) setForm(profileToForm(updated));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
      setSaveError(t('Could not save your changes. Please try again.'));
    } finally {
      setSaving(false);
    }
  }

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

  if (!form) {
    if (!profileLoading && profileError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
          <p className="text-[13px] text-text-secondary">{t("We couldn't load your profile.")}</p>
          <button type="button" onClick={refreshProfile} className="px-4 py-2 bg-terra text-on-accent text-[13px] font-semibold rounded-full">
            {t('Try again')}
          </button>
        </div>
      );
    }
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[680px] mx-auto px-5 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button type="button" onClick={() => navigate('/dashboard')} aria-label={t('Back')} className="p-2 rounded-xl hover:bg-surface-alt transition-colors">
            <ArrowLeft className="w-4 h-4 text-cream" />
          </button>
          <div>
            <h1 className="text-[20px] font-bold text-cream">{t('Profile Settings')}</h1>
            <p className="text-[13px] text-text-secondary">{t('Manage your profile information')}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">{t('Photo')}</h2>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => avatarInput.current?.click()}
                disabled={avatarBusy}
                aria-label={t('Change photo')}
                className="relative shrink-0"
              >
                <div className="w-20 h-20 bg-terra/[0.08] border border-terra/10 rounded-full flex items-center justify-center overflow-hidden">
                  {profile?.avatar_url ? (
                    <img decoding="async" src={profile.avatar_url} alt="" className={`w-20 h-20 rounded-full object-cover ${avatarBusy ? 'opacity-50' : ''}`} />
                  ) : (
                    <span className="text-[28px] font-bold text-terra">
                      {form.name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  )}
                  {avatarBusy && (
                    <Loader2 className="absolute w-5 h-5 text-terra animate-spin" />
                  )}
                </div>
                <span className="absolute -bottom-1 -right-1 w-7 h-7 bg-terra rounded-full flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5 text-on-accent" />
                </span>
              </button>
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => avatarInput.current?.click()}
                  disabled={avatarBusy}
                  className="text-[13px] font-medium text-cream hover:text-terra transition-colors disabled:opacity-50"
                >
                  {avatarBusy ? t('Uploading...') : profile?.avatar_url ? t('Change photo') : t('Upload a photo')}
                </button>
                <p className="text-[11px] text-text-secondary mt-0.5">{t('JPG, PNG or WebP. We resize it for you.')}</p>
                {profile?.avatar_url && !avatarBusy && (
                  <button type="button" onClick={() => setAvatar(null)} className="text-[11px] text-text-secondary hover:text-red-400 mt-1 transition-colors">
                    {t('Remove photo')}
                  </button>
                )}
                {avatarError && <p className="text-[11px] text-red-400 mt-1">{t(avatarError)}</p>}
              </div>
              <input
                ref={avatarInput}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES}
                onChange={handleAvatarFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Profile type */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-1">{t('I am a...')}</h2>
            <p className="text-[12px] text-text-secondary mb-4">{t('This decides where people find you.')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {PROFILE_TYPES.map(type => (
                <label
                  key={type}
                  className={`block p-3.5 rounded-xl cursor-pointer transition-all border ${
                    form.type === type ? 'bg-terra/[0.06] border-terra/30' : 'bg-surface-alt border-border hover:border-terra/20'
                  }`}
                >
                  <input type="radio" name="type" value={type} checked={form.type === type} onChange={() => setForm({ ...form, type })} className="sr-only" />
                  <span className="text-[13px] font-bold text-cream">{t(PROFILE_TYPE_LABEL[type])}</span>
                  <span className="block text-[11px] text-text-secondary mt-0.5">{t(TYPE_HELP[type])}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price */}
          {isTalent(form.type) && (
            <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
              <h2 className="text-[14px] font-semibold text-cream mb-1">{t('Your price')}</h2>
              <p className="text-[12px] text-text-secondary mb-4">
                {t('Set one price, or a range. Clients see it on your profile and card, then agree on the details with you in Messages.')}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="price_min" className="block text-[12px] font-medium text-cream mb-1">{t('From (FCFA)')}</label>
                  <input
                    id="price_min" type="text" inputMode="numeric"
                    value={form.price_min}
                    onChange={e => setForm({ ...form, price_min: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder="50 000"
                  />
                </div>
                <div>
                  <label htmlFor="price_max" className="block text-[12px] font-medium text-cream mb-1">{t('To (FCFA, optional)')}</label>
                  <input
                    id="price_max" type="text" inputMode="numeric"
                    value={form.price_max}
                    onChange={e => setForm({ ...form, price_max: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder="150 000"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label htmlFor="price_unit" className="block text-[12px] font-medium text-cream mb-1">{t('Unit')}</label>
                  <select
                    id="price_unit"
                    value={form.price_unit}
                    onChange={e => setForm({ ...form, price_unit: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                  >
                    {PRICE_UNITS.map(u => <option key={u} value={u}>{t(UNIT_OPTION[u])}</option>)}
                  </select>
                </div>
              </div>
              <p className="text-[12px] text-text-secondary mt-3">
                {t('Shown as:')}{' '}
                <span className="font-semibold text-terra">
                  {formatPrice({ priceMin: parseFCFA(form.price_min), priceMax: parseFCFA(form.price_max), priceUnit: form.price_unit }) || t('Price on request')}
                </span>
              </p>
            </div>
          )}

          {/* Basic Info */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">{t('Basic Information')}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Full Name')}</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Role / Title')}</label>
                <input
                  type="text"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                  placeholder={t('e.g. Videographer, Fashion influencer')}
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Bio')}</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 resize-none"
                  placeholder={t('Tell people about yourself...')}
                />
              </div>
              <div>
                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">{t('Location')}</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder={t('e.g. Cotonou, Benin')}
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">{t('Website')}</label>
                <input
                  type="url"
                  value={form.website}
                  onChange={e => setForm({ ...form, website: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                  placeholder={t('https://yoursite.com')}
                />
              </div>
            </div>
          </div>

          {/* Skills */}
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
                placeholder={t('Add a skill...')}
              />
              <button type="button" onClick={addSkill} aria-label={t('Add')} className="shrink-0 px-3 py-2 bg-terra text-on-accent rounded-xl">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">{t('Social Links')}</h2>
            <div className="space-y-3">
              {Object.entries(form.social).map(([key, value]) => (
                <div key={key}>
                  <label className="block text-[12px] font-medium text-cream mb-1 capitalize">{key}</label>
                  <input
                    type="url"
                    value={value}
                    onChange={e => setForm({ ...form, social: { ...form.social, [key]: e.target.value } })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder={`https://${key}.com/username`}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Email notifications (shown once the database has the setting) */}
          {'email_notifications' in form && (
            <div id="notifications" className="bg-card rounded-2xl p-6 border border-border shadow-ambient scroll-mt-24">
              <h2 className="text-[14px] font-semibold text-cream mb-1">{t('Notifications')}</h2>
              <label className="flex items-start justify-between gap-4 mt-3 cursor-pointer">
                <span className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-terra mt-0.5 shrink-0" />
                  <span>
                    <span className="block text-[13px] font-medium text-cream">{t('Email me about new messages')}</span>
                    <span className="block text-[12px] text-text-secondary mt-0.5">
                      {t('Only for messages you have not read after 10 minutes, and at most one email per hour.')}
                    </span>
                  </span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={form.email_notifications}
                  onChange={e => setForm({ ...form, email_notifications: e.target.checked })}
                  className="sr-only peer"
                />
                <span
                  aria-hidden="true"
                  className="relative shrink-0 w-10 h-6 rounded-full bg-surface-alt border border-border transition-colors peer-checked:bg-terra peer-checked:border-terra peer-focus-visible:ring-2 peer-focus-visible:ring-terra/30 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-[18px] after:h-[18px] after:rounded-full after:bg-cream after:transition-transform peer-checked:after:translate-x-4"
                />
              </label>
              <p className="text-[11px] text-text-secondary mt-3">{t('Click Save Changes to keep this choice.')}</p>
            </div>
          )}

          {/* Save: stays in reach at the bottom of the screen on phones. */}
          <div className="sticky bottom-0 z-10 -mx-5 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] bg-brand border-t border-border flex flex-wrap items-center gap-x-3 gap-y-1 md:static md:mx-0 md:px-0 md:py-0 md:pb-0 md:border-0 md:bg-transparent">
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-terra text-on-accent text-[13px] font-semibold rounded-full shadow-terra hover:shadow-terra-lg transition-all duration-500 active:scale-[0.98] disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? t('Saving...') : t('Save Changes')}
            </button>
            {saved && <span className="text-[13px] text-terra font-medium">{t('Saved!')}</span>}
            {saveError && <span className="text-[13px] text-red-400 font-medium">{saveError}</span>}
          </div>
        </form>
      </div>
    </div>
  );
}

const EMPTY_SOCIAL = { twitter: '', linkedin: '', github: '', dribbble: '' };
const PROFILE_TYPE_SET = new Set(PROFILE_TYPES);

// Only the fields the user is allowed to edit. Server-owned fields (rating,
// earnings, hires, featured) are never sent from this page, and the database
// ignores them if they are.
function profileToForm(profile) {
  return {
    name: profile.name || '',
    role: profile.role || '',
    bio: profile.bio || '',
    location: profile.location || '',
    website: profile.website || '',
    type: PROFILE_TYPE_SET.has(profile.type) ? profile.type : 'producer',
    price_min: profile.price_min ?? '',
    price_max: profile.price_max ?? '',
    price_unit: profile.price_unit || 'project',
    skills: profile.skills || [],
    social: { ...EMPTY_SOCIAL, ...(profile.social || {}) },
    // Only sent once the email migration has added the column, so saving
    // keeps working on a database that does not have it yet.
    ...('email_notifications' in profile ? { email_notifications: profile.email_notifications !== false } : {}),
  };
}

// Prices are stored as whole FCFA, or null when empty. Clients have none.
function formToUpdate(form) {
  const talent = isTalent(form.type);
  return {
    ...form,
    price_min: talent ? parseFCFA(form.price_min) : null,
    price_max: talent ? parseFCFA(form.price_max) : null,
  };
}
