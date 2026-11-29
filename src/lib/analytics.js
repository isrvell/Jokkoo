import { supabase } from './supabase';

// First-party analytics: page views and share clicks go to our own Supabase
// database (see supabase/migrations/20261129100000_admin_analytics.sql).
// No outside service, no cookies, no IP address. Each browser gets a random
// visitor id; if the person chose "Necessary only" in the cookie banner, that
// id is forgotten when the tab closes, so they are never followed across visits.
//
// Every call is fire-and-forget: tracking must never slow down or break a page.

const VISITOR_KEY = 'jk_vid';
const SESSION_KEY = 'jk_sid';
const SOURCE_KEY = 'jk_src';

function randomId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  // Older phones: build a v4 UUID by hand.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function storage(kind) {
  try {
    const s = kind === 'local' ? window.localStorage : window.sessionStorage;
    const probe = '__jk';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

const memory = {};
function remember(store, key, make) {
  const existing = store ? store.getItem(key) : memory[key];
  if (existing) return existing;
  const value = make();
  if (store) store.setItem(key, value);
  else memory[key] = value;
  return value;
}

function visitorId() {
  let consent = null;
  try { consent = localStorage.getItem('cookieConsent'); } catch { /* private mode */ }
  // "Necessary only": keep the id for this tab only.
  const store = consent === 'dismissed' ? storage('session') : storage('local');
  if (consent === 'dismissed') {
    try { localStorage.removeItem(VISITOR_KEY); } catch { /* ignore */ }
  }
  return remember(store, VISITOR_KEY, randomId);
}

function sessionId() {
  return remember(storage('session'), SESSION_KEY, randomId);
}

const SOURCES = [
  ['whatsapp', /whatsapp|wa\.me/],
  ['facebook', /facebook|fb\.|fbclid|messenger/],
  ['instagram', /instagram/],
  ['google', /google\./],
  ['tiktok', /tiktok/],
  ['twitter', /twitter|t\.co$|x\.com/],
  ['linkedin', /linkedin|lnkd\.in/],
  ['telegram', /telegram|t\.me/],
  ['email', /mail|newsletter/],
];

/** Where this visit came from, worked out once per visit. */
function visitSource() {
  return remember(storage('session'), SOURCE_KEY, () => {
    const params = new URLSearchParams(window.location.search);
    const hint = (params.get('utm_source') || params.get('ref') || '').toLowerCase();
    if (params.has('fbclid')) return 'facebook';
    let host = '';
    try {
      host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : '';
    } catch { /* bad referrer */ }
    if (host === window.location.hostname) host = '';
    const text = hint || host;
    if (!text) {
      // WhatsApp and many apps open links with no referrer: the in-app browser
      // sometimes says so in its user agent.
      const ua = navigator.userAgent || '';
      if (/FBAN|FBAV|FB_IAB/.test(ua)) return 'facebook';
      if (/Instagram/.test(ua)) return 'instagram';
      if (/WhatsApp/i.test(ua)) return 'whatsapp';
      return 'direct';
    }
    const match = SOURCES.find(([, re]) => re.test(text));
    return match ? match[0] : 'other';
  });
}

function deviceType() {
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
  if (/Mobi|Android|iPhone|iPod|Opera Mini|IEMobile/i.test(ua)) return 'mobile';
  return 'desktop';
}

function isBot() {
  const ua = navigator.userAgent || '';
  return navigator.webdriver || /bot|crawler|spider|crawling|preview|headless|lighthouse/i.test(ua);
}

function send(kind, path) {
  if (typeof window === 'undefined' || isBot()) return;
  if (!import.meta.env.VITE_SUPABASE_URL) return;
  try {
    const args = {
      p_kind: kind,
      p_visitor: visitorId(),
      p_session: sessionId(),
      p_path: path || window.location.pathname,
      p_source: visitSource(),
      p_device: deviceType(),
    };
    supabase.rpc('track_event', args).then(() => {}, () => {});
  } catch {
    // Never let analytics break the site.
  }
}

/** Record a page view. Called on every route change. */
export function trackPageView(path) {
  if (path.startsWith('/admin')) return;
  // Wait until the page has had a chance to draw first.
  const run = () => send('view', path);
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 });
  else setTimeout(run, 1000);
}

/** Record a share click. `kind`: 'share_whatsapp' | 'copy_link'. */
export function trackShare(kind, path) {
  send(kind, path);
}
