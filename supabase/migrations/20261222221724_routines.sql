-- Routines: a saved plan of exercises (with set counts and rest) that starts a workout in one tap.
-- A routine is private to its owner unless they share it; a shared routine can be read (and started) by people
-- who share an active group with the owner. Nothing about results (weights, reps) is stored in a routine, so
-- sharing a plan never shares anyone's numbers. Clients read through RLS and write only through the RPCs below.

create table public.routines (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 60),
  -- [{exercise_id, name, equipment, sets, rest_sec, superset}], cleaned by public.save_routine.
  exercises   jsonb not null check (jsonb_typeof(exercises) = 'array' and jsonb_array_length(exercises) between 1 and 40),
  shared      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  deleted_at  timestamptz
);
create index routines_user on public.routines (user_id, updated_at desc) where deleted_at is null;

-- Validates and rebuilds the exercise list, keeping only the known keys, so the table never holds stray data.
create or replace function private.clean_routine_exercises(p_exercises jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  v_out jsonb := '[]'::jsonb;
  v_ex jsonb;
  v_sets int;
  v_rest int;
  v_superset int;
begin
  if p_exercises is null or jsonb_typeof(p_exercises) <> 'array'
     or jsonb_array_length(p_exercises) not between 1 and 40 then
    raise exception 'invalid_routine';
  end if;
  for v_ex in select value from jsonb_array_elements(p_exercises) loop
    if jsonb_typeof(v_ex) <> 'object'
       or coalesce(char_length(v_ex->>'exercise_id'), 0) not between 1 and 80
       or coalesce(char_length(btrim(v_ex->>'name')), 0) not between 1 and 60
       or coalesce(v_ex->>'equipment', '') not in ('barbell','dumbbell','cable','machine','bodyweight','band','kettlebell','other')
       or coalesce(v_ex->>'sets', '') !~ '^\d{1,2}$' then
      raise exception 'invalid_routine';
    end if;
    v_sets := (v_ex->>'sets')::int;
    v_rest := case when coalesce(v_ex->>'rest_sec', '') ~ '^\d{1,3}$' then (v_ex->>'rest_sec')::int else 0 end;
    v_superset := case when coalesce(v_ex->>'superset', '') ~ '^\d{1,2}$' then (v_ex->>'superset')::int end;
    if v_sets not between 1 and 20 or v_rest > 600 or (v_superset is not null and v_superset not between 0 and 39) then
      raise exception 'invalid_routine';
    end if;
    v_out := v_out || jsonb_build_array(jsonb_build_object(
      'exercise_id', v_ex->>'exercise_id', 'name', btrim(v_ex->>'name'), 'equipment', v_ex->>'equipment',
      'sets', v_sets, 'rest_sec', v_rest, 'superset', v_superset));
  end loop;
  return v_out;
end $$;

-- Creates (p_id null) or updates one of your routines. Max 50 routines per person.
create or replace function public.save_routine(p_id uuid, p_name text, p_exercises jsonb, p_shared boolean default false)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_exercises jsonb := private.clean_routine_exercises(p_exercises);
  v_id uuid;
begin
  if coalesce(char_length(btrim(p_name)), 0) not between 1 and 60 then raise exception 'invalid_routine'; end if;
  if p_id is null then
    if (select count(*) from public.routines where user_id = v_user and deleted_at is null) >= 50 then
      raise exception 'too_many_routines';
    end if;
    insert into public.routines (user_id, name, exercises, shared)
    values (v_user, btrim(p_name), v_exercises, coalesce(p_shared, false))
    returning id into v_id;
  else
    update public.routines
    set name = btrim(p_name), exercises = v_exercises, shared = coalesce(p_shared, false), updated_at = now()
    where id = p_id and user_id = v_user and deleted_at is null
    returning id into v_id;
    if v_id is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  end if;
  return v_id;
end $$;

create or replace function public.delete_routine(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid := private.require_user();
begin
  update public.routines set deleted_at = now(), shared = false where id = p_id and user_id = v_user and deleted_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

-- ---------------------------------------------------------------- reads

alter table public.routines enable row level security;

create policy routines_read on public.routines for select to authenticated
  using (deleted_at is null and (user_id = (select auth.uid()) or (shared and private.shares_group(user_id))));

revoke all on public.routines from anon, authenticated;
grant select on public.routines to authenticated;

revoke all on function private.clean_routine_exercises(jsonb) from public, anon, authenticated;
revoke all on function public.save_routine(uuid, text, jsonb, boolean), public.delete_routine(uuid) from public, anon;
grant execute on function public.save_routine(uuid, text, jsonb, boolean), public.delete_routine(uuid) to authenticated;
