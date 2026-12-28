import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Text } from 'react-native';
import { useAuth } from '../features/auth/AuthProvider';
import { fetchUsername } from '../features/household/api';
import { Button, Screen } from '../ui';

export default function Settings() {
  const { user, logout } = useAuth();
  const username = useQuery({ queryKey: ['username', user?.id], queryFn: () => fetchUsername(user!.id), enabled: !!user });
  return (
    <Screen title="Ajustes">
      <Text>Usuario: {username.data ?? '…'}</Text>
      <Text>Correo: {user?.email}</Text>
      <Button title="Volver" plain onPress={() => router.dismissTo('/')} />
      <Button title="Cerrar sesión" plain onPress={logout} />
    </Screen>
  );
}
