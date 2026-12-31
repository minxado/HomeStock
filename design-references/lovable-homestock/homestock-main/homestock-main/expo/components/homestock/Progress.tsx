import { View } from "react-native";
import Animated, { useAnimatedStyle, withSpring } from "react-native-reanimated";

import { cn } from "@/lib/utils";

/** How much of a list is already in the cart. */
export function Progress({ ratio, label, onEnamel = false }: { ratio: number; label: string; onEnamel?: boolean }) {
  const fill = useAnimatedStyle(() => ({ width: `${withSpring(ratio * 100, { dampingRatio: 1, duration: 400 })}%` }));
  return (
    <View
      role="progressbar"
      accessibilityLabel={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(ratio * 100)}
      className={cn("h-[10px] overflow-hidden rounded-full bg-muted", onEnamel && "bg-enamel-deep")}
    >
      <Animated.View style={[{ height: "100%" }, fill]}>
        <View className={cn("h-full w-full rounded-full bg-primary", onEnamel && "bg-marigold")} />
      </Animated.View>
    </View>
  );
}
