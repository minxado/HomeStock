begin;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a2', 'a2@prueba.test', '{"username":"prueba_a2"}'),
  ('00000000-0000-0000-0000-0000000000c2', 'c2@prueba.test', '{"username":"prueba_c2"}');
do $$
declare
  a text := '{"sub":"00000000-0000-0000-0000-0000000000a2","role":"authenticated"}';
  c text := '{"sub":"00000000-0000-0000-0000-0000000000c2","role":"authenticated"}';
  cat uuid; list uuid; other uuid; p uuid; ok boolean;
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', a, true);
  perform public.create_household('A2');
  select id into cat from public.categories limit 1;
  select id into list from public.shopping_lists limit 1;
  p := public.create_product('Leche', cat, list, 'unidad', 2, 1);
  assert (select count(*) from public.inventory_movements where type = 'INITIAL') = 1, 'falta INITIAL';
  ok := false; begin perform public.create_product(' leche ', cat, list, 'unidad', 1, 0); exception when unique_violation then ok := true; end;
  assert ok, 'nombre duplicado';
  ok := false; begin perform public.create_product('Pan', cat, list, 'unidad', 1.5, 0); exception when check_violation then ok := true; end;
  assert ok, 'decimal en unidades';
  ok := false; begin perform public.create_product('Arroz', cat, list, 'kg', -1, 0); exception when check_violation then ok := true; end;
  assert ok, 'negativo';
  ok := false; begin update public.products set stock = 99; exception when insufficient_privilege then ok := true; end;
  assert ok, 'escritura directa';
  ok := false; begin perform public.archive_list(list); exception when others then ok := sqlerrm = 'LIST_IN_USE'; end;
  assert ok, 'lista en uso';

  perform set_config('request.jwt.claims', c, true);
  perform public.create_household('C2');
  assert (select count(*) from public.products) = 0, 'C ve productos ajenos';
  assert (select count(*) from public.shopping_lists) = 3, 'C ve listas ajenas';
  select id into other from public.shopping_lists limit 1;
  ok := false; begin perform public.create_product('X', cat, other, 'unidad', 1, 0); exception when foreign_key_violation then ok := true; end;
  assert ok, 'categoria ajena';
  ok := false; begin perform public.archive_product(p); exception when others then ok := sqlerrm = 'NOT_FOUND'; end;
  assert ok, 'archivar ajeno';
end $$;
rollback;
