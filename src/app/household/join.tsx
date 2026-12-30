import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { useSubmit } from '../../features/auth/useSubmit';
import { joinHousehold } from '../../features/household/api';
import { Button, ErrorText, Field, Screen } from '../../ui';
import { codeIssue, visible } from '../../features/catalog/validation';
import { useDiscardGuard } from '../../ui/useDiscardGuard';

export default function JoinHousehold() {
  const [value, setValue] = useState('');
  const { busy, error, run } = useSubmit();
  const client = useQueryClient();
  const guard = useDiscardGuard(value !== '');
  const [touched, setTouched] = useState(false);
  const issue = codeIssue(value);
  const submit = () => { setTouched(true); if (!issue && !busy) run(async () => {
    try { await joinHousehold(value); }
    finally { await client.invalidateQueries({ queryKey: ['household'] }); }
    guard.allowLeave();
    router.dismissTo('/');
  }); };
  return (
    <Screen title="Unirme a un hogar" back="/" close footer={<Button title="Unirme" onPress={submit} busy={busy} />}>
      <Field label="Código de invitación" value={value} onChangeText={setValue} autoCapitalize="characters" onSubmitEditing={submit} onBlur={() => setTouched(true)} error={visible(issue, touched)} />
      <ErrorText>{error}</ErrorText>
      {guard.dialog}
    </Screen>
  );
}
