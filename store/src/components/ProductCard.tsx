import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { Product } from '../data/products';
import ProductImage from './ProductImage';
import PurchasePanel from './PurchasePanel';
import { colors, radius } from '../theme';

export default function ProductCard({ product, headingLevel = 3 }: { product: Product; headingLevel?: 2 | 3 }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[s.card, hovered && s.cardHovered]}
    >
      <Link href={`/product/${product.id}`} asChild>
      <Pressable accessibilityRole="link" accessibilityLabel={`Open ${product.name}`}>
        <View style={s.photo}>
          <ProductImage product={product} />
          {product.isNew && <Text style={s.badge}>New</Text>}
          <View pointerEvents="none" style={[s.hoverHint, hovered && s.hoverHintVisible]}>
            <Text style={s.hoverHintText}>View product</Text>
          </View>
        </View>
        <Text style={s.name} numberOfLines={2} role="heading" aria-level={headingLevel}>{product.name}</Text>
      </Pressable>
      </Link>
      <PurchasePanel product={product} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { flex: 1, margin: 6, backgroundColor: colors.surface, borderRadius: radius.md, padding: 10, borderWidth: 1, borderColor: colors.line, transitionDuration: '180ms', transitionProperty: 'transform, box-shadow, border-color' } as any,
  cardHovered: { transform: [{ translateY: -5 }], borderColor: colors.turmeric, shadowColor: colors.ink, shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 7 }, elevation: 5 },
  photo: { aspectRatio: 1, borderRadius: radius.sm, backgroundColor: '#FBEFD2', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  hoverHint: { position: 'absolute', right: 8, bottom: 8, backgroundColor: colors.ink, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, opacity: 0, transitionDuration: '180ms' } as any,
  hoverHintVisible: { opacity: 1 },
  hoverHintText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.turmeric, color: colors.ink, fontWeight: '700', fontSize: 12, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' },
  name: { marginTop: 10, fontSize: 15, fontWeight: '600', color: colors.ink, minHeight: 38 },
});
