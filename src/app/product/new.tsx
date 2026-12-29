import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { createProduct, ProductInput } from '../../features/catalog/api';
import { ProductForm } from '../../features/catalog/components';
import { Button, Screen } from '../../ui';

export default function NewProduct() {
  const client = useQueryClient();
  const [saved, setSaved] = useState('');
  const save = async (p: ProductInput) => { await createProduct(p); await client.invalidateQueries({ queryKey: ['products'] }); };
  return (
    <Screen title="Nuevo producto">
      <Button title="Cancelar" plain onPress={() => router.dismissTo('/catalog')} />
      {saved ? <Text>Guardado: {saved}</Text> : null}
      <ProductForm isNew actions={[
        { title: 'Guardar', run: async (p) => { await save(p); router.dismissTo('/catalog'); } },
        { title: 'Guardar y agregar otro', run: async (p, reset) => { await save(p); setSaved(p.name); reset(); } },
      ]} />
    </Screen>
  );
}
