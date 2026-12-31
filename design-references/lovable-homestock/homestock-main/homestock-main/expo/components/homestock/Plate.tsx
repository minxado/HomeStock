import { Image } from "expo-image";
import { View } from "react-native";

import type { Product } from "@/features/homestock/domain/types";
import { useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";
import { categoryIcon, productPicture } from "./visuals";

/** HomeStock's signature: every product is served on a white enamel plate with a blue rim. */
export function Plate({ product, size = 48, dimmed = false }: { product: Product; size?: number; dimmed?: boolean }) {
  const colors = useThemeColors();
  const picture = productPicture(product);
  return (
    <View
      className="items-center justify-center rounded-full bg-plate"
      style={{
        width: size,
        height: size,
        borderWidth: size > 90 ? 3.5 : 2,
        borderColor: colors.plateRim,
        opacity: dimmed ? 0.55 : 1,
      }}
    >
      {picture ? (
        <Image source={picture} style={{ width: size * 0.64, height: size * 0.64 }} contentFit="contain" alt="" />
      ) : (
        <Icon name={categoryIcon(product.categoryId)} size={Math.round(size * 0.44)} color="plateRim" />
      )}
    </View>
  );
}
