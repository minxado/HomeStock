import { type AndroidSymbol, type SFSymbol, SymbolView } from "expo-symbols";
import { View } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { type ThemeColors, useThemeColors } from "@/lib/theme";

const icons = {
  add: ["plus", "add"],
  remove: ["minus", "remove"],
  back: ["chevron.left", "arrow_back"],
  next: ["chevron.right", "chevron_right"],
  down: ["chevron.down", "expand_more"],
  close: ["xmark", "close"],
  check: ["checkmark", "check"],
  search: ["magnifyingglass", "search"],
  error: ["exclamationmark.circle.fill", "error"],
  info: ["info.circle", "info"],
  edit: ["pencil", "edit"],
  archive: ["archivebox", "archive"],
  delete: ["trash", "delete"],
  more: ["ellipsis", "more_horiz"],
  copy: ["doc.on.doc", "content_copy"],
  eye: ["eye", "visibility"],
  "eye-off": ["eye.slash", "visibility_off"],
  home: ["house", "home"],
  catalog: ["square.grid.2x2", "grid_view"],
  lists: ["checklist", "checklist"],
  person: ["person", "person"],
  people: ["person.2", "group"],
  logout: ["rectangle.portrait.and.arrow.right", "logout"],
  key: ["key", "key"],
  mail: ["envelope", "mail"],
  tag: ["tag", "sell"],
  carrot: ["carrot", "nutrition"],
  egg: ["drop", "egg_alt"],
  meat: ["frying.pan", "skillet"],
  pantry: ["archivebox", "kitchen"],
  bakery: ["birthday.cake", "bakery_dining"],
  drink: ["cup.and.saucer", "local_cafe"],
  cleaning: ["bubbles.and.sparkles", "cleaning_services"],
  care: ["hands.and.sparkles", "soap"],
  pet: ["pawprint", "pets"],
  basket: ["basket", "shopping_basket"],
} satisfies Record<string, [SFSymbol, AndroidSymbol]>;

export type IconName = keyof typeof icons;

type Props = { name: IconName; size?: number; color?: keyof ThemeColors };

/** Decorative by design: the control around it carries the label. */
export function Icon({ name, size = 22, color = "foreground" }: Props) {
  const colors = useThemeColors();
  const [sf, android] = icons[name];
  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
    >
      <SymbolView {...symbolProps(sf, { android })} size={size} tintColor={colors[color]} />
    </View>
  );
}
