-- Patch 014 (Geography trips, 28 Dec 2026). Safe to run more than once. Nothing already saved is changed.
-- The best photo of every animal a child has taken on their trips, for the journal. One row for each animal.
create table if not exists public.trip_photos (
  child_id  uuid not null references public.child_profiles (id) on delete cascade,
  place     text not null,                                  -- e.g. 'amazon'
  animal    text not null,                                  -- e.g. 'toucan'
  stars     smallint not null check (stars between 1 and 3),
  picture   text not null check (picture like 'data:image/jpeg;base64,%' and char_length(picture) < 150000),
  taken_on  date not null default current_date,
  primary key (child_id, place, animal)
);
alter table public.trip_photos enable row level security;
drop policy if exists "own children: trip photos" on public.trip_photos;
create policy "own children: trip photos" on public.trip_photos for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
revoke all on public.trip_photos from anon;
grant select, insert, update, delete on public.trip_photos to authenticated;

-- Reset a child to a fresh start in one step (patches 008, 012 and 013), now clearing the photos too.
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
  update public.child_profiles set avatar = '{}'::jsonb, dorm = '{}'::jsonb, dig = '{}'::jsonb, updated_at = now() where id = p_child_id;
  perform public.give_welcome_stars(p_child_id);
end
$$;

revoke all on function public.reset_child(uuid) from public, anon;
grant execute on function public.reset_child(uuid) to authenticated;

-- Ask the API to notice the new table straight away.
notify pgrst, 'reload schema';
