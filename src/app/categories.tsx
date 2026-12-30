import { EllipsisVertical } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useSubmit } from '../features/auth/useSubmit';
import { addName, deleteCategory, renameItem, useCategories, useUsage } from '../features/catalog/api';
import { NameSheet } from '../features/catalog/NameSheet';
import { color, font, radius, space } from '../theme';
import { Button, ErrorText, Screen } from '../ui';
import { Confirm, Sheet } from '../ui/overlays';

type Item = { id: string; name: string };

export default function Manage() {
  const items = useCategories();
  const usage = useUsage();
  const { width } = useWindowDimensions();
  const [selected, setSelected] = useState<Item | null>(null);
  const [mode, setMode] = useState<'menu' | 'new' | 'rename' | 'remove' | null>(null);
  const { busy, error, run } = useSubmit();
  const uses = (id: string) => (usage.data ?? []).filter((p) => p.category_id === id);
  const active = (id: string) => uses(id).filter((p) => !p.archived_at).length;
  const taken = (items.data ?? []).filter((i) => mode === 'new' || i.id !== selected?.id).map((i) => i.name);
  const close = () => setMode(null);
  return (
    <Screen title="Categorías" back="/catalog" footer={<Button title="Nueva categoría" onPress={() => setMode('new')} />}>
      {items.isPending && <Text>Cargando…</Text>}
      <ErrorText>{error || items.error?.message || usage.error?.message || ''}</ErrorText>
      {(items.error || usage.error) && <Button title="Reintentar" plain onPress={() => { items.refetch(); usage.refetch(); }} />}
      {items.data?.length === 0 && <Text>Todavía no hay ninguna categoría.</Text>}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.m }}>
        {items.data?.map((i) => (
          <View key={i.id} style={{ width: width < 340 ? '100%' : '48%', borderWidth: 1, borderColor: color.line, borderRadius: radius.card, flexDirection: 'row', alignItems: 'flex-start', paddingLeft: space.m, paddingVertical: space.s }}>
            <View style={{ flex: 1, gap: 4, paddingVertical: space.s }}>
              <Text style={{ fontSize: font.body, fontWeight: '700', color: color.text }}>{i.name}</Text>
              <Text style={{ fontSize: font.small, color: color.muted }}>{usage.data ? [active(i.id) ? `${active(i.id)} productos` : 'Sin productos activos', uses(i.id).length - active(i.id) ? `${uses(i.id).length - active(i.id)} archivados` : ''].filter(Boolean).join(' · ') : '…'}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Opciones de ${i.name}`} onPress={() => { setSelected(i); setMode('menu'); }}
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <EllipsisVertical size={20} color={color.muted} />
            </Pressable>
          </View>
        ))}
      </View>
      {mode === 'menu' && selected && (
        <Sheet title={selected.name} onClose={close}>
          <Button title="Renombrar" plain onPress={() => setMode('rename')} />
          {!usage.data ? <Text>Comprobando productos…</Text> : uses(selected.id).length > 0
            ? <Text>No se puede eliminar: la usan productos activos o archivados.</Text>
            : <Button title="Eliminar" danger onPress={() => setMode('remove')} />}
        </Sheet>
      )}
      {(mode === 'new' || (mode === 'rename' && selected)) && (
        <NameSheet title={mode === 'new' ? 'Nueva categoría' : 'Renombrar'} initial={mode === 'new' ? '' : selected!.name} taken={taken} onClose={close}
          onSave={async (n) => {
            if (mode === 'new') await addName('categories', n); else await renameItem('categories', selected!.id, n);
            await items.refetch();
          }} />
      )}
      {mode === 'remove' && selected && (
        <Confirm title="Eliminar categoría" action="Eliminar" busy={busy} onCancel={close} message={`Se eliminará «${selected.name}». No se puede deshacer.`}
          onConfirm={() => run(async () => { try { await deleteCategory(selected.id); await items.refetch(); } finally { close(); } })} />
      )}
    </Screen>
  );
}
