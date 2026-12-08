-- Complete schema for a fresh Supabase project.
-- Supabase provides auth.users, auth.uid(), and the anon/authenticated/service_role roles.

begin;

create table public."USERS" (
  user_id bigint generated always as identity primary key,
  username varchar not null,
  email varchar not null unique,
  name varchar not null,
  role varchar not null default 'customer'
    constraint users_role_check check (role in ('customer', 'admin')),
  auth_user_id uuid not null unique references auth.users(id)
);

-- Email addresses are unique regardless of capitalization.
create unique index users_email_normalized_key
  on public."USERS" (lower(email));

create table public."ADDRESSES" (
  id bigint generated always as identity primary key,
  address varchar not null,
  postal_code varchar not null,
  city varchar not null,
  country varchar not null,
  user_id bigint not null references public."USERS"(user_id),
  active boolean not null default true
);

create table public."PRODUCTS" (
  product_id bigint generated always as identity primary key,
  name varchar not null,
  description text,
  price numeric not null,
  category varchar not null,
  veg boolean not null,
  glut boolean not null,
  lacto boolean not null,
  image_url text,
  active boolean not null default true
);

create table public."LUNCH MENU" (
  product_id bigint generated always as identity primary key,
  name varchar not null,
  price numeric not null,
  category varchar not null,
  "Veg" boolean not null,
  "Glut" boolean not null,
  "Lacto" boolean not null,
  date date not null,
  image_url text
);

create table public."RESTAURANT" (
  id bigint generated always as identity primary key,
  day_of_week smallint not null unique
    constraint restaurant_day_check check (day_of_week between 1 and 7),
  "open" time without time zone,
  "close" time without time zone,
  is_closed boolean not null,
  constraint restaurant_times_check check (
    is_closed
    or (
      "open" is not null
      and "close" is not null
      and "close" > "open"
    )
  )
);

create table public."ORDERS" (
  order_id bigint generated always as identity primary key,
  user_id bigint not null references public."USERS"(user_id),
  date date not null,
  order_detail text,
  order_status text not null default 'Pending'
    constraint orders_status_check check (
      order_status in (
        'Pending',
        'Accepted',
        'Delivering',
        'Ready-to-pickup',
        'Completed',
        'Cancelled'
      )
    )
);

-- Used by RLS policies without exposing role changes to signed-in users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public."USERS" as users
    where users.auth_user_id = (select auth.uid())
      and users.role = 'admin'
  );
$function$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- Create a customer profile for each new Supabase Auth account.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public."USERS"
    (auth_user_id, username, email, name, role)
  values (
    new.id,
    new.raw_user_meta_data ->> 'username',
    new.email,
    new.raw_user_meta_data ->> 'name',
    'customer'
  );

  return new;
end;
$function$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Default weekly opening hours. Day 1 is Monday and day 7 is Sunday.
insert into public."RESTAURANT" (day_of_week, "open", "close", is_closed)
values
  (1, '10:00', '21:00', false),
  (2, '10:00', '21:00', false),
  (3, '10:00', '21:00', false),
  (4, '10:00', '21:00', false),
  (5, '10:00', '22:00', false),
  (6, '12:00', '22:00', false),
  (7, null, null, true);

alter table public."USERS" enable row level security;
alter table public."ADDRESSES" enable row level security;
alter table public."PRODUCTS" enable row level security;
alter table public."LUNCH MENU" enable row level security;
alter table public."RESTAURANT" enable row level security;
alter table public."ORDERS" enable row level security;

create policy users_select_own on public."USERS"
  for select to authenticated
  using (auth_user_id = (select auth.uid()));

create policy users_update_own on public."USERS"
  for update to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

create policy addresses_select_own on public."ADDRESSES"
  for select to authenticated
  using (
    user_id = (
      select users.user_id
      from public."USERS" as users
      where users.auth_user_id = (select auth.uid())
    )
  );

create policy addresses_insert_own on public."ADDRESSES"
  for insert to authenticated
  with check (
    user_id = (
      select users.user_id
      from public."USERS" as users
      where users.auth_user_id = (select auth.uid())
    )
  );

create policy addresses_update_own on public."ADDRESSES"
  for update to authenticated
  using (
    user_id = (
      select users.user_id
      from public."USERS" as users
      where users.auth_user_id = (select auth.uid())
    )
  )
  with check (
    user_id = (
      select users.user_id
      from public."USERS" as users
      where users.auth_user_id = (select auth.uid())
    )
  );

create policy products_read_active on public."PRODUCTS"
  for select to anon, authenticated
  using (active);

create policy products_admin_manage on public."PRODUCTS"
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "Public can read lunch menu" on public."LUNCH MENU"
  for select to anon, authenticated
  using (true);

create policy lunch_menu_admin_manage on public."LUNCH MENU"
  for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy restaurant_read on public."RESTAURANT"
  for select to anon, authenticated
  using (true);

create policy restaurant_admin_update on public."RESTAURANT"
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy orders_select_own on public."ORDERS"
  for select to authenticated
  using (
    user_id = (
      select users.user_id
      from public."USERS" as users
      where users.auth_user_id = (select auth.uid())
    )
  );

create policy orders_admin_read on public."ORDERS"
  for select to authenticated
  using ((select public.is_admin()));

create policy orders_admin_update on public."ORDERS"
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant usage on schema public to anon, authenticated, service_role;

-- Remove any Supabase default table grants before applying least-privilege access.
revoke all on table
  public."USERS",
  public."ADDRESSES",
  public."PRODUCTS",
  public."LUNCH MENU",
  public."RESTAURANT",
  public."ORDERS"
from public, anon, authenticated;

grant select on table public."PRODUCTS", public."LUNCH MENU", public."RESTAURANT"
  to anon, authenticated;
grant select, insert, update, delete on table public."PRODUCTS", public."LUNCH MENU"
  to authenticated;
grant select on table public."USERS" to authenticated;
grant update (username, name) on table public."USERS" to authenticated;
grant select, insert, update on table public."ADDRESSES" to authenticated;
grant select on table public."ORDERS" to authenticated;
grant update (order_status) on table public."ORDERS" to authenticated;
grant all privileges on table
  public."USERS",
  public."ADDRESSES",
  public."PRODUCTS",
  public."LUNCH MENU",
  public."RESTAURANT",
  public."ORDERS"
to service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

commit;

-- To make a registered account an administrator, run as the database owner:
-- update public."USERS" set role = 'admin' where email = 'admin@example.com';
