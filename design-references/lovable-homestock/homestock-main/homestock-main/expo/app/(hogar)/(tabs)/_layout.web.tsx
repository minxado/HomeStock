import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppLayout } from "@/components/homestock/layout";
import { tabs } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

/** On the web: a bottom bar in narrow windows; desktop windows use the side navigation instead. */
export default function TabsLayout() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const { wide } = useAppLayout();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelPosition: "below-icon",
        tabBarLabelStyle: { fontFamily: "Figtree_600SemiBold", fontSize: 12, lineHeight: 16 },
        tabBarStyle: wide
          ? { display: "none" }
          : {
              height: 66 + insets.bottom,
              paddingTop: 8,
              paddingBottom: insets.bottom + 6,
              backgroundColor: colors.card,
              borderTopColor: colors.border,
            },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color }) => <SymbolView name={{ web: tab.md }} tintColor={color} size={25} />,
          }}
        />
      ))}
    </Tabs>
  );
}
