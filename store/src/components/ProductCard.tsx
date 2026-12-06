import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Product, Weight, priceFor, weightsOf } from '../data/products';
import ProductImage from './ProductImage';
import { useCart } from '../context/CartContext';
import { colors, radius } from '../theme';
import { formatPrice } from '../format';

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { add } = useCart();
  const weights = weightsOf(product);

  const [weight, setWeight] = useState<Weight>(weights[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const unit = priceFor(product, weight);

  const addToCart = () => {
    add(product, weight, qty); // the cart stores product + weight + number of jars
    setAdded(true);
    setQty(1);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1500);
  };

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
        <Text style={s.name} numberOfLines={2}>{product.name}</Text>
      </Pressable>

      <View style={s.weights}>
        {weights.map((w) => (
          <Pressable
            key={w}
            onPress={() => { setWeight(w); setAdded(false); }}
            style={[s.chip, w === weight && s.chipOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: w === weight }}
          >
            <Text style={[s.chipText, w === weight && s.chipTextOn]}>{w}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.price}>{formatPrice(unit * qty)}</Text>
      <Text style={s.each}>{qty > 1 ? `${qty} × ${weight} · ${formatPrice(unit)} each` : ' '}</Text>

      <View style={s.stepper}>
        <Pressable style={s.step} onPress={() => setQty(Math.max(1, qty - 1))} accessibilityLabel="Decrease quantity">
          <Text style={s.stepText}>−</Text>
        </Pressable>
        <Text style={s.qty}>{qty}</Text>
        <Pressable style={s.step} onPress={() => setQty(Math.min(99, qty + 1))} accessibilityLabel="Increase quantity">
          <Text style={s.stepText}>+</Text>
        </Pressable>
      </View>

      <Pressable style={[s.add, added && s.addDone]} onPress={addToCart} accessibilityRole="button">
        <Text style={s.addText}>{added ? 'Added ✓' : 'Add to cart'}</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  card: { flex: 1, margin: 6, backgroundColor: colors.surface, borderRadius: radius.md, padding: 10, borderWidth: 1, borderColor: colors.line },
  photo: { aspectRatio: 1, borderRadius: radius.sm, backgroundColor: '#FBEFD2', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.turmeric, color: colors.ink, fontWeight: '700', fontSize: 12, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' },
  name: { marginTop: 10, fontSize: 15, fontWeight: '600', color: colors.ink, minHeight: 38 },
  weights: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 99, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 12, fontWeight: '600', color: colors.ink },
  chipTextOn: { color: '#FFF' },
  price: { marginTop: 10, fontSize: 18, color: colors.chili, fontWeight: '800' },
  each: { height: 16, fontSize: 12, color: colors.muted },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 8 },
  step: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 20, color: colors.ink, lineHeight: 22 },
  qty: { minWidth: 26, textAlign: 'center', fontSize: 17, fontWeight: '700', color: colors.ink },
  add: { marginTop: 10, backgroundColor: colors.chili, borderRadius: 99, paddingVertical: 10, alignItems: 'center' },
  addDone: { backgroundColor: colors.leaf },
  addText: { color: '#FFF', fontWeight: '800', fontSize: 14 },
});
