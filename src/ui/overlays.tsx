import { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { color, font, radius, space } from '../theme';
import { Button } from '.';

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const wide = useWindowDimensions().width >= 768;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={{ flex: 1, justifyContent: wide ? 'center' : 'flex-end', backgroundColor: '#0008' }}>
        <Pressable accessibilityLabel="Cerrar panel" onPress={onClose} style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
        <View style={{ width: '100%', maxWidth: 480, maxHeight: '85%', alignSelf: 'center', backgroundColor: color.bg, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card, borderBottomLeftRadius: wide ? radius.card : 0, borderBottomRightRadius: wide ? radius.card : 0 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: space.l, paddingBottom: space.xl, gap: space.m }}>
            <Text accessibilityRole="header" style={{ fontSize: 20, fontWeight: '700', color: color.text }}>{title}</Text>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export function Confirm({ title, message, action, busy, onConfirm, onCancel }: {
  title: string; message: string; action: string; busy?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Sheet title={title} onClose={onCancel}>
      <Text style={{ fontSize: font.body, color: color.text }}>{message}</Text>
      <Button title={action} danger busy={busy} onPress={onConfirm} />
      <Button title="Cancelar" plain onPress={onCancel} />
    </Sheet>
  );
}
