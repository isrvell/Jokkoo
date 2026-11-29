-- Jokkoo: first-party analytics for the admin dashboard
-- Safe to run more than once. Run it in the Supabase SQL Editor after
-- 20261128140000_admin_moderation.sql.
--
-- No outside analytics service: every visit is stored in this database.
--
-- 1. `public.site_events` holds page views and share clicks. Each row has an
--    anonymous visitor id (a random id kept in the browser), the page, where
--    the visit came from (WhatsApp, Facebook, Google...) and the kind of
--    device. No IP address, no name, no exact browser.
-- 2. The browser can only add rows, through `track_event()`. Nobody can read
--    the table from the browser, not even admins: admins get totals through
--    `admin_analytics()`, which checks admin rights itself.
-- 3. Rows older than 13 months are deleted automatically.
-- 4. Admins' own visits are left out of the numbers.

-------------------------------------------------------------------------------
-- 1. Events
-------------------------------------------------------------------------------

create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('view', 'share_whatsapp', 'copy_link')),
  visitor_id uuid not null,
  session_id uuid not null,
  user_id uuid references auth.users(id) on delete set null,
  path text not null check (char_length(path) <= 300),
  page_type text not null default 'other',
  target_id text,
  source text not null default 'direct'
    check (source in ('direct', 'whatsapp', 'facebook', 'instagram', 'google', 'tiktok', 'twitter', 'linkedin', 'telegram', 'email', 'other')),
  device text not null default 'mobile' check (device in ('mobile', 'tablet', 'desktop'))
);

create index if not exists site_events_created_idx on public.site_events (created_at desc);
create index if not exists site_events_visitor_idx on public.site_events (visitor_id, created_at desc);
create index if not exists site_events_target_idx on public.site_events (page_type, target_id, created_at desc) where kind = 'view';

alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;

-- Turns a path into a page type and the id of what it shows.
create or replace function public.classify_path(p_path text, out page_type text, out target_id text)
language plpgsql
immutable
as $$
declare
  m text[];
begin
  m := regexp_match(p_path, '^/(people|projects|jobs)/([^/?#]+)');
  if m is not null then
    page_type := case m[1] when 'people' then 'profile' when 'projects' then 'project' else 'job' end;
    target_id := left(m[2], 64);
    return;
  end if;
  page_type := case
    when p_path = '/' then 'home'
    when p_path ~ '^/(people|projects|jobs|search|topics)' then 'browse'
    when p_path ~ '^/(signup|login|verify-email|forgot-password|reset-password)' then 'auth'
    when p_path ~ '^/(dashboard|messages|notifications|contracts)' then 'account'
    else 'other'
  end;
end;
$$;

-------------------------------------------------------------------------------
-- 2. Recording (called by the browser on every page change)
-------------------------------------------------------------------------------

create or replace function public.track_event(
  p_kind text,
  p_visitor uuid,
  p_session uuid,
  p_path text,
  p_source text default 'direct',
  p_device text default 'mobile'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_path text := left(split_part(split_part(coalesce(p_path, '/'), '?', 1), '#', 1), 300);
  v_class record;
begin
  if p_visitor is null or p_session is null then return; end if;
  if p_kind not in ('view', 'share_whatsapp', 'copy_link') then return; end if;
  if v_path not like '/%' or v_path like '/admin%' then return; end if;

  -- Ignore the same page counted twice by one visitor within 10 seconds
  -- (reloads, double taps) so nobody can inflate a profile's views by mashing F5.
  if exists (
    select 1 from site_events
    where visitor_id = p_visitor and path = v_path and kind = p_kind
      and created_at > now() - interval '10 seconds'
  ) then
    return;
  end if;

  select * into v_class from public.classify_path(v_path);

  insert into site_events (kind, visitor_id, session_id, user_id, path, page_type, target_id, source, device)
  values (
    p_kind, p_visitor, p_session, auth.uid(), v_path, v_class.page_type, v_class.target_id,
    case when p_source in ('direct', 'whatsapp', 'facebook', 'instagram', 'google', 'tiktok', 'twitter', 'linkedin', 'telegram', 'email', 'other') then p_source else 'other' end,
    case when p_device in ('mobile', 'tablet', 'desktop') then p_device else 'mobile' end
  );

  -- Housekeeping, about once every thousand visits.
  if random() < 0.001 then
    delete from site_events where created_at < now() - interval '13 months';
  end if;
end;
$$;

revoke all on function public.track_event(text, uuid, uuid, text, text, text) from public;
grant execute on function public.track_event(text, uuid, uuid, text, text, text) to anon, authenticated;

-------------------------------------------------------------------------------
-- 3. Admin numbers
--    Days are counted in Benin time (UTC+1).
-------------------------------------------------------------------------------

create or replace function public.admin_analytics(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_days  integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_tz    text := 'Africa/Porto-Novo';
  v_today date := (now() at time zone 'Africa/Porto-Novo')::date;
  v_from  timestamptz;
  v_since7 timestamptz := now() - interval '7 days';
  v_result jsonb;
begin
  perform public.require_admin();
  v_from := ((v_today - (v_days - 1))::timestamp) at time zone v_tz;

  with
  ev as (
    select e.* from site_events e
    where e.created_at >= least(v_from, v_since7)
      and (e.user_id is null or not exists (select 1 from admins a where a.user_id = e.user_id))
  ),
  ev_period as (select * from ev where created_at >= v_from),
  views as (select * from ev_period where kind = 'view'),
  -- A visit (session) counts once, under the source and device of its first page.
  sessions as (
    select distinct on (session_id) session_id, source, device
    from views order by session_id, created_at
  ),
  days as (
    select generate_series(v_today - (v_days - 1), v_today, interval '1 day')::date as day
  ),
  daily as (
    select d.day,
      (select count(*) from profiles p where (p.created_at at time zone v_tz)::date = d.day) as signups,
      (select count(distinct visitor_id) from views v where (v.created_at at time zone v_tz)::date = d.day) as visitors,
      (select count(*) from views v where (v.created_at at time zone v_tz)::date = d.day) as views
    from days d
  ),
  feed as (
    (select 'signup' as type, p.created_at, p.id::text as id, p.name as title, p.type as detail, p.id::text as actor_id, p.name as actor
       from profiles p order by p.created_at desc limit 15)
    union all
    (select 'job', j.created_at, j.id::text, j.title, j.category, j.client_id::text, public.display_name(j.client_id)
       from jobs j order by j.created_at desc limit 15)
    union all
    (select 'project', pr.created_at, pr.id::text, pr.title, pr.category, pr.creator_id::text, public.display_name(pr.creator_id)
       from projects pr order by pr.created_at desc limit 15)
    union all
    (select 'proposal', po.created_at, po.job_id::text, j.title, null, po.freelancer_id::text, public.display_name(po.freelancer_id)
       from proposals po left join jobs j on j.id = po.job_id order by po.created_at desc limit 15)
    union all
    (select 'contract', c.created_at, c.id::text, c.title, c.status, c.client_id::text, public.display_name(c.client_id)
       from contracts c order by c.created_at desc limit 15)
    union all
    (select 'review', r.created_at, r.reviewee_id::text, public.display_name(r.reviewee_id), r.rating::text, r.reviewer_id::text, public.display_name(r.reviewer_id)
       from reviews r order by r.created_at desc limit 15)
    union all
    (select 'report', rp.created_at, rp.id::text, rp.target_type, rp.reason, rp.reporter_id::text, public.display_name(rp.reporter_id)
       from reports rp order by rp.created_at desc limit 15)
  )
  select jsonb_build_object(
    'days', v_days,
    'generated_at', now(),

    'users', (
      select jsonb_build_object(
        'total', count(*),
        'producers', count(*) filter (where type = 'producer'),
        'influencers', count(*) filter (where type = 'influencer'),
        'clients', count(*) filter (where type = 'client'),
        'new_7d', count(*) filter (where created_at >= v_since7),
        'new_period', count(*) filter (where created_at >= v_from),
        'verified', count(*) filter (where verified),
        'complete', count(*) filter (where
          coalesce(name, '') <> '' and coalesce(avatar_url, '') <> '' and coalesce(bio, '') <> ''
          and (type = 'client' or (coalesce(role, '') <> '' and coalesce(array_length(skills, 1), 0) > 0)))
      ) from profiles
    ),

    'activity', jsonb_build_object(
      'jobs', (select count(*) from jobs where created_at >= v_from),
      'jobs_open', (select count(*) from jobs where status = 'open' and not hidden),
      'projects', (select count(*) from projects where created_at >= v_from),
      'proposals', (select count(*) from proposals where created_at >= v_from),
      'offers', (select count(*) from contracts where created_at >= v_from),
      'contracts_started', (select count(*) from contracts where started_at >= v_from),
      'contracts_completed', (select count(*) from contracts where completed_at >= v_from),
      'contracts_active', (select count(*) from contracts where status = 'active'),
      'messages', (select count(*) from messages where created_at >= v_from),
      'conversations', (select count(*) from conversations where created_at >= v_from),
      'reviews', (select count(*) from reviews where created_at >= v_from),
      'likes', (select count(*) from project_likes where created_at >= v_from)
    ),

    'engagement', jsonb_build_object(
      'active_users_7d', (
        select count(distinct uid) from (
          select user_id as uid from ev where user_id is not null and created_at >= v_since7
          union select sender_id from messages where created_at >= v_since7
          union select id from auth.users where last_sign_in_at >= v_since7
        ) a
        where not exists (select 1 from admins ad where ad.user_id = a.uid)
      ),
      'profile_views', (select count(*) from views where page_type = 'profile'),
      'project_views', (select count(*) from views where page_type = 'project'),
      'job_views', (select count(*) from views where page_type = 'job'),
      'whatsapp_shares', (select count(*) from ev_period where kind = 'share_whatsapp'),
      'link_copies', (select count(*) from ev_period where kind = 'copy_link')
    ),

    'visitors', jsonb_build_object(
      'today', (select count(distinct visitor_id) from views where (created_at at time zone v_tz)::date = v_today),
      'last_7d', (select count(distinct visitor_id) from ev where kind = 'view' and created_at >= v_since7),
      'period', (select count(distinct visitor_id) from views),
      'visits', (select count(*) from sessions),
      'page_views', (select count(*) from views),
      'signed_in_share', (
        select coalesce(round(100.0 * count(distinct visitor_id) filter (where user_id is not null)
          / nullif(count(distinct visitor_id), 0)), 0) from views
      ),
      'sources', (
        select coalesce(jsonb_agg(jsonb_build_object('key', source, 'count', n) order by n desc), '[]'::jsonb)
        from (select source, count(*) as n from sessions group by source) s
      ),
      'devices', (
        select coalesce(jsonb_agg(jsonb_build_object('key', device, 'count', n) order by n desc), '[]'::jsonb)
        from (select device, count(*) as n from sessions group by device) s
      ),
      'top_pages', (
        select coalesce(jsonb_agg(jsonb_build_object('path', path, 'count', n) order by n desc), '[]'::jsonb)
        from (select path, count(*) as n from views group by path order by n desc limit 8) s
      ),
      'top_profiles', (
        select coalesce(jsonb_agg(jsonb_build_object('id', t.target_id, 'name', p.name, 'avatar_url', p.avatar_url, 'count', t.n) order by t.n desc), '[]'::jsonb)
        from (
          select target_id, count(*) as n from views
          where page_type = 'profile' and target_id is not null
          group by target_id order by n desc limit 8
        ) t
        join profiles p on p.id::text = t.target_id
      )
    ),

    'health', jsonb_build_object(
      'open_reports', (select count(*) from reports where status = 'open'),
      'hidden_profiles', (select count(*) from profiles where hidden),
      'hidden_projects', (select count(*) from projects where hidden),
      'hidden_jobs', (select count(*) from jobs where hidden),
      'unverified_talents', (select count(*) from profiles where not verified and type in ('producer', 'influencer')),
      'unread_messages_1d', (select count(*) from messages where not read and created_at < now() - interval '1 day')
    ),

    'daily', (
      select jsonb_agg(jsonb_build_object('day', day, 'signups', signups, 'visitors', visitors, 'views', views) order by day)
      from daily
    ),

    'feed', (
      select coalesce(jsonb_agg(to_jsonb(f) order by f.created_at desc), '[]'::jsonb)
      from (select * from feed order by created_at desc limit 40) f
    )
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.admin_analytics(integer) from public, anon;
grant execute on function public.admin_analytics(integer) to authenticated;
