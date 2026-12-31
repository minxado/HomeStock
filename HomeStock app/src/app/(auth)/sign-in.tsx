import { router } from 'expo-router';
import { useState } from 'react';
import { signIn } from '../../features/auth/AuthProvider';
import { useSubmit } from '../../features/auth/useSubmit';
import { Button, ErrorText, Field, Screen } from '../../ui';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, run } = useSubmit();
  const submit = async () => {
    const code = await run(() => signIn(email, password));
    if (code === 'email_not_confirmed') router.push({ pathname: '/verify', params: { email } });
  };
  return (
    <Screen title="Entrar">
      <Field label="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      <Field label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" onSubmitEditing={submit} />
      <ErrorText>{error}</ErrorText>
      <Button title="Entrar" onPress={submit} busy={busy} />
      <Button title="Crear cuenta" plain onPress={() => router.push('/sign-up')} />
      <Button title="Olvidé mi contraseña" plain onPress={() => router.push('/reset')} />
    </Screen>
  );
}
