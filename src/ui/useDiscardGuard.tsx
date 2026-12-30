import { usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Platform, Text, View } from 'react-native';
import { color, font, radius, space } from '../theme';
import { Button } from '.';

export function useDiscardGuard(dirty: boolean) {
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [discarding, setDiscarding] = useState(false);
  const disable = usePreventRemove(dirty && !discarding, ({ repeat }) => setPending(() => repeat));
  useEffect(() => {
    if (Platform.OS !== 'web' || !dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const dialog = (
    <Modal visible={!!pending} transparent animationType="fade" onRequestClose={() => setPending(null)}>
      <View style={{ flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: '#0008' }}>
        <View style={{ width: '100%', maxWidth: 360, alignSelf: 'center', backgroundColor: color.bg, borderRadius: radius.card, padding: space.l, gap: space.m }}>
          <Text style={{ fontSize: font.body, color: color.text }}>Hay cambios sin guardar.</Text>
          <Button title="Seguir editando" onPress={() => setPending(null)} />
          <Button title="Descartar cambios" danger onPress={() => { setDiscarding(true); disable(); setPending(null); pending?.(); }} />
        </View>
      </View>
    </Modal>
  );
  return { dialog, allowLeave: disable };
}
