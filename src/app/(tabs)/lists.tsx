import { addName, archiveList, renameItem, useLists } from '../../features/catalog/api';
import { NameList } from '../../features/catalog/components';
import { Screen } from '../../ui';

export default function Lists() {
  const lists = useLists();
  const after = async (task: Promise<void>) => { await task; await lists.refetch(); };
  return (
    <Screen title="Listas">
      <NameList items={lists.data ?? []} addLabel="Nueva lista" removeLabel="Archivar"
        onAdd={(n) => after(addName('shopping_lists', n))}
        onRename={(id, n) => after(renameItem('shopping_lists', id, n))}
        onRemove={(id) => after(archiveList(id))} />
    </Screen>
  );
}
