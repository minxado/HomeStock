import { Stack } from 'expo-router';
import { AuthProvider, useAuth } from '../src/features/auth/AuthProvider';

function Routes() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!user}><Stack.Screen name="index" /></Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="(auth)/sign-in" />
        <Stack.Screen name="(auth)/register" />
      </Stack.Protected>
    </Stack>
  );
}
export default function Layout() { return <AuthProvider><Routes /></AuthProvider>; }
