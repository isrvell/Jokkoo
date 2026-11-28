import { supabase } from './supabase';
import { translate } from '../i18n/translate';
import { PAYMENTS_ENABLED } from './features';

export async function getNotifications(userId) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  // Payments are off: hide any leftover payment notifications.
  return PAYMENTS_ENABLED ? data : (data || []).filter(n => n.type !== 'payment');
}

export async function markNotificationRead(id) {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', id);
  if (error) throw error;
}

export async function markAllNotificationsRead(userId) {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);
  if (error) throw error;
}

export async function getUnreadCount(userId) {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('read', false);
  if (error) throw error;
  return count || 0;
}

/**
 * Call back with each new notification for this user (created by database
 * triggers). Returns a function that stops listening.
 */
let channelSeq = 0;

export function subscribeToNotifications(userId, callback) {
  // Each listener needs its own channel name: supabase.channel() hands back
  // the existing channel for a name already in use, and adding a listener to
  // it after subscribe() throws. The navbar and the Notifications page both
  // listen at once, so a shared name blanked the Notifications page.
  const channel = supabase
    .channel(`notifications:${userId}:${++channelSeq}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
      payload => callback(payload.new)
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

// Notification titles are written in English by the database. Show them in
// the reader's language by matching the known patterns (see the notify()
// calls in supabase/migrations/). Anything unknown is shown as stored.
const TITLE_PATTERNS = [
  [/^New message from (.+)$/, 'New message from {name}'],
  [/^(.+) liked your project$/, '{name} liked your project'],
  [/^(.+) started following you$/, '{name} started following you'],
  [/^(.+) sent a proposal$/, '{name} sent a proposal'],
  [/^Your proposal was not selected$/, 'Your proposal was not selected'],
  [/^(.+) wants to hire you$/, '{name} wants to hire you'],
  [/^(.+) hired you$/, '{name} hired you'],
  [/^(.+) accepted your offer$/, '{name} accepted your offer'],
  [/^(.+) declined your offer$/, '{name} declined your offer'],
  [/^(.+) marked the contract complete$/, '{name} marked the mission complete'],
  [/^(.+) cancelled the contract$/, '{name} cancelled the mission'],
  [/^(.+) left you a (\d)-star review$/, '{name} left you a {n}-star review'],
];

export function localizeNotification(n) {
  let title = n.title || '';
  for (const [re, key] of TITLE_PATTERNS) {
    const m = title.match(re);
    if (m) {
      title = translate(key, { name: m[1], n: m[2] });
      break;
    }
  }
  const message = (n.message || '').replace(/ · Leave a review$/, ` · ${translate('Leave a review')}`);
  return { ...n, title, message };
}
