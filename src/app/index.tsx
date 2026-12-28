import { Text } from 'react-native';
import { envProblem } from '../lib/env';
import { color, font } from '../theme';
import { Screen } from '../ui';

export default function Home() {
  return (
    <Screen title="HomeStock">
      <Text style={{ fontSize: font.body, color: color.text }}>El inventario de tu hogar, compartido con tu familia.</Text>
      <Text style={{ fontSize: font.body, color: envProblem ? color.danger : color.muted }}>
        {envProblem ?? 'Variables de Supabase presentes. La conexión todavía no se comprueba.'}
      </Text>
    </Screen>
  );
}
