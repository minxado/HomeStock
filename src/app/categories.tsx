import { router } from 'expo-router';
import { addName, deleteCategory, renameItem, useCategories } from '../features/catalog/api';
import { NameList } from '../features/catalog/components';
import { Button, Screen } from '../ui';

export default function Categories() {
  const categories = useCategories();
  const after = async (task: Promise<void>) => { await task; await categories.refetch(); };
  return (
    <Screen title="Categorías">
      <Button title="Volver" plain onPress={() => router.dismissTo('/catalog')} />
      <NameList items={categories.data ?? []} addLabel="Nueva categoría" removeLabel="Borrar"
        onAdd={(n) => after(addName('categories', n))}
        onRename={(id, n) => after(renameItem('categories', id, n))}
        onRemove={(id) => after(deleteCategory(id))} />
    </Screen>
  );
}
