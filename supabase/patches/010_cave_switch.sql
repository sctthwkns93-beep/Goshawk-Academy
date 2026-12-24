-- Patch 010 (Cave switch, 24 Dec 2026): parent switch for the cave beneath the school, per child.
-- Safe to run more than once. Nothing already saved is changed. The cave starts switched on.
alter table public.child_profiles
  add column if not exists cave_on boolean not null default true;

-- Ask the API to notice the new column straight away.
notify pgrst, 'reload schema';
