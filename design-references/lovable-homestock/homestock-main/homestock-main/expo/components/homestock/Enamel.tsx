import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

// Fixed speckles, so the enamel looks the same on every visit.
const speckles = Array.from({ length: 74 }, (_, i) => {
  const spread = (seed: number) => (Math.sin(i * seed + seed) * 43758.5453) % 1;
  const x = Math.abs(spread(12.9898)) * 100;
  const y = Math.abs(spread(78.233)) * 100;
  // Fainter where text sits, so a speckle never reads as part of a letter.
  const quiet = x < 80 && y > 8 && y < 90 ? 0.4 : 1;
  return {
    x: `${x.toFixed(1)}%`,
    y: `${y.toFixed(1)}%`,
    r: 0.6 + Math.abs(spread(39.425)) * 1.3 * quiet,
    o: (0.2 + Math.abs(spread(4.1414)) * 0.35) * quiet,
  };
});

/** Speckled cobalt enamel with its darker rim. One per screen, for the thing that matters most. */
export function Enamel({ children, className, rim = true }: { children: ReactNode; className?: string; rim?: boolean }) {
  const colors = useThemeColors();
  return (
    <View
      className={cn("overflow-hidden bg-enamel", rim && "rounded-hero", className)}
      style={rim ? { borderWidth: 3, borderColor: colors.enamelDeep } : undefined}
    >
      <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
        <Svg width="100%" height="100%">
          {speckles.map((s, i) => (
            <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={colors.enamelForeground} opacity={s.o} />
          ))}
        </Svg>
      </View>
      {children}
    </View>
  );
}
