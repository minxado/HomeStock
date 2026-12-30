import { router } from 'expo-router';
import { useState } from 'react';
import { signUp } from '../../features/auth/AuthProvider';
import { useSubmit } from '../../features/auth/useSubmit';
import { Button, ErrorText, Field, Screen } from '../../ui';

export default function SignUp() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { busy, error, run } = useSubmit();
  const submit = async () => {
    const code = await run(() => signUp(username, email, password));
    if (code === null) router.push({ pathname: '/verify', params: { email } });
  };
  return (
    <Screen title="Crear cuenta" back="/sign-in">
      <Field label="Usuario" value={username} onChangeText={setUsername} autoComplete="username-new" />
      <Field label="Correo" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      <Field label="Contraseña (mínimo 8)" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
      <ErrorText>{error}</ErrorText>
      <Button title="Crear cuenta" onPress={submit} busy={busy} />
      <Button title="Ya tengo cuenta" plain onPress={() => router.replace('/sign-in')} />
    </Screen>
  );
}
