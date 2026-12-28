import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Share, Text } from 'react-native';
import { useSubmit } from '../features/auth/useSubmit';
import { createInvite, fetchInvites, fetchMembers, revokeInvite } from '../features/household/api';
import { useHousehold } from '../features/household/useHousehold';
import { color, font } from '../theme';
import { Button, ErrorText, Screen } from '../ui';

export default function Family() {
  const household = useHousehold();
  const members = useQuery({ queryKey: ['members'], queryFn: fetchMembers });
  const invites = useQuery({ queryKey: ['invites'], queryFn: fetchInvites });
  const client = useQueryClient();
  const { busy, error, run } = useSubmit();
  const [code, setCode] = useState('');
  const generate = () => run(async () => { setCode(await createInvite()); await invites.refetch(); });
  const revoke = (id: string) => run(async () => { await revokeInvite(id); setCode(''); await invites.refetch(); });
  const loadError = members.error?.message ?? invites.error?.message ?? '';
  return (
    <Screen title="Familia">
      <Text>{household.data?.name}</Text>
      {members.data?.map((m) => <Text key={m.id} style={{ fontSize: font.body }}>{m.username}</Text>)}
      <ErrorText>{error || loadError}</ErrorText>
      <Button title="Generar código de invitación" onPress={generate} busy={busy} />
      {code ? (
        <>
          <Text selectable style={{ fontSize: font.title, color: color.primary }}>{code}</Text>
          <Text>Sirve una vez y caduca en 7 días. Cópialo ahora: no se volverá a mostrar.</Text>
          {Platform.OS !== 'web' && <Button title="Compartir" plain onPress={() => Share.share({ message: `Código para unirte a mi hogar en HomeStock: ${code}` })} />}
        </>
      ) : null}
      {invites.data?.map((i) => (
        <Button key={i.id} plain busy={busy} onPress={() => revoke(i.id)}
          title={`Revocar invitación (caduca ${new Date(i.expires_at).toLocaleDateString()})`} />
      ))}
      <Button title="Actualizar" plain onPress={() => client.invalidateQueries()} />
      <Button title="Volver" plain onPress={() => router.dismissTo('/')} />
    </Screen>
  );
}
