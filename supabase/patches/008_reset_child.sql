-- Patch 008 (Reset to a fresh start, 21 Dec 2026): one function that wipes everything a child has
-- done, in a single step, so a dropped connection can never leave a half reset profile.
-- Deletes lessons and topic levels, history (including fishing rounds and race times), learning days,
-- all stars, Wardrobe and dorm items, badges, album finds and lost treasures, and clears the
-- character, theme colour and dorm. Keeps the name, year group, time limits, quiet hours,
-- read aloud and plaza games settings, and today's time used (so the daily limit still holds).
-- Safe to run more than once.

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
  update public.child_profiles set avatar = '{}'::jsonb, dorm = '{}'::jsonb, updated_at = now() where id = p_child_id;
end
$$;

revoke all on function public.reset_child(uuid) from public, anon;
grant execute on function public.reset_child(uuid) to authenticated;
