import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { useSubmit } from '../../features/auth/useSubmit';
import { createHousehold } from '../../features/household/api';
import { Button, ErrorText, Field, Screen } from '../../ui';
import { nameIssue, visible } from '../../features/catalog/validation';
import { useDiscardGuard } from '../../ui/useDiscardGuard';

export default function CreateHousehold() {
  const [value, setValue] = useState('');
  const { busy, error, run } = useSubmit();
  const client = useQueryClient();
  const guard = useDiscardGuard(value !== '');
  const [touched, setTouched] = useState(false);
  const issue = nameIssue(value, 60);
  const submit = () => { setTouched(true); if (!issue && !busy) run(async () => {
    try { await createHousehold(value); }
    finally { await client.invalidateQueries({ queryKey: ['household'] }); }
    guard.allowLeave();
    router.dismissTo('/');
  }); };
  return (
    <Screen title="Crear hogar" back="/" close footer={<Button title="Crear" onPress={submit} busy={busy} />}>
      <Field label="Nombre del hogar" value={value} onChangeText={setValue} autoCapitalize="sentences" onSubmitEditing={submit} onBlur={() => setTouched(true)} error={visible(issue, touched)} />
      <ErrorText>{error}</ErrorText>
      {guard.dialog}
    </Screen>
  );
}
