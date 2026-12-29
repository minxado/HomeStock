import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { color, font, radius, space } from '../../theme';
import { Button, ErrorText, Field } from '../../ui';
import { useSubmit } from '../auth/useSubmit';
import { Named, ProductInput, units, useCategories, useLists } from './api';

export function Chips({ label, items, value, onChange }: { label?: string; items: Named[]; value: string; onChange: (id: string) => void }) {
  return (
    <View style={{ gap: space.s }}>
      {label ? <Text style={{ fontSize: font.small, color: color.muted }}>{label}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
        {items.map((i) => (
          <Pressable key={i.id} accessibilityRole="button" accessibilityState={{ selected: i.id === value }} onPress={() => onChange(i.id)}
            style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: space.m, borderRadius: radius.control, backgroundColor: i.id === value ? color.primary : color.surface }}>
            <Text style={{ color: i.id === value ? '#FFFFFF' : color.text }}>{i.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function ProductForm({ initial, isNew, actions }: {
  initial?: ProductInput; isNew?: boolean; actions: { title: string; run: (p: ProductInput, reset: () => void) => Promise<void> }[];
}) {
  const categories = useCategories();
  const lists = useLists();
  const empty = { name: '', category: '', list: '', unit: 'unidad', stock: '', min: '0' };
  const [form, setForm] = useState<ProductInput>(initial ?? empty);
  const { busy, error, run } = useSubmit();
  const set = (k: keyof ProductInput) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const value = { ...form, category: form.category || categories.data?.[0]?.id || '', list: form.list || lists.data?.[0]?.id || '' };
  return (
    <>
      <Field label="Nombre" value={form.name} onChangeText={set('name')} autoCapitalize="sentences" />
      <Chips label="Categoría" items={categories.data ?? []} value={value.category} onChange={set('category')} />
      {isNew && <Chips label="Unidad" items={units} value={form.unit} onChange={set('unit')} />}
      {isNew && <Field label="Cantidad actual" value={form.stock} onChangeText={set('stock')} keyboardType="decimal-pad" />}
      <Field label="Mínimo para reponer" value={form.min} onChangeText={set('min')} keyboardType="decimal-pad" />
      <Chips label="Lista de compras" items={lists.data ?? []} value={value.list} onChange={set('list')} />
      <ErrorText>{error || categories.error?.message || lists.error?.message || ''}</ErrorText>
      {actions.map((a, i) => (
        <Button key={a.title} title={a.title} plain={i > 0} busy={busy}
          onPress={() => run(() => a.run(value, () => setForm({ ...value, name: '', stock: '' })))} />
      ))}
    </>
  );
}

function Row({ item, onRename, onRemove, removeLabel, busy }: {
  item: Named; busy: boolean; removeLabel: string; onRename: (name: string) => void; onRemove: () => void;
}) {
  const [name, setName] = useState(item.name);
  return (
    <View style={{ gap: space.s, borderBottomWidth: 1, borderColor: color.line, paddingBottom: space.m }}>
      <Field label="Nombre" value={name} onChangeText={setName} autoCapitalize="sentences" />
      {name.trim() !== item.name && <Button title="Guardar cambio" busy={busy} onPress={() => onRename(name)} />}
      <Button title={removeLabel} plain busy={busy} onPress={onRemove} />
    </View>
  );
}
export function NameList({ items, addLabel, removeLabel, onAdd, onRename, onRemove }: {
  items: Named[]; addLabel: string; removeLabel: string;
  onAdd: (name: string) => Promise<void>; onRename: (id: string, name: string) => Promise<void>; onRemove: (id: string) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const { busy, error, run } = useSubmit();
  return (
    <>
      <Field label={addLabel} value={name} onChangeText={setName} autoCapitalize="sentences" />
      <Button title="Agregar" busy={busy} onPress={() => run(async () => { await onAdd(name); setName(''); })} />
      <ErrorText>{error}</ErrorText>
      {items.map((i) => (
        <Row key={i.id + i.name} item={i} busy={busy} removeLabel={removeLabel}
          onRename={(n) => run(() => onRename(i.id, n))} onRemove={() => run(() => onRemove(i.id))} />
      ))}
    </>
  );
}
