import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { useSubmit } from '../../features/auth/useSubmit';
import { archiveProduct, updateProduct, useProducts } from '../../features/catalog/api';
import { ProductForm } from '../../features/catalog/components';
import { color, font } from '../../theme';
import { Button, ErrorText, Screen } from '../../ui';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const products = useProducts();
  const client = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useSubmit();
  const p = products.data?.find((x) => x.id === id);
  const done = async () => { await client.invalidateQueries({ queryKey: ['products'] }); router.dismissTo('/catalog'); };
  return (
    <Screen title={p?.name ?? 'Producto'}>
      <Button title="Volver" plain onPress={() => router.dismissTo('/catalog')} />
      {!p && <Text>{products.isPending ? 'Cargando…' : products.error?.message ?? 'Producto no encontrado.'}</Text>}
      {p && (
        <>
          <Text style={{ fontSize: font.body, color: color.text }}>Existencia: {p.stock} {p.unit}</Text>
          <ProductForm key={p.id}
            initial={{ name: p.name, category: p.category_id, list: p.default_list_id, unit: p.unit, stock: String(p.stock), min: String(p.min_stock) }}
            actions={[{ title: 'Guardar cambios', run: async (value) => { await updateProduct(p.id, value); await done(); } }]} />
          <ErrorText>{error}</ErrorText>
          <Button title={confirm ? 'Toca otra vez para archivar' : 'Archivar producto'} plain busy={busy}
            onPress={() => (confirm ? run(async () => { await archiveProduct(p.id); await done(); }) : setConfirm(true))} />
        </>
      )}
    </Screen>
  );
}
