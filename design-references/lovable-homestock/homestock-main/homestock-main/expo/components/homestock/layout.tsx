import { router, type Href } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useToastClearance } from "@/lib/toast-clearance";
import { cn } from "@/lib/utils";

import { IconButton } from "./Button";
import { T } from "./Text";

export const SIDEBAR_WIDTH = 248;

/** `wide` is a desktop window: side navigation and more than one column. */
export function useAppLayout() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  return { wide, width, height, contentWidth: wide ? width - SIDEBAR_WIDTH : width };
}

/** Top space for a tab's scroll view. On iPhone the native tabs already inset it. */
export function useTabTop() {
  const insets = useSafeAreaInsets();
  const { wide } = useAppLayout();
  return Platform.OS === "ios" ? 12 : insets.top + (wide ? 32 : 16);
}

/** Leaves the screen, or opens `fallback` when it was opened directly from a link. */
export function goBack(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

export function KeyboardArea({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : Platform.OS === "android" ? "height" : undefined}
    >
      {children}
    </KeyboardAvoidingView>
  );
}

type TopBarProps = { title: string; back: Href; actions?: ReactNode; maxWidth?: number };

/** Title and way back for every screen that is not a tab. */
export function TopBar({ title, back, actions, maxWidth = 1080 }: TopBarProps) {
  const insets = useSafeAreaInsets();
  const { wide } = useAppLayout();
  return (
    <View style={{ paddingTop: insets.top + (wide ? 24 : 4) }} className="bg-background">
      <View
        style={{ maxWidth }}
        className={cn("min-h-[56px] w-full flex-row items-center gap-inline self-center px-stack", wide && "px-group")}
      >
        <IconButton icon="back" label="Volver" className={wide ? "-ml-[12px]" : undefined} onPress={() => goBack(back)} />
        <T variant={wide ? "title" : "heading"} className="flex-1">
          {title}
        </T>
        {actions}
      </View>
    </View>
  );
}

type PageProps = TopBarProps & {
  children: ReactNode;
  /** Stays at the bottom of the screen, within reach. */
  footer?: ReactNode;
};

/** A pushed screen: bar, one readable scrolling column and an optional action at the bottom. */
export function Page({ children, footer, maxWidth = 640, ...bar }: PageProps) {
  const insets = useSafeAreaInsets();
  const { wide } = useAppLayout();
  useToastClearance(footer && !wide ? 76 : 0);
  const column = { width: "100%", maxWidth, alignSelf: "center" } as const;
  return (
    <KeyboardArea>
      <View className="flex-1 bg-background">
        <TopBar maxWidth={maxWidth} {...bar} />
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            ...column,
            paddingHorizontal: wide ? 32 : 20,
            paddingTop: 12,
            paddingBottom: 32 + (footer && !wide ? 0 : insets.bottom),
            gap: 32,
          }}
        >
          {children}
          {footer && wide ? <View className="self-start" style={{ minWidth: 240 }}>{footer}</View> : null}
        </ScrollView>
        {footer && !wide ? (
          <View
            style={{ ...column, paddingBottom: insets.bottom + 12 }}
            className="bg-background px-margin pt-item"
          >
            {footer}
          </View>
        ) : null}
      </View>
    </KeyboardArea>
  );
}
