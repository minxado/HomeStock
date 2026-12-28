import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import { useAuth } from '../src/features/auth/AuthProvider';
import { supabase } from '../src/lib/supabase';
import { color, font } from '../src/theme';
import { Button, Screen } from '../src/ui';

// Pantalla temporal para validar la sesión
export default function Session() {
  const { user, logout } = useAuth();
  const [status, setStatus] = useState('Comprobando…');
  useEffect(() => {
    supabase.from('profiles').select('disabled_at').eq('id', user!.id).maybeSingle().then(({ data, error }) => {
      if (data?.disabled_at) logout();
      else setStatus(error ? 'Sin conexión con el servidor' : 'Conectado al servidor');
    });
  }, [user?.id]);
  return (
    <Screen title="Sesión iniciada">
      <Text style={{ fontSize: font.body, color: color.text }}>{user?.email?.split('@')[0]}</Text>
      <Text style={{ fontSize: font.body, color: color.muted }}>{status}</Text>
      <Button title="Cerrar sesión" plain onPress={logout} />
    </Screen>
  );
}
