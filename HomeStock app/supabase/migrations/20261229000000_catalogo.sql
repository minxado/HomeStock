create table public.categories (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null default private.my_household() references public.households on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 40),
  sort_order int not null default 100,
  unique (id, household_id));
create unique index on public.categories (household_id, lower(btrim(name)));
create table public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null default private.my_household() references public.households on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 40),
  archived_at timestamptz,
  unique (id, household_id));
create unique index on public.shopping_lists (household_id, lower(btrim(name))) where archived_at is null;
create table public.products (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households on delete cascade,
  category_id uuid not null,
  default_list_id uuid not null,
  name text not null check (length(btrim(name)) between 1 and 60),
  unit text not null check (unit in ('unidad','paquete','kg','g','l','ml')),
  stock numeric(12,3) not null check (stock >= 0),
  min_stock numeric(12,3) not null check (min_stock >= 0),
  image_path text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (unit not in ('unidad','paquete') or (stock = trunc(stock) and min_stock = trunc(min_stock))),
  unique (id, household_id),
  foreign key (category_id, household_id) references public.categories (id, household_id),
  foreign key (default_list_id, household_id) references public.shopping_lists (id, household_id));
create unique index on public.products (household_id, lower(btrim(name))) where archived_at is null;
create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  seq bigint generated always as identity,
  household_id uuid not null references public.households on delete cascade,
  product_id uuid not null,
  type text not null check (type in ('INITIAL','PURCHASE','CONSUME','DEPLETED','ADJUSTMENT','UNDO')),
  delta numeric(12,3) not null,
  stock_after numeric(12,3) not null check (stock_after >= 0),
  created_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(),
  foreign key (product_id, household_id) references public.products (id, household_id) on delete cascade);
create index on public.inventory_movements (product_id, seq desc);

alter table public.categories enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.products enable row level security;
alter table public.inventory_movements enable row level security;
revoke all on public.categories, public.shopping_lists, public.products, public.inventory_movements from anon, authenticated;
grant all on public.categories, public.shopping_lists, public.products, public.inventory_movements to service_role;
grant select on public.categories, public.shopping_lists, public.products, public.inventory_movements to authenticated;
grant insert (name), update (name), delete on public.categories to authenticated;
grant insert (name), update (name) on public.shopping_lists to authenticated;
create policy own on public.categories to authenticated using (household_id = private.my_household()) with check (household_id = private.my_household());
create policy own on public.shopping_lists to authenticated using (household_id = private.my_household()) with check (household_id = private.my_household());
create policy own_read on public.products for select to authenticated using (household_id = private.my_household());
create policy own_read on public.inventory_movements for select to authenticated using (household_id = private.my_household());

create function private.seed_household() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.shopping_lists (household_id, name) select new.id, unnest(array['Supermercado','Mercado','Farmacia']);
  insert into public.categories (household_id, name)
  select new.id, unnest(array['Frutas y verduras','Lácteos','Carnes','Despensa','Limpieza','Higiene','Medicinas','Otros']);
  return new;
end $$;
create trigger seed_household after insert on public.households for each row execute function private.seed_household();
-- Hogares que ya existían
insert into public.shopping_lists (household_id, name)
  select h.id, n from public.households h, unnest(array['Supermercado','Mercado','Farmacia']) n;
insert into public.categories (household_id, name)
  select h.id, n from public.households h, unnest(array['Frutas y verduras','Lácteos','Carnes','Despensa','Limpieza','Higiene','Medicinas','Otros']) n;

create function public.create_product(p_name text, p_category uuid, p_list uuid, p_unit text, p_stock numeric, p_min numeric)
returns uuid language plpgsql security definer set search_path = '' as $$
declare h uuid := private.my_household(); p uuid;
begin
  if h is null then raise exception 'NO_HOUSEHOLD'; end if;
  perform 1 from public.shopping_lists where id = p_list and household_id = h and archived_at is null for share;
  if not found then raise exception 'LIST_UNAVAILABLE'; end if;
  insert into public.products (household_id, category_id, default_list_id, name, unit, stock, min_stock)
  values (h, p_category, p_list, btrim(p_name), p_unit, p_stock, p_min) returning id into p;
  insert into public.inventory_movements (household_id, product_id, type, delta, stock_after, created_by)
  values (h, p, 'INITIAL', p_stock, p_stock, auth.uid());
  return p;
end $$;
create function public.update_product(p_id uuid, p_name text, p_category uuid, p_list uuid, p_min numeric)
returns void language plpgsql security definer set search_path = '' as $$
declare h uuid := private.my_household();
begin
  perform 1 from public.shopping_lists where id = p_list and household_id = h and archived_at is null for share;
  if not found then raise exception 'LIST_UNAVAILABLE'; end if;
  update public.products set name = btrim(p_name), category_id = p_category, default_list_id = p_list, min_stock = p_min, updated_at = now()
  where id = p_id and household_id = h and archived_at is null;
  if not found then raise exception 'NOT_FOUND'; end if;
end $$;
create function public.archive_product(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.products set archived_at = now() where id = p_id and household_id = private.my_household() and archived_at is null;
  if not found then raise exception 'NOT_FOUND'; end if;
end $$;
create function public.archive_list(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare h uuid := private.my_household();
begin
  perform 1 from public.shopping_lists where id = p_id and household_id = h for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if exists (select 1 from public.products where default_list_id = p_id and archived_at is null) then raise exception 'LIST_IN_USE'; end if;
  update public.shopping_lists set archived_at = now() where id = p_id;
end $$;
revoke execute on function private.seed_household(), public.create_product(text,uuid,uuid,text,numeric,numeric),
  public.update_product(uuid,text,uuid,uuid,numeric), public.archive_product(uuid), public.archive_list(uuid) from public, anon, authenticated;
grant execute on function public.create_product(text,uuid,uuid,text,numeric,numeric),
  public.update_product(uuid,text,uuid,uuid,numeric), public.archive_product(uuid), public.archive_list(uuid) to authenticated;
