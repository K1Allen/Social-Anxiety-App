-- Account-backed settings for the Settings page.
-- Run this in the Supabase SQL editor.

create table if not exists public.user_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  reminders boolean not null default true,
  weekly_summary boolean not null default true,
  private_mode boolean not null default false,
  compact_cards boolean not null default false,
  reminder_cadence text not null default 'weekly' check (reminder_cadence in ('off', 'daily', 'weekly')),
  focus_area text not null default 'connections' check (focus_area in ('connections', 'confidence', 'conflict')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_settings_user_id_idx
  on public.user_settings (user_id);

alter table public.user_settings enable row level security;

drop policy if exists "Users can view their own settings" on public.user_settings;
create policy "Users can view their own settings"
  on public.user_settings for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own settings" on public.user_settings;
create policy "Users can insert their own settings"
  on public.user_settings for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own settings" on public.user_settings;
create policy "Users can update their own settings"
  on public.user_settings for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own settings" on public.user_settings;
create policy "Users can delete their own settings"
  on public.user_settings for delete
  using (auth.uid() = user_id);