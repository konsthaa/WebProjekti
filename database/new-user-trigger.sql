-- Creates the USERS row when someone signs up.
-- Function copied from production; run in a dev project that lacks it.
-- Safe to run again.

begin;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  insert into public."USERS"
    (auth_user_id, username, email, name, role)
  values
    (
      new.id,
      new.raw_user_meta_data ->> 'username',
      new.email,
      new.raw_user_meta_data ->> 'name',
      'customer'
    );

  return new;
end;
$function$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

commit;
