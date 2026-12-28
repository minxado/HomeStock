import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { color, font, radius, space } from '../theme';

export const Screen = ({ title, children }: { title: string; children: ReactNode }) => (
  <SafeAreaView style={{ flex: 1, backgroundColor: color.bg }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.l, gap: space.l, width: '100%', maxWidth: 480, alignSelf: 'center' }}>
        <Text accessibilityRole="header" style={{ fontSize: font.title, fontWeight: '700', color: color.text }}>{title}</Text>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>
);
export const Field = ({ label, ...p }: TextInputProps & { label: string }) => (
  <View style={{ gap: 4 }}>
    <Text style={{ fontSize: font.small, color: color.muted }}>{label}</Text>
    <TextInput accessibilityLabel={label} autoCapitalize="none" autoCorrect={false} {...p}
      style={{ minHeight: 48, borderWidth: 1, borderColor: color.line, borderRadius: radius.control, paddingHorizontal: space.m, fontSize: font.body, color: color.text }} />
  </View>
);
export const Button = ({ title, onPress, busy, plain }: { title: string; onPress: () => void; busy?: boolean; plain?: boolean }) => (
  <Pressable accessibilityRole="button" disabled={busy} onPress={onPress}
    style={{ minHeight: 48, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', backgroundColor: plain ? color.surface : color.primary, opacity: busy ? 0.6 : 1 }}>
    <Text style={{ fontSize: font.body, fontWeight: '600', color: plain ? color.text : '#FFFFFF' }}>{busy ? 'Un momento…' : title}</Text>
  </Pressable>
);
export const ErrorText = ({ children }: { children: string }) => children ? <Text accessibilityLiveRegion="polite" style={{ color: color.danger, fontSize: font.body }}>{children}</Text> : null;
