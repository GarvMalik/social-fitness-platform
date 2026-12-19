-- Character avatars (docs/characters/AVATAR_SYSTEM.md, D-022).
-- An avatar is stored as a small config of part ids, never as an image. Null means "use initials".
-- The server checks shape and size only; which parts exist and fit together is the app catalogue's job,
-- and an unknown part id falls back to the default part when drawn.

alter table public.profiles add column avatar jsonb
  check (avatar is null or (jsonb_typeof(avatar) = 'object' and pg_column_size(avatar) <= 2048));

create or replace function public.set_avatar(p_avatar jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := private.require_user();
  v_parts constant text[] := array[
    'face', 'skin', 'hair', 'hairColor', 'eyes', 'eyeColor', 'brows', 'nose', 'mouth', 'facialHair', 'details',
    'glasses', 'earItem', 'audio', 'headwear', 'headwearColor', 'outfit', 'outfitColor', 'outfitAccent', 'background'];
  v_key text;
  v_val jsonb;
begin
  if p_avatar is not null then
    if jsonb_typeof(p_avatar) <> 'object' or p_avatar->>'schema' is distinct from 'talkoot.avatar/1' then
      raise exception 'invalid_avatar';
    end if;
    for v_key, v_val in select * from jsonb_each(p_avatar) loop
      if v_key = any (v_parts) then
        if jsonb_typeof(v_val) <> 'string' or (v_val #>> '{}') !~ '^[a-z]{1,6}-[a-z0-9]{1,16}$' then
          raise exception 'invalid_avatar';
        end if;
      elsif v_key = 'catalogue' then
        if jsonb_typeof(v_val) <> 'string' or (v_val #>> '{}') !~ '^\d{1,3}\.\d{1,3}\.\d{1,3}$' then
          raise exception 'invalid_avatar';
        end if;
      elsif v_key = 'motion' then
        if jsonb_typeof(v_val) <> 'object' then raise exception 'invalid_avatar'; end if;
      elsif v_key <> 'schema' then
        raise exception 'invalid_avatar';
      end if;
    end loop;
  end if;
  update public.profiles set avatar = p_avatar where id = v_user;
  if not found then raise exception 'not_allowed'; end if;
end $$;

revoke all on function public.set_avatar(jsonb) from public, anon;
grant execute on function public.set_avatar(jsonb) to authenticated;
