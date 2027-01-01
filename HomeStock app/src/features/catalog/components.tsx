import { router } from 'expo-router';
import { ReactNode, useRef, useState } from 'react';
import { Pressable, ScrollViewInstance, Text, TextInputInstance, View } from 'react-native';
import { color, font, radius, space } from '../../theme';
import { Button, ErrorText, Field, Screen } from '../../ui';
import { useDiscardGuard } from '../../ui/useDiscardGuard';
import { useSubmit } from '../auth/useSubmit';
import { Named, ProductInput, units, useCategories, useLists, useProducts } from './api';
import { amountIssue, Issue, nameIssue, visible } from './validation';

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

export function ProductForm({ title, close, header, extra, ownId, initial, isNew, nameLocked, actions }: {
  title: string; close?: boolean; header?: ReactNode; initial?: ProductInput; isNew?: boolean; nameLocked?: boolean; ownId?: string;
  extra?: (leave: () => void) => ReactNode;
  actions: { title: string; run: (p: ProductInput, form: { reset: () => void; leave: () => void }) => Promise<void> }[];
}) {
  const categories = useCategories();
  const lists = useLists();
  const [start, setStart] = useState<ProductInput>(initial ?? { name: '', category: '', list: '', unit: 'unidad', stock: '', min: '0' });
  const [form, setForm] = useState(start);
  const { busy, error, run } = useSubmit();
  const guard = useDiscardGuard(JSON.stringify(form) !== JSON.stringify(start));
  const products = useProducts();
  const [touched, setTouched] = useState<Partial<Record<keyof ProductInput, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const nameRef = useRef<TextInputInstance>(null);
  const stockRef = useRef<TextInputInstance>(null);
  const minRef = useRef<TextInputInstance>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const positions = useRef<{ category?: number; list?: number }>({});
  const blur = (k: keyof ProductInput) => () => setTouched((t) => ({ ...t, [k]: true }));
  const set = (k: keyof ProductInput) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const value = { ...form, category: form.category || categories.data?.[0]?.id || '', list: form.list || lists.data?.[0]?.id || '' };
  const reset = () => { setTouched({}); setAttempted(false); const next = { ...value, name: '', stock: '' }; setStart(next); setForm(next); };
  const leave = () => { setStart(form); guard.allowLeave(); router.dismissTo('/catalog'); };
  const missing = (data: unknown[] | undefined, id: string, text: string): Issue =>
    id ? null : { text: data ? text : 'Espera a que termine de cargar', live: !!data };
  // Mismo orden que en pantalla
  const issues = {
    // El nombre solo es único entre productos personales
    name: nameLocked ? null : nameIssue(form.name, 60, (products.data ?? []).filter((p) => p.id !== ownId && !p.catalog_product_id).map((p) => p.name)),
    category: missing(categories.data, value.category, 'Crea primero una categoría en Catálogo'),
    stock: isNew ? amountIssue(form.stock, form.unit) : null,
    min: amountIssue(form.min, form.unit),
    list: missing(lists.data, value.list, 'Crea primero una lista en Listas'),
  };
  const first = (Object.keys(issues) as (keyof typeof issues)[]).find((k) => issues[k]);
  const show = (k: keyof typeof issues) => visible(issues[k], attempted || touched[k]);
  const submit = (action: (typeof actions)[number]) => {
    setAttempted(true);
    if (first) {
      if (first === 'category' || first === 'list') scroll.current?.scrollTo({ y: positions.current[first] ?? 0 });
      else ({ name: nameRef, stock: stockRef, min: minRef })[first].current?.focus();
      return;
    }
    run(() => action.run(value, { reset, leave }));
  };
  return (
    <Screen scrollRef={scroll} title={title} back="/catalog" close={close} footer={
      <>
        <ErrorText>{error || categories.error?.message || lists.error?.message || ''}</ErrorText>
        {actions.map((a, i) => <Button key={a.title} title={a.title} link={i > 0} busy={busy} onPress={() => submit(a)} />)}
      </>
    }>
      {header}
      <Field ref={nameRef} label="Nombre" value={form.name} onChangeText={set('name')} onBlur={blur('name')} error={show('name')} autoCapitalize="sentences" editable={!nameLocked} />
      {nameLocked ? <Text style={{ fontSize: font.small, color: color.muted }}>El nombre viene del catálogo y no se puede cambiar.</Text> : null}
      <View onLayout={(e) => { positions.current.category = e.nativeEvent.layout.y; }} style={{ gap: space.s }}>
        <Chips label="Categoría" items={categories.data ?? []} value={value.category} onChange={set('category')} />
        <ErrorText>{show('category')}</ErrorText>
      </View>
      {isNew && <Chips label="Unidad" items={units} value={form.unit} onChange={set('unit')} />}
      {isNew && <Field ref={stockRef} label="Cantidad actual" value={form.stock} onChangeText={set('stock')} onBlur={blur('stock')} error={show('stock')} keyboardType="decimal-pad" />}
      <Field ref={minRef} label="Mínimo para reponer" value={form.min} onChangeText={set('min')} onBlur={blur('min')} error={show('min')} keyboardType="decimal-pad" />
      <View onLayout={(e) => { positions.current.list = e.nativeEvent.layout.y; }} style={{ gap: space.s }}>
        <Chips label="Lista de compras" items={lists.data ?? []} value={value.list} onChange={set('list')} />
        <ErrorText>{show('list')}</ErrorText>
      </View>
      {extra?.(leave)}
      {guard.dialog}
    </Screen>
  );
}

