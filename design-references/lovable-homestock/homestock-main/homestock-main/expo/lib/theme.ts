import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// HomeStock looks like peltre: the shopping under way sits on speckled cobalt enamel, every product on a white plate.

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f7f8fa",
    foreground: "#16213d",
    card: "#ffffff",
    cardForeground: "#16213d",
    primary: "#163f9e",
    primaryForeground: "#ffffff",
    secondary: "#e8ecf4",
    secondaryForeground: "#16213d",
    muted: "#e8ecf4",
    mutedForeground: "#54607b",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#dfe4ed",
    input: "#ffffff",
    field: "#8792a8",
    enamel: "#163f9e",
    enamelDeep: "#0c2a73",
    enamelForeground: "#ffffff",
    enamelMuted: "#cbd8f7",
    marigold: "#ffbe1f",
    plate: "#ffffff",
    plateRim: "#163f9e",
  },
  dark: {
    background: "#0d1424",
    foreground: "#eef2fb",
    card: "#172036",
    cardForeground: "#eef2fb",
    primary: "#a6bfff",
    primaryForeground: "#0d1d47",
    secondary: "#222d49",
    secondaryForeground: "#eef2fb",
    muted: "#222d49",
    mutedForeground: "#a7b2cb",
    destructive: "#ff9a8d",
    destructiveForeground: "#3b0905",
    border: "#29344f",
    input: "#111a2d",
    field: "#6b7a9c",
    enamel: "#20489f",
    enamelDeep: "#122d6e",
    enamelForeground: "#ffffff",
    enamelMuted: "#cedaf8",
    marigold: "#ffc53d",
    plate: "#edf1f8",
    plateRim: "#6d92ea",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
