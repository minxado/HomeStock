import { router } from 'expo-router';
import { useState } from 'react';
import { signIn } from '../../src/features/auth/AuthProvider';
import { Button, ErrorText, Field, Screen } from '../../src/ui';

export default function SignIn() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true); setError('');
    try { await signIn(username, password); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Screen title="Entrar a HomeStock">
      <Field label="Usuario" value={username} onChangeText={setUsername} textContentType="username" />
      <Field label="Contraseña" value={password} onChangeText={setPassword} secureTextEntry textContentType="password" />
      <ErrorText>{error}</ErrorText>
      <Button title="Entrar" onPress={submit} busy={busy} />
      <Button title="Crear cuenta con un código" plain onPress={() => router.push('/register')} />
    </Screen>
  );
}
