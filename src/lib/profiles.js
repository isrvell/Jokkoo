import { supabase } from './supabase';
import { avatarFor, sanitizeSearch } from './format';
import { normalizeProject } from './projects';
import { normalizeType, TALENT_TYPES, PROFILE_TYPES } from './profileTypes';

// Public columns only: email stays out of lists other people can see.
export const PUBLIC_PROFILE_COLUMNS =
  'id, name, role, type, bio, location, website, price_min, price_max, price_unit, avatar_url, skills, social, rating, hires, earnings, featured, verified, created_at';

/** Shape a profile row for FreelancerCard and friends. */
export function normalizeProfile(p) {
  return {
    id: p.id,
    name: p.name || 'Unnamed',
    role: p.role || '',
    avatar: avatarFor(p.name, p.avatar_url),
    rating: Number(p.rating) || 0,
    // Server-owned, kept for when payments come back. Not shown for now.
    earnings: p.earnings || '0 FCFA',
    hires: p.hires || 0,
    skills: p.skills || [],
    featured: p.featured || false,
    verified: p.verified || false,
    bio: p.bio || '',
    location: p.location || '',
    type: normalizeType(p.type),
    priceMin: p.price_min ?? null,
    priceMax: p.price_max ?? null,
    priceUnit: p.price_unit || 'project',
  };
}

/**
 * `type`: 'producer' | 'influencer' | 'client', or 'talent' for producers and
 * influencers together. Leave it out for everyone.
 */
function filterByType(query, type) {
  if (type === 'talent') return query.in('type', TALENT_TYPES);
  if (PROFILE_TYPES.includes(type)) return query.eq('type', type);
  return query;
}

/**
 * Browse people. `q` matches name, role, skills and location; `maxPrice`
 * keeps people whose starting price fits the budget (people with no price
 * are kept: they're open to discussion).
 */
export async function getProfiles({ type, q, maxPrice, limit = 50, offset = 0 } = {}) {
  let query = supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .neq('name', '')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  query = filterByType(query, type);

  const term = sanitizeSearch(q);
  if (term) {
    query = query.or(`name.ilike.%${term}%,role.ilike.%${term}%,bio.ilike.%${term}%,location.ilike.%${term}%,skills.cs.{"${term}"}`);
  }

  if (Number.isFinite(maxPrice) && maxPrice > 0) {
    query = query.or(`price_min.is.null,price_min.lte.${Math.floor(maxPrice)}`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalizeProfile);
}

/** Best-rated people first, for "people to follow" style lists. */
export async function getSuggestedProfiles({ excludeId, type = 'talent', limit = 4 } = {}) {
  let query = supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .neq('name', '')
    .order('featured', { ascending: false })
    .order('rating', { ascending: false })
    .order('hires', { ascending: false })
    .limit(limit);
  if (excludeId) query = query.neq('id', excludeId);
  query = filterByType(query, type);
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalizeProfile);
}

export async function searchProfiles(q, { type, limit = 24 } = {}) {
  const term = sanitizeSearch(q);
  if (!term) return [];
  let query = supabase
    .from('profiles')
    .select(PUBLIC_PROFILE_COLUMNS)
    .or(`name.ilike.%${term}%,role.ilike.%${term}%,bio.ilike.%${term}%,location.ilike.%${term}%,skills.cs.{"${term}"}`)
    .order('rating', { ascending: false })
    .limit(limit);
  query = filterByType(query, type);
  const { data, error } = await query;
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
    .select('*, creator:profiles!projects_creator_id_fkey(id, name, role, avatar_url, verified)')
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
