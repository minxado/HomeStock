-- Sin ON CONFLICT: si el bucket ya existe, la migración falla y no sobrescribe nada
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', false, 1048576, array['image/jpeg']);

alter table public.products add constraint products_image_path_own check (
  image_path is null or image_path like household_id::text || '/' || id::text || '/%');
create unique index products_image_path_unique on public.products (image_path);

-- Rutas retiradas: ya no se pueden asociar, y solo ellas se pueden borrar
create table private.retired_images (path text primary key, retired_at timestamptz not null default now());
alter table private.retired_images enable row level security;
revoke all on private.retired_images from public, anon, authenticated;

create function private.is_retired(p_path text) returns boolean language sql stable security definer set search_path = '' as
-- Solo responde sobre rutas del hogar de la sesión
$$ select exists (select 1 from private.retired_images
   where path = p_path and split_part(p_path, '/', 1) = private.my_household()::text) $$;

create function public.set_product_image(p_product uuid, p_path text) returns text
language plpgsql security definer set search_path = '' as $$
declare h uuid := private.my_household(); previous text;
begin
  if h is null then raise exception 'NO_HOUSEHOLD'; end if;
  select image_path into previous from public.products
    where id = p_product and household_id = h and archived_at is null for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if previous is not distinct from p_path then return null; end if;
  if p_path is not null then
    if p_path !~ ('^' || h::text || '/' || p_product::text || '/[0-9a-f-]{36}\.jpg$') then raise exception 'INVALID_PATH'; end if;
    perform pg_advisory_xact_lock(hashtextextended(p_path, 0));
    if private.is_retired(p_path) then raise exception 'IMAGE_RETIRED'; end if;
    perform 1 from storage.objects where bucket_id = 'product-images' and name = p_path;
    if not found then raise exception 'IMAGE_NOT_FOUND'; end if;
  end if;
  update public.products set image_path = p_path, updated_at = now() where id = p_product;
  if previous is not null then
    insert into private.retired_images (path) values (previous) on conflict do nothing;
  end if;
  return previous;
end $$;

-- Para una subida que no llegó a asociarse
create function public.retire_image(p_path text) returns void
language plpgsql security definer set search_path = '' as $$
declare h uuid := private.my_household();
begin
  if h is null then raise exception 'NO_HOUSEHOLD'; end if;
  if p_path is null or p_path !~ ('^' || h::text || '/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$') then raise exception 'INVALID_PATH'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_path, 0));
  if exists (select 1 from public.products where image_path = p_path) then raise exception 'IMAGE_IN_USE'; end if;
  insert into private.retired_images (path) values (p_path) on conflict do nothing;
end $$;

-- Retira los huérfanos de más de una hora y devuelve los que hay que borrar
create function public.retire_orphan_images() returns setof text
language plpgsql security definer set search_path = '' as $$
declare h uuid := private.my_household(); candidate text;
begin
  if h is null then raise exception 'NO_HOUSEHOLD'; end if;
  for candidate in
    select name from storage.objects
    where bucket_id = 'product-images' and (storage.foldername(name))[1] = h::text
      and (created_at < now() - interval '1 hour' or private.is_retired(name))
    order by name
  loop
    perform pg_advisory_xact_lock(hashtextextended(candidate, 0));
    if not exists (select 1 from public.products where image_path = candidate) then
      insert into private.retired_images (path) values (candidate) on conflict do nothing;
      return next candidate;
    end if;
  end loop;
end $$;

revoke execute on function private.is_retired(text), public.set_product_image(uuid, text),
  public.retire_image(text), public.retire_orphan_images() from public, anon, authenticated;
grant execute on function private.is_retired(text), public.set_product_image(uuid, text),
  public.retire_image(text), public.retire_orphan_images() to authenticated;

create policy product_images_read on storage.objects for select to authenticated
using (bucket_id = 'product-images' and (storage.foldername(objects.name))[1] = private.my_household()::text);

create policy product_images_insert on storage.objects for insert to authenticated
with check (bucket_id = 'product-images'
  and objects.name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}\.jpg$'
  and (storage.foldername(objects.name))[1] = private.my_household()::text
  and not private.is_retired(objects.name)
  and exists (select 1 from public.products p
    where p.id::text = (storage.foldername(objects.name))[2]
      and p.household_id = private.my_household() and p.archived_at is null));

create policy product_images_delete on storage.objects for delete to authenticated
using (bucket_id = 'product-images'
  and (storage.foldername(objects.name))[1] = private.my_household()::text
  and private.is_retired(objects.name));
