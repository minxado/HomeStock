import { useState } from 'react';
import { Text } from 'react-native';
import { Button, ErrorText, Field } from '../../ui';
import { Sheet } from '../../ui/overlays';
import { useSubmit } from '../auth/useSubmit';
import { nameIssue, visible } from './validation';

export function NameSheet({ title, initial = '', taken, onSave, onClose }: {
  title: string; initial?: string; taken: string[]; onSave: (name: string) => Promise<unknown>; onClose: () => void;
}) {
  const [name, setName] = useState(initial);
  const [touched, setTouched] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { busy, error, run } = useSubmit();
  const issue = nameIssue(name, 40, taken);
  const save = () => {
    setTouched(true);
    if (!issue && !busy) run(async () => { await onSave(name); onClose(); });
  };
  const close = () => (name !== initial ? setLeaving(true) : onClose());
  return (
    <Sheet title={title} onClose={close}>
      {leaving ? (
        <>
          <Text>Hay cambios sin guardar.</Text>
          <Button title="Seguir editando" onPress={() => setLeaving(false)} />
          <Button title="Descartar cambios" danger onPress={onClose} />
        </>
      ) : (
        <>
          <Field label="Nombre" autoFocus value={name} onChangeText={setName} onBlur={() => setTouched(true)}
            onSubmitEditing={save} error={visible(issue, touched)} autoCapitalize="sentences" />
          <ErrorText>{error}</ErrorText>
          <Button title="Guardar" busy={busy} onPress={save} />
          <Button title="Cancelar" plain onPress={close} />
        </>
      )}
    </Sheet>
  );
}
