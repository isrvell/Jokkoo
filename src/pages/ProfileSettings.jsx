import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Save, ArrowLeft, Plus, X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProfileSettings() {
  const navigate = useNavigate();
  const { profile, profileLoading, profileError, refreshProfile, updateProfile } = useAuth();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  // null until the real profile has been loaded into the form. The form is not
  // rendered (and cannot be saved) before that, so a save after a page refresh
  // can never overwrite the profile with empty values.
  const [form, setForm] = useState(null);
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (profile && form === null) {
      setForm(profileToForm(profile));
    }
  }, [profile, form]);

  async function handleSave(e) {
    e.preventDefault();
    if (!form || !profile) return;
    setSaving(true);
    setSaveError('');
    try {
      const updated = await updateProfile(form);
      if (updated) setForm(profileToForm(updated));
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
      setSaveError('Could not save your changes. Please try again.');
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
          <p className="text-[13px] text-text-secondary">We couldn't load your profile.</p>
          <button type="button" onClick={refreshProfile} className="px-4 py-2 bg-terra text-cream text-[13px] font-semibold rounded-full">
            Try again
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
          <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl hover:bg-surface-alt transition-colors">
            <ArrowLeft className="w-4 h-4 text-cream" />
          </button>
          <div>
            <h1 className="text-[20px] font-bold text-cream">Profile Settings</h1>
            <p className="text-[13px] text-text-secondary">Manage your profile information</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Avatar */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">Photo</h2>
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 bg-terra/[0.08] border border-terra/10 rounded-full flex items-center justify-center">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="w-20 h-20 rounded-full object-cover" />
                  ) : (
                    <span className="text-[28px] font-bold text-terra">
                      {form.name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  )}
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-terra rounded-full flex items-center justify-center cursor-pointer">
                  <Camera className="w-3.5 h-3.5 text-cream" />
                </div>
              </div>
              <div>
                <p className="text-[13px] font-medium text-cream">Upload a photo</p>
                <p className="text-[11px] text-text-secondary mt-0.5">JPG, PNG. Max 2MB.</p>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">Role / Title</label>
                <input
                  type="text"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                  placeholder="e.g. Product Designer"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">Bio</label>
                <textarea
                  value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })}
                  rows={3}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30 resize-none"
                  placeholder="Tell clients about yourself..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder="City, Country"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-cream mb-1">Hourly Rate</label>
                  <input
                    type="text"
                    value={form.hourly_rate}
                    onChange={e => setForm({ ...form, hourly_rate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                    placeholder="$75/hr"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-cream mb-1">Website</label>
                <input
                  type="url"
                  value={form.website}
                  onChange={e => setForm({ ...form, website: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                  placeholder="https://yoursite.com"
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">Skills</h2>
            <div className="flex flex-wrap gap-2 mb-3">
              {form.skills.map(skill => (
                <span key={skill} className="flex items-center gap-1 px-3 py-1.5 bg-terra/[0.08] text-terra text-[12px] font-medium rounded-full border border-terra/10">
                  {skill}
                  <button type="button" onClick={() => removeSkill(skill)}>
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
                className="flex-1 px-3.5 py-2 bg-surface-alt border border-border rounded-xl text-cream text-[13px] placeholder:text-text-secondary/50 focus:outline-none focus:ring-2 focus:ring-terra/30 focus:border-terra/30"
                placeholder="Add a skill..."
              />
              <button type="button" onClick={addSkill} className="px-3 py-2 bg-terra text-cream rounded-xl">
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Social Links */}
          <div className="bg-card rounded-2xl p-6 border border-border shadow-ambient">
            <h2 className="text-[14px] font-semibold text-cream mb-4">Social Links</h2>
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

          {/* Save */}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-terra text-cream text-[13px] font-semibold rounded-full shadow-terra hover:shadow-terra-lg transition-all duration-500 active:scale-[0.98] disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            {saved && <span className="text-[13px] text-terra font-medium">Saved!</span>}
            {saveError && <span className="text-[13px] text-red-400 font-medium">{saveError}</span>}
          </div>
        </form>
      </div>
    </div>
  );
}

const EMPTY_SOCIAL = { twitter: '', linkedin: '', github: '', dribbble: '' };

// Only the fields the user is allowed to edit. Server-owned fields (rating,
// earnings, hires, featured) are never sent from this page.
function profileToForm(profile) {
  return {
    name: profile.name || '',
    role: profile.role || '',
    bio: profile.bio || '',
    location: profile.location || '',
    website: profile.website || '',
    hourly_rate: profile.hourly_rate || '',
    skills: profile.skills || [],
    social: { ...EMPTY_SOCIAL, ...(profile.social || {}) },
  };
}
