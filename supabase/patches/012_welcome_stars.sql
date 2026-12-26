-- Patch 012 (Welcome stars, 26 Dec 2026). Safe to run more than once.
-- Children who already have a profile are not changed.

-- Welcome stars (patch 012): every new profile starts with 50 stars, and so does a fresh start.
-- The reason 'welcome' keeps them out of "stars earned" (badges, trophies and parent totals).
create or replace function public.give_welcome_stars(p_child_id uuid)
returns void
language sql security definer
set search_path = public
as $$
  insert into public.star_transactions (id, child_id, amount, reason, ref)
  values (gen_random_uuid(), p_child_id, 50, 'welcome', 'welcome');
$$;

create or replace function public.welcome_new_child()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  perform public.give_welcome_stars(new.id);
  return new;
end
$$;

-- Only the database itself may call these, so the app cannot hand out extra stars with them.
revoke all on function public.give_welcome_stars(uuid) from public, anon, authenticated;
revoke all on function public.welcome_new_child() from public, anon, authenticated;

drop trigger if exists welcome_stars on public.child_profiles;
create trigger welcome_stars after insert on public.child_profiles
  for each row execute function public.welcome_new_child();

-- Reset a child to a fresh start in one step (patch 008).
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
  perform public.give_welcome_stars(p_child_id);
end
$$;

revoke all on function public.reset_child(uuid) from public, anon;
grant execute on function public.reset_child(uuid) to authenticated;
