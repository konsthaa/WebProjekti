-- Lets admins update opening hours, and users update their own username/name
-- (not role or other columns). One transaction: on error nothing changes.

begin;

drop policy if exists restaurant_admin_update on public."RESTAURANT";
create policy restaurant_admin_update on public."RESTAURANT"
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- Column privileges protect role: RLS alone cannot limit columns
revoke update on public."USERS" from anon, authenticated;
grant update (username, name) on public."USERS" to authenticated;

drop policy if exists users_update_own on public."USERS";
create policy users_update_own on public."USERS"
  for update to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

commit;
