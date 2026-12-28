import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { confirmEmail, resendCode } from '../../features/auth/AuthProvider';
import { useSubmit } from '../../features/auth/useSubmit';
import { Button, ErrorText, Field, Screen } from '../../ui';

export default function Verify() {
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const [token, setToken] = useState('');
  const { busy, error, run } = useSubmit();
  return (
    <Screen title="Revisa tu correo">
      <Text>Escribe el código enviado a {email}. Si ese correo ya tenía cuenta, no llegará: entra o recupera la contraseña.</Text>
      <Field label="Código" value={token} onChangeText={setToken} keyboardType="number-pad" autoComplete="one-time-code" />
      <ErrorText>{error}</ErrorText>
      <Button title="Confirmar" busy={busy} onPress={() => run(() => confirmEmail(email, token))} />
      <Button title="Reenviar código" plain onPress={() => run(() => resendCode(email))} />
      <Button title="Volver a entrar" plain onPress={() => router.replace('/sign-in')} />
    </Screen>
  );
}
