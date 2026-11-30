import { supabase } from './supabase';
import { avatarFor, sanitizeSearch } from './format';
import { deleteImages } from './images';

// Services are fixed-price offers published by producers and influencers
// (see supabase/migrations/20261130100000_services.sql).

export const MAX_SERVICES_PER_TALENT = 20;
export const SERVICE_TITLE_MIN = 8;
export const SERVICE_TITLE_MAX = 90;

const SERVICE_SELECT =
  '*, talent:profiles!services_talent_id_fkey(id, name, role, type, location, avatar_url, rating, hires, verified)';

/** Shape a service row for ServiceCard / ServiceDetail. */
export function normalizeService(s) {
  return {
    ...s,
    priceUnit: s.price_unit || 'project',
    deliveryDays: s.delivery_days ?? null,
    cover: s.cover_url || null,
    talent: {
      id: s.talent?.id || s.talent_id,
      name: s.talent?.name || '',
      role: s.talent?.role || '',
      type: s.talent?.type || 'producer',
      location: s.talent?.location || '',
      avatar: avatarFor(s.talent?.name, s.talent?.avatar_url),
      rating: Number(s.talent?.rating) || 0,
      hires: s.talent?.hires || 0,
      verified: s.talent?.verified || false,
    },
  };
}

/** Public list: active services, newest first. */
export async function getServices({ category, q, maxPrice, limit = 24, offset = 0 } = {}) {
  let query = supabase
    .from('services')
    .select(SERVICE_SELECT)
    .eq('active', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (category) query = query.eq('category', category);
  if (maxPrice) query = query.lte('price', maxPrice);
  const term = sanitizeSearch(q);
  if (term) query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%`);

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(normalizeService);
}

export async function getService(id) {
  const { data, error } = await supabase
    .from('services')
    .select(SERVICE_SELECT)
    .eq('id', id)
    .single();
  if (error) throw error;
  return normalizeService(data);
}

/** All services of one talent. The owner also sees paused ones (RLS). */
export async function getTalentServices(talentId) {
  const { data, error } = await supabase
    .from('services')
    .select(SERVICE_SELECT)
    .eq('talent_id', talentId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(normalizeService);
}

export async function createService(service) {
  const { data, error } = await supabase.from('services').insert(service).select().single();
  if (error) throw error;
  return data;
}

export async function updateService(id, changes) {
  const { data, error } = await supabase.from('services').update(changes).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteService(id) {
  const { data, error } = await supabase.from('services').delete().eq('id', id).select('cover_url');
  if (error) throw error;
  await deleteImages(data?.map(s => s.cover_url).filter(Boolean));
}
