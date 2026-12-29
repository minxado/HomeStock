import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useProducts, useCategories } from '../../features/catalog/api';
import { Chips } from '../../features/catalog/components';
import { color, font, radius, space } from '../../theme';
import { Button, ErrorText, Field, Screen } from '../../ui';

export default function Catalog() {
  const products = useProducts();
  const categories = useCategories();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const shown = (products.data ?? []).filter((p) =>
    (category === 'all' || p.category_id === category) && p.name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <Screen title="Catálogo">
      <Field label="Buscar producto" value={search} onChangeText={setSearch} />
      <Chips items={[{ id: 'all', name: 'Todas' }, ...(categories.data ?? [])]} value={category} onChange={setCategory} />
      <Button title="Nuevo producto" onPress={() => router.push('/product/new')} />
      <ErrorText>{products.error?.message ?? ''}</ErrorText>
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
      <Button title="Categorías" plain onPress={() => router.push('/categories')} />
      <Button title="Actualizar" plain onPress={() => products.refetch()} />
    </Screen>
  );
}
