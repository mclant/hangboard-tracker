create or replace function private.valid_workout_sets(sets jsonb)
returns boolean
language sql
immutable
strict
set search_path = ''
as $$
  select case
    when jsonb_typeof(sets) <> 'array' then false
    else jsonb_array_length(sets) > 0 and not exists (
      select 1
      from jsonb_array_elements(sets) as workout_set(details)
      where (
        jsonb_typeof(details) = 'object'
        and details -> 'weight_kg' in ('40', '45', '50', '55', '60', '65', '70', '75', '80')
        and case when jsonb_typeof(details -> 'reps') = 'number' then
          (details ->> 'reps')::numeric between 1 and 20
          and mod((details ->> 'reps')::numeric, 1) = 0
        else false end
      ) is not true
    )
  end;
$$;

revoke execute on function private.valid_workout_sets(jsonb) from public, anon;
grant execute on function private.valid_workout_sets(jsonb) to authenticated, service_role;

alter table public."SessionLogs"
  add column workout_date date,
  add column edge_size_mm smallint,
  add column sets jsonb,
  add constraint session_logs_workout_details_check check (
    (workout_date is null and edge_size_mm is null and sets is null)
    or (
      workout_date is not null and isfinite(workout_date)
      and edge_size_mm is not null and edge_size_mm in (6, 8, 10, 12, 15, 20, 25, 30)
      and sets is not null and private.valid_workout_sets(sets)
    )
  );

-- Older logs only recorded their creation timestamp. Require details for new user inserts.
alter policy "Users can create their own session logs" on public."SessionLogs"
  with check ((select auth.uid()) = user_id and workout_date is not null);
