export function avatarFor(name, url) {
  return url || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'U')}&background=c2703e&color=fff`;
}

export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.max(0, Math.floor(diff / 60000));
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

/** Turn a Supabase/Postgres error into a sentence we can show. */
export function errorText(err, fallback = 'Something went wrong. Please try again.') {
  return err?.message && !/^(JWT|fetch|Failed to fetch)/i.test(err.message) ? err.message : fallback;
}

/**
 * Make free text safe to drop into a PostgREST `.or()` filter: commas,
 * parentheses and wildcards would otherwise change the filter itself.
 */
export function sanitizeSearch(q) {
  return (q || '').replace(/[,()*%\\:"'.]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}
