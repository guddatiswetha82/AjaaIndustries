import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Product, Weight, priceFor, weightsOf } from '../data/products';
import { useCart } from '../context/CartContext';
import { colors } from '../theme';
import { formatPrice } from '../format';

// Weight chips + one counter per weight. Each weight keeps its own quantity, so a buyer
// can pick, say, 2 x 250g and 1 x 1kg of the same pickle and see every line and the total.
export default function PurchasePanel({ product, large = false }: { product: Product; large?: boolean }) {
  const { add } = useCart();
  const weights = weightsOf(product);
  const [active, setActive] = useState<Weight>(weights[0]);
  const [qtys, setQtys] = useState<Partial<Record<Weight, number>>>({});
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const k = large ? 1.2 : 1; // size scale: bigger on the product page
  const qty = qtys[active] ?? 0;
  const picked = weights.filter((w) => (qtys[w] ?? 0) > 0);
  const total = picked.reduce((sum, w) => sum + priceFor(product, w) * (qtys[w] ?? 0), 0);

  const change = (delta: number) => {
    setQtys((prev) => ({ ...prev, [active]: Math.max(0, Math.min(99, (prev[active] ?? 0) + delta)) }));
    setAdded(false);
  };

  const addAll = () => {
    if (picked.length === 0) return;
    picked.forEach((w) => add(product, w, qtys[w] ?? 0)); // one cart line per weight
    setQtys({});
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <View>
      <View style={s.weights}>
        {weights.map((w) => {
          const on = w === active;
          const q = qtys[w] ?? 0;
          return (
            <Pressable
              key={w}
              onPress={() => setActive(w)}
              style={[s.chip, { paddingHorizontal: 9 * k, paddingVertical: 5 * k }, on && s.chipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
            >
              <Text style={[s.chipText, { fontSize: 12 * k }, on && s.chipTextOn]}>
                {w}{q > 0 ? `  ×${q}` : ''}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[s.price, { fontSize: 18 * k }]}>{formatPrice(priceFor(product, active))}</Text>
      <Text style={[s.per, { fontSize: 12 * k }]}>per {active}</Text>

      <View style={s.stepper}>
        <Pressable style={[s.step, { width: 34 * k, height: 34 * k, borderRadius: 17 * k }]} onPress={() => change(-1)} accessibilityLabel={`Decrease ${active} quantity`}>
          <Text style={[s.stepText, { fontSize: 20 * k }]}>−</Text>
        </Pressable>
        <Text style={[s.qty, { fontSize: 17 * k }]}>{qty}</Text>
        <Pressable style={[s.step, { width: 34 * k, height: 34 * k, borderRadius: 17 * k }]} onPress={() => change(1)} accessibilityLabel={`Increase ${active} quantity`}>
          <Text style={[s.stepText, { fontSize: 20 * k }]}>+</Text>
        </Pressable>
      </View>

      {picked.length > 0 && (
        <View style={s.summary}>
          {picked.map((w) => (
            <View key={w} style={s.line}>
              <Text style={[s.lineText, { fontSize: 13 * k }]}>{w} × {qtys[w]}</Text>
              <Text style={[s.lineText, { fontSize: 13 * k, fontWeight: '700' }]}>{formatPrice(priceFor(product, w) * (qtys[w] ?? 0))}</Text>
            </View>
          ))}
          <View style={[s.line, s.totalLine]}>
            <Text style={[s.totalText, { fontSize: 14 * k }]}>Total</Text>
            <Text style={[s.totalText, { fontSize: 14 * k, color: colors.chili }]}>{formatPrice(total)}</Text>
          </View>
        </View>
      )}

      <Pressable
        style={[s.add, { paddingVertical: 10 * k }, picked.length === 0 && s.addOff, added && s.addDone]}
        onPress={addAll}
        accessibilityRole="button"
        accessibilityState={{ disabled: picked.length === 0 }}
      >
        <Text style={[s.addText, { fontSize: 14 * k }]}>
          {added ? 'Added ✓' : picked.length === 0 ? 'Choose a quantity' : 'Add to cart'}
        </Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  weights: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontWeight: '600', color: colors.ink },
  chipTextOn: { color: '#FFF' },
  price: { marginTop: 10, color: colors.chili, fontWeight: '800' },
  per: { color: colors.muted },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 8 },
  step: { borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: colors.ink },
  qty: { minWidth: 26, textAlign: 'center', fontWeight: '700', color: colors.ink },
  summary: { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.line, gap: 3 },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  lineText: { color: colors.ink },
  totalLine: { marginTop: 4 },
  totalText: { fontWeight: '800', color: colors.ink },
  add: { marginTop: 10, backgroundColor: colors.chili, borderRadius: 99, alignItems: 'center' },
  addOff: { backgroundColor: '#C9C2B8' },
  addDone: { backgroundColor: colors.leaf },
  addText: { color: '#FFF', fontWeight: '800' },
});
