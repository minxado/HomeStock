create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z][a-z0-9_]{2,19}$'),
  created_at timestamptz not null default now()
);
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 60),
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create table public.household_members (
  user_id uuid primary key references public.profiles on delete cascade,
  household_id uuid not null references public.households on delete cascade,
  joined_at timestamptz not null default now()
);
create index on public.household_members (household_id);
create table public.household_invites (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  code_hash text not null unique,
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_by uuid references public.profiles on delete set null
);
create index on public.household_invites (household_id);

-- Perfil automático al registrarse
create function private.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, username) values (new.id, lower(btrim(new.raw_user_meta_data ->> 'username')));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

create function private.my_household() returns uuid language sql stable security definer set search_path = '' as
$$ select household_id from public.household_members where user_id = auth.uid() $$;

alter table public.profiles enable row level security;
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_invites enable row level security;

revoke all on public.profiles, public.households, public.household_members, public.household_invites from anon, authenticated;
grant select on public.profiles, public.households, public.household_members to authenticated;
grant all on public.profiles, public.households, public.household_members, public.household_invites to service_role;

create policy profiles_read on public.profiles for select to authenticated using (
  id = auth.uid() or exists (select 1 from public.household_members m
    where m.user_id = profiles.id and m.household_id = private.my_household()));
create policy households_read on public.households for select to authenticated using (id = private.my_household());
create policy members_read on public.household_members for select to authenticated using (household_id = private.my_household());

create function public.username_available(p_username text) returns boolean language sql stable security definer set search_path = '' as
$$ select not exists (select 1 from public.profiles where username = lower(btrim(p_username))) $$;

create function public.create_household(p_name text) returns uuid language plpgsql security definer set search_path = '' as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'NOT_AUTHENTICATED'; end if;
  if private.my_household() is not null then raise exception 'ALREADY_IN_HOUSEHOLD'; end if;
  insert into public.households (name, created_by) values (btrim(p_name), auth.uid()) returning id into h;
  insert into public.household_members (user_id, household_id) values (auth.uid(), h);
  return h;
end $$;

create function public.create_invite() returns text language plpgsql security definer set search_path = '' as $$
declare
  h uuid := private.my_household();
  bytes bytea := extensions.gen_random_bytes(12);
  code text := '';
begin
  if h is null then raise exception 'NO_HOUSEHOLD'; end if;
  for i in 0..11 loop
    code := code || substr('23456789ABCDEFGHJKLMNPQRSTUVWXYZ', get_byte(bytes, i) % 32 + 1, 1);
  end loop;
  insert into public.household_invites (household_id, code_hash, created_by, expires_at)
  values (h, encode(sha256(convert_to(code, 'UTF8')), 'hex'), auth.uid(), now() + interval '7 days');
  return code;
end $$;

create function public.join_household(p_code text) returns uuid language plpgsql security definer set search_path = '' as $$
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

create function public.list_invites() returns table (id uuid, created_at timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = '' as
$$ select i.id, i.created_at, i.expires_at from public.household_invites i
   where i.household_id = private.my_household() and i.used_at is null and i.expires_at > now() $$;

create function public.revoke_invite(p_id uuid) returns void language sql security definer set search_path = '' as
$$ delete from public.household_invites where id = p_id and household_id = private.my_household() and used_at is null $$;

revoke execute on function private.handle_new_user(), private.my_household(),
  public.username_available(text), public.create_household(text), public.create_invite(),
  public.join_household(text), public.list_invites(), public.revoke_invite(uuid) from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.my_household(), public.create_household(text), public.create_invite(),
  public.join_household(text), public.list_invites(), public.revoke_invite(uuid) to authenticated;
grant execute on function public.username_available(text) to anon, authenticated;
