import { Href, router } from 'expo-router';
import { ArrowLeft, CircleAlert, X } from 'lucide-react-native';
import { ReactNode, Ref, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, ScrollViewInstance, Text, TextInput, TextInputInstance, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { color, font, radius, space } from '../theme';

const column = { width: '100%', maxWidth: 480, alignSelf: 'center' } as const;

export function Screen({ title, children, back, close, footer, scrollRef, action, floating, wide }: {
  title: string; children: ReactNode; back?: Href; close?: boolean; footer?: ReactNode; scrollRef?: Ref<ScrollViewInstance>;
  action?: ReactNode; floating?: ReactNode; wide?: boolean;
}) {
  const body = wide ? [column, { maxWidth: 840 }] : column;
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
        <ScrollView ref={scrollRef} style={{ flex: 1 }} keyboardShouldPersistTaps="handled"
          contentContainerStyle={[body, { padding: space.l, gap: space.l, paddingBottom: floating ? 96 : space.l }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <Text accessibilityRole="header" style={{ flex: 1, fontSize: font.title, fontWeight: '700', color: color.text }}>{title}</Text>
            {action}
          </View>
          {children}
        </ScrollView>
        {floating ? (
          <View style={[body, { position: 'absolute', left: 0, right: 0, bottom: space.l, paddingHorizontal: space.l, alignItems: 'flex-end', pointerEvents: 'box-none' }]}>{floating}</View>
        ) : null}
        {footer ? <View style={[column, { paddingHorizontal: space.l, paddingVertical: space.m, gap: space.s, borderTopWidth: 1, borderColor: color.line }]}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export const IconButton = ({ label, onPress, children, filled }: { label: string; onPress: () => void; children: ReactNode; filled?: boolean }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={{ width: filled ? 56 : 48, height: filled ? 56 : 48, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: filled ? color.primary : 'transparent' }}>
    {children}
  </Pressable>
);
export const Field = ({ label, error, ref, ...p }: TextInputProps & { label: string; error?: string; ref?: Ref<TextInputInstance> }) => {
  const [focused, setFocused] = useState(false);
  return (
  <View style={{ gap: space.s }}>
    <Text style={{ fontSize: font.label, fontWeight: '600', color: color.text }}>{label}</Text>
    <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: error ? color.danger : focused ? color.primary : color.inputBorder, borderRadius: radius.control, paddingRight: space.m }}>
      <TextInput ref={ref} accessibilityLabel={label} accessibilityHint={error} autoCapitalize="none" autoCorrect={false} {...p}
        onFocus={(e) => { setFocused(true); p.onFocus?.(e); }} onBlur={(e) => { setFocused(false); p.onBlur?.(e); }}
        style={{ flex: 1, minWidth: 0, minHeight: 48, paddingHorizontal: space.m, fontSize: font.body, color: color.text, outlineStyle: 'solid', outlineWidth: 0 }} />
      {error ? <CircleAlert size={20} color={color.danger} /> : null}
    </View>
    {error ? <Text accessibilityLiveRegion="polite" style={{ fontSize: font.label, color: color.danger }}>{error}</Text> : null}
  </View>
  );
};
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
