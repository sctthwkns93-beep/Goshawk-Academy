-- Patch 007 (Dorm room): where each child's dorm decorations sit, and later their pets' names.
-- Safe to run more than once.
-- The dorm column holds, for example:
--   { "spots": { "wall_1": "frame_butterfly", "beanbag": "beanbag_red" },
--     "pets": { "cat": { "name": "Tammy", "arrived": "2026-12-21" } } }
-- Buying still uses owned_items and star_transactions, so nothing else changes.
alter table public.child_profiles
  add column if not exists dorm jsonb not null default '{}'::jsonb;

-- Ask the API to notice the new column straight away.
notify pgrst, 'reload schema';
