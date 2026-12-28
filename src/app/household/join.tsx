import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { useSubmit } from '../../features/auth/useSubmit';
import { joinHousehold } from '../../features/household/api';
import { Button, ErrorText, Field, Screen } from '../../ui';

export default function JoinHousehold() {
  const [value, setValue] = useState('');
  const { busy, error, run } = useSubmit();
  const client = useQueryClient();
  const submit = () => run(async () => {
    try { await joinHousehold(value); }
    finally { await client.invalidateQueries({ queryKey: ['household'] }); }
    router.dismissTo('/');
  });
  return (
    <Screen title="Unirme a un hogar">
      <Field label="Código de invitación" value={value} onChangeText={setValue} autoCapitalize="characters" onSubmitEditing={submit} />
      <ErrorText>{error}</ErrorText>
      <Button title="Unirme" onPress={submit} busy={busy} />
      <Button title="Volver" plain onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}
