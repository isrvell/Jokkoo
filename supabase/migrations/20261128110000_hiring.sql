-- Jokkoo: hiring (job posts, proposals, contracts, reviews)
-- Safe to run more than once. Run it in the Supabase SQL Editor after
-- 20261128100000_conversations_likes_notifications.sql.
--
-- How hiring works:
--   * A client posts a job. Freelancers send proposals.
--   * The client accepts one proposal: that creates an active contract.
--   * Or a client hires someone directly from their profile: that creates a
--     contract offer, which the freelancer accepts or declines.
--   * The client marks an active contract complete. Each side can then leave
--     one review, which updates the other person's rating and hire count.
--
-- Payments are out of scope here: amounts are stored as agreed text.
-- Every change of status goes through a function below, so the rules can't be
-- skipped from the browser. Job posts are the only rows users edit directly.

-------------------------------------------------------------------------------
-- Tables
-------------------------------------------------------------------------------

create table if not exists public.jobs (
  id bigint generated always as identity primary key,
  client_id uuid references public.profiles(id) on delete cascade not null,
  title text not null check (char_length(title) between 3 and 140),
  description text not null default '' check (char_length(description) <= 5000),
  category text default '',
  budget text default '',
  timeline text default '',
  skills text[] default '{}',
  status text not null default 'open' check (status in ('open', 'in_progress', 'closed')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.proposals (
  id bigint generated always as identity primary key,
  job_id bigint references public.jobs(id) on delete cascade not null,
  freelancer_id uuid references public.profiles(id) on delete cascade not null,
  cover_letter text not null check (char_length(cover_letter) between 1 and 5000),
  rate text default '',
  timeline text default '',
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (job_id, freelancer_id)
);

create table if not exists public.contracts (
  id bigint generated always as identity primary key,
  job_id bigint references public.jobs(id) on delete set null,
  proposal_id bigint references public.proposals(id) on delete set null,
  client_id uuid references public.profiles(id) on delete cascade not null,
  freelancer_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text default '',
  amount text default '',
  timeline text default '',
  status text not null default 'offered'
    check (status in ('offered', 'active', 'completed', 'cancelled', 'declined')),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  check (client_id <> freelancer_id)
);

create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  contract_id bigint references public.contracts(id) on delete cascade not null,
  reviewer_id uuid references public.profiles(id) on delete cascade not null,
  reviewee_id uuid references public.profiles(id) on delete cascade not null,
  rating smallint not null check (rating between 1 and 5),
  comment text default '' check (char_length(comment) <= 2000),
  created_at timestamptz default now(),
  unique (contract_id, reviewer_id)
);

create index if not exists jobs_status_created_idx on public.jobs (status, created_at desc);
create index if not exists jobs_client_idx on public.jobs (client_id);
create index if not exists proposals_job_idx on public.proposals (job_id);
create index if not exists proposals_freelancer_idx on public.proposals (freelancer_id);
create index if not exists contracts_client_idx on public.contracts (client_id);
create index if not exists contracts_freelancer_idx on public.contracts (freelancer_id);
create index if not exists reviews_reviewee_idx on public.reviews (reviewee_id, created_at desc);

drop trigger if exists jobs_updated_at on public.jobs;
create trigger jobs_updated_at before update on public.jobs
  for each row execute procedure public.update_updated_at();
drop trigger if exists proposals_updated_at on public.proposals;
create trigger proposals_updated_at before update on public.proposals
  for each row execute procedure public.update_updated_at();
drop trigger if exists contracts_updated_at on public.contracts;
create trigger contracts_updated_at before update on public.contracts
  for each row execute procedure public.update_updated_at();

-------------------------------------------------------------------------------
-- Row Level Security
-------------------------------------------------------------------------------

alter table public.jobs enable row level security;
alter table public.proposals enable row level security;
alter table public.contracts enable row level security;
alter table public.reviews enable row level security;

-- Jobs: everyone can read; clients manage their own posts.
drop policy if exists "Jobs are viewable by everyone" on public.jobs;
create policy "Jobs are viewable by everyone" on public.jobs
  for select using (true);

drop policy if exists "Users can post jobs" on public.jobs;
create policy "Users can post jobs" on public.jobs
  for insert with check (auth.uid() = client_id and status = 'open');

drop policy if exists "Clients can edit own jobs" on public.jobs;
create policy "Clients can edit own jobs" on public.jobs
  for update using (auth.uid() = client_id) with check (auth.uid() = client_id);

drop policy if exists "Clients can delete own jobs" on public.jobs;
create policy "Clients can delete own jobs" on public.jobs
  for delete using (auth.uid() = client_id);

-- A client may close or reopen a job, but can't move it in or out of
-- 'in_progress' (that follows the contract), and the owner can't be changed.
create or replace function public.protect_job_columns()
returns trigger
language plpgsql
as $$
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  new.id         := old.id;
  new.client_id  := old.client_id;
  new.created_at := old.created_at;
  -- in_progress is entered and left only through the contract functions.
  if new.status = 'in_progress' or old.status = 'in_progress' then
    new.status := old.status;
  end if;
  return new;
end;
$$;

drop trigger if exists jobs_protect_columns on public.jobs;
create trigger jobs_protect_columns
  before update on public.jobs
  for each row execute procedure public.protect_job_columns();

-- Proposals: the freelancer who sent it and the job's client can read it.
drop policy if exists "Proposal parties can view" on public.proposals;
create policy "Proposal parties can view" on public.proposals
  for select using (
    auth.uid() = freelancer_id
    or exists (select 1 from public.jobs j where j.id = job_id and j.client_id = auth.uid())
  );

-- Contracts: only the two people on it.
drop policy if exists "Contract parties can view" on public.contracts;
create policy "Contract parties can view" on public.contracts
  for select using (auth.uid() = client_id or auth.uid() = freelancer_id);

-- Reviews: public, like on any marketplace.
drop policy if exists "Reviews are viewable by everyone" on public.reviews;
create policy "Reviews are viewable by everyone" on public.reviews
  for select using (true);

-------------------------------------------------------------------------------
-- Helpers
-------------------------------------------------------------------------------

create or replace function public.display_name(p_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select nullif(name, '') from public.profiles where id = p_id), 'Someone');
$$;

revoke all on function public.display_name(uuid) from public, anon, authenticated;

create or replace function public.require_user()
returns uuid
language plpgsql
stable
as $$
begin
  if auth.uid() is null then
    raise exception 'You need to be signed in' using errcode = '28000';
  end if;
  return auth.uid();
end;
$$;

-- Recalculate the server-owned rating and hire count on a profile.
create or replace function public.refresh_profile_stats(p_user uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles
     set rating = coalesce((select round(avg(rating)::numeric, 1) from public.reviews where reviewee_id = p_user), 0),
         hires  = (select count(*) from public.contracts where freelancer_id = p_user and status = 'completed')
   where id = p_user;
$$;

revoke all on function public.refresh_profile_stats(uuid) from public, anon, authenticated;

-------------------------------------------------------------------------------
-- Proposals
-------------------------------------------------------------------------------

create or replace function public.submit_proposal(
  p_job_id bigint,
  p_cover_letter text,
  p_rate text default '',
  p_timeline text default ''
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_job public.jobs;
  v_id bigint;
begin
  select * into v_job from public.jobs where id = p_job_id;
  if v_job.id is null then
    raise exception 'Job not found' using errcode = '22023';
  end if;
  if v_job.status <> 'open' then
    raise exception 'This job is no longer accepting proposals' using errcode = '22023';
  end if;
  if v_job.client_id = v_me then
    raise exception 'You cannot apply to your own job' using errcode = '22023';
  end if;
  if coalesce(trim(p_cover_letter), '') = '' then
    raise exception 'Write a short cover letter' using errcode = '22023';
  end if;

  insert into public.proposals (job_id, freelancer_id, cover_letter, rate, timeline)
  values (p_job_id, v_me, trim(p_cover_letter), coalesce(p_rate, ''), coalesce(p_timeline, ''))
  on conflict (job_id, freelancer_id) do update
     set cover_letter = excluded.cover_letter,
         rate         = excluded.rate,
         timeline     = excluded.timeline,
         status       = 'pending'
   where public.proposals.status = 'withdrawn'
  returning id into v_id;

  if v_id is null then
    raise exception 'You already sent a proposal for this job' using errcode = '23505';
  end if;

  perform public.notify(v_job.client_id, v_me, 'proposal',
    public.display_name(v_me) || ' sent a proposal', v_job.title, '/jobs/' || p_job_id);
  return v_id;
end;
$$;

create or replace function public.withdraw_proposal(p_proposal_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
begin
  update public.proposals set status = 'withdrawn'
   where id = p_proposal_id and freelancer_id = v_me and status = 'pending';
  if not found then
    raise exception 'Only a pending proposal you sent can be withdrawn' using errcode = '22023';
  end if;
end;
$$;

create or replace function public.decline_proposal(p_proposal_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_freelancer uuid;
  v_job public.jobs;
begin
  update public.proposals p set status = 'declined'
    from public.jobs j
   where p.id = p_proposal_id and j.id = p.job_id and j.client_id = v_me and p.status = 'pending'
  returning p.freelancer_id into v_freelancer;
  if v_freelancer is null then
    raise exception 'Only a pending proposal on your job can be declined' using errcode = '22023';
  end if;
  select j.* into v_job from public.jobs j join public.proposals p on p.job_id = j.id where p.id = p_proposal_id;
  perform public.notify(v_freelancer, v_me, 'proposal',
    'Your proposal was not selected', v_job.title, '/jobs/' || v_job.id);
end;
$$;

-- Accepting a proposal hires the freelancer: an active contract is created,
-- the job moves to in progress, and the other pending proposals are declined.
create or replace function public.accept_proposal(p_proposal_id bigint)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_prop public.proposals;
  v_job public.jobs;
  v_contract_id bigint;
  v_other uuid;
begin
  select * into v_prop from public.proposals where id = p_proposal_id for update;
  select * into v_job from public.jobs where id = v_prop.job_id for update;
  if v_prop.id is null or v_job.client_id is distinct from v_me then
    raise exception 'Proposal not found' using errcode = '22023';
  end if;
  if v_prop.status <> 'pending' then
    raise exception 'This proposal is no longer pending' using errcode = '22023';
  end if;
  if v_job.status <> 'open' then
    raise exception 'This job is no longer open' using errcode = '22023';
  end if;

  update public.proposals set status = 'accepted' where id = v_prop.id;
  for v_other in
    update public.proposals set status = 'declined'
     where job_id = v_job.id and id <> v_prop.id and status = 'pending'
    returning freelancer_id
  loop
    perform public.notify(v_other, v_me, 'proposal',
      'Your proposal was not selected', v_job.title, '/jobs/' || v_job.id);
  end loop;
  update public.jobs set status = 'in_progress' where id = v_job.id;

  insert into public.contracts
    (job_id, proposal_id, client_id, freelancer_id, title, description, amount, timeline, status, started_at)
  values
    (v_job.id, v_prop.id, v_me, v_prop.freelancer_id, v_job.title, v_job.description,
     coalesce(nullif(v_prop.rate, ''), v_job.budget), coalesce(nullif(v_prop.timeline, ''), v_job.timeline),
     'active', now())
  returning id into v_contract_id;

  perform public.notify(v_prop.freelancer_id, v_me, 'hire',
    public.display_name(v_me) || ' hired you', v_job.title, '/contracts');
  return v_contract_id;
end;
$$;

-------------------------------------------------------------------------------
-- Direct hire from a profile or project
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

  -- Put the offer in their messages too, so the two can talk it through.
  v_conversation_id := public.start_conversation(p_freelancer_id);
  insert into public.messages (conversation_id, sender_id, content)
  values (v_conversation_id, v_me,
          'I sent you an offer: ' || trim(p_title)
          || case when coalesce(p_description, '') <> '' then E'\n\n' || p_description else '' end
          || E'\n\nYou can accept or decline it under Contracts.');

  perform public.notify(p_freelancer_id, v_me, 'hire',
    public.display_name(v_me) || ' wants to hire you', trim(p_title), '/contracts');
  return v_contract_id;
end;
$$;

create or replace function public.respond_to_offer(p_contract_id bigint, p_accept boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_c public.contracts;
begin
  update public.contracts
     set status = case when p_accept then 'active' else 'declined' end,
         started_at = case when p_accept then now() else started_at end
   where id = p_contract_id and freelancer_id = v_me and status = 'offered'
  returning * into v_c;
  if v_c.id is null then
    raise exception 'Only an open offer made to you can be answered' using errcode = '22023';
  end if;
  perform public.notify(v_c.client_id, v_me, 'contract',
    public.display_name(v_me) || case when p_accept then ' accepted your offer' else ' declined your offer' end,
    v_c.title, '/contracts');
end;
$$;

-------------------------------------------------------------------------------
-- Finishing a contract
-------------------------------------------------------------------------------

create or replace function public.complete_contract(p_contract_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_c public.contracts;
begin
  update public.contracts set status = 'completed', completed_at = now()
   where id = p_contract_id and client_id = v_me and status = 'active'
  returning * into v_c;
  if v_c.id is null then
    raise exception 'Only the client can complete an active contract' using errcode = '22023';
  end if;
  if v_c.job_id is not null then
    update public.jobs set status = 'closed' where id = v_c.job_id and status = 'in_progress';
  end if;
  perform public.refresh_profile_stats(v_c.freelancer_id);
  perform public.notify(v_c.freelancer_id, v_me, 'contract',
    public.display_name(v_me) || ' marked the contract complete', v_c.title || ' · Leave a review', '/contracts');
end;
$$;

-- Either side can cancel an offer or an active contract. If it came from a job
-- post, the job reopens so the client can hire someone else.
create or replace function public.cancel_contract(p_contract_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_c public.contracts;
  v_other uuid;
begin
  update public.contracts set status = 'cancelled'
   where id = p_contract_id and v_me in (client_id, freelancer_id) and status in ('offered', 'active')
  returning * into v_c;
  if v_c.id is null then
    raise exception 'Only an offer or active contract you are on can be cancelled' using errcode = '22023';
  end if;
  if v_c.job_id is not null then
    update public.jobs set status = 'open' where id = v_c.job_id and status = 'in_progress';
  end if;
  v_other := case when v_me = v_c.client_id then v_c.freelancer_id else v_c.client_id end;
  perform public.notify(v_other, v_me, 'contract',
    public.display_name(v_me) || ' cancelled the contract', v_c.title, '/contracts');
end;
$$;

-------------------------------------------------------------------------------
-- Reviews
-------------------------------------------------------------------------------

create or replace function public.leave_review(p_contract_id bigint, p_rating int, p_comment text default '')
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_me uuid := public.require_user();
  v_c public.contracts;
  v_reviewee uuid;
  v_id bigint;
begin
  select * into v_c from public.contracts where id = p_contract_id;
  if v_c.id is null or v_me not in (v_c.client_id, v_c.freelancer_id) then
    raise exception 'Contract not found' using errcode = '22023';
  end if;
  if v_c.status <> 'completed' then
    raise exception 'You can review once the contract is complete' using errcode = '22023';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Pick a rating from 1 to 5' using errcode = '22023';
  end if;

  v_reviewee := case when v_me = v_c.client_id then v_c.freelancer_id else v_c.client_id end;

  insert into public.reviews (contract_id, reviewer_id, reviewee_id, rating, comment)
  values (p_contract_id, v_me, v_reviewee, p_rating, coalesce(trim(p_comment), ''))
  on conflict (contract_id, reviewer_id) do nothing
  returning id into v_id;
  if v_id is null then
    raise exception 'You already reviewed this contract' using errcode = '23505';
  end if;

  perform public.refresh_profile_stats(v_reviewee);
  perform public.notify(v_reviewee, v_me, 'review',
    public.display_name(v_me) || ' left you a ' || p_rating || '-star review', v_c.title, '/people/' || v_reviewee);
  return v_id;
end;
$$;

-------------------------------------------------------------------------------
-- Who can call what
-------------------------------------------------------------------------------

revoke all on function public.submit_proposal(bigint, text, text, text) from public, anon;
revoke all on function public.withdraw_proposal(bigint) from public, anon;
revoke all on function public.decline_proposal(bigint) from public, anon;
revoke all on function public.accept_proposal(bigint) from public, anon;
revoke all on function public.send_offer(uuid, text, text, text, text) from public, anon;
revoke all on function public.respond_to_offer(bigint, boolean) from public, anon;
revoke all on function public.complete_contract(bigint) from public, anon;
revoke all on function public.cancel_contract(bigint) from public, anon;
revoke all on function public.leave_review(bigint, int, text) from public, anon;

grant execute on function public.submit_proposal(bigint, text, text, text) to authenticated;
grant execute on function public.withdraw_proposal(bigint) to authenticated;
grant execute on function public.decline_proposal(bigint) to authenticated;
grant execute on function public.accept_proposal(bigint) to authenticated;
grant execute on function public.send_offer(uuid, text, text, text, text) to authenticated;
grant execute on function public.respond_to_offer(bigint, boolean) to authenticated;
grant execute on function public.complete_contract(bigint) to authenticated;
grant execute on function public.cancel_contract(bigint) to authenticated;
grant execute on function public.leave_review(bigint, int, text) to authenticated;
