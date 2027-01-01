import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../auth/AuthProvider';

export type Named = { id: string; name: string };
export type Product = { id: string; name: string; unit: string; stock: number; min_stock: number; category_id: string; default_list_id: string; catalog_product_id: string | null };
export type CatalogItem = { id: string; name: string; detail: string | null; unit: string; image_path: string; active: boolean; category: string };
export type ProductInput = { name: string; category: string; list: string; unit: string; stock: string; min: string };
export const units = ['unidad', 'paquete', 'kg', 'g', 'l', 'ml'].map((u) => ({ id: u, name: u }));

function unwrap<T>({ data, error }: { data: T; error: { message: string; code?: string } | null }): T {
  if (!error) return data;
  const messages: Record<string, string> = {
    '23505': 'Ya existe otro con ese nombre.', '23514': 'Supabase rechazó los datos. Revisa los campos.',
    '23503': 'Está en uso y no se puede borrar.', LIST_IN_USE: 'Hay productos que usan esta lista. Cámbialos primero.',
    ALREADY_ADDED: 'Ese producto ya está en tu hogar.', CATALOG_UNAVAILABLE: 'Ese producto ya no está en el catálogo.',
    CATALOG_NAME_FIXED: 'El nombre de un producto del catálogo no se puede cambiar.',
    LIST_UNAVAILABLE: 'Esa lista ya no está disponible. Elige otra.', NOT_FOUND: 'Ya no existe. Actualiza la pantalla.',
    NO_HOUSEHOLD: 'Todavía no perteneces a un hogar.',
  };
  throw new Error(messages[error.code ?? ''] ?? messages[error.message] ?? 'No se pudo completar. Revisa tu conexión.');
}
function useTable<T>(key: string, query: () => PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const { user } = useAuth();
  return useQuery({ queryKey: [key, user?.id], queryFn: async () => unwrap(await query()) as T[] });
}
export const useCategories = () => useTable<Named>('categories', () => supabase.from('categories').select('id, name').order('name'));
export const useLists = () => useTable<Named>('lists', () => supabase.from('shopping_lists').select('id, name').is('archived_at', null).order('name'));
export const useProducts = () => useTable<Product>('products', () => supabase.from('products').select('*').is('archived_at', null).order('name'));

// Incluye inactivos: un hogar puede seguir usando su imagen
export function useCatalog() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['catalog', user?.id], queryFn: async () => {
    const rows = unwrap(await supabase.from('catalog_products')
      .select('id, name, detail, unit, image_path, active, catalog_categories(name)').order('name'));
    return (rows ?? []).map(({ catalog_categories, ...r }) =>
      ({ ...r, category: (catalog_categories as unknown as { name: string }).name })) as CatalogItem[];
  } });
}
// Productos del catálogo archivados en este hogar: al agregarlos se restauran con sus datos anteriores
export function useArchivedCatalog() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['products', user?.id, 'archived'], queryFn: async () =>
    unwrap(await supabase.from('products').select('catalog_product_id, stock, unit, min_stock, default_list_id')
      .not('archived_at', 'is', null).not('catalog_product_id', 'is', null)) as
      { catalog_product_id: string; stock: number; unit: string; min_stock: number; default_list_id: string }[] });
}
// El bucket catalog-images es público: la URL no necesita firma
export const catalogImageUrl = (path: string) => supabase.storage.from('catalog-images').getPublicUrl(path).data.publicUrl;
export async function addCatalogProduct(id: string, list: string, unit: string, stock: string, min: string) {
  const data = unwrap(await supabase.rpc('add_catalog_product', { p_catalog: id, p_list: list, p_unit: unit, p_stock: amount(stock), p_min: amount(min) }));
  return data as { id: string; status: 'created' | 'restored' };
}

function amount(text: string) {
  const n = Number(text.trim().replace(',', '.'));
  if (!text.trim() || !Number.isFinite(n) || n < 0) throw new Error('Escribe cantidades de 0 en adelante.');
  return n;
}
export async function createProduct(p: ProductInput) {
  unwrap(await supabase.rpc('create_product', { p_name: p.name, p_category: p.category, p_list: p.list, p_unit: p.unit, p_stock: amount(p.stock), p_min: amount(p.min) }));
}
export async function updateProduct(id: string, p: ProductInput) {
  unwrap(await supabase.rpc('update_product', { p_id: id, p_name: p.name, p_category: p.category, p_list: p.list, p_min: amount(p.min) }));
}
export async function archiveProduct(id: string) { unwrap(await supabase.rpc('archive_product', { p_id: id })); }
export async function archiveList(id: string) { unwrap(await supabase.rpc('archive_list', { p_id: id })); }
type Table = 'categories' | 'shopping_lists';
export async function addName(table: Table, name: string) { unwrap(await supabase.from(table).insert({ name: name.trim() })); }
export async function renameItem(table: Table, id: string, name: string) { unwrap(await supabase.from(table).update({ name: name.trim() }).eq('id', id)); }
export async function deleteCategory(id: string) { unwrap(await supabase.from('categories').delete().eq('id', id)); }
// Incluye archivados: también impiden borrar una categoría
export function useUsage() {
  const { user } = useAuth();
  return useQuery({ queryKey: ['products', user?.id, 'usage'], queryFn: async () =>
    unwrap(await supabase.from('products').select('category_id, default_list_id, archived_at')) as { category_id: string; default_list_id: string; archived_at: string | null }[] });
}
