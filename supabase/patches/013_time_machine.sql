-- Patch 013 (Time Machine, 27 Dec 2026). Safe to run more than once. Nothing already saved is changed.
-- The dig column holds a child's cave coins and the relics they have found, for example:
--   { "coins": 45, "relics": { "victorians.slate": "2026-12-27" } }
alter table public.child_profiles
  add column if not exists dig jsonb not null default '{}'::jsonb;

-- Reset a child to a fresh start in one step (patches 008 and 012), now clearing the dig too.
create or replace function public.reset_child(p_child_id uuid)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_my_child(p_child_id) then raise exception 'Not your child'; end if;
  delete from public.topic_progress where child_id = p_child_id;
  delete from public.sessions where child_id = p_child_id;
  delete from public.activity_days where child_id = p_child_id;
  delete from public.star_transactions where child_id = p_child_id;
  delete from public.owned_items where child_id = p_child_id;
  delete from public.badges_earned where child_id = p_child_id;
  delete from public.fishing_finds where child_id = p_child_id;
  update public.child_profiles set avatar = '{}'::jsonb, dorm = '{}'::jsonb, dig = '{}'::jsonb, updated_at = now() where id = p_child_id;
  perform public.give_welcome_stars(p_child_id);
end
$$;

revoke all on function public.reset_child(uuid) from public, anon;
grant execute on function public.reset_child(uuid) to authenticated;

-- Ask the API to notice the new column straight away.
notify pgrst, 'reload schema';
