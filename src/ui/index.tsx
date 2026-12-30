import { Href, router } from 'expo-router';
import { ArrowLeft, CircleAlert, X } from 'lucide-react-native';
import { ReactNode, Ref, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { color, font, radius, space } from '../theme';

const column = { width: '100%', maxWidth: 480, alignSelf: 'center' } as const;

export function Screen({ title, children, back, close, footer }: {
  title: string; children: ReactNode; back?: Href; close?: boolean; footer?: ReactNode;
}) {
  const Icon = close ? X : ArrowLeft;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
        {back ? (
          <View style={[column, { paddingHorizontal: space.s }]}>
            <Pressable accessibilityRole="button" accessibilityLabel={close ? 'Cerrar' : 'Volver'}
              onPress={() => (router.canGoBack() ? router.back() : router.replace(back))}
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={24} color={color.text} />
            </Pressable>
          </View>
        ) : null}
        <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled"
          contentContainerStyle={[column, { padding: space.l, gap: space.l }]}>
          <Text accessibilityRole="header" style={{ fontSize: font.title, fontWeight: '700', color: color.text }}>{title}</Text>
          {children}
        </ScrollView>
        {footer ? <View style={[column, { paddingHorizontal: space.l, paddingVertical: space.m, gap: space.s, borderTopWidth: 1, borderColor: color.line }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export const Field = ({ label, error, ref, ...p }: TextInputProps & { label: string; error?: string; ref?: Ref<TextInputInstance> }) => (
  <View style={{ gap: space.s }}>
    <Text style={{ fontSize: font.label, fontWeight: '600', color: color.text }}>{label}</Text>
    <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: error ? 2 : 1, borderColor: error ? color.danger : color.inputBorder, borderRadius: radius.control, paddingRight: space.m }}>
      <TextInput ref={ref} accessibilityLabel={label} accessibilityHint={error} autoCapitalize="none" autoCorrect={false} {...p}
        style={{ flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: space.m, fontSize: font.body, color: color.text }} />
      {error ? <CircleAlert size={20} color={color.danger} /> : null}
    </View>
    {error ? <Text accessibilityLiveRegion="polite" style={{ fontSize: font.label, color: color.danger }}>{error}</Text> : null}
  </View>
);
export function Button({ title, onPress, busy, plain, danger, link }: {
  title: string; onPress: () => void; busy?: boolean; plain?: boolean; danger?: boolean; link?: boolean;
}) {
  // Solo el botón pulsado muestra la espera; los demás quedan desactivados
  const [mine, setMine] = useState(false);
  useEffect(() => { if (!busy) setMine(false); }, [busy]);
  const filled = !plain && !danger && !link;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!busy }} disabled={busy}
      onPress={() => { setMine(true); onPress(); }}
      style={{ minHeight: link ? 44 : 48, paddingHorizontal: space.l, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center',
        borderWidth: link ? 0 : 1, borderColor: danger ? color.danger : filled ? color.primary : color.inputBorder,
        backgroundColor: filled ? color.primary : color.bg, opacity: busy ? 0.5 : 1 }}>
      <Text style={{ fontSize: font.body, fontWeight: '600', color: danger ? color.danger : filled ? '#FFFFFF' : link ? color.primary : color.text }}>
        {busy && mine ? 'Un momento…' : title}
      </Text>
    </Pressable>
  );
}
export const ErrorText = ({ children }: { children: string }) => children ? <Text accessibilityLiveRegion="polite" style={{ color: color.danger, fontSize: font.body }}>{children}</Text> : null;
