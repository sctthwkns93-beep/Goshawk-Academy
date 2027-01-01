-- Patch 015 (Picture frames, 1 Jan 2027). Safe to run more than once. Nothing already saved is changed.
-- The pictures children choose for the frames in the hall and their Dorm. One row for each frame a child
-- has changed; no row means the original picture shows. Choosing another picture replaces the old one.
create table if not exists public.child_artwork (
  child_id    uuid not null references public.child_profiles (id) on delete cascade,
  frame       text not null check (frame ~ '^[a-z0-9_]{1,40}$'),     -- the frame's fixed id, e.g. 'hall_1', 'dorm_2'
  picture     text not null check (picture like 'data:image/jpeg;base64,%' and char_length(picture) < 300000),
  updated_at  timestamptz not null default now(),
  primary key (child_id, frame)
);
alter table public.child_artwork enable row level security;
drop policy if exists "own children: artwork" on public.child_artwork;
create policy "own children: artwork" on public.child_artwork for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
revoke all on public.child_artwork from anon;
grant select, insert, update, delete on public.child_artwork to authenticated;

-- At most 30 changed frames for each child, so one account cannot fill the database.
create or replace function public.check_artwork_limit()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  perform 1 from public.child_profiles where id = new.child_id for update; -- one at a time for each child
  if (select count(*) from public.child_artwork where child_id = new.child_id and frame <> new.frame) >= 30 then
    raise exception 'Too many pictures';
  end if;
  return new;
end
$$;
revoke all on function public.check_artwork_limit() from public, anon, authenticated;
drop trigger if exists artwork_limit on public.child_artwork;
create trigger artwork_limit before insert on public.child_artwork
  for each row execute function public.check_artwork_limit();
drop trigger if exists touch_child_artwork on public.child_artwork;
create trigger touch_child_artwork before update on public.child_artwork
  for each row execute function public.touch_updated_at();

-- Reset a child to a fresh start in one step (patches 008, 012, 013 and 014), now clearing these pictures too.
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
  delete from public.trip_photos where child_id = p_child_id;
  delete from public.child_artwork where child_id = p_child_id;
  update public.child_profiles set avatar = '{}'::jsonb, dorm = '{}'::jsonb, dig = '{}'::jsonb, updated_at = now() where id = p_child_id;
  perform public.give_welcome_stars(p_child_id);
end
$$;

revoke all on function public.reset_child(uuid) from public, anon;
grant execute on function public.reset_child(uuid) to authenticated;

-- Ask the API to notice the new table straight away.
notify pgrst, 'reload schema';
