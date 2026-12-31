import { type ReactNode, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useReduceMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";

import { Button, IconButton } from "./Button";
import { KeyboardArea, useAppLayout } from "./layout";
import { T } from "./Text";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** The content scrolls by itself (a FlatList) and takes the full height. */
  tall?: boolean;
};

/** Rises from the bottom on a phone; a centered dialog on a desktop window. */
export function Sheet({ open, onClose, title, children, footer, tall = false }: SheetProps) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const { wide, height } = useAppLayout();
  const bottom = wide ? 20 : insets.bottom + 16;
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardArea>
        <View className={cn("flex-1", wide ? "items-center justify-center p-margin" : "justify-end")}>
          <Pressable
            accessibilityLabel="Cerrar"
            accessibilityRole="button"
            tabIndex={-1}
            onPress={onClose}
            style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(8, 15, 35, 0.5)" }]}
          />
          <Animated.View
            aria-modal
            role="dialog"
            aria-label={title}
            entering={wide || reduceMotion ? FadeIn.duration(140) : SlideInDown.duration(260)}
            style={{
              width: "100%",
              maxWidth: wide ? 480 : undefined,
              maxHeight: height * 0.9,
              height: tall ? height * (wide ? 0.75 : 0.88) : undefined,
            }}
          >
            <View
              className={cn("shrink overflow-hidden bg-card", tall && "flex-1", wide ? "rounded-card" : "rounded-t-hero")}
            >
              <View className="flex-row items-center gap-stack pb-stack pl-margin pr-stack pt-item">
                <T variant="heading" className="flex-1">
                  {title}
                </T>
                <IconButton icon="close" label="Cerrar" onPress={onClose} />
              </View>
              {tall ? (
                <View className="flex-1">{children}</View>
              ) : (
                <ScrollView
                  keyboardShouldPersistTaps="handled"
                  style={{ flexGrow: 0 }}
                  contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: footer ? 12 : bottom, gap: 16 }}
                >
                  {children}
                </ScrollView>
              )}
              {footer ? <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: bottom }}>{footer}</View> : null}
            </View>
          </Animated.View>
        </View>
      </KeyboardArea>
    </Modal>
  );
}

type ConfirmProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string;
  /** Leave out `onConfirm` for a dialog that only explains. */
  confirmLabel?: string;
  onConfirm?: () => void | Promise<unknown>;
  cancelLabel?: string;
  danger?: boolean;
};

export function ConfirmDialog({ open, onClose, title, message, confirmLabel, onConfirm, cancelLabel = "Cancelar", danger }: ConfirmProps) {
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm?.();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View className="flex-1 items-center justify-center p-margin" style={{ backgroundColor: "rgba(8, 15, 35, 0.5)" }}>
        <View
          role="alertdialog"
          aria-modal
          aria-label={title}
          className="w-full gap-stack rounded-card bg-card p-margin"
          style={{ maxWidth: 400 }}
        >
          <T variant="heading">{title}</T>
          <T className="text-muted-foreground">{message}</T>
          <View className="mt-item flex-row flex-wrap justify-end gap-stack">
            <Button variant={onConfirm ? "quiet" : "primary"} onPress={onClose}>
              {onConfirm ? cancelLabel : "Entendido"}
            </Button>
            {onConfirm && confirmLabel ? (
              <Button variant={danger ? "danger" : "primary"} busy={busy} onPress={confirm}>
                {confirmLabel}
              </Button>
            ) : null}
          </View>
        </View>
      </View>
    </Modal>
  );
}
