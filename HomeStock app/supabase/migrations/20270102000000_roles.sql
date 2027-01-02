-- Etapa 1: roles OWNER y MEMBER. Todo hogar con miembros tiene al menos un OWNER.
-- Pegar completo en el SQL Editor. Si algo falla, no se aplica nada.
-- Reversión: supabase/rollback/20270102000000_roles_reversion.sql
begin;

do $$ begin
  if to_regclass('public.catalog_products') is null then raise exception 'Falta la migración 20261231000000'; end if;
end $$;

-- Nadie cambia hogares ni membresías mientras se rellenan los roles
lock table public.households, public.household_members in share row exclusive mode;

alter table public.households add column closed_at timestamptz;
alter table public.household_members add column role text not null default 'member'
  constraint household_members_role_check check (role in ('owner', 'member'));

-- OWNER inicial: el creador si sigue siendo miembro; si no, el miembro más antiguo
update public.household_members m set role = 'owner'
from (
  select distinct on (x.household_id) x.household_id, x.user_id
  from public.household_members x join public.households h on h.id = x.household_id
  order by x.household_id, (x.user_id = h.created_by) desc nulls last, x.joined_at, x.user_id
) o
where m.household_id = o.household_id and m.user_id = o.user_id;

update public.households h set closed_at = now()
where not exists (select 1 from public.household_members m where m.household_id = h.id);
delete from public.household_invites i using public.households h
where h.id = i.household_id and h.closed_at is not null and i.used_at is null;

create index household_members_role_idx on public.household_members (household_id, role, joined_at);

-- Para las funciones de escritura (desde la migración 6): retiene la membresía del llamante mientras trabajan
create function private.require_member(p_owner boolean) returns uuid language plpgsql security definer set search_path = '' as $$
declare h uuid; r text;
begin
  select household_id, role into h, r from public.household_members where user_id = auth.uid() for share;
  if h is null then raise exception 'NO_HOUSEHOLD'; end if;
  if p_owner and r <> 'owner' then raise exception 'NOT_OWNER'; end if;
  return h;
end $$;

create function private.guard_membership() returns trigger language plpgsql security definer set search_path = '' as $$
declare closed timestamptz;
begin
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id or new.household_id <> old.household_id then raise exception 'MEMBERSHIP_IMMUTABLE'; end if;
  else
    -- El bloqueo ordena las altas con el cierre del hogar
    select closed_at into closed from public.households where id = new.household_id for no key update;
    if closed is not null then raise exception 'HOUSEHOLD_CLOSED'; end if;
  end if;
  return new;
end $$;
create trigger guard_membership before insert or update of user_id, household_id on public.household_members
  for each row execute function private.guard_membership();

create function private.after_membership_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  -- Todos los cambios de un hogar se ordenan por este bloqueo. Si el hogar se está borrando, no hay nada que hacer
  perform 1 from public.households where id = old.household_id for no key update;
  if not found then return null; end if;

  if not exists (select 1 from public.household_members where household_id = old.household_id) then
    update public.households set closed_at = now() where id = old.household_id;
    delete from public.household_invites where household_id = old.household_id and used_at is null;
  elsif tg_op = 'DELETE' and not exists (
    select 1 from public.household_members where household_id = old.household_id and role = 'owner') then
    update public.household_members set role = 'owner' where user_id = (
      select user_id from public.household_members where household_id = old.household_id order by joined_at, user_id limit 1);
  end if;
  return null;
end $$;
create trigger after_membership_change after delete or update of role on public.household_members
  for each row execute function private.after_membership_change();

-- Red de seguridad para cualquier vía (funciones, cascadas o el Dashboard): se revisa al confirmar
create function private.check_household_owner() returns trigger language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if tg_op = 'DELETE' then h := old.household_id; else h := new.household_id; end if;
  if exists (select 1 from public.households where id = h)
     and exists (select 1 from public.household_members where household_id = h)
     and not exists (select 1 from public.household_members where household_id = h and role = 'owner') then
    raise exception 'LAST_OWNER';
  end if;
  return null;
end $$;
create constraint trigger check_household_owner after insert or update or delete on public.household_members
  deferrable initially deferred for each row execute function private.check_household_owner();

create or replace function public.create_household(p_name text) returns uuid language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if private.my_household() is not null then raise exception 'ALREADY_IN_HOUSEHOLD'; end if;
  insert into public.households (name, created_by) values (btrim(p_name), auth.uid()) returning id into h;
  insert into public.household_members (user_id, household_id, role) values (auth.uid(), h, 'owner');
  return h;
end $$;

create or replace function public.join_household(p_code text) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  h uuid;
  hashed text := encode(sha256(convert_to(regexp_replace(upper(p_code), '[^A-Z0-9]', '', 'g'), 'UTF8')), 'hex');
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if private.my_household() is not null then raise exception 'ALREADY_IN_HOUSEHOLD'; end if;
  select household_id into h from public.household_invites where code_hash = hashed and used_at is null and expires_at > now();
  if h is null then raise exception 'INVALID_CODE'; end if;
  -- Primero el hogar y después la invitación: el mismo orden que usa el cierre
  perform 1 from public.households where id = h and closed_at is null for no key update;
  if not found then raise exception 'INVALID_CODE'; end if;
  update public.household_invites set used_at = now(), used_by = auth.uid()
  where code_hash = hashed and used_at is null and expires_at > now();
  if not found then raise exception 'INVALID_CODE'; end if;
  insert into public.household_members (user_id, household_id, role) values (auth.uid(), h, 'member');
  return h;
end $$;

revoke execute on function private.require_member(boolean), private.guard_membership(),
  private.after_membership_change(), private.check_household_owner() from public, anon, authenticated;

-- Las tablas futuras no dan ningún permiso a los clientes sin un grant explícito
alter default privileges in schema public revoke all on tables from anon, authenticated;

do $$ begin
  if exists (select 1 from public.household_members m where not exists (
      select 1 from public.household_members o where o.household_id = m.household_id and o.role = 'owner')) then
    raise exception 'Quedó un hogar con miembros y sin OWNER';
  end if;
end $$;

commit;
