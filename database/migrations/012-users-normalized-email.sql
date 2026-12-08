-- Keep public user emails unique regardless of capitalization.
-- Run once on an existing Supabase project.

create unique index if not exists users_email_normalized_key
  on public."USERS" (lower(email));
