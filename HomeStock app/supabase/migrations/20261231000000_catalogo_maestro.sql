-- Catálogo maestro. No borra archivos, buckets ni filas existentes.

-- Comprobación previa: detiene la migración si el bucket ya existe e informa de las imágenes previas
do $$
declare n bigint;
begin
  if exists (select 1 from storage.buckets where id = 'catalog-images') then raise exception 'El bucket catalog-images ya existe'; end if;
  select count(*) into n from public.products where image_path is not null;
  raise notice 'Productos con image_path: % (se conservan sin cambios)', n;
end $$;

create table public.catalog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and length(name) between 1 and 40),
  sort_order int not null);
create unique index catalog_categories_name_unique on public.catalog_categories (lower(name));

create table public.catalog_products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.catalog_categories,
  name text not null check (name = btrim(name) and length(name) between 1 and 60),
  detail text check (length(detail) <= 80),
  unit text not null check (unit in ('unidad','paquete','kg','g','l','ml')),
  image_path text not null check (image_path ~ '^[a-z0-9-]+\.png$'),
  active boolean not null default true,
  created_at timestamptz not null default now());
create unique index catalog_products_name_unique on public.catalog_products (lower(name));

alter table public.catalog_categories enable row level security;
alter table public.catalog_products enable row level security;
revoke all on public.catalog_categories, public.catalog_products from anon, authenticated;
grant select on public.catalog_categories, public.catalog_products to authenticated;
grant all on public.catalog_categories, public.catalog_products to service_role;
-- Los inactivos también se leen: un hogar puede seguir usando su imagen
create policy catalog_categories_read on public.catalog_categories for select to authenticated using (true);
create policy catalog_products_read on public.catalog_products for select to authenticated using (true);

alter table public.products add column catalog_product_id uuid references public.catalog_products;
alter table public.products add constraint products_catalog_without_own_image
  check (catalog_product_id is null or image_path is null);
-- Un producto maestro una sola vez por hogar, contando archivados
create unique index products_catalog_once on public.products (household_id, catalog_product_id)
  where catalog_product_id is not null;

-- El nombre único pasa a aplicarse solo entre productos personales
do $$
declare names text[];
begin
  select array_agg(indexname::text) into names from pg_indexes
   where schemaname = 'public' and tablename = 'products' and indexdef ilike '%lower(btrim(name))%';
  if coalesce(array_length(names, 1), 0) <> 1 then raise exception 'No se identificó el índice de nombres'; end if;
  execute format('drop index public.%I', names[1]);
end $$;
create unique index products_personal_name_unique on public.products (household_id, lower(btrim(name)))
  where archived_at is null and catalog_product_id is null;

create function private.protect_catalog_link() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.catalog_product_id is distinct from old.catalog_product_id then raise exception 'CATALOG_LINK_FIXED'; end if;
  if old.catalog_product_id is not null and new.name is distinct from old.name then raise exception 'CATALOG_NAME_FIXED'; end if;
  return new;
end $$;
create trigger protect_catalog_link before update on public.products
  for each row execute function private.protect_catalog_link();
revoke execute on function private.protect_catalog_link() from public, anon, authenticated;

create function public.add_catalog_product(p_catalog uuid, p_list uuid, p_unit text, p_stock numeric, p_min numeric)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h uuid := private.my_household();
  item public.catalog_products;
  category_name text;
  category uuid;
  existing public.products;
  new_id uuid;
begin
  if h is null then raise exception 'NO_HOUSEHOLD'; end if;
  select * into item from public.catalog_products where id = p_catalog and active;
  if not found then raise exception 'CATALOG_UNAVAILABLE'; end if;

  select * into existing from public.products where household_id = h and catalog_product_id = p_catalog for update;
  if found then
    if existing.archived_at is null then raise exception 'ALREADY_ADDED'; end if;
    -- Restaurar: conserva existencia, mínimo, unidad e historial. Solo cambia la lista si la suya se archivó
    perform 1 from public.shopping_lists where id = existing.default_list_id and archived_at is null for share;
    if not found then
      perform 1 from public.shopping_lists where id = p_list and household_id = h and archived_at is null for share;
      if not found then raise exception 'LIST_UNAVAILABLE'; end if;
      existing.default_list_id := p_list;
    end if;
    update public.products set archived_at = null, default_list_id = existing.default_list_id, updated_at = now()
     where id = existing.id;
    return jsonb_build_object('id', existing.id, 'status', 'restored');
  end if;

  perform 1 from public.shopping_lists where id = p_list and household_id = h and archived_at is null for share;
  if not found then raise exception 'LIST_UNAVAILABLE'; end if;
  select name into category_name from public.catalog_categories where id = item.category_id;
  insert into public.categories (household_id, name) values (h, category_name) on conflict do nothing;
  select id into category from public.categories where household_id = h and lower(btrim(name)) = lower(category_name);

  begin
    insert into public.products (household_id, category_id, default_list_id, name, unit, stock, min_stock, catalog_product_id)
    values (h, category, p_list, item.name, coalesce(p_unit, item.unit), p_stock, p_min, item.id)
    returning id into new_id;
  exception when unique_violation then raise exception 'ALREADY_ADDED';
  end;
  insert into public.inventory_movements (household_id, product_id, type, delta, stock_after, created_by)
  values (h, new_id, 'INITIAL', p_stock, p_stock, auth.uid());
  return jsonb_build_object('id', new_id, 'status', 'created');
end $$;
revoke execute on function public.add_catalog_product(uuid, uuid, text, numeric, numeric) from public, anon, authenticated;
grant execute on function public.add_catalog_product(uuid, uuid, text, numeric, numeric) to authenticated;

-- Lectura pública; sin políticas, así que la app no puede subir, listar ni borrar
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-images', 'catalog-images', true, 262144, array['image/png']);

-- Cierre de las subidas por hogar (los archivos y datos se conservan)
drop policy product_images_insert on storage.objects;
drop policy product_images_delete on storage.objects;
revoke execute on function public.set_product_image(uuid, text), public.retire_image(text),
  public.retire_orphan_images(), private.is_retired(text) from public, anon, authenticated;
do $$
begin
  if exists (select 1 from pg_proc where pronamespace in ('public'::regnamespace, 'private'::regnamespace)
      and proname in ('set_product_image', 'retire_image', 'retire_orphan_images', 'is_retired')
      and (has_function_privilege('anon', oid, 'execute') or has_function_privilege('authenticated', oid, 'execute'))) then
    raise exception 'Alguna función de fotografías sigue siendo ejecutable';
  end if;
end $$;

insert into public.catalog_categories (name, sort_order) values
  ('Frutas y verduras', 1), ('Lácteos', 2), ('Carnes', 3), ('Panadería', 4), ('Despensa', 5),
  ('Bebidas', 6), ('Limpieza', 7), ('Higiene', 8), ('Medicinas', 9), ('Mascotas', 10);

insert into public.catalog_products (image_path, name, category_id, unit, detail)
select v.file || '.png', v.name, c.id, v.unit, v.detail
from (values
  ('tomate','Tomates','Frutas y verduras','unidad','Maduros'),
  ('aguacate','Aguacates','Frutas y verduras','unidad',null),
  ('platano','Plátanos','Frutas y verduras','unidad',null),
  ('limon','Limones','Frutas y verduras','unidad',null),
  ('leche','Leche entera','Lácteos','l',null),
  ('huevos','Huevos','Lácteos','unidad',null),
  ('queso','Queso fresco','Lácteos','kg',null),
  ('yogur','Yogur natural','Lácteos','unidad','Sin azúcar'),
  ('mantequilla','Mantequilla','Lácteos','unidad','Con sal'),
  ('pollo','Muslos de pollo','Carnes','kg',null),
  ('arroz','Arroz blanco','Despensa','kg','Grano largo'),
  ('frijoles','Frijoles negros','Despensa','kg',null),
  ('pasta','Espagueti','Despensa','paquete',null),
  ('aceite','Aceite de girasol','Despensa','unidad','Botella'),
  ('cafe','Café molido','Despensa','paquete','Tostado medio'),
  ('galletas','Galletas con chispas','Despensa','paquete',null),
  ('tortillas','Tortillas de maíz','Panadería','paquete',null),
  ('pan','Pan de caja','Panadería','paquete',null),
  ('jugo','Jugo de naranja','Bebidas','l',null),
  ('agua','Agua purificada','Bebidas','unidad','Garrafón'),
  ('lavaplatos','Jabón para platos','Limpieza','unidad',null),
  ('papel','Papel higiénico','Limpieza','paquete',null),
  ('detergente','Detergente líquido','Limpieza','unidad',null),
  ('champu','Champú','Higiene','unidad',null),
  ('pasta-dental','Pasta dental','Higiene','unidad',null),
  ('curitas','Curitas','Medicinas','paquete',null),
  ('croquetas','Croquetas para perro','Mascotas','kg',null)
) as v(file, name, category, unit, detail)
join public.catalog_categories c on c.name = v.category;
