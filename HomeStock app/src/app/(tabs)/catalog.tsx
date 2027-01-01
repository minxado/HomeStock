import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Circle, CircleDot, EllipsisVertical, Plus, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { AddCatalogSheet } from '../../features/catalog/AddCatalogSheet';
import { CatalogItem, useCatalog, useCategories, useProducts } from '../../features/catalog/api';
import { Chips } from '../../features/catalog/components';
import { ProductCard } from '../../features/catalog/ProductCard';
import { matchesSearch } from '../../features/catalog/validation';
import { color, font, space } from '../../theme';
import { Button, ErrorText, Field, IconButton, Screen } from '../../ui';
import { Sheet } from '../../ui/overlays';

export default function Catalog() {
  const products = useProducts();
  const categories = useCategories();
  const catalog = useCatalog();
  const client = useQueryClient();
  const [view, setView] = useState('home');
  const [adding, setAdding] = useState<CatalogItem | null>(null);
  const explore = view === 'explore';
  const { filtro } = useLocalSearchParams<{ filtro?: string }>();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [panel, setPanel] = useState<'filter' | 'menu' | null>(null);
  useEffect(() => {
    if (filtro) { setView('home'); setFilter(filtro); setSearch(''); router.setParams({ filtro: undefined }); }
  }, [filtro]);
  const names = [...new Set((catalog.data ?? []).map((i) => i.category))].sort();
  const options = explore
    ? [{ id: 'all', name: 'Todas' }, ...names.map((n) => ({ id: n, name: n }))]
    : [{ id: 'all', name: 'Todas' }, { id: 'low', name: 'Por reponer' }, ...(categories.data ?? [])];
  const active = options.find((o) => o.id === filter);
  const matches = (name: string) => matchesSearch(name, search);
  const shown = (products.data ?? []).filter((p) =>
    (filter === 'all' || (filter === 'low' ? p.stock <= p.min_stock : p.category_id === filter)) && matches(p.name));
  const offered = (catalog.data ?? []).filter((i) => i.active && (filter === 'all' || i.category === filter) && matches(i.name));
  const images = new Map((catalog.data ?? []).map((i) => [i.id, i.image_path]));
  const added = new Set((products.data ?? []).map((p) => p.catalog_product_id));
  const loading = explore ? catalog.isPending : products.isPending;
  const empty = explore ? catalog.data && offered.length === 0 : products.data && shown.length === 0;
  return (
    <Screen title="Catálogo"
      action={<IconButton label="Opciones del catálogo" onPress={() => setPanel('menu')}><EllipsisVertical size={24} color={color.text} /></IconButton>}
      floating={<IconButton filled label="Agregar producto" onPress={() => router.push('/product/new')}><Plus size={28} color="#FFFFFF" /></IconButton>}>
      <Chips items={[{ id: 'home', name: 'En casa' }, { id: 'explore', name: 'Explorar' }]} value={view}
        onChange={(v) => { setView(v); setFilter('all'); }} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.s }}>
        <View style={{ flex: 1 }}><Field label="Buscar producto" value={search} onChangeText={setSearch} /></View>
        <Button title="Filtrar" plain onPress={() => setPanel('filter')} />
      </View>
      {filter !== 'all' && <Button title={`${active?.name ?? 'Filtro'}  ✕`} link onPress={() => setFilter('all')} />}
      <ErrorText>{products.error?.message ?? categories.error?.message ?? (explore ? catalog.error?.message : '') ?? ''}</ErrorText>
      {loading && <Text>Cargando…</Text>}
      {empty && <Text>No hay productos para mostrar.</Text>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.m }}>
        {explore ? offered.map((i) => (
          <ProductCard key={i.id} name={i.name} image={i.image_path} disabled={!products.data || added.has(i.id)}
            status={added.has(i.id) ? 'En casa' : i.detail ?? 'Agregar'} onPress={() => setAdding(i)} />
        )) : shown.map((p) => {
          const out = p.stock === 0;
          const low = p.stock <= p.min_stock;
          return (
            <ProductCard key={p.id} name={p.name} image={images.get(p.catalog_product_id ?? '')}
              status={out ? 'Agotado' : `Quedan ${p.stock} ${p.unit}${low ? ', reponer' : ''}`}
              tone={out ? color.danger : low ? '#8A5300' : color.muted}
              onPress={() => router.push({ pathname: '/product/[id]', params: { id: p.id } })} />
          );
        })}
      </View>
      {adding && <AddCatalogSheet item={adding} onClose={() => setAdding(null)} onAdded={() => client.invalidateQueries()} />}
      {panel === 'filter' && (
        <Sheet title="Filtrar" onClose={() => setPanel(null)}>
          {options.map((o) => {
            const Icon = o.id === filter ? CircleDot : Circle;
            return (
              <Pressable key={o.id} accessibilityRole="radio" accessibilityState={{ checked: o.id === filter }}
                onPress={() => { setFilter(o.id); setPanel(null); }} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.m }}>
                <Icon size={20} color={o.id === filter ? color.primary : color.muted} />
                <Text style={{ fontSize: font.body, color: color.text }}>{o.name}</Text>
              </Pressable>
            );
          })}
        </Sheet>
      )}
      {panel === 'menu' && (
        <Sheet title="Catálogo" onClose={() => setPanel(null)}>
          <Button title="Categorías" plain onPress={() => { setPanel(null); router.push('/categories'); }} />
          <Button title="Actualizar" plain onPress={() => { setPanel(null); client.invalidateQueries(); }} />
        </Sheet>
      )}
    </Screen>
  );
}
