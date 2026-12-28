-- Pegar completo en el SQL Editor. Termina en ROLLBACK: no deja datos.
begin;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'a1@prueba.test', '{"username":"prueba_a1"}'),
  ('00000000-0000-0000-0000-0000000000c1', 'c1@prueba.test', '{"username":"prueba_c1"}'),
  ('00000000-0000-0000-0000-0000000000d1', 'd1@prueba.test', '{"username":"prueba_d1"}');
do $$
declare
  a text := '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}';
  c text := '{"sub":"00000000-0000-0000-0000-0000000000c1","role":"authenticated"}';
  d text := '{"sub":"00000000-0000-0000-0000-0000000000d1","role":"authenticated"}';
  code text; invite uuid; msg text;
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', d, true);
  msg := '';
  begin perform public.create_invite(); exception when others then msg := sqlerrm; end;
  assert msg = 'NO_HOUSEHOLD', 'sin hogar no se generan códigos';

  perform set_config('request.jwt.claims', a, true);
  perform public.create_household('Casa A1');
  code := public.create_invite();
  select id into invite from public.list_invites();
  msg := '';
  begin perform public.create_household('Otra'); exception when others then msg := sqlerrm; end;
  assert msg = 'ALREADY_IN_HOUSEHOLD', 'no se crea un segundo hogar';

  perform set_config('request.jwt.claims', c, true);
  perform public.create_household('Casa C1');
  assert (select count(*) from public.list_invites()) = 0, 'C no ve invitaciones ajenas';
  perform public.revoke_invite(invite);
  msg := '';
  begin perform public.join_household(code); exception when others then msg := sqlerrm; end;
  assert msg = 'ALREADY_IN_HOUSEHOLD', 'no se une quien ya tiene hogar';
  msg := '';
  begin perform count(*) from public.household_invites; exception when insufficient_privilege then msg := 'denegado'; end;
  assert msg = 'denegado', 'la tabla de invitaciones no se lee';

  perform set_config('request.jwt.claims', a, true);
  assert (select count(*) from public.list_invites()) = 1, 'otro hogar no pudo revocarla';
  perform set_config('role', 'postgres', true);
  update public.household_invites set expires_at = now() - interval '1 minute' where id = invite;
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', d, true);
  msg := '';
  begin perform public.join_household(code); exception when others then msg := sqlerrm; end;
  assert msg = 'INVALID_CODE', 'un código caducado no sirve';

  perform set_config('request.jwt.claims', a, true);
  code := public.create_invite();
  select id into invite from public.list_invites();
  perform public.revoke_invite(invite);
  perform set_config('request.jwt.claims', d, true);
  msg := '';
  begin perform public.join_household(code); exception when others then msg := sqlerrm; end;
  assert msg = 'INVALID_CODE', 'un código revocado no sirve';
end $$;
rollback;
