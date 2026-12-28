import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from '../features/auth/AuthProvider';
import { envProblem } from '../lib/env';
import { Screen } from '../ui';

function Routes() {
  const { user, loading } = useAuth();
  if (loading) return <Screen title="HomeStock"><Text>Cargando…</Text></Screen>;
  return (
    <Stack screenOptions={{ headerShown: false, title: 'HomeStock' }}>
      <Stack.Protected guard={!!user} redirectTo="(auth)/sign-in">
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={!user} redirectTo="index">
        <Stack.Screen name="(auth)/sign-in" />
        <Stack.Screen name="(auth)/sign-up" />
        <Stack.Screen name="(auth)/verify" />
        <Stack.Screen name="(auth)/reset" />
      </Stack.Protected>
    </Stack>
  );
}
export default function Layout() {
  if (envProblem) return <Screen title="HomeStock"><Text>{envProblem}</Text></Screen>;
  return <AuthProvider><StatusBar style="dark" /><Routes /></AuthProvider>;
}