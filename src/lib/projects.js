import { supabase } from './supabase';
import { avatarFor, sanitizeSearch } from './format';
import { deleteImages } from './images';

const PROJECT_SELECT = '*, creator:profiles!projects_creator_id_fkey(id, name, role, avatar_url, rating, hires, type, price_min, price_max, price_unit, verified)';

/** Shape a project row for ProjectCard / ProjectDetail. */
export function normalizeProject(p) {
  return {
    ...p,
    likes: p.likes || 0,
    views: p.views || 0,
    image: p.images?.[0] || '/project-placeholder.svg',
    creator: {
      id: p.creator?.id || p.creator_id,
      name: p.creator?.name || 'Unknown',
      role: p.creator?.role || '',
      avatar: avatarFor(p.creator?.name, p.creator?.avatar_url),
      rating: Number(p.creator?.rating) || 0,
      hires: p.creator?.hires || 0,
      type: p.creator?.type || 'producer',
      priceMin: p.creator?.price_min ?? null,
      priceMax: p.creator?.price_max ?? null,
      priceUnit: p.creator?.price_unit || 'project',
      verified: p.creator?.verified || false,
    },
  };
}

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
    .select(PROJECT_SELECT)
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (category) {
    query = query.eq('category', category);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalizeProject);
}

export async function searchProjects(q, limit = 24) {
  const term = sanitizeSearch(q);
  if (!term) return [];
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('status', 'published')
    .or(`title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%,skills.cs.{"${term}"}`)
    .order('likes', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data || []).map(normalizeProject);
}

export async function getProject(id) {
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('id', id)
    .single();
  if (error) throw error;
  return normalizeProject(data);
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
  const { data, error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .select('images');
  if (error) throw error;
  await deleteImages(data?.flatMap(p => p.images || []));
}

export async function hasLiked(userId, projectId) {
  if (!userId) return false;
  const { count, error } = await supabase
    .from('project_likes')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('project_id', projectId);
  if (error) throw error;
  return (count || 0) > 0;
}

// projects.likes is kept in sync by a database trigger.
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

/** Count a view (the database ignores the creator's own views). */
export async function recordProjectView(projectId) {
  const { error } = await supabase.rpc('increment_project_view', { p_project_id: Number(projectId) });
  if (error) throw error;
}
