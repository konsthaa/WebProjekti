-- 001-fix-orders-and-users.sql
-- ORDERS.order_status: bigint -> text with allowed values.
-- USERS: drop 'NOT NULL' defaults, limit role, require auth_user_id.
-- One transaction: on error nothing changes.
--
-- Check first (all should return no rows):
--   select * from "USERS" where auth_user_id is null
--     or role is null or role not in ('customer', 'admin');
--   select * from "USERS" where 'NOT NULL' in (username, email, name);

begin;

-- ---------------------------------------------------------------- ORDERS
-- Old numeric statuses become 'pending' (see USING).
alter table public."ORDERS" alter column order_status drop default;

alter table public."ORDERS"
  alter column order_status type text
  using ('pending');

alter table public."ORDERS"
  alter column order_status set default 'pending',
  alter column order_status set not null,
  add constraint orders_status_check check (
    order_status in ('pending', 'preparing', 'ready', 'completed', 'cancelled')
  );

-- ----------------------------------------------------------------- USERS
alter table public."USERS"
  alter column username drop default,
  alter column email drop default,
  alter column name drop default;

alter table public."USERS"
  add constraint users_role_check check (role in ('customer', 'admin'));

alter table public."USERS"
  alter column auth_user_id set not null;

commit;
