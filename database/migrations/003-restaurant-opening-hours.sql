-- 003-restaurant-opening-hours.sql
-- "RESTAURANT" as a weekly schedule: one row per weekday (1 = Monday),
-- NULL times on closed days, close after open on open days.
-- Missing weekdays are added with default hours; existing rows stay untouched.
-- Run once per project. One transaction: on error nothing changes.
--
-- Check first (both should return no rows):
--   select day_of_week, count(*) from "RESTAURANT" group by 1 having count(*) > 1;
--   select * from "RESTAURANT" where day_of_week not between 1 and 7
--     or (not is_closed and "close" <= "open");

begin;

alter table public."RESTAURANT"
  alter column "open" drop not null,
  alter column "close" drop not null;

alter table public."RESTAURANT"
  add constraint restaurant_day_key unique (day_of_week),
  add constraint restaurant_day_check check (day_of_week between 1 and 7),
  add constraint restaurant_times_check check (
    is_closed
    or ("open" is not null and "close" is not null and "close" > "open")
  );

-- Add missing weekdays (default hours, adjust as needed)
insert into public."RESTAURANT" (day_of_week, "open", "close", is_closed)
select d.day, d.open_time, d.close_time, d.closed
from (values
  (1, '10:00'::time, '21:00'::time, false),
  (2, '10:00'::time, '21:00'::time, false),
  (3, '10:00'::time, '21:00'::time, false),
  (4, '10:00'::time, '21:00'::time, false),
  (5, '10:00'::time, '22:00'::time, false),
  (6, '12:00'::time, '22:00'::time, false),
  (7, null::time,    null::time,    true)
) as d(day, open_time, close_time, closed)
where not exists (
  select 1 from public."RESTAURANT" r where r.day_of_week = d.day
);

commit;
