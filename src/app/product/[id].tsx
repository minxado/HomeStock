import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { useSubmit } from '../../features/auth/useSubmit';
import { archiveProduct, updateProduct, useProducts } from '../../features/catalog/api';
import { ProductForm } from '../../features/catalog/components';
import { color, font } from '../../theme';
import { Button, ErrorText, Screen } from '../../ui';
import { Confirm } from '../../ui/overlays';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const products = useProducts();
  const client = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useSubmit();
  const p = products.data?.find((x) => x.id === id);
  const refresh = () => client.invalidateQueries({ queryKey: ['products'] });
  if (!p) {
    return (
      <Screen title="Producto" back="/catalog">
        <Text>{products.isPending ? 'Cargando…' : products.error?.message ?? 'Producto no encontrado.'}</Text>
      </Screen>
    );
  }
  return (
    <ProductForm key={p.id} ownId={p.id} title={p.name}
      initial={{ name: p.name, category: p.category_id, list: p.default_list_id, unit: p.unit, stock: String(p.stock), min: String(p.min_stock) }}
      header={<Text style={{ fontSize: font.body, color: color.text }}>Existencia: {p.stock} {p.unit}</Text>}
      extra={(leave) => (
        <>
          <ErrorText>{error}</ErrorText>
          <Button title="Archivar producto" danger busy={busy} onPress={() => setConfirm(true)} />
          {confirm && (
            <Confirm title="Archivar producto" action="Archivar" busy={busy} onCancel={() => setConfirm(false)}
              message={`«${p.name}» dejará de verse. Todavía no existe una forma de restaurarlo desde la app.`}
              onConfirm={() => run(async () => { try { await archiveProduct(p.id); await refresh(); leave(); } finally { setConfirm(false); } })} />
          )}
        </>
      )}
      actions={[{ title: 'Guardar cambios', run: async (value, form) => { await updateProduct(p.id, value); await refresh(); form.leave(); } }]} />
  );
}
