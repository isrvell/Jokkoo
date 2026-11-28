-- Jokkoo: start conversations, real likes and views, automatic notifications
-- Safe to run more than once. Run it in the Supabase SQL Editor after the
-- earlier migrations.
--
-- 1. start_conversation(): opens (or reuses) the one conversation between two
--    people. The browser can no longer insert conversations directly.
-- 2. Likes keep projects.likes in sync; increment_project_view() counts views.
-- 3. Notifications are written by the database when someone messages, likes
--    or (in the hiring migration) hires you, and are broadcast over Realtime.

-------------------------------------------------------------------------------
-- 0. Internal helper: write a notification.
--    Not callable from the browser (execute is revoked below).
-------------------------------------------------------------------------------

alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications add constraint notifications_type_check
  check (type in ('hire', 'like', 'message', 'follow', 'payment', 'proposal', 'contract', 'review'));

create or replace function public.notify(
  p_user_id uuid,
  p_actor_id uuid,
  p_type text,
  p_title text,
  p_message text,
  p_link text default ''
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_avatar text;
begin
  if p_user_id is null or p_user_id = p_actor_id then
    return;
  end if;
  select coalesce(avatar_url, '') into v_avatar from public.profiles where id = p_actor_id;
  insert into public.notifications (user_id, type, title, message, link, avatar)
  values (p_user_id, p_type, p_title, left(coalesce(p_message, ''), 280), coalesce(p_link, ''), coalesce(v_avatar, ''));
end;
$$;

revoke all on function public.notify(uuid, uuid, text, text, text, text) from public, anon, authenticated;

-------------------------------------------------------------------------------
-- 1. Conversations
-------------------------------------------------------------------------------

-- One conversation per pair of people, whichever way round they are stored.
-- (Removes any accidental duplicates first, keeping the oldest.)
delete from public.conversations c
 using public.conversations d
 where least(c.participant_1, c.participant_2) = least(d.participant_1, d.participant_2)
   and greatest(c.participant_1, c.participant_2) = greatest(d.participant_1, d.participant_2)
   and c.id > d.id;

create unique index if not exists conversations_pair_key
  on public.conversations (least(participant_1, participant_2), greatest(participant_1, participant_2));

alter table public.conversations drop constraint if exists conversations_not_self;
alter table public.conversations add constraint conversations_not_self
  check (participant_1 <> participant_2);

-- All new conversations go through start_conversation().
drop policy if exists "Users can create conversations" on public.conversations;

create or replace function public.start_conversation(p_other uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := auth.uid();
  v_id bigint;
begin
  if v_me is null then
    raise exception 'You need to be signed in' using errcode = '28000';
  end if;
  if p_other is null or p_other = v_me then
    raise exception 'You cannot message yourself' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_other) then
    raise exception 'That person does not exist' using errcode = '22023';
  end if;

  select id into v_id from public.conversations
   where least(participant_1, participant_2) = least(v_me, p_other)
     and greatest(participant_1, participant_2) = greatest(v_me, p_other);
  if v_id is not null then
    return v_id;
  end if;

  begin
    insert into public.conversations (participant_1, participant_2)
    values (v_me, p_other)
    returning id into v_id;
  exception when unique_violation then
    select id into v_id from public.conversations
     where least(participant_1, participant_2) = least(v_me, p_other)
       and greatest(participant_1, participant_2) = greatest(v_me, p_other);
  end;
  return v_id;
end;
$$;

revoke all on function public.start_conversation(uuid) from public, anon;
grant execute on function public.start_conversation(uuid) to authenticated;

-- Notify the recipient of a new message, but only once per conversation until
-- they have read that notification, so a burst of messages is one alert.
create or replace function public.notify_on_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recipient uuid;
  v_sender_name text;
  v_link text;
begin
  select case when participant_1 = new.sender_id then participant_2 else participant_1 end
    into v_recipient
    from public.conversations where id = new.conversation_id;

  v_link := '/messages?c=' || new.conversation_id;

  if exists (
    select 1 from public.notifications
     where user_id = v_recipient and type = 'message' and link = v_link and read = false
  ) then
    return new;
  end if;

  select coalesce(nullif(name, ''), 'Someone') into v_sender_name from public.profiles where id = new.sender_id;
  perform public.notify(v_recipient, new.sender_id, 'message',
    'New message from ' || v_sender_name, new.content, v_link);
  return new;
end;
$$;

drop trigger if exists messages_notify on public.messages;
create trigger messages_notify
  after insert on public.messages
  for each row execute procedure public.notify_on_message();

-------------------------------------------------------------------------------
-- 2. Likes and views
-------------------------------------------------------------------------------

create or replace function public.sync_project_likes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_project_id bigint := coalesce(new.project_id, old.project_id);
  v_creator uuid;
  v_title text;
  v_liker_name text;
begin
  update public.projects
     set likes = (select count(*) from public.project_likes where project_id = v_project_id)
   where id = v_project_id
   returning creator_id, title into v_creator, v_title;

  if tg_op = 'INSERT' then
    select coalesce(nullif(name, ''), 'Someone') into v_liker_name from public.profiles where id = new.user_id;
    perform public.notify(v_creator, new.user_id, 'like',
      v_liker_name || ' liked your project', v_title, '/projects/' || v_project_id);
  end if;
  return null;
end;
$$;

drop trigger if exists project_likes_sync on public.project_likes;
create trigger project_likes_sync
  after insert or delete on public.project_likes
  for each row execute procedure public.sync_project_likes();

-- Bring existing counters in line with the likes table.
update public.projects p
   set likes = (select count(*) from public.project_likes l where l.project_id = p.id)
 where likes is distinct from (select count(*) from public.project_likes l where l.project_id = p.id);

create or replace function public.increment_project_view(p_project_id bigint)
returns void
language sql
security definer
set search_path = public
as $$
  update public.projects
     set views = coalesce(views, 0) + 1
   where id = p_project_id
     and status = 'published'
     and creator_id is distinct from auth.uid();
$$;

revoke all on function public.increment_project_view(bigint) from public;
grant execute on function public.increment_project_view(bigint) to anon, authenticated;

-------------------------------------------------------------------------------
-- 3. Follows notify too (the table already exists).
-------------------------------------------------------------------------------

alter table public.follows drop constraint if exists follows_not_self;
alter table public.follows add constraint follows_not_self check (follower_id <> following_id);

create or replace function public.notify_on_follow()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  select coalesce(nullif(name, ''), 'Someone') into v_name from public.profiles where id = new.follower_id;
  perform public.notify(new.following_id, new.follower_id, 'follow',
    v_name || ' started following you', '', '/people/' || new.follower_id);
  return null;
end;
$$;

drop trigger if exists follows_notify on public.follows;
create trigger follows_notify
  after insert on public.follows
  for each row execute procedure public.notify_on_follow();

-------------------------------------------------------------------------------
-- 4. Notifications: live, and only the read flag can change from the browser.
-------------------------------------------------------------------------------

create or replace function public.protect_notification_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  new.id         := old.id;
  new.user_id    := old.user_id;
  new.type       := old.type;
  new.title      := old.title;
  new.message    := old.message;
  new.link       := old.link;
  new.avatar     := old.avatar;
  new.created_at := old.created_at;
  return new;
end;
$$;

drop trigger if exists notifications_protect_columns on public.notifications;
create trigger notifications_protect_columns
  before update on public.notifications
  for each row execute procedure public.protect_notification_columns();

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications'
  ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end;
$$;

create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);
