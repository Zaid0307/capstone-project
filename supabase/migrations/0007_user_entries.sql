-- E136/E137: goals and body data (weight and measurements) in the account.
-- Run after 0006_profile_equipment.sql. Prepared by the planning helper; applied
-- by the app lead (supabase db push).
--
-- One small table for both: an entry is one document in the app's model (data),
-- the same shape the app keeps in localStorage.
--   kind 'goal' – a goal ({ id, type, target, …, createdAt, updatedAt })
--   kind 'body' – one day of body data ({ id, date, values: { weight, waist, … } })
-- Same rules as the diary: a user only reaches their own rows (row level
-- security); deleting the account deletes the entries.

create table public.user_entries (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('goal', 'body')),
  id text not null check (char_length(id) between 1 and 64),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 20000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);

create trigger user_entries_set_updated_at
  before update on public.user_entries
  for each row execute function public.set_updated_at();

alter table public.user_entries enable row level security;

create policy "Users read their own entries"
  on public.user_entries for select
  using (auth.uid() = user_id);

create policy "Users create their own entries"
  on public.user_entries for insert
  with check (auth.uid() = user_id);

create policy "Users update their own entries"
  on public.user_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users delete their own entries"
  on public.user_entries for delete
  using (auth.uid() = user_id);
