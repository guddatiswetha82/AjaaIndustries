import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Product } from '../data/products';
import ProductImage from './ProductImage';
import PurchasePanel from './PurchasePanel';
import { colors, radius } from '../theme';

export default function ProductCard({ product, headingLevel = 3 }: { product: Product; headingLevel?: 2 | 3 }) {
  const router = useRouter();
  return (
    <View style={s.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${product.name}`}
        onPress={() => router.push(`/product/${product.id}`)}
      >
        <View style={s.photo}>
          <ProductImage product={product} />
          {product.isNew && <Text style={s.badge}>New</Text>}
        </View>
        <Text style={s.name} numberOfLines={2} role="heading" aria-level={headingLevel}>{product.name}</Text>
      </Pressable>
      <PurchasePanel product={product} />
    </View>
  );
}

const s = StyleSheet.create({
  card: { flex: 1, margin: 6, backgroundColor: colors.surface, borderRadius: radius.md, padding: 10, borderWidth: 1, borderColor: colors.line },
  photo: { aspectRatio: 1, borderRadius: radius.sm, backgroundColor: '#FBEFD2', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.turmeric, color: colors.ink, fontWeight: '700', fontSize: 12, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' },
  name: { marginTop: 10, fontSize: 15, fontWeight: '600', color: colors.ink, minHeight: 38 },
});
