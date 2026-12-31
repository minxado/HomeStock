import { type Href, router, usePathname } from "expo-router";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHomeStock } from "@/features/homestock/state/HomeStockProvider";
import { tabs } from "@/lib/tabs";
import { cn } from "@/lib/utils";

import { Icon, type IconName } from "./Icon";
import { SIDEBAR_WIDTH } from "./layout";
import { Avatar } from "./Row";
import { T } from "./Text";

/** Desktop navigation. It stays in place while screens open beside it. */
export function Sidebar() {
  const { user, household } = useHomeStock();
  const insets = useSafeAreaInsets();
  const path = usePathname();
  const inside = (starts: string[]) => starts.some((start) => path === start || path.startsWith(`${start}/`));
  const open = (href: Href) => {
    if (path !== href) router.navigate(href);
  };
  const link = (label: string, icon: IconName, href: Href, active: boolean) => (
    <Pressable
      key={label}
      accessibilityRole="link"
      aria-current={active ? "page" : undefined}
      onPress={() => open(href)}
      className={cn("min-h-[48px] flex-row items-center gap-item rounded-control px-item active:bg-secondary", active && "bg-secondary")}
    >
      <Icon name={icon} color={active ? "primary" : "mutedForeground"} />
      <T variant={active ? "strong" : "body"} className={active ? "text-primary" : undefined}>
        {label}
      </T>
    </Pressable>
  );
  return (
    <View
      role="navigation"
      accessibilityLabel="Principal"
      style={{ width: SIDEBAR_WIDTH, paddingTop: insets.top + 28, paddingBottom: insets.bottom + 20 }}
      className="gap-group bg-card px-inset"
    >
      <T accessibilityRole="none" className="px-item font-display text-[24px] leading-[30px] tracking-[-0.4px] text-primary">
        HomeStock
      </T>
      <View className="flex-1 gap-inline">
        {tabs.map((tab) => link(tab.title, tab.icon, tab.href, inside([tab.href, ...tab.owns])))}
      </View>
      <View className="gap-inline">
        {link(household?.name ?? "Hogar", "people", "/hogar", inside(["/hogar"]))}
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Tu cuenta, ${user?.name ?? ""}`}
          onPress={() => open("/cuenta")}
          className={cn("min-h-[52px] flex-row items-center gap-item rounded-control px-item active:bg-secondary", inside(["/cuenta"]) && "bg-secondary")}
        >
          <Avatar name={user?.name ?? "?"} size={32} />
          <T className="flex-1" numberOfLines={1}>
            {user?.name}
          </T>
        </Pressable>
      </View>
    </View>
  );
}
