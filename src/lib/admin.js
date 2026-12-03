import { supabase } from './supabase';
import { sanitizeSearch } from './format';

// Admin moderation. Every write goes through a database function that checks
// admin rights itself (see supabase/migrations/20261128140000_admin_moderation.sql),
// so the admin page is only a remote control: hiding it is not what keeps
// other users out.

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** True when the signed-in user is in public.admins. False on any error. */
export async function checkIsAdmin() {
  const { data, error } = await supabase.rpc('is_admin');
  if (error) return false;
  return data === true;
}

// ---------------------------------------------------------------- Reports

export const REPORT_REASONS = [
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'scam', label: 'Scam or fraud' },
  { value: 'fake', label: 'Fake profile or stolen work' },
  { value: 'inappropriate', label: 'Inappropriate or offensive' },
  { value: 'other', label: 'Something else' },
];

export function reasonLabel(value) {
  return REPORT_REASONS.find(r => r.value === value)?.label || value;
}

/** Any signed-in user: report a profile, project, job or service. */
export function reportContent({ targetType, targetId, reason, details }) {
  return rpc('report_content', {
    p_target_type: targetType,
    p_target_id: String(targetId),
    p_reason: reason,
    p_details: details || '',
  });
}

const REPORT_SELECT = '*, reporter:profiles!reports_reporter_id_fkey(id, name, avatar_url)';

/** Admins: reports, newest first, with the reported item attached as `target`. */
export async function getReports({ status = 'open', limit = 100 } = {}) {
  let query = supabase
    .from('reports')
    .select(REPORT_SELECT)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (status && status !== 'all') query = query.eq('status', status);
  const { data, error } = await query;
  if (error) throw error;
  const reports = data || [];

  const ids = type => [...new Set(reports.filter(r => r.target_type === type).map(r => r.target_id))];
  const [profiles, projects, jobs, services] = await Promise.all([
    fetchByIds('profiles', 'id, name, role, avatar_url, hidden, verified', ids('profile')),
    fetchByIds('projects', 'id, title, hidden, creator_id', ids('project')),
    fetchByIds('jobs', 'id, title, hidden, client_id', ids('job')),
    fetchByIds('services', 'id, title, hidden, talent_id', ids('service')),
  ]);
  const lookup = { profile: profiles, project: projects, job: jobs, service: services };
  return reports.map(r => ({ ...r, target: lookup[r.target_type]?.[r.target_id] || null }));
}

async function fetchByIds(table, columns, ids) {
  if (!ids.length) return {};
  const { data, error } = await supabase.from(table).select(columns).in('id', ids);
  if (error) throw error;
  return Object.fromEntries((data || []).map(row => [String(row.id), row]));
}

export async function getOpenReportCount() {
  const { count, error } = await supabase
    .from('reports')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'open');
  if (error) throw error;
  return count || 0;
}

export function resolveReport(id, status, note) {
  return rpc('admin_resolve_report', { p_report_id: id, p_status: status, p_note: note ?? null });
}

// ---------------------------------------------------------------- Profiles, projects, jobs

/**
 * Admins see hidden rows too. Goes through a database function because
 * browsers cannot read the email column (see 20261203100000_prelaunch_fixes.sql).
 */
export async function adminListProfiles({ q, filter, limit = 100 } = {}) {
  const data = await rpc('admin_list_profiles', {
    p_q: sanitizeSearch(q) || null,
    p_filter: filter || 'all',
    p_limit: limit,
  });
  return data || [];
}

export async function adminListProjects({ q, filter, limit = 100 } = {}) {
  let query = supabase
    .from('projects')
    .select('id, title, category, status, hidden, images, created_at, creator:profiles!projects_creator_id_fkey(id, name)')
    .order('created_at', { ascending: false })
    .limit(limit);
  const term = sanitizeSearch(q);
  if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`);
  if (filter === 'hidden') query = query.eq('hidden', true);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function adminListJobs({ q, filter, limit = 100 } = {}) {
  let query = supabase
    .from('jobs')
    .select('id, title, category, status, hidden, created_at, client:profiles!jobs_client_id_fkey(id, name)')
    .order('created_at', { ascending: false })
    .limit(limit);
  const term = sanitizeSearch(q);
  if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`);
  if (filter === 'hidden') query = query.eq('hidden', true);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function adminListServices({ q, filter, limit = 100 } = {}) {
  let query = supabase
    .from('services')
    .select('id, title, category, active, hidden, created_at, talent:profiles!services_talent_id_fkey(id, name)')
    .order('created_at', { ascending: false })
    .limit(limit);
  const term = sanitizeSearch(q);
  if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`);
  if (filter === 'hidden') query = query.eq('hidden', true);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

/** Pass only the flags to change: `{ verified }`, `{ featured }` or `{ hidden }`. */
export function updateProfileFlags(profileId, { verified, featured, hidden } = {}) {
  return rpc('admin_update_profile', {
    p_profile_id: profileId,
    p_verified: verified ?? null,
    p_featured: featured ?? null,
    p_hidden: hidden ?? null,
  });
}

/** `type`: 'project' | 'job' | 'service'. */
export function setHidden(type, id, hidden) {
  return rpc('admin_set_hidden', { p_target_type: type, p_target_id: Number(id), p_hidden: hidden });
}

/** `type`: 'project' | 'job' | 'service'. Permanent. */
export function deleteContent(type, id) {
  return rpc('admin_delete', { p_target_type: type, p_target_id: Number(id) });
}

export async function getAdminLog(limit = 100) {
  const { data, error } = await supabase
    .from('admin_actions')
    .select('*, admin:profiles!admin_actions_admin_id_fkey(id, name)')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

// ---------------------------------------------------------------- Statistics

/** Admins: every dashboard number in one call (see 20261129100000_admin_analytics.sql). */
export function getAnalytics(days = 30) {
  return rpc('admin_analytics', { p_days: days });
}
