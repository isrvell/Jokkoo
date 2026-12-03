-- Pre-launch fixes, found while checking the live database on 2026-12-03.
--
-- 1. Users could give themselves the "verified" badge and un-hide a profile an
--    admin had hidden. The admin migration locked those two columns, but an
--    older copy of protect_profile_columns (from the Benin migration, re-run
--    later) replaced it in the live database. Lock them again.
-- 2. Every profile's email address could be read by anyone with the public
--    key (the app never shows it, but the API returned it). Browsers can now
--    read every profile column except email. Admins get emails through
--    admin_list_profiles(). NOTE: a column added to profiles later must be
--    granted with `grant select (new_column) on public.profiles to anon, authenticated;`.
-- 3. Service pages (/services/:id) are counted as their own page type in the
--    admin statistics instead of "other".
-- 4. Pin search_path on the functions the Supabase security advisor flags.
--
-- Safe to run more than once.

-------------------------------------------------------------------------------
-- 1. Profile columns users cannot change themselves
-------------------------------------------------------------------------------

create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Old app versions still send 'freelancer' or 'both'.
  if new.type in ('freelancer', 'both') then
    new.type := 'producer';
  end if;

  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.rating     := 0.0;
    new.hires      := 0;
    new.earnings   := '0 FCFA';
    new.featured   := false;
    new.verified   := false;
    new.hidden     := false;
    new.created_at := now();
  else
    new.id         := old.id;
    new.email      := old.email;
    new.rating     := old.rating;
    new.hires      := old.hires;
    new.earnings   := old.earnings;
    new.featured   := old.featured;
    new.verified   := old.verified;
    new.hidden     := old.hidden;
    new.created_at := old.created_at;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_protect_columns on public.profiles;
create trigger profiles_protect_columns
  before insert or update on public.profiles
  for each row execute function public.protect_profile_columns();

-------------------------------------------------------------------------------
-- 2. Keep email addresses private
-------------------------------------------------------------------------------

revoke select on public.profiles from anon, authenticated;
grant select (
  id, name, role, type, bio, location, website, hourly_rate, avatar_url, skills,
  social, rating, hires, earnings, featured, created_at, updated_at,
  email_notifications, verified, hidden, price_min, price_max, price_unit
) on public.profiles to anon, authenticated;

-- Admin page: profiles with their email, hidden ones included.
create or replace function public.admin_list_profiles(
  p_q text default null,
  p_filter text default 'all',
  p_limit integer default 100
)
returns table (
  id uuid, name text, email text, role text, type text, avatar_url text,
  location text, verified boolean, featured boolean, hidden boolean, created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_q text := nullif(trim(coalesce(p_q, '')), '');
begin
  perform public.require_admin();
  return query
  select p.id, p.name, p.email, p.role, p.type, p.avatar_url,
         p.location, p.verified, p.featured, p.hidden, p.created_at
    from public.profiles p
   where (v_q is null
          or p.name ilike '%' || v_q || '%'
          or p.email ilike '%' || v_q || '%'
          or p.role ilike '%' || v_q || '%'
          or p.location ilike '%' || v_q || '%')
     and case coalesce(p_filter, 'all')
           when 'unverified' then not p.verified and p.type in ('producer', 'influencer')
           when 'verified' then p.verified
           when 'featured' then p.featured
           when 'hidden' then p.hidden
           else true
         end
   order by p.created_at desc
   limit least(greatest(coalesce(p_limit, 100), 1), 500);
end;
$$;

revoke all on function public.admin_list_profiles(text, text, integer) from public, anon;
grant execute on function public.admin_list_profiles(text, text, integer) to authenticated;

-------------------------------------------------------------------------------
-- 3. Statistics: service pages
-------------------------------------------------------------------------------

create or replace function public.classify_path(p_path text, out page_type text, out target_id text)
language plpgsql
immutable
set search_path = public
as $$
declare
  m text[];
begin
  m := regexp_match(p_path, '^/(people|projects|jobs|services)/([^/?#]+)');
  if m is not null and m[2] <> 'new' then
    page_type := case m[1]
      when 'people' then 'profile'
      when 'projects' then 'project'
      when 'services' then 'service'
      else 'job'
    end;
    target_id := left(m[2], 64);
    return;
  end if;
  page_type := case
    when p_path = '/' then 'home'
    when p_path ~ '^/(people|projects|jobs|services|search|topics)' then 'browse'
    when p_path ~ '^/(signup|login|verify-email|forgot-password|reset-password)' then 'auth'
    when p_path ~ '^/(dashboard|messages|notifications|contracts)' then 'account'
    else 'other'
  end;
end;
$$;

-------------------------------------------------------------------------------
-- 4. Fixed search_path (security advisor)
-------------------------------------------------------------------------------

alter function public.update_updated_at() set search_path = public;
alter function public.protect_message_columns() set search_path = public;
alter function public.protect_project_columns() set search_path = public;
alter function public.protect_notification_columns() set search_path = public;
alter function public.protect_job_columns() set search_path = public;
alter function public.require_user() set search_path = public;
