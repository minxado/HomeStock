import { Redirect, Stack } from "expo-router";

import { platformStackOptions } from "@/components/native/stackOptions";
import { LoadingState } from "@/components/homestock/states";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";

/** Signed in, no household: no main navigation here. */
export default function NoHouseholdLayout() {
  const { ready, user } = useHomeStock();
  if (!ready) return <LoadingState />;
  if (!user) return <Redirect href="/" />;
  return <Stack screenOptions={{ ...platformStackOptions, headerShown: false, title: "HomeStock" }} />;
}
