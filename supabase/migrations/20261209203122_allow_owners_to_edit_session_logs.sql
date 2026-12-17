grant update (workout_date, edge_size_mm, sets) on table public."SessionLogs" to authenticated;
grant delete on table public."SessionLogs" to authenticated;

create policy "Users can update their own session logs"
  on public."SessionLogs"
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and workout_date is not null);

create policy "Users can delete their own session logs"
  on public."SessionLogs"
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
