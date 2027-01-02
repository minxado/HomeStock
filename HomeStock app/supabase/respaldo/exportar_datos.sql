-- Solo lectura. Devuelve en una celda los datos de las tablas públicas, antes de una migración.
-- Guarda el resultado FUERA del repositorio: contiene datos de tu hogar. No incluye cuentas de Auth ni contraseñas.
select jsonb_build_object(
  'fecha', now(),
  'profiles', (select jsonb_agg(to_jsonb(t)) from public.profiles t),
  'households', (select jsonb_agg(to_jsonb(t)) from public.households t),
  'household_members', (select jsonb_agg(to_jsonb(t)) from public.household_members t),
  'household_invites', (select jsonb_agg(to_jsonb(t) - 'code_hash') from public.household_invites t),
  'categories', (select jsonb_agg(to_jsonb(t)) from public.categories t),
  'shopping_lists', (select jsonb_agg(to_jsonb(t)) from public.shopping_lists t),
  'products', (select jsonb_agg(to_jsonb(t)) from public.products t),
  'inventory_movements', (select jsonb_agg(to_jsonb(t)) from public.inventory_movements t)
) as respaldo;
