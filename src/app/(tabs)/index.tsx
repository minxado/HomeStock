import { useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useFocusEffect } from 'expo-router';
import { ChevronRight, Settings } from 'lucide-react-native';
import { useCallback } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { useAuth } from '../../features/auth/AuthProvider';
import { useLists, useProducts } from '../../features/catalog/api';
import { fetchMembers, fetchUsername } from '../../features/household/api';
import { useHousehold } from '../../features/household/useHousehold';
import { color, font, space } from '../../theme';
import { Button, ErrorText, IconButton, Screen } from '../../ui';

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
  return <Dashboard home={data.name} />;
}

function Dashboard({ home }: { home: string }) {
  const { user } = useAuth();
  const wide = useWindowDimensions().width >= 768;
  const username = useQuery({ queryKey: ['username', user?.id], queryFn: () => fetchUsername(user!.id), enabled: !!user });
  const members = useQuery({ queryKey: ['members'], queryFn: fetchMembers });
  const products = useProducts();
  const lists = useLists();
  const client = useQueryClient();
  useFocusEffect(useCallback(() => { client.invalidateQueries(); }, [client]));
  const low = (products.data ?? []).filter((p) => p.stock <= p.min_stock).sort((a, b) => Number(a.stock > 0) - Number(b.stock > 0));
  const failed = products.error ?? lists.error ?? members.error;
  const column = { flex: wide ? 1 : undefined, gap: space.s } as const;
  return (
    <Screen wide title={username.data ? `¡Hola, ${username.data}!` : '¡Hola!'}
      action={<IconButton label="Ajustes" onPress={() => router.push('/settings')}><Settings size={24} color={color.text} /></IconButton>}>
      <Text style={{ fontSize: font.body, color: color.muted }}>{home}</Text>
      <ErrorText>{failed?.message ?? ''}</ErrorText>
      {failed && <Button title="Reintentar" plain onPress={() => client.invalidateQueries()} />}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: space.xl }}>
        <View style={column}>
          <Heading>Para reponer</Heading>
          {!products.data ? <Text>{products.error ? 'No disponible' : 'Cargando…'}</Text>
            : products.data.length === 0 ? <Row title="Agrega tu primer producto" onPress={() => router.push('/product/new')} />
            : low.length === 0 ? <Text>Todo en orden.</Text>
            : low.slice(0, 3).map((p) => (
              <Row key={p.id} title={p.name} detail={p.stock === 0 ? 'Agotado' : `Quedan ${p.stock} ${p.unit}`} alert={p.stock === 0}
                onPress={() => router.push({ pathname: '/product/[id]', params: { id: p.id } })} />
            ))}
          {low.length > 3 && <Button title={`Ver todos (${low.length})`} link onPress={() => router.push({ pathname: '/catalog', params: { filtro: 'low' } })} />}
        </View>
        <View style={column}>
          <Heading>Listas</Heading>
          {!lists.data && <Text>{lists.error ? 'No disponible' : 'Cargando…'}</Text>}
          {lists.data?.map((l) => {
            const n = low.filter((p) => p.default_list_id === l.id).length;
            return <Row key={l.id} title={l.name} detail={n ? `${n} por reponer` : undefined} onPress={() => router.push('/lists')} />;
          })}
          <Heading>Tu hogar</Heading>
          <Row title="Catálogo" detail={products.data ? `${products.data.length} productos` : undefined} onPress={() => router.push('/catalog')} />
          <Row title="Familia" detail={members.data ? `${members.data.length} integrantes` : undefined} onPress={() => router.push('/family')} />
        </View>
      </View>
    </Screen>
  );
}

const Heading = ({ children }: { children: string }) => <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '700', color: color.text }}>{children}</Text>;
function Row({ title, detail, alert, onPress }: { title: string; detail?: string; alert?: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.s, borderBottomWidth: 1, borderColor: color.line }}>
      <Text style={{ flex: 1, fontSize: font.body, color: color.text }}>{title}</Text>
      {detail ? <Text style={{ fontSize: font.small, color: alert ? color.danger : color.muted }}>{detail}</Text> : null}
      <ChevronRight size={20} color={color.muted} />
    </Pressable>
  );
}
