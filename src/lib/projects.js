import { supabase } from './supabase';

export async function createProject(project) {
  const { data, error } = await supabase
    .from('projects')
    .insert(project)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function getProjects({ category, limit = 20, offset = 0 } = {}) {
  let query = supabase
    .from('projects')
    .select('*, creator:profiles(id, name, role, avatar_url)')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getProject(id) {
  const { data, error } = await supabase
    .from('projects')
    .select('*, creator:profiles(id, name, role, avatar_url)')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function getUserProjects(userId) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('creator_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function deleteProject(id) {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

export async function likeProject(userId, projectId) {
  const { error } = await supabase
    .from('project_likes')
    .insert({ user_id: userId, project_id: projectId });
  if (error && error.code !== '23505') throw error;
}

export async function unlikeProject(userId, projectId) {
  const { error } = await supabase
    .from('project_likes')
    .delete()
    .eq('user_id', userId)
    .eq('project_id', projectId);
  if (error) throw error;
}
