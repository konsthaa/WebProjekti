begin;

alter table public."ADDRESSES" enable row level security;

drop policy if exists addresses_select_own on public."ADDRESSES";
create policy addresses_select_own
  on public."ADDRESSES"
  for select
  to authenticated
  using (
    user_id in (
      select user_id
      from public."USERS"
      where auth_user_id = (select auth.uid())
    )
  );

drop policy if exists addresses_insert_own on public."ADDRESSES";
create policy addresses_insert_own
  on public."ADDRESSES"
  for insert
  to authenticated
  with check (
    user_id in (
      select user_id
      from public."USERS"
      where auth_user_id = (select auth.uid())
    )
  );

drop policy if exists addresses_update_own on public."ADDRESSES";
create policy addresses_update_own
  on public."ADDRESSES"
  for update
  to authenticated
  using (
    user_id in (
      select user_id
      from public."USERS"
      where auth_user_id = (select auth.uid())
    )
  )
  with check (
    user_id in (
      select user_id
      from public."USERS"
      where auth_user_id = (select auth.uid())
    )
  );

commit;
