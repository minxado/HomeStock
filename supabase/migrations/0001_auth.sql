create schema private;
create table households (id uuid primary key default gen_random_uuid(), name text not null check (name <> ''), created_at timestamptz not null default now());
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text not null unique check (username ~ '^[a-z][a-z0-9_]{2,19}$'),
  display_name text not null check (display_name <> ''),
  household_id uuid references households, disabled_at timestamptz,
  created_at timestamptz not null default now());
create index on profiles (household_id);
create table household_invites (
  id uuid primary key default gen_random_uuid(), household_id uuid not null references households,
  code_hash text not null unique, created_by uuid references profiles,
  expires_at timestamptz not null, used_at timestamptz, used_by uuid references profiles on delete set null);
create table registration_attempts (created_at timestamptz not null default now());

create function private.current_household_id() returns uuid language sql stable security definer set search_path = '' as
$$ select household_id from public.profiles where id = auth.uid() and disabled_at is null $$;

alter table households enable row level security;
alter table profiles enable row level security;
alter table household_invites enable row level security;
alter table registration_attempts enable row level security;
revoke all on households, profiles, household_invites, registration_attempts from anon, authenticated;
grant all on households, profiles, household_invites, registration_attempts to service_role;
grant select on households, profiles to authenticated;
grant usage on schema private to authenticated;
revoke execute on function private.current_household_id() from public;
grant execute on function private.current_household_id() to authenticated;
create policy read_household on households for select to authenticated using (id = private.current_household_id());
create policy read_profiles on profiles for select to authenticated using (id = auth.uid() or household_id = private.current_household_id());

create function check_registration_code(p_hash text, p_setup boolean) returns boolean language sql security definer set search_path = '' as
$$ select case when p_setup then not exists (select 1 from public.profiles)
   else exists (select 1 from public.household_invites where code_hash = p_hash and used_at is null and expires_at > now()) end $$;

create function finalize_registration(p_user uuid, p_username text, p_name text, p_hash text, p_setup boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare inv public.household_invites;
begin
  perform pg_advisory_xact_lock(hashtext('register'));
  if p_setup then
    if exists (select 1 from public.profiles) then raise exception 'INVALID_CODE'; end if;
  else
    select * into inv from public.household_invites where code_hash = p_hash and used_at is null and expires_at > now() for update;
    if not found then raise exception 'INVALID_CODE'; end if;
  end if;
  insert into public.profiles (id, username, display_name, household_id) values (p_user, p_username, p_name, inv.household_id);
  if not p_setup then update public.household_invites set used_at = now(), used_by = p_user where id = inv.id; end if;
end $$;
revoke execute on function check_registration_code, finalize_registration from public, anon, authenticated;
grant execute on function check_registration_code, finalize_registration to service_role;
