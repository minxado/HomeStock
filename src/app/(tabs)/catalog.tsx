import { router, useLocalSearchParams } from 'expo-router';
import { Circle, CircleDot, EllipsisVertical, Plus, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useCategories, useProducts } from '../../features/catalog/api';
import { color, font, radius, space } from '../../theme';
import { Button, ErrorText, Field, IconButton, Screen } from '../../ui';
import { Sheet } from '../../ui/overlays';

export default function Catalog() {
  const products = useProducts();
  const categories = useCategories();
  const { filtro } = useLocalSearchParams<{ filtro?: string }>();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [panel, setPanel] = useState<'filter' | 'menu' | null>(null);
  useEffect(() => {
    if (filtro) { setFilter(filtro); setSearch(''); router.setParams({ filtro: undefined }); }
  }, [filtro]);
  const options = [{ id: 'all', name: 'Todas' }, { id: 'low', name: 'Por reponer' }, ...(categories.data ?? [])];
  const active = options.find((o) => o.id === filter);
  const shown = (products.data ?? []).filter((p) =>
    (filter === 'all' || (filter === 'low' ? p.stock <= p.min_stock : p.category_id === filter))
    && p.name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <Screen title="Catálogo"
      action={<IconButton label="Opciones del catálogo" onPress={() => setPanel('menu')}><EllipsisVertical size={24} color={color.text} /></IconButton>}
      floating={<IconButton filled label="Agregar producto" onPress={() => router.push('/product/new')}><Plus size={28} color="#FFFFFF" /></IconButton>}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.s }}>
        <View style={{ flex: 1 }}><Field label="Buscar producto" value={search} onChangeText={setSearch} /></View>
        <Button title="Filtrar" plain onPress={() => setPanel('filter')} />
      </View>
      {filter !== 'all' && <Button title={`${active?.name ?? 'Filtro'}  ✕`} link onPress={() => setFilter('all')} />}
      <ErrorText>{products.error?.message ?? categories.error?.message ?? ''}</ErrorText>
      {products.isPending && <Text>Cargando…</Text>}
      {products.data && shown.length === 0 && <Text>No hay productos para mostrar.</Text>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.m }}>
        {shown.map((p) => {
          const out = p.stock === 0;
          const low = p.stock <= p.min_stock;
          return (
            <Pressable key={p.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/product/[id]', params: { id: p.id } })}
              style={{ width: '48%', borderWidth: 1, borderColor: color.line, borderRadius: radius.card, padding: space.m, gap: space.s }}>
              <View style={{ height: 96, borderRadius: radius.control, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: font.title, color: color.muted }}>{p.name[0].toUpperCase()}</Text>
              </View>
              <Text style={{ fontSize: font.body, fontWeight: '600', color: color.text }}>{p.name}</Text>
              <Text style={{ fontSize: font.small, color: out ? color.danger : low ? '#8A5300' : color.muted }}>
                {out ? 'Agotado' : `Quedan ${p.stock} ${p.unit}${low ? ', reponer' : ''}`}
              </Text>
            </Pressable>
          );
        })}
      </View>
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
          <Button title="Actualizar" plain onPress={() => { setPanel(null); products.refetch(); categories.refetch(); }} />
        </Sheet>
      )}
    </Screen>
  );
}
