import { Redirect, Stack } from "expo-router";
import { View } from "react-native";

import { useAppLayout } from "@/components/homestock/layout";
import { Sidebar } from "@/components/homestock/Sidebar";
import { LoadingState } from "@/components/homestock/states";
import { platformStackOptions } from "@/components/native/stackOptions";
import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";

export const unstable_settings = { initialRouteName: "(tabs)" };

/** Everything that needs an active household. */
export default function HouseholdLayout() {
  const { ready, user, household } = useHomeStock();
  const { wide } = useAppLayout();
  if (!ready) return <LoadingState />;
  if (!user || !household) return <Redirect href="/" />;
  return (
    <View className="flex-1 flex-row bg-background">
      {wide ? <Sidebar /> : null}
      <View className="flex-1">
        <Stack screenOptions={{ ...platformStackOptions, headerShown: false, title: "HomeStock" }} />
      </View>
    </View>
  );
}
