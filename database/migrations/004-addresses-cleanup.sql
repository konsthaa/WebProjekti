-- 004-addresses-cleanup.sql
-- ADDRESSES: "postal code" -> postal_code, drop the 'NOT NULL' text defaults,
-- require user_id. Run once per project. One transaction: on error nothing changes.
--
-- Check first (should return no rows):
--   select * from "ADDRESSES" where user_id is null
--     or 'NOT NULL' in (address, "postal code", city, country);

begin;

alter table public."ADDRESSES" rename column "postal code" to postal_code;

alter table public."ADDRESSES"
  alter column address drop default,
  alter column postal_code drop default,
  alter column city drop default,
  alter column country drop default;

alter table public."ADDRESSES" alter column user_id set not null;

commit;
