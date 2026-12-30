import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Text } from 'react-native';
import { createProduct, ProductInput } from '../../features/catalog/api';
import { ProductForm } from '../../features/catalog/components';

export default function NewProduct() {
  const client = useQueryClient();
  const [saved, setSaved] = useState('');
  const save = async (p: ProductInput) => { await createProduct(p); await client.invalidateQueries({ queryKey: ['products'] }); };
  return (
    <ProductForm title="Nuevo producto" close isNew header={saved ? <Text>Guardado: {saved}</Text> : null} actions={[
      { title: 'Guardar', run: async (p, form) => { await save(p); form.leave(); } },
      { title: 'Guardar y agregar otro', run: async (p, form) => { await save(p); setSaved(p.name); form.reset(); } },
    ]} />
  );
}
