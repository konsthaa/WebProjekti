-- Orders can be created only by the backend (service role), so users cannot
-- forge prices. Run only after the backend has the service role key.

begin;

drop policy if exists "Users can create their own orders" on public."ORDERS";
revoke insert on public."ORDERS" from anon, authenticated;

commit;
