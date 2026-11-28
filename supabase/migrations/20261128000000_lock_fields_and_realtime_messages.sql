-- Jokkoo: lock server-owned columns + live messages
-- Safe to run more than once. Run it in the Supabase SQL Editor after schema.sql.
--
-- 1. Users can no longer set their own rating, hires, earnings or featured flag
--    (or the likes/views counters on their projects) from the browser.
-- 2. New messages are broadcast over Supabase Realtime.
-- 3. Conversations stay sorted by latest message, and recipients can mark
--    messages as read (both were silently blocked by RLS before).

-------------------------------------------------------------------------------
-- 1. Protected columns
--
-- A BEFORE trigger that only acts when the request comes from the browser
-- (the `anon` / `authenticated` roles used by the Supabase client). The
-- service role, the SQL editor and SECURITY DEFINER functions are unaffected,
-- so admin tools and future server-side logic can still set these values.
-------------------------------------------------------------------------------

create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.rating     := 0.0;
    new.hires      := 0;
    new.earnings   := '$0';
    new.featured   := false;
    new.created_at := now();
  else
    new.id         := old.id;
    new.rating     := old.rating;
    new.hires      := old.hires;
    new.earnings   := old.earnings;
    new.featured   := old.featured;
    new.created_at := old.created_at;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_protect_columns on public.profiles;
create trigger profiles_protect_columns
  before insert or update on public.profiles
  for each row execute procedure public.protect_profile_columns();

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
    new.created_at := now();
  else
    new.id         := old.id;
    new.creator_id := old.creator_id;
    new.likes      := old.likes;
    new.views      := old.views;
    new.created_at := old.created_at;
  end if;

  return new;
end;
$$;

drop trigger if exists projects_protect_columns on public.projects;
create trigger projects_protect_columns
  before insert or update on public.projects
  for each row execute procedure public.protect_project_columns();

-------------------------------------------------------------------------------
-- 2. Realtime for messages
-------------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end;
$$;

-------------------------------------------------------------------------------
-- 3a. Keep conversations.last_message_at in sync on the server
--     (there is no UPDATE policy on conversations, so the client-side update
--     in sendMessage() was silently ignored).
-------------------------------------------------------------------------------

create or replace function public.touch_conversation_on_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
     set last_message_at = new.created_at
   where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists messages_touch_conversation on public.messages;
create trigger messages_touch_conversation
  after insert on public.messages
  for each row execute procedure public.touch_conversation_on_message();

-------------------------------------------------------------------------------
-- 3b. Let the recipient mark a message as read, and nothing else.
-------------------------------------------------------------------------------

drop policy if exists "Recipients can mark messages read" on public.messages;
create policy "Recipients can mark messages read" on public.messages
  for update
  using (
    sender_id <> auth.uid() and
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
        and (c.participant_1 = auth.uid() or c.participant_2 = auth.uid())
    )
  );

create or replace function public.protect_message_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  -- Only the `read` flag may change from the browser.
  new.id              := old.id;
  new.conversation_id := old.conversation_id;
  new.sender_id       := old.sender_id;
  new.content         := old.content;
  new.created_at      := old.created_at;
  return new;
end;
$$;

drop trigger if exists messages_protect_columns on public.messages;
create trigger messages_protect_columns
  before update on public.messages
  for each row execute procedure public.protect_message_columns();
