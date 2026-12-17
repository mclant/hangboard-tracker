create table public."SessionLogs" (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index session_logs_user_id_idx on public."SessionLogs" (user_id);

alter table public."SessionLogs" enable row level security;

revoke all on table public."SessionLogs" from public, anon, authenticated;
grant select, insert on table public."SessionLogs" to authenticated;

create policy "Users can read their own session logs"
  on public."SessionLogs"
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own session logs"
  on public."SessionLogs"
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);
