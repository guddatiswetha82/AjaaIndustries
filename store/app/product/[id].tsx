import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { WEIGHTS, Weight, getProduct, priceFor } from '../../src/data/products';
import { useCart } from '../../src/context/CartContext';
import { colors, radius } from '../../src/theme';
import { formatPrice } from '../../src/format';
import ProductImage from '../../src/components/ProductImage';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = getProduct(id);
  const router = useRouter();
  const { add } = useCart();
  const [weight, setWeight] = useState<Weight>('250g');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return <Text style={s.missing}>This product is no longer available.</Text>;

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.wrap}>
        <View style={s.photo}><ProductImage product={product} emojiSize={120} /></View>
        <Text style={s.name}>{product.name}</Text>
        <Text style={s.price}>{formatPrice(priceFor(product, weight) * qty)}</Text>

        <Text style={s.label}>Weight</Text>
        <View style={s.row}>
          {WEIGHTS.map((w) => (
            <Pressable key={w} onPress={() => { setWeight(w); setAdded(false); }} style={[s.opt, w === weight && s.optOn]}>
              <Text style={[s.optText, w === weight && s.optTextOn]}>{w}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={s.label}>Quantity</Text>
        <View style={s.row}>
          <Pressable style={s.step} onPress={() => setQty(Math.max(1, qty - 1))}><Text style={s.stepText}>−</Text></Pressable>
          <Text style={s.qty}>{qty}</Text>
          <Pressable style={s.step} onPress={() => setQty(qty + 1)}><Text style={s.stepText}>+</Text></Pressable>
        </View>

        <Pressable style={s.add} onPress={() => { add(product, weight, qty); setAdded(true); }}>
          <Text style={s.addText}>Add to cart</Text>
        </Pressable>
        {added && (
          <Pressable onPress={() => router.push('/cart')}>
            <Text style={s.added}>Added to cart. View cart</Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 40 },
  wrap: { width: '100%', maxWidth: 560, padding: 16 },
  photo: { aspectRatio: 1, backgroundColor: '#FBEFD2', borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  emoji: { fontSize: 120 },
  name: { fontSize: 26, fontWeight: '800', color: colors.ink, marginTop: 18 },
  price: { fontSize: 22, fontWeight: '800', color: colors.chili, marginTop: 6 },
  label: { marginTop: 20, marginBottom: 8, fontWeight: '700', color: colors.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  opt: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 99, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  optOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  optText: { color: colors.ink, fontWeight: '600' },
  optTextOn: { color: '#FFF' },
  step: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 22, color: colors.ink },
  qty: { minWidth: 30, textAlign: 'center', fontSize: 18, fontWeight: '700', color: colors.ink },
  add: { marginTop: 28, backgroundColor: colors.chili, borderRadius: 99, paddingVertical: 14, alignItems: 'center' },
  addText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
  added: { marginTop: 14, textAlign: 'center', color: colors.leaf, fontWeight: '700' },
  missing: { padding: 24, color: colors.ink },
});
