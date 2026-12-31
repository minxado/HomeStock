import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text } from 'react-native';
import { AuthProvider, useAuth } from '../features/auth/AuthProvider';
import { envProblem } from '../lib/env';
import { queryClient } from '../lib/queryClient';
import { Screen } from '../ui';

function Routes() {
  const { user, loading } = useAuth();
  if (loading) return <Screen title="HomeStock"><Text>Cargando…</Text></Screen>;
  return (
    <Stack screenOptions={{ headerShown: false, title: 'HomeStock' }}>
      <Stack.Protected guard={!!user} redirectTo="(auth)/sign-in">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="household/create" />
        <Stack.Screen name="household/join" />
        <Stack.Screen name="family" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="categories" />
        <Stack.Screen name="product/new" />
        <Stack.Screen name="product/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={!user} redirectTo="(tabs)">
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
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider><StatusBar style="dark" /><Routes /></AuthProvider>
    </QueryClientProvider>
  );
}
