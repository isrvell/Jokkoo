-- Jokkoo: a connection platform for Benin (no payments for now)
-- Safe to run more than once. Run it in the Supabase SQL Editor after the
-- earlier migrations.
--
-- 1. Three profile types: client, producer, influencer
--    (old 'freelancer' and 'both' profiles become 'producer').
-- 2. Producers and influencers show a price or a price range in FCFA.
-- 3. The server-owned `earnings` column now counts in FCFA. It stays
--    protected: the browser still cannot change it.
-- 4. Payment notifications are cleared. The `transactions` table and the
--    'payment' notification type are left in place so payments can be
--    switched back on later without another schema change.
-- 5. The automatic "I sent you an offer" chat message is now in French.

-------------------------------------------------------------------------------
-- 1. Profile types
-------------------------------------------------------------------------------

-- Drop the old check on profiles.type, whatever Postgres named it.
do $$
declare
  r record;
begin
  for r in
    select con.conname
      from pg_constraint con
     where con.conrelid = 'public.profiles'::regclass
       and con.contype = 'c'
       and pg_get_constraintdef(con.oid) ilike '%type%'
       and pg_get_constraintdef(con.oid) not ilike '%price%'
  loop
    execute format('alter table public.profiles drop constraint %I', r.conname);
  end loop;
end;
$$;

update public.profiles set type = 'producer'
 where type is null or type not in ('client', 'producer', 'influencer');

alter table public.profiles alter column type set default 'producer';
alter table public.profiles alter column type set not null;
alter table public.profiles add constraint profiles_type_check
  check (type in ('client', 'producer', 'influencer'));

create index if not exists profiles_type_idx on public.profiles (type);

-------------------------------------------------------------------------------
-- 2. Price or price range, in FCFA (whole francs, no decimals)
--
--    price_min only        -> "from 50 000 FCFA"
--    price_min + price_max -> "50 000 - 150 000 FCFA"
--    price_unit            -> per project / hour / day / post / month
-------------------------------------------------------------------------------

alter table public.profiles add column if not exists price_min integer;
alter table public.profiles add column if not exists price_max integer;
alter table public.profiles add column if not exists price_unit text not null default 'project';

alter table public.profiles drop constraint if exists profiles_price_check;
alter table public.profiles add constraint profiles_price_check check (
  (price_min is null or price_min >= 0)
  and (price_max is null or price_max >= 0)
  and (price_min is null or price_max is null or price_max >= price_min)
);

alter table public.profiles drop constraint if exists profiles_price_unit_check;
alter table public.profiles add constraint profiles_price_unit_check
  check (price_unit in ('project', 'hour', 'day', 'post', 'month'));

create index if not exists profiles_price_min_idx on public.profiles (price_min);

-------------------------------------------------------------------------------
-- 3. Earnings in FCFA, still server-owned
--
--    No payment has ever gone through Jokkoo, so every stored value is a
--    placeholder: reset them all to '0 FCFA'.
-------------------------------------------------------------------------------

alter table public.profiles alter column earnings set default '0 FCFA';

-- The protect trigger ignores the SQL editor (it is not 'authenticated'),
-- so this update goes through.
update public.profiles set earnings = '0 FCFA' where earnings is distinct from '0 FCFA';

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

-- New sign-ups: map the type sent at sign-up onto the three allowed values.
create or replace function public.handle_new_user()
returns trigger as $$
declare
  v_type text := coalesce(new.raw_user_meta_data->>'type', 'producer');
begin
  if v_type not in ('client', 'producer', 'influencer') then
    v_type := 'producer';
  end if;
  insert into public.profiles (id, name, email, role, type)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', ''),
    v_type
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

-------------------------------------------------------------------------------
-- 4. Payments off for now
-------------------------------------------------------------------------------

delete from public.notifications where type = 'payment';

comment on table public.transactions is
  'Reserved for payments, which are switched off for now. Kept so they can come back without a schema change.';

-------------------------------------------------------------------------------
-- 5. Direct offers: the chat message that goes with them, in French
-------------------------------------------------------------------------------

create or replace function public.send_offer(
  p_freelancer_id uuid,
  p_title text,
  p_description text,
  p_amount text default '',
  p_timeline text default ''
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_contract_id bigint;
  v_conversation_id bigint;
begin
  if p_freelancer_id is null or p_freelancer_id = v_me then
    raise exception 'You cannot hire yourself' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_freelancer_id) then
    raise exception 'That person does not exist' using errcode = '22023';
  end if;
  if coalesce(trim(p_title), '') = '' then
    raise exception 'Give the work a title' using errcode = '22023';
  end if;

  insert into public.contracts (client_id, freelancer_id, title, description, amount, timeline, status)
  values (v_me, p_freelancer_id, trim(p_title), coalesce(p_description, ''),
          coalesce(p_amount, ''), coalesce(p_timeline, ''), 'offered')
  returning id into v_contract_id;

  -- Put the offer in their messages too, so the two can agree on the details.
  v_conversation_id := public.start_conversation(p_freelancer_id);
  insert into public.messages (conversation_id, sender_id, content)
  values (v_conversation_id, v_me,
          'Je vous ai envoyé une offre : ' || trim(p_title)
          || case when coalesce(p_amount, '') <> '' then E'\nBudget : ' || p_amount else '' end
          || case when coalesce(p_timeline, '') <> '' then E'\nDélai : ' || p_timeline else '' end
          || case when coalesce(p_description, '') <> '' then E'\n\n' || p_description else '' end
          || E'\n\nVous pouvez l''accepter ou la refuser dans Missions.');

  perform public.notify(p_freelancer_id, v_me, 'hire',
    public.display_name(v_me) || ' wants to hire you', trim(p_title), '/contracts');
  return v_contract_id;
end;
$$;
