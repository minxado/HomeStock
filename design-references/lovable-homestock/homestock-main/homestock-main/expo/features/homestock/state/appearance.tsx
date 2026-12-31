import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";
import { useEffect, useSyncExternalStore } from "react";

export type Appearance = "system" | "light" | "dark";

const KEY = "homestock.appearance";
const listeners = new Set<() => void>();
let current: Appearance = "system";

function apply(next: Appearance) {
  current = next;
  colorScheme.set(next);
  for (const notify of listeners) notify();
}

export function setAppearance(next: Appearance) {
  apply(next);
  AsyncStorage.setItem(KEY, next).catch(() => {});
}

export function useAppearance(): Appearance {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => {
        listeners.delete(notify);
      };
    },
    () => current,
    () => current,
  );
}

/** Applies the saved choice once, at launch. */
export function AppearanceSync() {
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => {
        if (saved === "light" || saved === "dark") apply(saved);
      })
      .catch(() => {});
  }, []);
  return null;
}
