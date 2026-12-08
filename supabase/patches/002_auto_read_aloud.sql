-- Patch 002 (Phase 9): read questions aloud automatically, set per child in the parent area.
-- Safe to run more than once.
alter table public.child_profiles
  add column if not exists auto_read_aloud boolean not null default false;
