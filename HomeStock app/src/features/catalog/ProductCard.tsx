import { Pressable, Text } from 'react-native';
import { color, font, radius, space } from '../../theme';
import { ProductImage } from './ProductImage';

export function ProductCard({ name, image, status, tone = color.muted, onPress, disabled }: {
  name: string; image?: string; status: string; tone?: string; onPress: () => void; disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={{ width: '48%', borderWidth: 1, borderColor: color.line, borderRadius: radius.card, padding: space.m, gap: space.s }}>
      <ProductImage path={image} name={name} />
      <Text style={{ fontSize: font.body, fontWeight: '600', color: color.text }}>{name}</Text>
      <Text style={{ fontSize: font.small, color: tone }}>{status}</Text>
    </Pressable>
  );
}
