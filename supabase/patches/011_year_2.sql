-- Patch 011 (Year 2, 26 Dec 2026): a child can be in Year 2. Before this only Years 3 to 6 were allowed.
-- Safe to run more than once. Nothing already saved is changed.
alter table public.child_profiles
  drop constraint if exists child_profiles_year_group_check;
alter table public.child_profiles
  add constraint child_profiles_year_group_check check (year_group between 2 and 6);
