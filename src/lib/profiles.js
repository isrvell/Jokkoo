import { supabase } from './supabase';
import { avatarFor, sanitizeSearch } from './format';
import { normalizeProject } from './projects';

// Public columns only: email stays out of lists other people can see.
export const PUBLIC_PROFILE_COLUMNS =
  'id, name, role, type, bio, location, website, hourly_rate, avatar_url, skills, social, rating, hires, earnings, featured, created_at';

/** Shape a profile row for FreelancerCard and friends. */
export function normalizeProfile(p) {
  return {
    id: p.id,
    name: p.name || 'Unnamed',
    role: p.role || '',
    avatar: avatarFor(p.name, p.avatar_url),
    rating: Number(p.rating) || 0,
    earnings: p.earnings || '$0',
    hires: p.hires || 0,
    skills: p.skills || [],
    featured: p.featured || false,
    bio: p.bio || '',
    location: p.location || '',
    hourlyRate: p.hourly_rate || '',
  };
}

export async function getProfiles({ role, limit = 50, offset = 0 } = {}) {
  let query = supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (role) {
    query = query.ilike('role', `%${sanitizeSearch(role)}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/** Best-rated people first, for "people to follow" style lists. */
export async function getSuggestedProfiles({ excludeId, limit = 4 } = {}) {
  let query = supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .neq('name', '')
    .order('featured', { ascending: false })
    .order('rating', { ascending: false })
    .order('hires', { ascending: false })
    .limit(limit);
  if (excludeId) query = query.neq('id', excludeId);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalizeProfile);
}

export async function searchProfiles(q, limit = 24) {
  const term = sanitizeSearch(q);
  if (!term) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .or(`name.ilike.%${term}%,role.ilike.%${term}%,bio.ilike.%${term}%,location.ilike.%${term}%,skills.cs.{"${term}"}`)
    .order('rating', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data || []).map(normalizeProfile);
}

export async function getProfile(id) {
  const { data, error } = await supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function getProfileProjects(userId) {
  const { data, error } = await supabase
    .from('projects')
    .select('*, creator:profiles!projects_creator_id_fkey(id, name, role, avatar_url)')
    .eq('creator_id', userId)
    .eq('status', 'published')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(normalizeProject);
}

export async function getReviews(userId, limit = 20) {
  const { data, error } = await supabase
    .from('reviews')
    .select('id, rating, comment, created_at, reviewer:profiles!reviews_reviewer_id_fkey(id, name, avatar_url), contract:contracts(title)')
    .eq('reviewee_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}
