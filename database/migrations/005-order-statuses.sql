begin;

alter table public."ORDERS"
  drop constraint if exists orders_status_check;

alter table public."ORDERS"
  alter column order_status drop default;

update public."ORDERS"
set order_status = case lower(order_status)
  when 'pending' then 'Pending'
  when 'preparing' then 'Accepted'
  when 'ready' then 'Ready-to-pickup'
  when 'completed' then 'Completed'
  when 'cancelled' then 'Cancelled'
  else order_status
end;

alter table public."ORDERS"
  alter column order_status set default 'Pending',
  add constraint orders_status_check check (
    order_status in (
      'Pending',
      'Accepted',
      'Delivering',
      'Ready-to-pickup',
      'Completed',
      'Cancelled'
    )
  );

commit;
