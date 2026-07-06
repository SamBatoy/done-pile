-- Paste this into Supabase → SQL Editor → New query → Run.
-- Creates the table the app reads and writes, and (for the no-login
-- version) allows anonymous read/insert so your two devices can sync.

create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  felt text default '',
  entry_date date not null default current_date,
  created_at timestamptz not null default now()
);

-- Row Level Security is ON by default. For the no-login version we add
-- policies that let anyone with the anon key read and add rows.
-- (No delete/update policy = entries can't be removed or edited via the key.)
alter table entries enable row level security;

create policy "anyone can read entries"
  on entries for select
  using (true);

create policy "anyone can add entries"
  on entries for insert
  with check (true);
