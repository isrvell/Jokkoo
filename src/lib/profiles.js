import { supabase } from './supabase';

export async function getProfiles({ role, limit = 50, offset = 0 } = {}) {
  let query = supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (role) {
    query = query.ilike('role', `%${role}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getProfile(id) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function getProfileProjects(userId) {
  const { data, error } = await supabase
    .from('projects')
    .select('*, creator:profiles(id, name, role, avatar_url)')
    .eq('creator_id', userId)
    .eq('status', 'published')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
