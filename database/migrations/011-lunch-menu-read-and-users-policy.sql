-- Lets signed-in users read the lunch menu too, and removes a duplicate
-- read policy on USERS ("Users can read their own profile" stays).

begin;

alter policy "Public can read lunch menu" on public."LUNCH MENU"
  to anon, authenticated;

drop policy if exists "Enable users to view their own data only" on public."USERS";

commit;
