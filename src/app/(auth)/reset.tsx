import { router } from 'expo-router';
import { useState } from 'react';
import { sendRecovery, useAuth } from '../../features/auth/AuthProvider';
import { useSubmit } from '../../features/auth/useSubmit';
import { Button, ErrorText, Field, Screen } from '../../ui';

export default function Reset() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [sent, setSent] = useState(false);
  const { busy, error, run } = useSubmit();
  const send = async () => { if ((await run(() => sendRecovery(email))) === null) setSent(true); };
  return (
    <Screen title="Recuperar contraseña">
      <Field label="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      {sent && <Field label="Código" value={token} onChangeText={setToken} keyboardType="number-pad" autoComplete="one-time-code" />}
      {sent && <Field label="Contraseña nueva" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />}
      <ErrorText>{error}</ErrorText>
      <Button title={sent ? 'Cambiar contraseña' : 'Enviar código'} busy={busy}
        onPress={sent ? () => run(() => resetPassword(email, token, password)) : send} />
      {sent && <Button title="Enviar otro código" plain onPress={send} />}
      <Button title="Volver" plain onPress={() => router.replace('/sign-in')} />
    </Screen>
  );
}
