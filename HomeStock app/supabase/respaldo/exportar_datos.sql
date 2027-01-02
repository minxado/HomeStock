-- SOLO LECTURA. Devuelve en una celda (columna "respaldo") los datos del proyecto en un mismo instante.
-- Después: node supabase/respaldo/respaldo.mjs <archivo donde guardaste la celda>
-- El resultado contiene correos y datos de tu hogar: guárdalo FUERA del repositorio y no lo compartas.
-- No incluye contraseñas, sesiones ni códigos de invitación.
select jsonb_build_object(
  'formato', 1,
  'fecha', now(),
  'version', current_setting('server_version'),
  'conteos', jsonb_build_object(
    'public.catalog_categories', (select count(*) from public.catalog_categories),
    'public.catalog_products', (select count(*) from public.catalog_products),
    'public.profiles', (select count(*) from public.profiles),
    'public.households', (select count(*) from public.households),
    'public.household_members', (select count(*) from public.household_members),
    'public.household_invites', (select count(*) from public.household_invites),
    'public.categories', (select count(*) from public.categories),
    'public.shopping_lists', (select count(*) from public.shopping_lists),
    'public.products', (select count(*) from public.products),
    'public.inventory_movements', (select count(*) from public.inventory_movements),
    'private.retired_images', (select count(*) from private.retired_images),
    'auth.users', (select count(*) from auth.users),
    'storage.objects', (select count(*) from storage.objects)),
  'tablas', jsonb_build_object(
    'public.catalog_categories', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.catalog_categories t),
    'public.catalog_products', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.catalog_products t),
    'public.profiles', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.profiles t),
    'public.households', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.households t),
    'public.household_members', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.household_members t),
    'public.household_invites', (select coalesce(jsonb_agg(to_jsonb(t) - 'code_hash'), '[]') from public.household_invites t),
    'public.categories', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.categories t),
    'public.shopping_lists', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.shopping_lists t),
    'public.products', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from public.products t),
    'public.inventory_movements', (select coalesce(jsonb_agg(to_jsonb(t) order by t.seq), '[]') from public.inventory_movements t),
    'private.retired_images', (select coalesce(jsonb_agg(to_jsonb(t)), '[]') from private.retired_images t)),
  'usuarios', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'email', email,
      'username', raw_user_meta_data ->> 'username')), '[]') from auth.users),
  'buckets', (select coalesce(jsonb_agg(to_jsonb(b)), '[]') from storage.buckets b),
  'objetos', (select coalesce(jsonb_agg(jsonb_build_object('bucket', bucket_id, 'name', name,
      'size', metadata ->> 'size')), '[]') from storage.objects)
) as respaldo;
