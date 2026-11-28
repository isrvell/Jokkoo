-- Jokkoo - Supabase Schema
-- Run this in the Supabase SQL Editor to set up the database,
-- then run every file in supabase/migrations/ in filename order.

-- Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null default '',
  email text not null default '',
  role text default '',
  type text not null default 'producer' check (type in ('client', 'producer', 'influencer')),
  bio text default '',
  location text default '',
  website text default '',
  hourly_rate text default '',
  price_min integer,
  price_max integer,
  price_unit text not null default 'project',
  avatar_url text default '',
  skills text[] default '{}',
  social jsonb default '{"twitter": "", "linkedin": "", "github": "", "dribbble": ""}',
  rating numeric(2,1) default 0.0,
  hires integer default 0,
  earnings text default '0 FCFA',
  featured boolean default false,
  email_notifications boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Projects
create table if not exists public.projects (
  id bigint generated always as identity primary key,
  title text not null,
  description text default '',
  category text default '',
  budget text default '',
  timeline text default '',
  skills text[] default '{}',
  images text[] default '{}',
  creator_id uuid references public.profiles(id) on delete cascade not null,
  likes integer default 0,
  views integer default 0,
  status text default 'published' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Messages
create table if not exists public.conversations (
  id bigint generated always as identity primary key,
  participant_1 uuid references public.profiles(id) on delete cascade not null,
  participant_2 uuid references public.profiles(id) on delete cascade not null,
  last_message_at timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  conversation_id bigint references public.conversations(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  read boolean default false,
  created_at timestamptz default now()
);

-- Notifications
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('hire', 'like', 'message', 'follow', 'payment')),
  title text not null,
  message text not null,
  link text default '',
  avatar text default '',
  read boolean default false,
  created_at timestamptz default now()
);

-- Transactions (Payments)
create table if not exists public.transactions (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type text not null check (type in ('received', 'sent')),
  description text not null,
  amount numeric(10,2) not null,
  counterpart text default '',
  project_id bigint references public.projects(id) on delete set null,
  created_at timestamptz default now()
);

-- Follows
create table if not exists public.follows (
  id bigint generated always as identity primary key,
  follower_id uuid references public.profiles(id) on delete cascade not null,
  following_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(follower_id, following_id)
);

-- Project likes
create table if not exists public.project_likes (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  project_id bigint references public.projects(id) on delete cascade not null,
  created_at timestamptz default now(),
  unique(user_id, project_id)
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.transactions enable row level security;
alter table public.follows enable row level security;
alter table public.project_likes enable row level security;

-- RLS Policies

-- Profiles: public read, own write
create policy "Profiles are viewable by everyone" on public.profiles
  for select using (true);

create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Projects: public read, own write
create policy "Projects are viewable by everyone" on public.projects
  for select using (true);

create policy "Users can create projects" on public.projects
  for insert with check (auth.uid() = creator_id);

create policy "Users can update own projects" on public.projects
  for update using (auth.uid() = creator_id);

create policy "Users can delete own projects" on public.projects
  for delete using (auth.uid() = creator_id);

-- Conversations: only participants
create policy "Users can view own conversations" on public.conversations
  for select using (auth.uid() = participant_1 or auth.uid() = participant_2);

create policy "Users can create conversations" on public.conversations
  for insert with check (auth.uid() = participant_1 or auth.uid() = participant_2);

-- Messages: only participants of the conversation
create policy "Users can view messages in their conversations" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.participant_1 = auth.uid() or c.participant_2 = auth.uid())
    )
  );

create policy "Users can send messages in their conversations" on public.messages
  for insert with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id
      and (c.participant_1 = auth.uid() or c.participant_2 = auth.uid())
    )
  );

-- Notifications: own only
create policy "Users can view own notifications" on public.notifications
  for select using (auth.uid() = user_id);

create policy "Users can update own notifications" on public.notifications
  for update using (auth.uid() = user_id);

-- Transactions: own only
create policy "Users can view own transactions" on public.transactions
  for select using (auth.uid() = user_id);

-- Follows: public read, own write
create policy "Follows are viewable by everyone" on public.follows
  for select using (true);

create policy "Users can follow" on public.follows
  for insert with check (auth.uid() = follower_id);

create policy "Users can unfollow" on public.follows
  for delete using (auth.uid() = follower_id);

-- Project likes: public read, own write
create policy "Likes are viewable by everyone" on public.project_likes
  for select using (true);

create policy "Users can like" on public.project_likes
  for insert with check (auth.uid() = user_id);

create policy "Users can unlike" on public.project_likes
  for delete using (auth.uid() = user_id);

-- Function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email, role, type)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', ''),
    coalesce(new.raw_user_meta_data->>'type', 'producer')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger on auth signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at auto-update
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at before update on public.profiles
  for each row execute procedure public.update_updated_at();

create trigger projects_updated_at before update on public.projects
  for each row execute procedure public.update_updated_at();
