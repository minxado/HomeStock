import { useState } from 'react';
import { Text } from 'react-native';
import { Button, ErrorText, Field } from '../../ui';
import { Sheet } from '../../ui/overlays';
import { useSubmit } from '../auth/useSubmit';
import { addCatalogProduct, CatalogItem, units, useArchivedCatalog, useLists } from './api';
import { Chips } from './components';
import { ProductImage } from './ProductImage';
import { amountIssue, visible } from './validation';

export function AddCatalogSheet({ item, onAdded, onClose }: { item: CatalogItem; onAdded: () => Promise<unknown>; onClose: () => void }) {
  const lists = useLists();
  const archived = useArchivedCatalog();
  const old = archived.data?.find((x) => x.catalog_product_id === item.id);
  const [unit, setUnit] = useState(item.unit);
  const [list, setList] = useState('');
  const [stock, setStock] = useState('');
  const [min, setMin] = useState('0');
  const [attempted, setAttempted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { busy, error, run } = useSubmit();
  // Al restaurar solo se elige lista si la anterior ya no existe
  const keepsList = !!old && !!lists.data?.some((l) => l.id === old.default_list_id);
  const chosen = keepsList ? old!.default_list_id : list || lists.data?.[0]?.id || '';
  const stockIssue = amountIssue(stock, unit);
  const minIssue = amountIssue(min, unit);
  const dirty = stock !== '' || min !== '0' || list !== '' || unit !== item.unit;
  const close = () => (dirty ? setLeaving(true) : onClose());
  const save = () => {
    setAttempted(true);
    if ((old || (!stockIssue && !minIssue)) && archived.data && chosen && !busy) run(async () => {
      // Al restaurar, la base conserva unidad, cantidad y mínimo e ignora estos valores
      try { await addCatalogProduct(item.id, chosen, old?.unit ?? unit, old ? '0' : stock, old ? '0' : min); }
      finally { await onAdded(); }
      onClose();
    });
  };
  return (
    <Sheet title={item.name} onClose={close}>
      {leaving ? (
        <>
          <Text>Hay cambios sin guardar.</Text>
          <Button title="Seguir editando" onPress={() => setLeaving(false)} />
          <Button title="Descartar cambios" danger onPress={onClose} />
        </>
      ) : (
        <>
          <ProductImage path={item.image_path} name={item.name} />
          {!archived.data ? <Text>{archived.error ? '' : 'Cargando…'}</Text> : old ? (
            <Text>Ya estaba en tu hogar y se archivó. Volverá con {old.stock} {old.unit} y mínimo {old.min_stock}.</Text>
          ) : (
            <>
              <Chips label="Unidad" items={units} value={unit} onChange={setUnit} />
              <Field label="Cantidad actual" value={stock} onChangeText={setStock} keyboardType="decimal-pad" error={visible(stockIssue, attempted)} />
              <Field label="Mínimo para reponer" value={min} onChangeText={setMin} keyboardType="decimal-pad" error={visible(minIssue, attempted)} />
            </>
          )}
          {archived.data && !keepsList ? <Chips label="Lista de compras" items={lists.data ?? []} value={chosen} onChange={setList} /> : null}
          <ErrorText>{error || archived.error?.message || lists.error?.message || (lists.data?.length === 0 ? 'Crea primero una lista en Listas' : '')}</ErrorText>
          <Button title={old ? 'Restaurar' : 'Agregar a mi hogar'} busy={busy} onPress={save} />
          <Button title="Cancelar" plain onPress={close} />
        </>
      )}
    </Sheet>
  );
}
