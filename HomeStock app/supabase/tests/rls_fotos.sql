-- Solo válida ANTES de 20261231000000_catalogo_maestro.sql: esa migración desactiva las subidas por hogar.
-- SQL Editor, después de aplicar. Termina en ROLLBACK.
begin;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a3', 'a3@prueba.test', '{"username":"prueba_a3"}'),
  ('00000000-0000-0000-0000-0000000000c3', 'c3@prueba.test', '{"username":"prueba_c3"}'),
  ('00000000-0000-0000-0000-0000000000d3', 'd3@prueba.test', '{"username":"prueba_d3"}');
do $$
declare
  a text := '{"sub":"00000000-0000-0000-0000-0000000000a3","role":"authenticated"}';
  c text := '{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}';
  d text := '{"sub":"00000000-0000-0000-0000-0000000000d3","role":"authenticated"}';
  h uuid; p uuid; one text; two text; orphan text; msg text;
begin
  assert (select not public and file_size_limit = 1048576 and allowed_mime_types = array['image/jpeg']
    from storage.buckets where id = 'product-images'), 'bucket mal configurado';
  -- Permisos que usan las políticas
  assert has_schema_privilege('authenticated', 'private', 'usage'), 'uso del esquema private';
  assert has_function_privilege('authenticated', 'private.is_retired(text)', 'execute'), 'execute is_retired';
  assert has_function_privilege('authenticated', 'private.my_household()', 'execute'), 'execute my_household';
  assert not has_function_privilege('anon', 'private.is_retired(text)', 'execute'), 'anon no ejecuta';
  assert not has_table_privilege('authenticated', 'private.retired_images', 'select, insert, update, delete'), 'tabla expuesta';
  assert not has_schema_privilege('anon', 'private', 'usage'), 'anon usa private';
  assert (select count(*) = 0 from pg_proc where pronamespace = 'private'::regnamespace
    and has_function_privilege('anon', oid, 'execute')), 'anon ejecuta funciones privadas';
  assert (select array_agg(proname::text order by proname) = array['is_retired', 'my_household'] from pg_proc
    where pronamespace = 'private'::regnamespace and has_function_privilege('authenticated', oid, 'execute')), 'funciones privadas de más o de menos';
  assert (select bool_and(has_function_privilege('authenticated', oid, 'execute') and not has_function_privilege('anon', oid, 'execute'))
    from pg_proc where pronamespace = 'public'::regnamespace and proname in ('set_product_image', 'retire_image', 'retire_orphan_images')), 'permisos RPC';
  assert (select bool_and(r.rolbypassrls or r.rolsuper) from pg_proc f join pg_roles r on r.oid = f.proowner
    where f.proname in ('set_product_image', 'retire_orphan_images')), 'el propietario no puede leer storage.objects';
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', a, true);
  h := public.create_household('A3');
  p := public.create_product('Foto', (select id from public.categories where household_id = h limit 1), (select id from public.shopping_lists where household_id = h limit 1), 'unidad', 1, 0);
  one := h || '/' || p || '/' || gen_random_uuid() || '.jpg';
  two := h || '/' || p || '/' || gen_random_uuid() || '.jpg';
  orphan := h || '/' || p || '/' || gen_random_uuid() || '.jpg';

  msg := ''; begin perform public.set_product_image(p, one); exception when others then msg := sqlerrm; end;
  assert msg = 'IMAGE_NOT_FOUND', 'archivo inexistente';
  insert into storage.objects (bucket_id, name) values ('product-images', one), ('product-images', two);
  insert into storage.objects (bucket_id, name, created_at) values ('product-images', orphan, now() - interval '2 hours');
  msg := ''; begin insert into storage.objects (bucket_id, name) values ('product-images', h || '/' || gen_random_uuid() || '/' || gen_random_uuid() || '.jpg');
  exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'producto inexistente';

  assert public.set_product_image(p, one) is null, 'primera foto';
  msg := ''; begin perform public.retire_image(one); exception when others then msg := sqlerrm; end;
  assert msg = 'IMAGE_IN_USE', 'no se retira una foto en uso';

  perform set_config('request.jwt.claims', c, true);
  perform public.create_household('C3');
  assert (select count(*) from storage.objects where bucket_id = 'product-images') = 0, 'C ve fotos ajenas';
  msg := ''; begin insert into storage.objects (bucket_id, name) values ('product-images', h || '/' || p || '/' || gen_random_uuid() || '.jpg');
  exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'C sube a carpeta ajena';
  msg := ''; begin perform public.set_product_image(p, two); exception when others then msg := sqlerrm; end;
  assert msg = 'NOT_FOUND', 'C cambia producto ajeno';
  msg := ''; begin perform public.retire_image(two); exception when others then msg := sqlerrm; end;
  assert msg = 'INVALID_PATH', 'C retira ruta ajena';
  assert (select count(*) from public.retire_orphan_images()) = 0, 'C ve huérfanos ajenos';

  perform set_config('request.jwt.claims', d, true);
  assert (select count(*) from storage.objects where bucket_id = 'product-images') = 0, 'sin hogar ve fotos';
  msg := ''; begin perform public.set_product_image(p, two); exception when others then msg := sqlerrm; end;
  assert msg = 'NO_HOUSEHOLD', 'sin hogar';

  perform set_config('request.jwt.claims', a, true);
  assert public.set_product_image(p, two) = one, 'debe devolver la anterior';
  msg := ''; begin perform public.set_product_image(p, one); exception when others then msg := sqlerrm; end;
  assert msg = 'IMAGE_RETIRED', 'una ruta retirada no vuelve';
  assert (select count(*) from public.retire_orphan_images() x where x in (one, orphan)) = 2, 'huérfanos';

  -- is_retired solo informa al propio hogar
  assert private.is_retired(one), 'A consulta su ruta retirada';
  assert not private.is_retired(two), 'ruta en uso';
  perform set_config('request.jwt.claims', c, true);
  assert not private.is_retired(one), 'otro hogar averigua el estado';
  perform set_config('request.jwt.claims', d, true);
  assert not private.is_retired(one), 'sin hogar averigua el estado';

  -- La política de subida evalúa la función
  perform set_config('request.jwt.claims', a, true);
  orphan := h || '/' || p || '/' || gen_random_uuid() || '.jpg';
  perform public.retire_image(orphan);
  msg := ''; begin insert into storage.objects (bucket_id, name) values ('product-images', orphan);
  exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'se sube a una ruta retirada';

  -- La tabla no se toca directamente
  msg := ''; begin perform 1 from private.retired_images; exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'SELECT directo';
  msg := ''; begin insert into private.retired_images (path) values ('x'); exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'INSERT directo';
  msg := ''; begin update private.retired_images set path = 'x'; exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'UPDATE directo';
  msg := ''; begin delete from private.retired_images; exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'DELETE directo';

  perform set_config('role', 'anon', true);
  msg := ''; begin perform private.is_retired(one); exception when insufficient_privilege then msg := 'no'; end;
  assert msg = 'no', 'anon ejecuta is_retired';
end $$;
rollback;
