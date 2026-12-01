-- 002-add-lunch-menu-image-url.sql
-- The backend reads "LUNCH MENU".image_url; without it GET /api/v1/lunch-menu fails.
-- Safe to run in any project, also if the column already exists.

alter table public."LUNCH MENU"
  add column if not exists image_url text;
