-- Revierte 20270102000000_roles.sql. Pegar completo en el SQL Editor. Se pierden los roles y las marcas de cierre.
-- Las invitaciones borradas de hogares cerrados no se recuperan (ya no servían). Solo vale antes de la migración 6.
begin;

do $$ begin
  if not exists (select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'household_members' and column_name = 'role') then
    raise exception 'La migración de roles no está aplicada';
  end if;
  if to_regprocedure('public.set_member_role(uuid,text)') is not null then
    raise exception 'Revierte antes la migración 6';
  end if;
end $$;

lock table public.households, public.household_members in share row exclusive mode;

drop trigger check_household_owner on public.household_members;
drop trigger after_membership_change on public.household_members;
drop trigger guard_membership on public.household_members;

-- Cuerpos originales de 20261228000000_hogares.sql
create or replace function public.create_household(p_name text) returns uuid language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if private.my_household() is not null then raise exception 'ALREADY_IN_HOUSEHOLD'; end if;
  insert into public.households (name, created_by) values (btrim(p_name), auth.uid()) returning id into h;
  insert into public.household_members (user_id, household_id) values (auth.uid(), h);
  return h;
end $$;

create or replace function public.join_household(p_code text) returns uuid language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if private.my_household() is not null then raise exception 'ALREADY_IN_HOUSEHOLD'; end if;
  update public.household_invites set used_at = now(), used_by = auth.uid()
  where code_hash = encode(sha256(convert_to(regexp_replace(upper(p_code), '[^A-Z0-9]', '', 'g'), 'UTF8')), 'hex')
    and used_at is null and expires_at > now()
  returning household_id into h;
  if h is null then raise exception 'INVALID_CODE'; end if;
  insert into public.household_members (user_id, household_id) values (auth.uid(), h);
  return h;
end $$;

drop function private.check_household_owner();
drop function private.after_membership_change();
drop function private.guard_membership();
drop function private.require_member(boolean);
drop index public.household_members_role_idx;
alter table public.household_members drop column role;
alter table public.households drop column closed_at;

-- Privilegios por defecto que tenía el proyecto antes de la migración
alter default privileges in schema public grant truncate, references, trigger on tables to anon, authenticated;
do $$ begin
  if current_setting('server_version_num')::int >= 170000 then
    execute 'alter default privileges in schema public grant maintain on tables to anon, authenticated';
  end if;
end $$;

commit;
