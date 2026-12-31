-- SQL Editor, después de aplicar. Termina en ROLLBACK.
begin;
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a4', 'a4@prueba.test', '{"username":"prueba_a4"}'),
  ('00000000-0000-0000-0000-0000000000c4', 'c4@prueba.test', '{"username":"prueba_c4"}'),
  ('00000000-0000-0000-0000-0000000000d4', 'd4@prueba.test', '{"username":"prueba_d4"}');
do $$
declare
  a text := '{"sub":"00000000-0000-0000-0000-0000000000a4","role":"authenticated"}';
  c text := '{"sub":"00000000-0000-0000-0000-0000000000c4","role":"authenticated"}';
  d text := '{"sub":"00000000-0000-0000-0000-0000000000d4","role":"authenticated"}';
  h uuid; list uuid; cat uuid; milk uuid; juice uuid; egg uuid; personal uuid; linked uuid; r jsonb; msg text; n int; q text;
begin
  assert (select count(*) from public.catalog_products) = 27, '27 productos';
  assert (select public and allowed_mime_types = array['image/png'] from storage.buckets where id = 'catalog-images'), 'bucket';
  assert (select array_agg(policyname::text order by policyname) from pg_policies
    where schemaname = 'storage' and policyname like 'product_images%') = array['product_images_read'], 'políticas';
  -- Funciones antiguas: ni PUBLIC, ni anon, ni authenticated (incluidos permisos heredados)
  assert (select count(*) from pg_proc where pronamespace in ('public'::regnamespace, 'private'::regnamespace)
    and proname in ('set_product_image', 'retire_image', 'retire_orphan_images', 'is_retired')) = 4, 'funciones antiguas';
  assert not exists (select 1 from pg_proc p where p.pronamespace in ('public'::regnamespace, 'private'::regnamespace)
    and p.proname in ('set_product_image', 'retire_image', 'retire_orphan_images', 'is_retired')
    and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')
      or exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) x
        where x.grantee = 0 and x.privilege_type = 'EXECUTE'))), 'función antigua ejecutable';
  -- Ninguna política permite escribir en Storage
  assert (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects' and cmd <> 'SELECT') = 0, 'política de escritura';
  -- Fila centinela para probar UPDATE y DELETE; desaparece con el ROLLBACK
  insert into storage.objects (bucket_id, name) values ('catalog-images', '__prueba_rls__.png');
  assert not has_function_privilege('anon', 'public.add_catalog_product(uuid,uuid,text,numeric,numeric)', 'execute'), 'anon agrega';
  assert not has_table_privilege('anon', 'public.catalog_products', 'select'), 'anon lee';
  select id into milk from public.catalog_products where name = 'Leche entera';
  select id into juice from public.catalog_products where name = 'Jugo de naranja';
  select id into egg from public.catalog_products where name = 'Huevos';

  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', a, true);
  h := public.create_household('A4');
  select id into list from public.shopping_lists where household_id = h limit 1;
  select id into cat from public.categories where household_id = h limit 1;

  foreach q in array array[
    'insert into public.catalog_products (category_id, name, unit, image_path) select category_id, ''X'', unit, image_path from public.catalog_products limit 1',
    'update public.catalog_products set name = ''X''',
    'delete from public.catalog_products',
    'update public.products set name = ''X''',
    'insert into storage.objects (bucket_id, name) values (''catalog-images'', ''x.png'')',
    'insert into storage.objects (bucket_id, name) values (''product-images'', ''' || h || '/x/y.jpg'')'
  ] loop
    msg := ''; begin execute q; exception when insufficient_privilege then msg := 'no'; end;
    assert msg = 'no', 'escritura permitida: ' || q;
  end loop;

  -- Un producto personal y el del catálogo conviven con el mismo nombre, en ambos órdenes
  personal := public.create_product('Leche entera', cat, list, 'unidad', 1, 0);
  r := public.add_catalog_product(milk, list, null, 1.5, 1);
  linked := (r->>'id')::uuid;
  assert r->>'status' = 'created' and linked <> personal, 'agregar';
  perform public.add_catalog_product(egg, list, null, 6, 2);
  perform public.create_product('Huevos', cat, list, 'unidad', 1, 0);
  msg := ''; begin perform public.create_product('leche entera', cat, list, 'unidad', 1, 0); exception when unique_violation then msg := 'no'; end;
  assert msg = 'no', 'dos personales con el mismo nombre';
  msg := ''; begin perform public.add_catalog_product(milk, list, null, 1, 0); exception when others then msg := sqlerrm; end;
  assert msg = 'ALREADY_ADDED', 'duplicado del maestro';
  msg := ''; begin perform public.add_catalog_product(juice, list, 'unidad', 1.5, 0); exception when check_violation then msg := 'no'; end;
  assert msg = 'no', 'decimal en unidad';

  msg := ''; begin perform public.update_product(linked, 'Otro', cat, list, 0); exception when others then msg := sqlerrm; end;
  assert msg = 'CATALOG_NAME_FIXED', 'nombre fijo';
  perform public.update_product(linked, 'Leche entera', cat, list, 2);
  perform public.update_product(personal, 'Leche de casa', cat, list, 0);

  select count(*) into n from public.categories where household_id = h and name = 'Lácteos';
  assert n = 1, 'categoría relacionada por nombre';
  perform public.add_catalog_product(juice, list, null, 1, 0);
  assert (select count(*) from public.categories where household_id = h and name = 'Bebidas') = 1, 'categoría creada';

  perform public.archive_product(linked);
  r := public.add_catalog_product(milk, list, null, 99, 99);
  assert r->>'status' = 'restored' and (r->>'id')::uuid = linked, 'restaurar';
  assert (select stock = 1.5 and min_stock = 2 and archived_at is null from public.products where id = linked), 'datos conservados';
  assert (select count(*) from public.inventory_movements where product_id = linked) = 1, 'sin movimiento nuevo';

  perform set_config('request.jwt.claims', c, true);
  h := public.create_household('C4');
  select id into list from public.shopping_lists where household_id = h limit 1;
  assert (select count(*) from public.products) = 0, 'C ve productos ajenos';
  assert public.add_catalog_product(milk, list, null, 1, 0)->>'status' = 'created', 'otro hogar agrega';
  assert (select count(*) from public.products) = 1, 'aislamiento';

  perform set_config('request.jwt.claims', d, true);
  msg := ''; begin perform public.add_catalog_product(milk, list, null, 1, 0); exception when others then msg := sqlerrm; end;
  assert msg = 'NO_HOUSEHOLD', 'sin hogar';

  perform set_config('role', 'postgres', true);
  msg := ''; begin update public.products set image_path = household_id || '/' || id || '/x.jpg' where id = linked;
  exception when check_violation then msg := 'no'; end;
  assert msg = 'no', 'imagen propia en producto del catálogo';
  update public.catalog_products set active = false where id = juice;
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', c, true);
  msg := ''; begin perform public.add_catalog_product(juice, list, null, 1, 0); exception when others then msg := sqlerrm; end;
  assert msg = 'CATALOG_UNAVAILABLE', 'inactivo';

  -- authenticated no modifica ni elimina archivos del catálogo
  begin
    update storage.objects set metadata = '{"x":1}' where bucket_id = 'catalog-images' and name = '__prueba_rls__.png';
    get diagnostics n = row_count;
  exception when insufficient_privilege then n := 0;
  end;
  assert n = 0, 'UPDATE en catalog-images';
  -- Supabase bloquea todo DELETE directo antes de mirar RLS; se abre esa guarda, como hace la API,
  -- solo dentro de esta transacción y solo sobre la fila centinela
  perform set_config('storage.allow_delete_query', 'true', true);
  begin
    delete from storage.objects where bucket_id = 'catalog-images' and name = '__prueba_rls__.png';
    get diagnostics n = row_count;
  exception when insufficient_privilege then n := 0;
  end;
  perform set_config('storage.allow_delete_query', 'false', true);
  assert n = 0, 'DELETE en catalog-images';

  perform set_config('role', 'postgres', true);
  assert (select metadata is null from storage.objects where bucket_id = 'catalog-images' and name = '__prueba_rls__.png'),
    'la fila centinela cambió o desapareció';
end $$;
rollback;
