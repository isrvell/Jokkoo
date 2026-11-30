-- Services: fixed-price offers that producers and influencers publish,
-- e.g. "Je monte votre clip musical, à partir de 30 000 FCFA".
--
-- 1. public.services table, readable by everyone (minus hidden ones and
--    services of hidden profiles), writable only by its owner.
-- 2. Only producers and influencers can publish a service.
-- 3. Protected columns (owner, hidden, created_at) cannot be changed by users.
-- 4. The cover image must be a file the owner uploaded to the media bucket
--    (reuses public.is_own_media_url from 20261129120000_image_uploads.sql).
-- 5. Reports, hide and delete from the admin page also work on services.
--
-- Safe to run more than once.

-------------------------------------------------------------------------------
-- 1. Table
-------------------------------------------------------------------------------

create table if not exists public.services (
  id bigint generated always as identity primary key,
  talent_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 8 and 90),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null check (char_length(category) <= 60),
  price integer not null check (price between 500 and 50000000),
  price_unit text not null default 'project'
    check (price_unit in ('project', 'hour', 'day', 'post', 'month')),
  delivery_days integer check (delivery_days is null or delivery_days between 1 and 90),
  cover_url text,
  active boolean not null default true,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists services_browse_idx
  on public.services (category, created_at desc) where active and not hidden;
create index if not exists services_talent_idx on public.services (talent_id, created_at desc);

alter table public.services enable row level security;

drop policy if exists "Services are viewable by everyone" on public.services;
create policy "Services are viewable by everyone" on public.services
  for select using (
    (active and not hidden and not public.is_profile_hidden(talent_id))
    or auth.uid() = talent_id
    or public.is_admin()
  );

drop policy if exists "Talents can create services" on public.services;
create policy "Talents can create services" on public.services
  for insert with check (
    auth.uid() = talent_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.type in ('producer', 'influencer')
    )
  );

drop policy if exists "Talents can update own services" on public.services;
create policy "Talents can update own services" on public.services
  for update using (auth.uid() = talent_id) with check (auth.uid() = talent_id);

drop policy if exists "Talents can delete own services" on public.services;
create policy "Talents can delete own services" on public.services
  for delete using (auth.uid() = talent_id);

-------------------------------------------------------------------------------
-- 2. Protected columns and cover check
-------------------------------------------------------------------------------

create or replace function public.protect_service_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.hidden     := false;
    new.created_at := now();
  else
    new.id         := old.id;
    new.talent_id  := old.talent_id;
    new.hidden     := old.hidden;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  new.title := trim(new.title);

  if new.cover_url is not null
     and (tg_op = 'INSERT' or new.cover_url is distinct from old.cover_url)
     and not public.is_own_media_url(new.cover_url, new.talent_id) then
    raise exception 'The cover image must be uploaded by the service owner' using errcode = '22023';
  end if;

  if tg_op = 'INSERT' and (
    select count(*) from public.services where talent_id = new.talent_id
  ) >= 20 then
    raise exception 'You can publish at most 20 services' using errcode = '22023';
  end if;

  return new;
end;
$$;

drop trigger if exists services_protect_columns on public.services;
create trigger services_protect_columns
  before insert or update on public.services
  for each row execute function public.protect_service_columns();

-------------------------------------------------------------------------------
-- 3. Moderation: reports, hide, delete
-------------------------------------------------------------------------------

alter table public.reports drop constraint if exists reports_target_type_check;
alter table public.reports add constraint reports_target_type_check
  check (target_type in ('profile', 'project', 'job', 'service'));

create or replace function public.report_content(
  p_target_type text,
  p_target_id text,
  p_reason text,
  p_details text default ''
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_owner uuid;
  v_id bigint;
begin
  if p_target_type = 'profile' then
    select id into v_owner from public.profiles where id::text = p_target_id;
  elsif p_target_type = 'project' then
    select creator_id into v_owner from public.projects where id::text = p_target_id;
  elsif p_target_type = 'job' then
    select client_id into v_owner from public.jobs where id::text = p_target_id;
  elsif p_target_type = 'service' then
    select talent_id into v_owner from public.services where id::text = p_target_id;
  else
    raise exception 'You can only report a profile, a project, a job or a service' using errcode = '22023';
  end if;

  if v_owner is null then
    raise exception 'This no longer exists' using errcode = '22023';
  end if;
  if v_owner = v_me then
    raise exception 'You cannot report your own content' using errcode = '22023';
  end if;
  if p_reason not in ('spam', 'scam', 'fake', 'inappropriate', 'other') then
    raise exception 'Choose a reason' using errcode = '22023';
  end if;
  if (select count(*) from public.reports
       where reporter_id = v_me and created_at > now() - interval '1 day') >= 20 then
    raise exception 'You have sent a lot of reports today. Please try again tomorrow.' using errcode = '22023';
  end if;

  insert into public.reports (reporter_id, target_type, target_id, reason, details)
  values (v_me, p_target_type, p_target_id, p_reason, left(coalesce(trim(p_details), ''), 1000))
  on conflict (reporter_id, target_type, target_id) where status = 'open'
  do update set reason = excluded.reason, details = excluded.details, created_at = now()
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.report_content(text, text, text, text) from public, anon;
grant execute on function public.report_content(text, text, text, text) to authenticated;

create or replace function public.admin_set_hidden(
  p_target_type text,
  p_target_id bigint,
  p_hidden boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := public.require_admin();
begin
  if p_target_type = 'project' then
    update public.projects set hidden = p_hidden where id = p_target_id;
  elsif p_target_type = 'job' then
    update public.jobs set hidden = p_hidden where id = p_target_id;
  elsif p_target_type = 'service' then
    update public.services set hidden = p_hidden where id = p_target_id;
  else
    raise exception 'Use admin_update_profile for profiles' using errcode = '22023';
  end if;
  if not found then
    raise exception 'Not found' using errcode = '22023';
  end if;

  perform public.log_admin_action(v_admin, case when p_hidden then 'hide' else 'unhide' end,
    p_target_type, p_target_id::text, '{}'::jsonb);
end;
$$;

revoke all on function public.admin_set_hidden(text, bigint, boolean) from public, anon;
grant execute on function public.admin_set_hidden(text, bigint, boolean) to authenticated;

create or replace function public.admin_delete(
  p_target_type text,
  p_target_id bigint
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := public.require_admin();
  v_title text;
begin
  if p_target_type = 'project' then
    delete from public.projects where id = p_target_id returning title into v_title;
  elsif p_target_type = 'job' then
    delete from public.jobs where id = p_target_id returning title into v_title;
  elsif p_target_type = 'service' then
    delete from public.services where id = p_target_id returning title into v_title;
  else
    raise exception 'Only projects, jobs and services can be deleted here' using errcode = '22023';
  end if;
  if v_title is null then
    raise exception 'Not found' using errcode = '22023';
  end if;

  update public.reports
     set status = 'resolved', resolved_by = v_admin, resolved_at = now(),
         admin_note = case when admin_note = '' then 'Deleted' else admin_note end
   where target_type = p_target_type and target_id = p_target_id::text and status = 'open';

  perform public.log_admin_action(v_admin, 'delete', p_target_type, p_target_id::text,
    jsonb_build_object('title', v_title));
end;
$$;

revoke all on function public.admin_delete(text, bigint) from public, anon;
grant execute on function public.admin_delete(text, bigint) to authenticated;
