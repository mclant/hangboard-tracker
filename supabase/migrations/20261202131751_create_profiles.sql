create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text
);

alter table public.profiles enable row level security;

revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create schema if not exists private;

create function private.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    case when jsonb_typeof(new.raw_user_meta_data -> 'display_name') = 'string'
      then nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '')
    end
  );
  return new;
end;
$$;

revoke execute on function private.create_profile_for_new_user()
  from public, anon, authenticated, service_role;

create trigger create_profile_after_auth_signup
  after insert on auth.users
  for each row execute function private.create_profile_for_new_user();

insert into public.profiles (id, display_name)
select id,
  case when jsonb_typeof(raw_user_meta_data -> 'display_name') = 'string'
    then nullif(btrim(raw_user_meta_data ->> 'display_name'), '')
  end
from auth.users
on conflict (id) do nothing;
