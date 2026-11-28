-- Jokkoo: email alerts for new messages
-- Safe to run more than once. Run it in the Supabase SQL Editor after the
-- earlier migrations.
--
-- How it works
--   Every 5 minutes, pg_cron calls the `message-emails` Edge Function. The
--   function asks the database (claim_message_emails) who should get an email,
--   then sends them through Resend.
--
-- Who gets an email, and when
--   * Only for messages still unread 10 minutes after they were sent. Someone
--     who is on Jokkoo reads them in the app and gets no email.
--   * At most one email per person per hour. Messages that arrive in between
--     are grouped into the next email ("3 new messages from Awa and Koffi").
--   * Each message is in at most one email.
--   * Messages older than 3 days are never emailed (no flood on first run).
--   * Only to confirmed email addresses, and only if the person has not turned
--     emails off in Profile Settings (profiles.email_notifications).
--
-- Two values must be stored in Supabase Vault for the schedule to run (see
-- the PR description): 'jokkoo_project_url' and 'jokkoo_email_cron_secret'.
-- Until they exist the schedule does nothing.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

-------------------------------------------------------------------------------
-- 1. Opt-out, stored on the profile (on by default)
-------------------------------------------------------------------------------

alter table public.profiles
  add column if not exists email_notifications boolean not null default true;

-------------------------------------------------------------------------------
-- 2. What has already been emailed, per person. Server-only: RLS is on and
--    there are no policies, so the browser cannot read or change it.
-------------------------------------------------------------------------------

create table if not exists public.message_email_state (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  last_sent_at timestamptz,
  last_message_id bigint not null default 0
);

alter table public.message_email_state enable row level security;
revoke all on public.message_email_state from anon, authenticated;

create index if not exists messages_unread_created_idx
  on public.messages (created_at) where read = false;

-------------------------------------------------------------------------------
-- 3. Pick who to email and mark them as emailed, in one step, so two runs at
--    the same time can never send the same email twice.
-------------------------------------------------------------------------------

create or replace function public.claim_message_emails(
  p_delay    interval default interval '10 minutes',
  p_throttle interval default interval '1 hour',
  p_max_age  interval default interval '3 days',
  p_limit    integer  default 100
)
returns table (
  user_id uuid,
  email text,
  name text,
  unread_count integer,
  sender_names text[],
  preview text,
  conversation_id bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  -- One run at a time.
  perform pg_advisory_xact_lock(hashtext('jokkoo.claim_message_emails'));

  return query
  with pending as (
    select m.id, m.conversation_id, m.sender_id, m.content, m.created_at,
           case when c.participant_1 = m.sender_id then c.participant_2 else c.participant_1 end as recipient
      from public.messages m
      join public.conversations c on c.id = m.conversation_id
     where m.read = false
       and m.created_at <  now() - p_delay
       and m.created_at >  now() - p_max_age
  ),
  eligible as (
    select p.*
      from pending p
      join public.profiles pr on pr.id = p.recipient and pr.email_notifications
      join auth.users u on u.id = p.recipient
                       and u.email is not null
                       and u.email_confirmed_at is not null
      left join public.message_email_state s on s.user_id = p.recipient
     where p.id > coalesce(s.last_message_id, 0)
       and (s.last_sent_at is null or s.last_sent_at < now() - p_throttle)
  ),
  grouped as (
    select e.recipient,
           count(*)::integer as n,
           max(e.id) as max_id,
           array_agg(distinct e.sender_id) as sender_ids,
           (array_agg(e.content order by e.id desc))[1] as latest,
           (array_agg(e.conversation_id order by e.id desc))[1] as latest_conversation
      from eligible e
     group by e.recipient
     order by min(e.created_at)
     limit greatest(p_limit, 1)
  ),
  claimed as (
    insert into public.message_email_state as s (user_id, last_sent_at, last_message_id)
    select g.recipient, now(), g.max_id from grouped g
    on conflict on constraint message_email_state_pkey
      do update set last_sent_at = excluded.last_sent_at,
                    last_message_id = excluded.last_message_id
    returning s.user_id
  )
  select g.recipient,
         u.email::text,
         coalesce(pr.name, ''),
         g.n,
         array(select coalesce(nullif(sp.name, ''), 'Quelqu''un')
                 from public.profiles sp
                where sp.id = any (g.sender_ids)
                order by sp.name),
         left(g.latest, 280),
         g.latest_conversation
    from grouped g
    join claimed cl on cl.user_id = g.recipient
    join auth.users u on u.id = g.recipient
    join public.profiles pr on pr.id = g.recipient;
end;
$$;

revoke all on function public.claim_message_emails(interval, interval, interval, integer) from public, anon, authenticated;
grant execute on function public.claim_message_emails(interval, interval, interval, integer) to service_role;

-------------------------------------------------------------------------------
-- 4. The schedule: call the Edge Function every 5 minutes.
-------------------------------------------------------------------------------

create or replace function public.run_message_emails()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url
    from vault.decrypted_secrets where name = 'jokkoo_project_url';
  select decrypted_secret into v_secret
    from vault.decrypted_secrets where name = 'jokkoo_email_cron_secret';

  -- Not set up yet: do nothing rather than fail every 5 minutes.
  if coalesce(v_url, '') = '' or coalesce(v_secret, '') = '' then
    return;
  end if;

  -- Only bother the Edge Function when there may be someone to email.
  if not exists (
    select 1 from public.messages
     where read = false
       and created_at < now() - interval '10 minutes'
       and created_at > now() - interval '3 days'
  ) then
    return;
  end if;

  perform net.http_post(
    url := rtrim(v_url, '/') || '/functions/v1/message-emails',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || v_secret
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
end;
$$;

revoke all on function public.run_message_emails() from public, anon, authenticated;

-- cron.schedule replaces the job if one with this name already exists.
select cron.schedule('jokkoo-message-emails', '*/5 * * * *', 'select public.run_message_emails()');
