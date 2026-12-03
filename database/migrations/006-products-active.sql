begin;

alter table public."PRODUCTS"
  add column if not exists active boolean not null default true;

commit;
