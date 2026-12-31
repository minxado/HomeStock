import { Pressable, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";

import type { ItemWithProduct } from "@/features/homestock/domain/lists";
import { cn } from "@/lib/utils";

import { Icon } from "./Icon";
import { Plate } from "./Plate";
import { T } from "./Text";

type Props = { item: ItemWithProduct; onToggle: () => void; onQuantity: () => void };

/** Made for one hand in the store: almost the whole row marks the product, the quantity has its own button. */
export function ShoppingItemRow({ item, onToggle, onQuantity }: Props) {
  const { product, purchased, quantity } = item;
  return (
    <Animated.View layout={LinearTransition.duration(180)} style={{ flexDirection: "row", alignItems: "center" }}>
      <Pressable
        accessibilityRole="checkbox"
        aria-checked={purchased}
        accessibilityLabel={`${product.name}, cantidad ${quantity}`}
        onPress={onToggle}
        className="min-h-[72px] flex-1 flex-row items-center gap-item rounded-control py-stack active:bg-secondary"
      >
        <View
          className={cn(
            "h-[32px] w-[32px] items-center justify-center rounded-[10px] border-2 border-field bg-input",
            purchased && "border-primary bg-primary",
          )}
        >
          {purchased ? <Icon name="check" size={22} color="primaryForeground" /> : null}
        </View>
        <Plate product={product} size={48} dimmed={purchased} />
        <View className="flex-1">
          <T variant="strong" className={cn("text-[17px]", purchased && "text-muted-foreground line-through")}>
            {product.name}
          </T>
          {product.detail && !purchased ? <T variant="small">{product.detail}</T> : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Cambiar cantidad de ${product.name}. Ahora: ${quantity}`}
        onPress={onQuantity}
        className="ml-stack min-h-[48px] min-w-[56px] items-center justify-center rounded-control bg-secondary px-item active:opacity-75"
      >
        <T variant="strong" className={cn("text-[17px]", purchased && "text-muted-foreground")} style={{ fontVariant: ["tabular-nums"] }}>
          {`× ${quantity}`}
        </T>
      </Pressable>
    </Animated.View>
  );
}
