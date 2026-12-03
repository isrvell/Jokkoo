import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Flag, Users, Image, Briefcase, Store, History, Search, EyeOff, Eye, Trash2, Star, BadgeCheck, Check, X, RotateCcw } from '../components/icons';
import VerifiedBadge from '../components/VerifiedBadge';
import AdminStats from '../components/admin/AdminStats';
import { useAuth } from '../context/AuthContext';
import {
  getReports, getOpenReportCount, resolveReport, reasonLabel,
  adminListProfiles, adminListProjects, adminListJobs, adminListServices,
  updateProfileFlags, setHidden, deleteContent, getAdminLog,
} from '../lib/admin';
import { avatarFor, errorText, timeAgo } from '../lib/format';
import { PROFILE_TYPE_LABEL } from '../lib/profileTypes';
import { useI18n } from '../i18n/I18nContext';

const TABS = [
  { id: 'stats', label: 'Dashboard', icon: BarChart3 },
  { id: 'reports', label: 'Reports', icon: Flag },
  { id: 'profiles', label: 'Profiles', icon: Users },
  { id: 'services', label: 'Services', icon: Store },
  { id: 'projects', label: 'Projects', icon: Image },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'log', label: 'History', icon: History },
];

const TARGET_LABEL = { profile: 'Profile', project: 'Project', job: 'Job', service: 'Service' };
const TARGET_LINK = { profile: id => `/people/${id}`, project: id => `/projects/${id}`, job: id => `/jobs/${id}`, service: id => `/services/${id}` };

// ---------------------------------------------------------------- Small parts

function Pill({ children, tone = 'muted' }) {
  const tones = {
    muted: 'bg-surface text-muted border-border',
    red: 'bg-red-900/20 text-red-400 border-red-900/30',
    sky: 'bg-sky-900/20 text-sky-400 border-sky-900/30',
    gold: 'bg-yellow-900/20 text-yellow-400 border-yellow-900/30',
    green: 'bg-emerald-900/20 text-emerald-400 border-emerald-900/30',
  };
  return <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${tones[tone]}`}>{children}</span>;
}

function ActionButton({ onClick, disabled, icon: Icon, children, tone = 'default' }) {
  const tones = {
    default: 'bg-surface text-cream hover:bg-surface-alt',
    primary: 'bg-terra text-on-accent hover:bg-terra',
    danger: 'bg-red-500/10 text-red-500 hover:bg-red-500/20',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium rounded-full transition-colors disabled:opacity-50 ${tones[tone]}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5" />} {children}
    </button>
  );
}

/** Two-step delete: the first tap asks, the second deletes. */
function DeleteButton({ onConfirm, disabled }) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return <ActionButton icon={Trash2} tone="danger" disabled={disabled} onClick={() => setAsking(true)}>{t('Delete')}</ActionButton>;
  }
  return (
    <span className="inline-flex items-center gap-1.5">
      <ActionButton icon={Trash2} tone="danger" disabled={disabled} onClick={() => { setAsking(false); onConfirm(); }}>
        {t('Delete for good')}
      </ActionButton>
      <ActionButton onClick={() => setAsking(false)}>{t('Cancel')}</ActionButton>
    </span>
  );
}

function Toolbar({ q, setQ, filter, setFilter, filters }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col sm:flex-row gap-2 mb-4">
      {setQ && (
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted" />
          <input
            type="search"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder={t('Search...')}
            className="w-full pl-9 pr-3 py-2 bg-card border border-border rounded-xl text-[13px] text-cream placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-terra/30"
          />
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {filters.map(f => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 text-[12px] font-medium rounded-full transition-colors ${
              filter === f.value ? 'bg-terra text-on-accent' : 'bg-card text-muted hover:text-cream'
            }`}
          >
            {t(f.label)}
          </button>
        ))}
      </div>
    </div>
  );
}

function useDebounced(value, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

/** Loads a list and gives each row's actions a shared busy flag and error line. */
function useAdminList(loader, deps) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(loader, deps);

  const reload = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setRows(await load());
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  }, [load]);

  useEffect(() => { reload(); }, [reload]);

  async function act(key, fn) {
    setBusy(key);
    setError('');
    try {
      await fn();
      setRows(await load());
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(null);
    }
  }

  return { rows, loading, error, busy, act };
}

function ListState({ loading, error, empty, emptyText }) {
  const { t } = useI18n();
  if (error) return <p className="text-[13px] text-red-400 mb-3">{error}</p>;
  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <div className="w-6 h-6 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }
  if (empty) return <div className="text-center py-14 bg-card rounded-2xl text-[13px] text-muted">{t(emptyText)}</div>;
  return null;
}

// ---------------------------------------------------------------- Reports

function ReportsTab({ onCountChange }) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('open');
  const { rows, loading, error, busy, act } = useAdminList(() => getReports({ status: filter }), [filter]);

  useEffect(() => {
    if (filter === 'open' && !loading) onCountChange?.(rows.length);
  }, [filter, loading, rows.length, onCountChange]);

  return (
    <div>
      <Toolbar
        filter={filter}
        setFilter={setFilter}
        filters={[
          { value: 'open', label: 'To review' },
          { value: 'resolved', label: 'Resolved' },
          { value: 'dismissed', label: 'Dismissed' },
          { value: 'all', label: 'All' },
        ]}
      />
      {error && <p className="text-[13px] text-red-400 mb-3">{error}</p>}
      <ListState loading={loading} empty={!rows.length} emptyText={filter === 'open' ? 'No reports to review.' : 'No reports here.'} />
      {!loading && (
        <div className="space-y-3">
          {rows.map(r => {
            const target = r.target;
            const name = target?.name || target?.title;
            const key = `report-${r.id}`;
            const canDelete = target && r.target_type !== 'profile';
            return (
              <div key={r.id} className="bg-card rounded-2xl p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Pill tone="red">{t(reasonLabel(r.reason))}</Pill>
                  <Pill>{t(TARGET_LABEL[r.target_type])}</Pill>
                  {r.status !== 'open' && <Pill tone={r.status === 'resolved' ? 'green' : 'muted'}>{t(r.status === 'resolved' ? 'Resolved' : 'Dismissed')}</Pill>}
                  {target?.hidden && <Pill tone="gold">{t('Hidden')}</Pill>}
                  <span className="text-[11px] text-muted ml-auto">{timeAgo(r.created_at)}</span>
                </div>

                <div className="mt-3">
                  {target ? (
                    <Link to={TARGET_LINK[r.target_type](r.target_id)} target="_blank" rel="noreferrer" className="text-[14px] font-semibold text-cream hover:text-terra">
                      {name || t('Untitled')}
                    </Link>
                  ) : (
                    <span className="text-[14px] text-muted italic">{t('Already deleted')}</span>
                  )}
                  {r.details && <p className="text-[13px] text-muted mt-1.5 whitespace-pre-line">{r.details}</p>}
                  <p className="text-[11px] text-muted mt-2">
                    {t('Reported by {name}', { name: r.reporter?.name || t('Someone') })}
                    {r.admin_note && <> · {t('Note: {note}', { note: r.admin_note })}</>}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {target && r.target_type === 'profile' && (
                    <ActionButton
                      icon={target.hidden ? Eye : EyeOff}
                      disabled={busy === key}
                      onClick={() => act(key, () => updateProfileFlags(r.target_id, { hidden: !target.hidden }))}
                    >
                      {target.hidden ? t('Show profile') : t('Hide profile')}
                    </ActionButton>
                  )}
                  {target && r.target_type !== 'profile' && (
                    <ActionButton
                      icon={target.hidden ? Eye : EyeOff}
                      disabled={busy === key}
                      onClick={() => act(key, () => setHidden(r.target_type, r.target_id, !target.hidden))}
                    >
                      {target.hidden ? t('Show') : t('Hide')}
                    </ActionButton>
                  )}
                  {canDelete && (
                    <DeleteButton disabled={busy === key} onConfirm={() => act(key, () => deleteContent(r.target_type, r.target_id))} />
                  )}
                  {r.status === 'open' ? (
                    <>
                      <ActionButton icon={Check} tone="primary" disabled={busy === key} onClick={() => act(key, () => resolveReport(r.id, 'resolved'))}>
                        {t('Mark resolved')}
                      </ActionButton>
                      <ActionButton icon={X} disabled={busy === key} onClick={() => act(key, () => resolveReport(r.id, 'dismissed'))}>
                        {t('Dismiss')}
                      </ActionButton>
                    </>
                  ) : (
                    <ActionButton icon={RotateCcw} disabled={busy === key} onClick={() => act(key, () => resolveReport(r.id, 'open'))}>
                      {t('Reopen')}
                    </ActionButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Profiles

function ProfilesTab() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('unverified');
  const term = useDebounced(q);
  const { rows, loading, error, busy, act } = useAdminList(() => adminListProfiles({ q: term, filter }), [term, filter]);

  return (
    <div>
      <Toolbar
        q={q}
        setQ={setQ}
        filter={filter}
        setFilter={setFilter}
        filters={[
          { value: 'unverified', label: 'To verify' },
          { value: 'verified', label: 'Verified' },
          { value: 'featured', label: 'Featured' },
          { value: 'hidden', label: 'Hidden' },
          { value: 'all', label: 'All' },
        ]}
      />
      {error && <p className="text-[13px] text-red-400 mb-3">{error}</p>}
      <ListState loading={loading} empty={!rows.length} emptyText="No profiles here." />
      {!loading && (
        <div className="space-y-2">
          {rows.map(p => {
            const key = `profile-${p.id}`;
            return (
              <div key={p.id} className="bg-card rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
                <Link to={`/people/${p.id}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 min-w-0 flex-1 group">
                  <img src={avatarFor(p.name, p.avatar_url)} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[14px] font-semibold text-cream group-hover:text-terra truncate">{p.name || t('Unnamed')}</span>
                      {p.verified && <VerifiedBadge className="w-3.5 h-3.5" />}
                      <Pill>{t(PROFILE_TYPE_LABEL[p.type] || 'Producer')}</Pill>
                      {p.featured && <Pill tone="gold">{t('Featured')}</Pill>}
                      {p.hidden && <Pill tone="red">{t('Hidden')}</Pill>}
                    </div>
                    <p className="text-[12px] text-muted truncate">
                      {[p.role, p.location, p.email].filter(Boolean).join(' · ')}
                    </p>
                    <p className="text-[11px] text-muted">{t('Joined {time}', { time: timeAgo(p.created_at) })}</p>
                  </div>
                </Link>
                <div className="flex flex-wrap gap-1.5 md:justify-end">
                  <ActionButton
                    icon={BadgeCheck}
                    tone={p.verified ? 'default' : 'primary'}
                    disabled={busy === key}
                    onClick={() => act(key, () => updateProfileFlags(p.id, { verified: !p.verified }))}
                  >
                    {p.verified ? t('Remove badge') : t('Verify')}
                  </ActionButton>
                  <ActionButton
                    icon={Star}
                    disabled={busy === key}
                    onClick={() => act(key, () => updateProfileFlags(p.id, { featured: !p.featured }))}
                  >
                    {p.featured ? t('Unfeature') : t('Feature')}
                  </ActionButton>
                  {p.id !== user?.id && (
                    <ActionButton
                      icon={p.hidden ? Eye : EyeOff}
                      tone={p.hidden ? 'default' : 'danger'}
                      disabled={busy === key}
                      onClick={() => act(key, () => updateProfileFlags(p.id, { hidden: !p.hidden }))}
                    >
                      {p.hidden ? t('Show') : t('Hide')}
                    </ActionButton>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Projects and jobs

function ContentTab({ type }) {
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('all');
  const term = useDebounced(q);
  const list = { project: adminListProjects, job: adminListJobs, service: adminListServices }[type];
  const { rows, loading, error, busy, act } = useAdminList(() => list({ q: term, filter }), [type, term, filter]);

  return (
    <div>
      <Toolbar
        q={q}
        setQ={setQ}
        filter={filter}
        setFilter={setFilter}
        filters={[
          { value: 'all', label: 'All' },
          { value: 'hidden', label: 'Hidden' },
        ]}
      />
      {error && <p className="text-[13px] text-red-400 mb-3">{error}</p>}
      <ListState loading={loading} empty={!rows.length} emptyText={{ project: 'No projects here.', job: 'No jobs here.', service: 'No services here.' }[type]} />
      {!loading && (
        <div className="space-y-2">
          {rows.map(row => {
            const key = `${type}-${row.id}`;
            const owner = { project: row.creator, job: row.client, service: row.talent }[type];
            return (
              <div key={row.id} className="bg-card rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Link to={TARGET_LINK[type](row.id)} target="_blank" rel="noreferrer" className="text-[14px] font-semibold text-cream hover:text-terra truncate">
                      {row.title}
                    </Link>
                    {row.hidden && <Pill tone="red">{t('Hidden')}</Pill>}
                    {type === 'service' && row.active === false && <Pill>{t('Paused')}</Pill>}
                    {row.category && <Pill>{t(row.category)}</Pill>}
                  </div>
                  <p className="text-[12px] text-muted">
                    {owner ? (
                      <Link to={`/people/${owner.id}`} target="_blank" rel="noreferrer" className="hover:text-cream">{owner.name || t('Unnamed')}</Link>
                    ) : t('Hidden profile')}
                    {' · '}{timeAgo(row.created_at)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 md:justify-end">
                  <ActionButton
                    icon={row.hidden ? Eye : EyeOff}
                    disabled={busy === key}
                    onClick={() => act(key, () => setHidden(type, row.id, !row.hidden))}
                  >
                    {row.hidden ? t('Show') : t('Hide')}
                  </ActionButton>
                  <DeleteButton disabled={busy === key} onConfirm={() => act(key, () => deleteContent(type, row.id))} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- History

const ACTION_LABEL = {
  update_profile: 'Updated profile',
  hide: 'Hid',
  unhide: 'Showed again',
  delete: 'Deleted',
  report_resolved: 'Resolved report',
  report_dismissed: 'Dismissed report',
  report_open: 'Reopened report',
};

const FLAG_LABEL = {
  verified: ['Verified', 'Badge removed'],
  featured: ['Featured', 'Unfeatured'],
  hidden: ['Hidden', 'Shown'],
};

function describeDetails(details) {
  return Object.entries(details || {})
    .filter(([k]) => FLAG_LABEL[k])
    .map(([k, v]) => FLAG_LABEL[k][v ? 0 : 1]);
}

function LogTab() {
  const { t } = useI18n();
  const { rows, loading, error } = useAdminList(() => getAdminLog(), []);
  return (
    <div>
      <ListState loading={loading} error={error} empty={!rows.length} emptyText="Nothing yet." />
      {!loading && rows.length > 0 && (
        <div className="bg-card rounded-2xl divide-y divide-border">
          {rows.map(a => (
            <div key={a.id} className="px-4 py-3 flex flex-wrap items-center gap-2 text-[13px]">
              <span className="font-medium text-cream">{a.admin?.name || t('Admin')}</span>
              <span className="text-muted">{t(ACTION_LABEL[a.action] || a.action)}</span>
              {a.target_type !== 'report' && TARGET_LINK[a.target_type] && a.action !== 'delete' ? (
                <Link to={TARGET_LINK[a.target_type](a.target_id)} target="_blank" rel="noreferrer" className="text-terra hover:underline">
                  {t(TARGET_LABEL[a.target_type])}
                </Link>
              ) : (
                <span className="text-muted">
                  {a.target_type === 'report' ? `#${a.target_id}` : `${t(TARGET_LABEL[a.target_type] || a.target_type)}${a.details?.title ? ` « ${a.details.title} »` : ''}`}
                </span>
              )}
              {describeDetails(a.details).map(label => <Pill key={label}>{t(label)}</Pill>)}
              <span className="text-[11px] text-muted ml-auto">{timeAgo(a.created_at)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Page

export default function Admin() {
  const { t } = useI18n();
  const [tab, setTab] = useState('stats');
  const [openReports, setOpenReports] = useState(null);

  useEffect(() => {
    getOpenReportCount().then(setOpenReports).catch(() => {});
  }, []);

  return (
    <div className="bg-surface min-h-screen">
      <div className="max-w-[1000px] mx-auto px-4 sm:px-5 lg:px-8 py-8">
        <h1 className="text-[22px] font-bold text-cream">{t('Admin')}</h1>
        <p className="text-[13px] text-muted mt-1">
          {t('See how Jokkoo is doing, verify talents, and hide or delete what breaks the rules. Only admins can see this page.')}
        </p>

        <div className="flex gap-1 mt-6 mb-5 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium rounded-full transition-colors ${
                tab === id ? 'bg-card text-cream' : 'text-muted hover:text-cream'
              }`}
            >
              <Icon className="w-4 h-4" /> {t(label)}
              {id === 'reports' && openReports > 0 && (
                <span className="ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-terra text-on-accent text-[10px] font-bold flex items-center justify-center">
                  {openReports}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === 'stats' && <AdminStats onOpenTab={setTab} />}
        {tab === 'reports' && <ReportsTab onCountChange={setOpenReports} />}
        {tab === 'profiles' && <ProfilesTab />}
        {tab === 'services' && <ContentTab key="service" type="service" />}
        {tab === 'projects' && <ContentTab key="project" type="project" />}
        {tab === 'jobs' && <ContentTab key="job" type="job" />}
        {tab === 'log' && <LogTab />}
      </div>
    </div>
  );
}
