-- Strength workout logger: custom exercises, workouts, their exercises and sets.
-- A saved workout is a normal gym check-in (public.log_activity: same season rules, points and daily cap) plus
-- the detail below, written in one transaction by public.log_workout. The detail is private: only the owner can
-- read it (PREVIOUS values and personal records). Clients read through RLS and never write tables directly.
-- The built-in exercise library lives in the app (app/src/data/exercises.ts); rows keep a name snapshot.

-- ---------------------------------------------------------------- tables

create table public.custom_exercises (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  name               text not null check (char_length(btrim(name)) between 1 and 60),
  equipment          text not null check (equipment in ('barbell','dumbbell','cable','machine','bodyweight','band','kettlebell','other')),
  primary_muscles    text[] not null check (cardinality(primary_muscles) between 1 and 8
                       and primary_muscles <@ array['chest','back','shoulders','arms','core','glutes','legs','cardio']::text[]),
  secondary_muscles  text[] not null default '{}'
                       check (secondary_muscles <@ array['chest','back','shoulders','arms','core','glutes','legs','cardio']::text[]),
  created_at         timestamptz not null default now(),
  deleted_at         timestamptz
);
create unique index custom_exercises_name on public.custom_exercises (user_id, lower(btrim(name)), equipment) where deleted_at is null;

create table public.workouts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  activity_id   uuid not null unique references public.activities (id) on delete cascade,
  title         text check (title is null or char_length(title) <= 60),
  started_at    timestamptz not null,
  duration_min  int check (duration_min between 1 and 1440),
  created_at    timestamptz not null default now()
);
create index workouts_user_time on public.workouts (user_id, started_at desc);

create table public.workout_exercises (
  id                  uuid primary key default gen_random_uuid(),
  workout_id          uuid not null references public.workouts (id) on delete cascade,
  position            smallint not null check (position between 1 and 40),
  -- Library id (for example 'bench-press_barbell') or 'custom:<uuid>'.
  exercise_id         text not null check (char_length(exercise_id) between 1 and 80),
  custom_exercise_id  uuid references public.custom_exercises (id) on delete set null,
  name                text not null check (char_length(btrim(name)) between 1 and 60),
  equipment           text not null check (equipment in ('barbell','dumbbell','cable','machine','bodyweight','band','kettlebell','other')),
  muscles             text[] not null default '{}'
                        check (muscles <@ array['chest','back','shoulders','arms','core','glutes','legs','cardio']::text[]),
  superset            smallint check (superset between 1 and 40),
  rest_sec            smallint check (rest_sec between 1 and 600),
  note                text check (note is null or char_length(note) <= 280),
  unique (workout_id, position)
);
create index workout_exercises_custom on public.workout_exercises (custom_exercise_id) where custom_exercise_id is not null;

-- Completed sets only (unticked sets are not saved).
create table public.workout_sets (
  id                   uuid primary key default gen_random_uuid(),
  workout_exercise_id  uuid not null references public.workout_exercises (id) on delete cascade,
  position             smallint not null check (position between 1 and 50),
  weight_kg            numeric(6,2) not null default 0 check (weight_kg between 0 and 1000),
  reps                 smallint not null check (reps between 1 and 1000),
  unique (workout_exercise_id, position)
);

-- ---------------------------------------------------------------- writes

-- Max 200 custom exercises per person. Same name and equipment returns the existing one.
create or replace function public.create_custom_exercise(p_name text, p_equipment text, p_primary text[], p_secondary text[] default '{}')
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_primary text[] := private.clean_muscles(p_primary);
  v_id uuid;
begin
  if cardinality(v_primary) = 0 then raise exception 'invalid_exercise'; end if;
  select id into v_id from public.custom_exercises
  where user_id = v_user and deleted_at is null and lower(btrim(name)) = lower(btrim(p_name)) and equipment = p_equipment;
  if v_id is not null then return v_id; end if;
  if (select count(*) from public.custom_exercises where user_id = v_user and deleted_at is null) >= 200 then
    raise exception 'too_many_exercises';
  end if;
  insert into public.custom_exercises (user_id, name, equipment, primary_muscles, secondary_muscles)
  values (v_user, btrim(p_name), p_equipment, v_primary,
          array(select m from unnest(private.clean_muscles(p_secondary)) m where m <> all (v_primary)))
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.delete_custom_exercise(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  update public.custom_exercises set deleted_at = now() where id = p_id and user_id = v_user and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

-- Saves a workout as a gym check-in plus its detail. Idempotent on the client key like log_activity: a retry
-- returns the original outcome and writes no second copy of the detail.
-- p_exercises: [{exercise_id, custom_id, name, equipment, muscles, superset, rest_sec, note, sets: [{kg, reps}]}]
create or replace function public.log_workout(
  p_client_key uuid, p_started_at timestamptz, p_duration_min int, p_note text default null,
  p_visibility text default 'group', p_muscles text[] default null, p_share_public boolean default false,
  p_title text default null, p_exercises jsonb default '[]')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_result jsonb; v_activity uuid; v_workout uuid; v_ex uuid; v_custom uuid;
  e record; s record;
begin
  if jsonb_typeof(p_exercises) is distinct from 'array' or jsonb_array_length(p_exercises) not between 1 and 40 then
    raise exception 'invalid_workout';
  end if;
  if exists (select 1 from jsonb_array_elements(p_exercises) x
             where jsonb_typeof(x->'sets') is distinct from 'array' or jsonb_array_length(x->'sets') not between 1 and 50) then
    raise exception 'invalid_workout';
  end if;

  v_result := public.log_activity(p_client_key, 'gym', p_started_at, p_duration_min, p_note, p_visibility, p_muscles, p_share_public);
  v_activity := (v_result->>'activity_id')::uuid;

  select id into v_workout from public.workouts where activity_id = v_activity;
  if v_workout is null then
    insert into public.workouts (user_id, activity_id, title, started_at, duration_min)
    values (v_user, v_activity, nullif(btrim(p_title), ''), p_started_at, p_duration_min)
    returning id into v_workout;

    for e in select value as x, ordinality as pos from jsonb_array_elements(p_exercises) with ordinality loop
      v_custom := nullif(e.x->>'custom_id', '')::uuid;
      if v_custom is not null and not exists (select 1 from public.custom_exercises where id = v_custom and user_id = v_user) then
        raise exception 'not_allowed' using errcode = '42501';
      end if;
      insert into public.workout_exercises (workout_id, position, exercise_id, custom_exercise_id, name, equipment, muscles, superset, rest_sec, note)
      values (v_workout, e.pos, e.x->>'exercise_id', v_custom, btrim(e.x->>'name'), e.x->>'equipment',
              private.clean_muscles(array(select jsonb_array_elements_text(coalesce(e.x->'muscles', '[]')))),
              (e.x->>'superset')::smallint, nullif((e.x->>'rest_sec')::int, 0)::smallint, nullif(btrim(e.x->>'note'), ''))
      returning id into v_ex;
      for s in select value as x, ordinality as pos from jsonb_array_elements(e.x->'sets') with ordinality loop
        insert into public.workout_sets (workout_exercise_id, position, weight_kg, reps)
        values (v_ex, s.pos, coalesce((s.x->>'kg')::numeric, 0), (s.x->>'reps')::int);
      end loop;
    end loop;
  end if;

  return v_result || jsonb_build_object('workout_id', v_workout);
end $$;

-- ---------------------------------------------------------------- reads: your own only

alter table public.custom_exercises enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.workout_sets enable row level security;

create policy custom_exercises_read on public.custom_exercises for select to authenticated
  using (user_id = (select auth.uid()));
-- A deleted check-in hides its workout too.
create policy workouts_read on public.workouts for select to authenticated
  using (user_id = (select auth.uid())
         and exists (select 1 from public.activities a where a.id = activity_id and a.deleted_at is null));
create policy workout_exercises_read on public.workout_exercises for select to authenticated
  using (exists (select 1 from public.workouts w where w.id = workout_id and w.user_id = (select auth.uid())));
create policy workout_sets_read on public.workout_sets for select to authenticated
  using (exists (select 1 from public.workout_exercises we join public.workouts w on w.id = we.workout_id
                 where we.id = workout_exercise_id and w.user_id = (select auth.uid())));

revoke all on public.custom_exercises, public.workouts, public.workout_exercises, public.workout_sets from anon, authenticated;
grant select on public.custom_exercises, public.workouts, public.workout_exercises, public.workout_sets to authenticated;

revoke all on function
  public.create_custom_exercise(text, text, text[], text[]), public.delete_custom_exercise(uuid),
  public.log_workout(uuid, timestamptz, int, text, text, text[], boolean, text, jsonb)
  from public, anon;
grant execute on function
  public.create_custom_exercise(text, text, text[], text[]), public.delete_custom_exercise(uuid),
  public.log_workout(uuid, timestamptz, int, text, text, text[], boolean, text, jsonb)
  to authenticated;
