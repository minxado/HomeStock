-- Requiere 20270102000000_roles.sql. Pegar completo en el SQL Editor de un proyecto de PRUEBAS. Termina en ROLLBACK.
begin;
insert into auth.users (id, email, raw_user_meta_data)
select ('00000000-0000-0000-0000-0000000000' || x)::uuid, x || '@roles.test', jsonb_build_object('username', 'roles_' || x)
from unnest(array['a1','b1','c1','d1','e1']) x;

do $$
declare
  a uuid := '00000000-0000-0000-0000-0000000000a1';
  b uuid := '00000000-0000-0000-0000-0000000000b1';
  c uuid := '00000000-0000-0000-0000-0000000000c1';
  d uuid := '00000000-0000-0000-0000-0000000000d1';
  e uuid := '00000000-0000-0000-0000-0000000000e1';
  h uuid; code text; spare text; blocked boolean; q text;
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', a)::text, true);
  h := public.create_household('Casa roles');
  assert (select role from public.household_members where user_id = a) = 'owner', 'quien crea es OWNER';
  code := public.create_invite();
  perform set_config('request.jwt.claims', json_build_object('sub', b)::text, true);
  perform public.join_household(code);
  assert (select role from public.household_members where user_id = b) = 'member', 'quien se une es MEMBER';

  -- Un MEMBER no puede escalar ni llamar funciones internas
  foreach q in array array[
    format('update public.household_members set role = ''owner'' where user_id = %L', b),
    format('insert into public.household_members (user_id, household_id, role) values (%L, %L, ''owner'')', c, h),
    format('delete from public.household_members where user_id = %L', a),
    format('update public.households set closed_at = now() where id = %L', h),
    'select private.require_member(false)']
  loop
    blocked := false;
    begin execute q; exception when insufficient_privilege then blocked := true; end;
    assert blocked, 'debió rechazarse: ' || q;
  end loop;

  perform set_config('role', 'postgres', true);
  set constraints all immediate;
  -- C es más antiguo que B
  insert into public.household_members (user_id, household_id, joined_at) values (c, h, now() - interval '1 day');

  blocked := false;
  begin update public.household_members set role = 'member' where user_id = a;
  exception when others then blocked := sqlerrm = 'LAST_OWNER'; end;
  assert blocked, 'no se puede degradar al último OWNER';

  blocked := false;
  begin update public.household_members set household_id = gen_random_uuid() where user_id = b;
  exception when others then blocked := sqlerrm = 'MEMBERSHIP_IMMUTABLE'; end;
  assert blocked, 'una membresía no cambia de hogar';

  -- Sale el último OWNER: asciende el más antiguo
  delete from public.household_members where user_id = a;
  assert (select role from public.household_members where user_id = c) = 'owner', 'asciende el más antiguo';
  assert (select role from public.household_members where user_id = b) = 'member', 'solo asciende uno';

  -- Se borra la cuenta del último OWNER
  delete from auth.users where id = c;
  assert (select role from public.household_members where user_id = b) = 'owner', 'asciende tras borrar la cuenta';

  -- Sale el último miembro: el hogar se cierra y conserva sus datos
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', b)::text, true);
  spare := public.create_invite();
  perform set_config('role', 'postgres', true);
  delete from public.household_members where user_id = b;
  assert (select closed_at is not null from public.households where id = h), 'hogar cerrado';
  assert (select count(*) from public.categories where household_id = h) = 8, 'los datos se conservan';
  assert not exists (select 1 from public.household_invites where household_id = h and used_at is null), 'sin invitaciones pendientes';

  blocked := false;
  begin insert into public.household_members (user_id, household_id, role) values (d, h, 'owner');
  exception when others then blocked := sqlerrm = 'HOUSEHOLD_CLOSED'; end;
  assert blocked, 'no se añaden miembros a un hogar cerrado';
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', d)::text, true);
  blocked := false;
  begin perform public.join_household(spare);
  exception when others then blocked := sqlerrm = 'INVALID_CODE'; end;
  assert blocked, 'el código de un hogar cerrado no sirve';

  -- Borrar un hogar completo no choca con los triggers
  perform set_config('request.jwt.claims', json_build_object('sub', e)::text, true);
  h := public.create_household('Casa borrable');
  perform set_config('role', 'postgres', true);
  delete from public.households where id = h;
  assert not exists (select 1 from public.household_members where user_id = e), 'la cascada funciona';

  -- Sin sesión solo se ejecuta username_available
  assert (select string_agg(p.proname, ',') from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname in ('public', 'private') and has_function_privilege('anon', p.oid, 'execute')
      and not exists (select 1 from pg_depend x where x.objid = p.oid and x.deptype = 'e')) = 'username_available',
    'hay funciones ejecutables sin sesión';

  -- Una tabla nueva no nace con permisos para los clientes
  create table public.prueba_privilegios (id int);
  assert not has_table_privilege('anon', 'public.prueba_privilegios', 'select,insert,update,delete,truncate')
     and not has_table_privilege('authenticated', 'public.prueba_privilegios', 'select,insert,update,delete,truncate'),
    'la tabla nueva tiene permisos';
end $$;
rollback;
