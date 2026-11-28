import { supabase } from './supabase';

export async function getConversations(userId) {
  const { data, error } = await supabase
    .from('conversations')
    .select(`
      *,
      participant_1_profile:profiles!conversations_participant_1_fkey(id, name, role, avatar_url),
      participant_2_profile:profiles!conversations_participant_2_fkey(id, name, role, avatar_url)
    `)
    .or(`participant_1.eq.${userId},participant_2.eq.${userId}`)
    .order('last_message_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getMessages(conversationId) {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function sendMessage({ conversationId, senderId, content }) {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      content,
    })
    .select()
    .single();
  if (error) throw error;
  // conversations.last_message_at is bumped by a database trigger
  // (see supabase/migrations/20261128000000_lock_fields_and_realtime_messages.sql).
  return data;
}

export async function createConversation(userId1, userId2) {
  const { data: existing } = await supabase
    .from('conversations')
    .select('*')
    .or(`and(participant_1.eq.${userId1},participant_2.eq.${userId2}),and(participant_1.eq.${userId2},participant_2.eq.${userId1})`)
    .single();

  if (existing) return existing;

  const { data, error } = await supabase
    .from('conversations')
    .insert({ participant_1: userId1, participant_2: userId2 })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function markMessagesRead(conversationId, userId) {
  const { error } = await supabase
    .from('messages')
    .update({ read: true })
    .eq('conversation_id', conversationId)
    .neq('sender_id', userId)
    .eq('read', false);
  if (error) throw error;
}

export async function getUnreadCounts(userId) {
  const { data, error } = await supabase
    .from('messages')
    .select('conversation_id')
    .neq('sender_id', userId)
    .eq('read', false);
  if (error) throw error;
  const counts = {};
  for (const row of data) {
    counts[row.conversation_id] = (counts[row.conversation_id] || 0) + 1;
  }
  return counts;
}

/**
 * Listen for every new message the signed-in user is allowed to see.
 * Row Level Security on `messages` limits the stream to the user's own
 * conversations, so one channel covers both the open chat and the sidebar.
 * Returns a function that stops listening.
 */
export function subscribeToMyMessages(userId, callback) {
  const channel = supabase
    .channel(`messages:user:${userId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages' },
      payload => callback(payload.new)
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}
