-- Patch 003 (Fishing game): saved school supplies, plaza games time, and a parent switch for plaza games.
-- Safe to run more than once.

-- 1. Plaza mini games log their time under this hidden "subject" so the daily time limit counts them.
insert into public.subjects (key, name, sort_order, active)
values ('plaza', 'School plaza games', 9, false)
on conflict (key) do nothing;

-- 2. School supplies a child has found while fishing (the future trophy room reads this table).
create table if not exists public.fishing_finds (
  child_id   uuid not null references public.child_profiles (id) on delete cascade,
  item_id    text not null,                    -- stable id, e.g. 'calculator'
  found_at   timestamptz not null default now(),
  primary key (child_id, item_id)
);
alter table public.fishing_finds enable row level security;
drop policy if exists "own children: fishing finds" on public.fishing_finds;
create policy "own children: fishing finds" on public.fishing_finds for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
revoke all on public.fishing_finds from anon;
grant select, insert, update, delete on public.fishing_finds to authenticated;

-- 3. Parent switch for all plaza mini games, per child (used by the parent area in a later step).
alter table public.child_profiles
  add column if not exists plaza_games_on boolean not null default true;
