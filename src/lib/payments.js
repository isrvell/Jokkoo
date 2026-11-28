import { supabase } from './supabase';
import { PAYMENTS_ENABLED } from './features';

// Kept for when payments come back (see ./features.js). Nothing calls this
// while PAYMENTS_ENABLED is false.
export async function getTransactions(userId) {
  if (!PAYMENTS_ENABLED) return [];
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
