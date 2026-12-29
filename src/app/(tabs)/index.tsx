import { router } from 'expo-router';
import { Text } from 'react-native';
import { useHousehold } from '../../features/household/useHousehold';
import { Button, Screen } from '../../ui';

export default function Home() {
  const { data, error, refetch } = useHousehold();
  if (data === undefined) {
    return (
      <Screen title="HomeStock">
        <Text>{error ? error.message : 'Cargando tu hogar…'}</Text>
        <Button title="Reintentar" plain onPress={() => refetch()} />
        <Button title="Ajustes" plain onPress={() => router.push('/settings')} />
      </Screen>
    );
  }
  if (!data) {
    return (
      <Screen title="Bienvenido">
        <Text>Crea un hogar o únete al de tu familia con un código.</Text>
        <Button title="Crear hogar" onPress={() => router.push('/household/create')} />
        <Button title="Unirme con un código" plain onPress={() => router.push('/household/join')} />
        <Button title="Continuar sin hogar" plain onPress={() => router.push('/settings')} />
      </Screen>
    );
  }
  return (
    <Screen title={data.name}>
      <Text>Consulta tus productos en Catálogo. Consumir llega en la siguiente etapa.</Text>
      <Button title="Familia" onPress={() => router.push('/family')} />
      <Button title="Ajustes" plain onPress={() => router.push('/settings')} />
    </Screen>
  );
}
