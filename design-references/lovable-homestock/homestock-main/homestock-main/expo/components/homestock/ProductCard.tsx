import { Pressable, View } from "react-native";

import type { Product } from "@/features/homestock/domain/types";

import { Plate } from "./Plate";
import { T } from "./Text";

/** A product in the catalog. The whole card opens it; its actions wait inside. */
export function ProductCard({ product, width, onPress }: { product: Product; width: number; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[product.name, product.detail].filter(Boolean).join(", ")}
      onPress={onPress}
      style={{ width, boxShadow: "0px 1px 3px rgba(12, 42, 115, 0.08)" }}
      className="items-center gap-item rounded-card bg-card px-item pb-inset pt-margin active:bg-secondary"
    >
      <Plate product={product} size={Math.min(112, width * 0.66)} />
      <View className="w-full items-center">
        <T variant="strong" className="text-center">
          {product.name}
        </T>
        {product.detail ? (
          <T variant="small" numberOfLines={2} className="text-center">
            {product.detail}
          </T>
        ) : null}
      </View>
    </Pressable>
  );
}
