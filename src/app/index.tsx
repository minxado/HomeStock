import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { useAuth } from '../features/auth/AuthProvider';
import { supabase } from '../lib/supabase';
import { Button, Screen } from '../ui';

export default function Home() {
  const { user, logout } = useAuth();
  const [name, setName] = useState('…');
  useEffect(() => {
    supabase.from('profiles').select('username').eq('id', user!.id).single()
      .then(({ data }) => setName(data?.username ?? 'sin conexión'));
  }, [user?.id]);
  return (
    <Screen title={`Hola, ${name}`}>
      <Text>Todavía no perteneces a un hogar. Esa parte llega en un paso posterior.</Text>
      <Button title="Cerrar sesión" plain onPress={logout} />
    </Screen>
  );
}
