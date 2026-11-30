import { translate, translatePlural, locale } from '../i18n/translate';

/**
 * Profile picture, or a built-in initials picture when there is none. The
 * fallback is an inline SVG, so it costs no extra download on slow mobile
 * connections (it used to be a request to an external avatar service).
 */
export function avatarFor(name, url) {
  if (url) return url;
  const initials = (name || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0] || '')
    .join('')
    .toUpperCase()
    .replace(/[<>&"']/g, '') || 'U';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#1f1d1e"/><text x="32" y="32" dy=".35em" text-anchor="middle" font-family="system-ui,sans-serif" font-size="26" font-weight="700" fill="#fff">${initials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.max(0, Math.floor(diff / 60000));
  if (mins < 1) return translate('just now');
  if (mins < 60) return translate('{n}m ago', { n: mins });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return translate('{n}h ago', { n: hours });
  const days = Math.floor(hours / 24);
  if (days < 30) return translate('{n}d ago', { n: days });
  return new Date(dateStr).toLocaleDateString(locale());
}

/** Turn a Supabase/Postgres error into a sentence we can show, in the current language. */
export function errorText(err, fallback = 'Something went wrong. Please try again.') {
  const message = err?.message && !/^(JWT|fetch|Failed to fetch)/i.test(err.message) ? err.message : fallback;
  return translate(message);
}

/**
 * Make free text safe to drop into a PostgREST `.or()` filter: commas,
 * parentheses and wildcards would otherwise change the filter itself.
 */
export function sanitizeSearch(q) {
  return (q || '').replace(/[,()*%\\:"'.]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}

// ---------------------------------------------------------------- Money (FCFA)
//
// Jokkoo shows prices in FCFA (XOF) as an indication only: nothing is paid
// through the platform for now. Amounts are whole francs.

/** 150000 -> "150 000 FCFA" */
export function formatFCFA(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '';
  // fr-FR groups with a narrow no-break space; a plain space reads the same
  // in both languages and never wraps oddly in inputs.
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(n)).replace(/\s/g, ' ')} FCFA`;
}

/** Parse what someone typed ("150 000", "150.000", "150000 FCFA") into a whole number, or null. */
export function parseFCFA(text) {
  if (text === null || text === undefined) return null;
  const digits = String(text).replace(/[^\d]/g, '');
  if (!digits) return null;
  const n = Number(digits);
  return Number.isSafeInteger(n) && n <= 2_000_000_000 ? n : null;
}

/**
 * Free-text amounts (job budgets, proposal prices, contract amounts) are
 * stored as typed. When the text is just a number, show it as FCFA.
 */
export function displayAmount(text) {
  const value = (text || '').trim();
  if (!value) return '';
  if (/^[\d\s.,  ]+$/.test(value)) {
    const n = parseFCFA(value);
    return n === null ? value : formatFCFA(n);
  }
  return value;
}

export const PRICE_UNITS = ['project', 'hour', 'day', 'post', 'month'];

const UNIT_LABEL = {
  project: '/ project',
  hour: '/ hour',
  day: '/ day',
  post: '/ post',
  month: '/ month',
};

/**
 * A profile's price as one short line, or '' when none is set.
 *   min only   -> "From 50 000 FCFA / project"
 *   min = max  -> "50 000 FCFA / project"
 *   min..max   -> "50 000 - 150 000 FCFA / day"
 *   max only   -> "Up to 150 000 FCFA / post"
 */
export function formatPrice({ priceMin, priceMax, priceUnit } = {}) {
  const min = priceMin ?? null;
  const max = priceMax ?? null;
  if (min === null && max === null) return '';
  const unit = translate(UNIT_LABEL[priceUnit] || UNIT_LABEL.project);
  const num = n => new Intl.NumberFormat('fr-FR').format(n).replace(/\s/g, ' ');
  if (min !== null && max !== null) {
    if (min === max) return `${formatFCFA(min)} ${unit}`;
    return `${num(min)} – ${num(max)} FCFA ${unit}`;
  }
  if (min !== null) return translate('From {amount} {unit}', { amount: formatFCFA(min), unit });
  return translate('Up to {amount} {unit}', { amount: formatFCFA(max), unit });
}

export { translatePlural };

/** "/ projet", "/ post"... for a price unit. */
export function unitLabel(priceUnit) {
  return translate(UNIT_LABEL[priceUnit] || UNIT_LABEL.project);
}
