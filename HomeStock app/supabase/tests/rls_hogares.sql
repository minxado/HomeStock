-- Pegar completo en el SQL Editor. Termina en ROLLBACK: no deja datos.
begin;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@prueba.test', '{"username":"prueba_a"}'),
  ('00000000-0000-0000-0000-00000000000b', 'b@prueba.test', '{"username":"prueba_b"}'),
  ('00000000-0000-0000-0000-00000000000c', 'c@prueba.test', '{"username":"prueba_c"}');

do $$
declare
  a text := '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';
  b text := '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}';
  c text := '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';
  code text; blocked boolean;
begin
  perform set_config('role', 'authenticated', true);

  perform set_config('request.jwt.claims', a, true);
  assert (select count(*) from public.households) = 0, 'sin hogar no debe ver hogares';
  perform public.create_household('Casa A');
  code := public.create_invite();
  assert (select count(*) from public.households) = 1, 'A debe ver su hogar';

  perform set_config('request.jwt.claims', c, true);
  perform public.create_household('Casa C');
  assert (select count(*) from public.households) = 1, 'C solo ve el suyo';
  assert (select count(*) from public.profiles) = 1, 'C no ve perfiles ajenos';

  perform set_config('request.jwt.claims', b, true);
  assert (select count(*) from public.households) = 0, 'B aún no ve nada';
  blocked := false;
  begin
    insert into public.household_members (user_id, household_id) values (auth.uid(), gen_random_uuid());
  exception when insufficient_privilege then blocked := true;
  end;
  assert blocked, 'no debe poder unirse escribiendo la tabla';
  perform public.join_household(lower(code));
  assert (select count(*) from public.household_members) = 2, 'B ve a los dos integrantes';
  assert (select count(*) from public.profiles) = 2, 'B ve los dos perfiles';

  -- C sale de su hogar (como administrador) e intenta reutilizar el código
  perform set_config('role', 'postgres', true);
  delete from public.household_members where user_id = '00000000-0000-0000-0000-00000000000c';
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', c, true);
  blocked := false;
  begin perform public.join_household(code);
  exception when others then blocked := sqlerrm = 'INVALID_CODE';
  end;
  assert blocked, 'un código usado no debe servir';

  perform set_config('role', 'anon', true);
  blocked := false;
  begin perform count(*) from public.households;
  exception when insufficient_privilege then blocked := true;
  end;
  assert blocked, 'sin sesión no se puede leer';
end $$;
rollback;
