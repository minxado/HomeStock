import { Tabs } from 'expo-router';
import { House, LayoutGrid, ListChecks } from 'lucide-react-native';
import { useHousehold } from '../../features/household/useHousehold';
import { color } from '../../theme';

export default function TabsLayout() {
  const { data } = useHousehold();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: color.primary, tabBarInactiveTintColor: color.muted, tabBarStyle: data ? undefined : { display: 'none' } }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: ({ color: c }) => <House color={String(c)} size={24} strokeWidth={1.75} /> }} />
      <Tabs.Screen name="catalog" options={{ title: 'Catálogo', tabBarIcon: ({ color: c }) => <LayoutGrid color={String(c)} size={24} strokeWidth={1.75} /> }} />
      <Tabs.Screen name="lists" options={{ title: 'Listas', tabBarIcon: ({ color: c }) => <ListChecks color={String(c)} size={24} strokeWidth={1.75} /> }} />
    </Tabs>
  );
}
