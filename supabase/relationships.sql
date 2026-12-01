-- Relationship tracking table
-- Run this in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
--
-- NOTE: This DROPS the pre-existing empty `relationships` table
-- (partner_name/relationship_type/start_date/end_date) and replaces it with the
-- schema this feature needs (name/type/rating/tags/notes/timestamps).
-- It was verified empty, so no data is lost. If you'd rather keep the old table,
-- do not run the DROP line below and adapt instead.

drop table if exists public.relationships cascade;

create table if not exists public.relationships (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  type       text not null default 'Friend',
  rating     smallint not null default 5 check (rating between 1 and 10),
  tags       text[] not null default '{}',
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Fast lookups of a user's relationships, newest first.
create index if not exists relationships_user_id_created_at_idx
  on public.relationships (user_id, created_at desc);

-- Row Level Security: users can only see and change their own rows.
alter table public.relationships enable row level security;

drop policy if exists "Users can view their own relationships" on public.relationships;
create policy "Users can view their own relationships"
  on public.relationships for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own relationships" on public.relationships;
create policy "Users can insert their own relationships"
  on public.relationships for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own relationships" on public.relationships;
create policy "Users can update their own relationships"
  on public.relationships for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own relationships" on public.relationships;
create policy "Users can delete their own relationships"
  on public.relationships for delete
  using (auth.uid() = user_id);
