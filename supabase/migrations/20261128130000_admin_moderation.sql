-- Jokkoo: admin moderation (verify, feature, hide, delete, reports)
-- Safe to run more than once. Run it in the Supabase SQL Editor after
-- 20261128120000_benin_connect_no_payments.sql.
--
-- 1. Admins live in their own table, `public.admins`. Nobody can add
--    themselves from the browser: you add admins from the SQL Editor
--    (see the end of this file).
-- 2. Profiles get `verified` and `hidden`, projects and jobs get `hidden`.
--    Like `featured`, they are server-owned: the browser cannot change them,
--    only the admin functions below can.
-- 3. Hidden profiles, projects and jobs disappear for everyone except their
--    owner and admins. Projects and jobs of a hidden profile disappear too.
-- 4. Users can report a profile, a project or a job. Reports are visible to
--    the person who sent them and to admins.
-- 5. Every admin action is written to `public.admin_actions`.
--
-- Admin rights are checked inside the database (RLS and SECURITY DEFINER
-- functions), so hiding the admin page in the app is not what protects it.

-------------------------------------------------------------------------------
-- 1. Admins
-------------------------------------------------------------------------------

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

alter table public.admins enable row level security;

-- You can see whether you are an admin, nothing more. There is no insert,
-- update or delete policy: admins are managed from the SQL Editor only.
drop policy if exists "Users can see own admin row" on public.admins;
create policy "Users can see own admin row" on public.admins
  for select using (auth.uid() = user_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
     and exists (select 1 from public.admins where user_id = auth.uid());
$$;

grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.require_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;

revoke all on function public.require_admin() from public, anon, authenticated;

-------------------------------------------------------------------------------
-- 2. Server-owned moderation columns
-------------------------------------------------------------------------------

alter table public.profiles add column if not exists verified boolean not null default false;
alter table public.profiles add column if not exists hidden boolean not null default false;
alter table public.projects add column if not exists hidden boolean not null default false;
alter table public.jobs     add column if not exists hidden boolean not null default false;

create index if not exists profiles_hidden_idx on public.profiles (hidden) where hidden;
create index if not exists projects_hidden_idx on public.projects (hidden) where hidden;
create index if not exists jobs_hidden_idx     on public.jobs (hidden) where hidden;

-- Same as the previous version, plus `verified` and `hidden`.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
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
  for each row execute procedure public.protect_profile_columns();

-- Same as before, plus `hidden`.
create or replace function public.protect_project_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.likes      := 0;
    new.views      := 0;
    new.hidden     := false;
    new.created_at := now();
  else
    new.id         := old.id;
    new.creator_id := old.creator_id;
    new.likes      := old.likes;
    new.views      := old.views;
    new.hidden     := old.hidden;
    new.created_at := old.created_at;
  end if;

  return new;
end;
$$;

drop trigger if exists projects_protect_columns on public.projects;
create trigger projects_protect_columns
  before insert or update on public.projects
  for each row execute procedure public.protect_project_columns();

-- Same rules as before, plus `hidden`, and now also on insert.
create or replace function public.protect_job_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.hidden := false;
    return new;
  end if;
  new.id         := old.id;
  new.client_id  := old.client_id;
  new.created_at := old.created_at;
  new.hidden     := old.hidden;
  -- in_progress is entered and left only through the contract functions.
  if new.status = 'in_progress' or old.status = 'in_progress' then
    new.status := old.status;
  end if;
  return new;
end;
$$;

drop trigger if exists jobs_protect_columns on public.jobs;
create trigger jobs_protect_columns
  before insert or update on public.jobs
  for each row execute procedure public.protect_job_columns();

-------------------------------------------------------------------------------
-- 3. Hidden content is invisible to everyone but the owner and admins
-------------------------------------------------------------------------------

-- SECURITY DEFINER so it sees hidden profiles (the profiles policy would
-- otherwise hide them from this check).
create or replace function public.is_profile_hidden(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select hidden from public.profiles where id = p_id), false);
$$;

grant execute on function public.is_profile_hidden(uuid) to anon, authenticated;

drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone" on public.profiles
  for select using (not hidden or auth.uid() = id or public.is_admin());

drop policy if exists "Projects are viewable by everyone" on public.projects;
create policy "Projects are viewable by everyone" on public.projects
  for select using (
    (not hidden and not public.is_profile_hidden(creator_id))
    or auth.uid() = creator_id
    or public.is_admin()
  );

drop policy if exists "Jobs are viewable by everyone" on public.jobs;
create policy "Jobs are viewable by everyone" on public.jobs
  for select using (
    (not hidden and not public.is_profile_hidden(client_id))
    or auth.uid() = client_id
    or public.is_admin()
  );

-------------------------------------------------------------------------------
-- 4. Reports
-------------------------------------------------------------------------------

create table if not exists public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('profile', 'project', 'job')),
  target_id text not null,
  reason text not null check (reason in ('spam', 'scam', 'fake', 'inappropriate', 'other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  admin_note text not null default '' check (char_length(admin_note) <= 1000),
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz default now()
);

create index if not exists reports_status_created_idx on public.reports (status, created_at desc);
create index if not exists reports_target_idx on public.reports (target_type, target_id);
-- One open report per person per item.
create unique index if not exists reports_one_open_per_reporter
  on public.reports (reporter_id, target_type, target_id) where status = 'open';

alter table public.reports enable row level security;

-- No insert/update/delete policies: reports are written through the
-- functions below.
drop policy if exists "Reporters and admins can view reports" on public.reports;
create policy "Reporters and admins can view reports" on public.reports
  for select using (auth.uid() = reporter_id or public.is_admin());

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
  else
    raise exception 'You can only report a profile, a project or a job' using errcode = '22023';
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

-------------------------------------------------------------------------------
-- 5. Admin log
-------------------------------------------------------------------------------

create table if not exists public.admin_actions (
  id bigint generated always as identity primary key,
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

create index if not exists admin_actions_created_idx on public.admin_actions (created_at desc);

alter table public.admin_actions enable row level security;

drop policy if exists "Admins can view the admin log" on public.admin_actions;
create policy "Admins can view the admin log" on public.admin_actions
  for select using (public.is_admin());

create or replace function public.log_admin_action(
  p_admin uuid, p_action text, p_target_type text, p_target_id text, p_details jsonb default '{}'::jsonb
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.admin_actions (admin_id, action, target_type, target_id, details)
  values (p_admin, p_action, p_target_type, p_target_id, coalesce(p_details, '{}'::jsonb));
$$;

revoke all on function public.log_admin_action(uuid, text, text, text, jsonb) from public, anon, authenticated;

-------------------------------------------------------------------------------
-- 6. Admin actions
-------------------------------------------------------------------------------

-- Verify, feature or hide a profile. Pass null to leave a flag as it is.
create or replace function public.admin_update_profile(
  p_profile_id uuid,
  p_verified boolean default null,
  p_featured boolean default null,
  p_hidden boolean default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := public.require_admin();
begin
  if p_hidden is true and p_profile_id = v_admin then
    raise exception 'You cannot hide your own profile' using errcode = '22023';
  end if;

  update public.profiles
     set verified = coalesce(p_verified, verified),
         featured = coalesce(p_featured, featured),
         hidden   = coalesce(p_hidden, hidden)
   where id = p_profile_id;
  if not found then
    raise exception 'Profile not found' using errcode = '22023';
  end if;

  perform public.log_admin_action(v_admin, 'update_profile', 'profile', p_profile_id::text,
    jsonb_strip_nulls(jsonb_build_object('verified', p_verified, 'featured', p_featured, 'hidden', p_hidden)));
end;
$$;

revoke all on function public.admin_update_profile(uuid, boolean, boolean, boolean) from public, anon;
grant execute on function public.admin_update_profile(uuid, boolean, boolean, boolean) to authenticated;

-- Hide or show a project or a job.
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

-- Delete a project or a job for good. (To delete a whole account, use
-- Authentication > Users in the Supabase dashboard; hiding the profile is
-- usually enough and can be undone.)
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
  else
    raise exception 'Only projects and jobs can be deleted here' using errcode = '22023';
  end if;
  if v_title is null then
    raise exception 'Not found' using errcode = '22023';
  end if;

  -- Close the open reports about it.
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

-- Close a report: 'resolved' (action taken) or 'dismissed' (nothing wrong).
-- Pass 'open' to reopen it.
create or replace function public.admin_resolve_report(
  p_report_id bigint,
  p_status text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := public.require_admin();
begin
  if p_status not in ('open', 'resolved', 'dismissed') then
    raise exception 'Unknown status' using errcode = '22023';
  end if;

  update public.reports
     set status      = p_status,
         admin_note  = left(coalesce(p_note, admin_note, ''), 1000),
         resolved_by = case when p_status = 'open' then null else v_admin end,
         resolved_at = case when p_status = 'open' then null else now() end
   where id = p_report_id;
  if not found then
    raise exception 'Report not found' using errcode = '22023';
  end if;

  perform public.log_admin_action(v_admin, 'report_' || p_status, 'report', p_report_id::text, '{}'::jsonb);
end;
$$;

revoke all on function public.admin_resolve_report(bigint, text, text) from public, anon;
grant execute on function public.admin_resolve_report(bigint, text, text) to authenticated;

-------------------------------------------------------------------------------
-- Make yourself an admin (run once, with your own email):
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com'
--   on conflict do nothing;
--
-- Remove an admin:
--
--   delete from public.admins
--   where user_id = (select id from auth.users where email = 'them@example.com');
-------------------------------------------------------------------------------
