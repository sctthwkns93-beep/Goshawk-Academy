-- Patch 009 (House points jar, 23 Dec 2026): the family's shared jar.
-- Safe to run more than once. Nothing already saved is changed.
-- The jar column holds, for example:
--   { "started": "2026-12-23T09:00:00Z", "size": 200, "reward": "Film night", "filled": 3 }
-- House points themselves are worked out from the lessons and practice already saved.
alter table public.families
  add column if not exists jar jsonb not null default '{}'::jsonb;

-- Ask the API to notice the new column straight away.
notify pgrst, 'reload schema';
