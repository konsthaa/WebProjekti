begin;

alter table public."ADDRESSES"
  add column if not exists active boolean;

update public."ADDRESSES"
set active = true
where active is null;

alter table public."ADDRESSES"
  alter column active set default true,
  alter column active set not null;

commit;
