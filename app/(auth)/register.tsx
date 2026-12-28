import { router } from 'expo-router';
import { useState } from 'react';
import { register } from '../../src/features/auth/AuthProvider';
import { Button, ErrorText, Field, Screen } from '../../src/ui';

export default function Register() {
  const [form, setForm] = useState({ displayName: '', username: '', password: '', code: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm(f => ({ ...f, [k]: v }));
  const submit = async () => {
    setBusy(true); setError('');
    try { await register(form); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Screen title="Crear cuenta">
      <Field label="Tu nombre" value={form.displayName} onChangeText={set('displayName')} autoCapitalize="words" />
      <Field label="Usuario" value={form.username} onChangeText={set('username')} />
      <Field label="Contraseña (mínimo 8)" value={form.password} onChangeText={set('password')} secureTextEntry textContentType="newPassword" />
      <Field label="Código familiar o de invitación" value={form.code} onChangeText={set('code')} autoCapitalize="characters" />
      <ErrorText>{error}</ErrorText>
      <Button title="Crear cuenta" onPress={submit} busy={busy} />
      <Button title="Volver" plain onPress={() => router.back()} />
    </Screen>
  );
}
