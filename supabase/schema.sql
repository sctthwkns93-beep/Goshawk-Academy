-- =====================================================================
-- Goshawk Academy: database setup
-- Run once in a NEW Supabase project: SQL Editor > New query > paste > Run.
-- Safe to keep in the repo: it contains no passwords or keys.
-- To move to another Supabase account later, run this file in the new
-- project, then copy the data across (see supabase/README.md).
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Families (one per parent login)
-- ---------------------------------------------------------------------
create table public.families (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null unique references auth.users (id) on delete cascade,
  sound_on    boolean not null default true,
  jar         jsonb not null default '{}'::jsonb, -- house points jar (patch 009)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Returns the family that belongs to the logged-in parent.
create or replace function public.my_family_id()
returns uuid
language sql stable security definer
set search_path = public
as $$
  select id from public.families where owner_id = auth.uid()
$$;

-- Create a family automatically when a parent signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.families (owner_id) values (new.id)
  on conflict (owner_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 2. Subjects (add a row to add a subject later; no restructuring)
-- ---------------------------------------------------------------------
create table public.subjects (
  key         text primary key,
  name        text not null,
  sort_order  smallint not null default 0,
  active      boolean not null default true
);

insert into public.subjects (key, name, sort_order) values
  ('english', 'English', 1),
  ('maths',   'Maths',   2),
  ('science', 'Science', 3);

-- Plaza mini games (fishing and later ones) log their time under this hidden subject (patch 003).
insert into public.subjects (key, name, sort_order, active) values
  ('plaza', 'School plaza games', 9, false);

-- ---------------------------------------------------------------------
-- 3. Child profiles (no surnames or dates of birth; pictures a child adds are in child_artwork)
-- ---------------------------------------------------------------------
create table public.child_profiles (
  id                   uuid primary key default gen_random_uuid(),
  family_id            uuid not null references public.families (id) on delete cascade,
  nickname             text not null check (char_length(trim(nickname)) between 1 and 20),
  year_group           smallint not null check (year_group between 2 and 6),  -- Year 2 since patch 011
  theme                text not null default 'ocean_reef',
  avatar               jsonb not null default '{}'::jsonb,   -- character look (avatar.character) and theme colour (avatar.accent)
  daily_limit_minutes  smallint check (daily_limit_minutes between 5 and 600),  -- null = no limit
  quiet_start          time,                                  -- null = no quiet hours
  quiet_end            time,
  auto_read_aloud      boolean not null default false,       -- read questions aloud automatically (patch 002)
  plaza_games_on       boolean not null default true,        -- plaza mini games switched on (patch 003)
  cave_on              boolean not null default true,        -- the cave's own switch: off shows the closed portal (patch 010)
  dorm                 jsonb not null default '{}'::jsonb,   -- dorm decorations and pets (patch 007)
  dig                  jsonb not null default '{}'::jsonb,   -- Time Machine coins and relics (patch 013)
  sort_order           smallint not null default 0,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create index on public.child_profiles (family_id);

-- True if the child belongs to the logged-in parent's family.
create or replace function public.is_my_child(p_child_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.child_profiles c
    join public.families f on f.id = c.family_id
    where c.id = p_child_id and f.owner_id = auth.uid()
  )
$$;

-- ---------------------------------------------------------------------
-- 4. Learning progress (shared by every subject)
-- ---------------------------------------------------------------------
-- Adaptive difficulty and strengths per topic.
create table public.topic_progress (
  child_id      uuid not null references public.child_profiles (id) on delete cascade,
  subject       text not null references public.subjects (key),
  topic_id      text not null,                 -- e.g. 'maths.y4.fractions.equivalent'
  level         numeric(4,2) not null default 1,
  attempts      integer not null default 0,
  correct       integer not null default 0,
  avg_time_ms   integer,
  recent        jsonb not null default '[]'::jsonb,  -- last results, newest first
  updated_at    timestamptz not null default now(),
  primary key (child_id, subject, topic_id)
);

-- Session history. id is created on the device so offline sessions sync once.
create table public.sessions (
  id                uuid primary key,
  child_id          uuid not null references public.child_profiles (id) on delete cascade,
  subject           text not null references public.subjects (key),
  activity          text not null,             -- e.g. 'quickfire', 'mtc', 'practice'
  topic_id          text,
  started_at        timestamptz not null,
  ended_at          timestamptz,
  duration_seconds  integer not null default 0 check (duration_seconds >= 0),
  questions         integer not null default 0,
  correct           integer not null default 0,
  stars_earned      integer not null default 0,
  details           jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now()
);
create index on public.sessions (child_id, started_at desc);

-- Time used per day, for the daily limit.
create table public.daily_usage (
  child_id    uuid not null references public.child_profiles (id) on delete cascade,
  day         date not null,
  seconds     integer not null default 0 check (seconds >= 0),
  updated_at  timestamptz not null default now(),
  primary key (child_id, day)
);

-- One row per day the child completed an activity (gentle streaks).
create table public.activity_days (
  child_id  uuid not null references public.child_profiles (id) on delete cascade,
  day       date not null,
  primary key (child_id, day)
);

-- ---------------------------------------------------------------------
-- 5. Rewards (shared by every subject)
-- ---------------------------------------------------------------------
-- Stars are a ledger: earning adds a row, buying adds a negative row.
-- This syncs safely from offline devices.
create table public.star_transactions (
  id          uuid primary key,                -- created on the device
  child_id    uuid not null references public.child_profiles (id) on delete cascade,
  amount      integer not null check (amount <> 0),
  reason      text not null,                   -- 'answer', 'round', 'purchase', 'bonus'
  ref         text,                            -- session id or item id
  created_at  timestamptz not null default now()
);
create index on public.star_transactions (child_id);

create view public.star_balances
with (security_invoker = true) as
  select child_id, coalesce(sum(amount), 0)::integer as balance
  from public.star_transactions
  group by child_id;

create table public.owned_items (
  child_id     uuid not null references public.child_profiles (id) on delete cascade,
  item_id      text not null,                  -- e.g. 'cg_outfit_12', 'cg_colour_red'
  acquired_at  timestamptz not null default now(),
  primary key (child_id, item_id)
);

create table public.badges_earned (
  child_id   uuid not null references public.child_profiles (id) on delete cascade,
  badge_id   text not null,                    -- e.g. 'maths.mtc.first_25'
  earned_at  timestamptz not null default now(),
  primary key (child_id, badge_id)
);

-- School supplies found in the fishing game (patch 003). The trophy room will read this.
create table public.fishing_finds (
  child_id   uuid not null references public.child_profiles (id) on delete cascade,
  item_id    text not null,                    -- stable id, e.g. 'calculator'
  found_at   timestamptz not null default now(),
  primary key (child_id, item_id)
);

-- The best photo of every animal from the Geography trips, for the journal (patch 014).
create table public.trip_photos (
  child_id  uuid not null references public.child_profiles (id) on delete cascade,
  place     text not null,                                  -- e.g. 'amazon'
  animal    text not null,                                  -- e.g. 'toucan'
  stars     smallint not null check (stars between 1 and 3),
  picture   text not null check (picture like 'data:image/jpeg;base64,%' and char_length(picture) < 150000),
  taken_on  date not null default current_date,
  primary key (child_id, place, animal)
);

-- The pictures children choose for the frames in the hall and their Dorm (patch 015). No row: the original shows.
create table public.child_artwork (
  child_id    uuid not null references public.child_profiles (id) on delete cascade,
  frame       text not null check (frame ~ '^[a-z0-9_]{1,40}$'),     -- the frame's fixed id, e.g. 'hall_1', 'dorm_2'
  picture     text not null check (picture like 'data:image/jpeg;base64,%' and char_length(picture) < 300000),
  updated_at  timestamptz not null default now(),
  primary key (child_id, frame)
);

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
create trigger artwork_limit before insert on public.child_artwork
  for each row execute function public.check_artwork_limit();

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
  delete from public.trip_photos where child_id = p_child_id;
  delete from public.child_artwork where child_id = p_child_id;
  update public.child_profiles set avatar = '{}'::jsonb, dorm = '{}'::jsonb, dig = '{}'::jsonb, updated_at = now() where id = p_child_id;
  perform public.give_welcome_stars(p_child_id);
end
$$;

revoke all on function public.reset_child(uuid) from public, anon;
grant execute on function public.reset_child(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- 6. Parent PIN (stored hashed; never readable by the app)
-- ---------------------------------------------------------------------
create table public.family_pins (
  family_id        uuid primary key references public.families (id) on delete cascade,
  pin_hash         text not null,
  failed_attempts  smallint not null default 0,
  locked_until     timestamptz,
  updated_at       timestamptz not null default now()
);

-- Has a PIN been set yet?
create or replace function public.has_pin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.family_pins where family_id = public.my_family_id())
$$;

-- Set the PIN the first time, or change it (old PIN required once one exists).
create or replace function public.set_pin(p_new_pin text, p_old_pin text default null)
returns boolean
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  v_family uuid := public.my_family_id();
  v_row public.family_pins;
begin
  if v_family is null then raise exception 'Not signed in'; end if;
  if p_new_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;

  select * into v_row from public.family_pins where family_id = v_family;
  if found then
    if p_old_pin is null or v_row.pin_hash <> crypt(p_old_pin, v_row.pin_hash) then
      return false;
    end if;
  end if;

  insert into public.family_pins (family_id, pin_hash)
  values (v_family, crypt(p_new_pin, gen_salt('bf')))
  on conflict (family_id) do update
    set pin_hash = excluded.pin_hash, failed_attempts = 0,
        locked_until = null, updated_at = now();
  return true;
end;
$$;

-- Check the PIN. Locks for 5 minutes after 5 wrong attempts.
-- Returns 'ok', 'wrong', 'locked' or 'no_pin'.
create or replace function public.verify_pin(p_pin text)
returns text
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  v_family uuid := public.my_family_id();
  v_row public.family_pins;
begin
  if v_family is null then raise exception 'Not signed in'; end if;
  select * into v_row from public.family_pins where family_id = v_family for update;
  if not found then return 'no_pin'; end if;
  if v_row.locked_until is not null and v_row.locked_until > now() then return 'locked'; end if;

  if v_row.pin_hash = crypt(p_pin, v_row.pin_hash) then
    update public.family_pins set failed_attempts = 0, locked_until = null where family_id = v_family;
    return 'ok';
  end if;

  update public.family_pins
    set locked_until = case when failed_attempts + 1 >= 5 then now() + interval '5 minutes' end,
        failed_attempts = case when failed_attempts + 1 >= 5 then 0 else failed_attempts + 1 end
    where family_id = v_family;
  return 'wrong';
end;
$$;

-- Forgotten PIN: the app asks for the email password again first.
-- Only allowed within 5 minutes of a fresh sign-in.
create or replace function public.reset_pin(p_new_pin text)
returns boolean
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  v_family uuid := public.my_family_id();
  v_iat bigint := (auth.jwt() ->> 'iat')::bigint;
begin
  if v_family is null then raise exception 'Not signed in'; end if;
  if p_new_pin !~ '^[0-9]{4}$' then raise exception 'PIN must be 4 digits'; end if;
  if v_iat is null or to_timestamp(v_iat) < now() - interval '5 minutes' then
    raise exception 'Please sign in again to reset the PIN';
  end if;
  insert into public.family_pins (family_id, pin_hash)
  values (v_family, crypt(p_new_pin, gen_salt('bf')))
  on conflict (family_id) do update
    set pin_hash = excluded.pin_hash, failed_attempts = 0,
        locked_until = null, updated_at = now();
  return true;
end;
$$;

-- ---------------------------------------------------------------------
-- 7. Keep updated_at current
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger touch_families       before update on public.families       for each row execute function public.touch_updated_at();
create trigger touch_child_profiles before update on public.child_profiles for each row execute function public.touch_updated_at();
create trigger touch_topic_progress before update on public.topic_progress for each row execute function public.touch_updated_at();
create trigger touch_daily_usage    before update on public.daily_usage    for each row execute function public.touch_updated_at();
create trigger touch_child_artwork  before update on public.child_artwork  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- 8. Row-level security: a family can only ever see its own data
-- ---------------------------------------------------------------------
alter table public.families          enable row level security;
alter table public.subjects          enable row level security;
alter table public.child_profiles    enable row level security;
alter table public.topic_progress    enable row level security;
alter table public.sessions          enable row level security;
alter table public.daily_usage       enable row level security;
alter table public.activity_days     enable row level security;
alter table public.star_transactions enable row level security;
alter table public.owned_items       enable row level security;
alter table public.badges_earned     enable row level security;
alter table public.fishing_finds     enable row level security;
alter table public.trip_photos       enable row level security;
alter table public.child_artwork     enable row level security;
alter table public.family_pins       enable row level security;  -- no policies: app cannot read it

create policy "own family: read"   on public.families for select to authenticated using (owner_id = auth.uid());
create policy "own family: update" on public.families for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "subjects: read" on public.subjects for select to authenticated using (true);

create policy "own children" on public.child_profiles for all to authenticated
  using (family_id = public.my_family_id())
  with check (family_id = public.my_family_id());

create policy "own children: progress" on public.topic_progress for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own children: sessions" on public.sessions for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own children: usage" on public.daily_usage for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own children: days" on public.activity_days for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own children: owned items" on public.owned_items for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own children: badges" on public.badges_earned for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own children: fishing finds" on public.fishing_finds for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));
create policy "own children: trip photos" on public.trip_photos for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));

create policy "own children: artwork" on public.child_artwork for all to authenticated
  using (public.is_my_child(child_id)) with check (public.is_my_child(child_id));

-- Star ledger: add and read only, never edit or delete.
create policy "own children: stars read" on public.star_transactions for select to authenticated
  using (public.is_my_child(child_id));
create policy "own children: stars add" on public.star_transactions for insert to authenticated
  with check (public.is_my_child(child_id));

-- Logged-out visitors get nothing.
revoke all on all tables in schema public from anon;
revoke execute on function public.has_pin(), public.set_pin(text, text),
  public.verify_pin(text), public.reset_pin(text) from anon, public;
grant execute on function public.has_pin(), public.set_pin(text, text),
  public.verify_pin(text), public.reset_pin(text) to authenticated;

-- Signed-in parents can use the tables (row-level security above still
-- limits each family to its own rows). Newer Supabase projects do not
-- grant this automatically.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.star_balances to authenticated;
grant execute on function public.my_family_id(), public.is_my_child(uuid) to authenticated;
