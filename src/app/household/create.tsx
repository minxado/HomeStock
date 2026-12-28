import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { useSubmit } from '../../features/auth/useSubmit';
import { createHousehold } from '../../features/household/api';
import { Button, ErrorText, Field, Screen } from '../../ui';

export default function CreateHousehold() {
  const [value, setValue] = useState('');
  const { busy, error, run } = useSubmit();
  const client = useQueryClient();
  const submit = () => run(async () => {
    try { await createHousehold(value); }
    finally { await client.invalidateQueries({ queryKey: ['household'] }); }
    router.dismissTo('/');
  });
  return (
    <Screen title="Crear hogar">
      <Field label="Nombre del hogar" value={value} onChangeText={setValue} autoCapitalize="sentences" onSubmitEditing={submit} />
      <ErrorText>{error}</ErrorText>
      <Button title="Crear" onPress={submit} busy={busy} />
      <Button title="Volver" plain onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}
