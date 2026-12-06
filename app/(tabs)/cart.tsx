import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useCart } from '../../src/context/CartContext';
import { priceFor } from '../../src/data/products';
import { colors, config, radius } from '../../src/theme';
import { formatPrice } from '../../src/format';
import ProductImage from '../../src/components/ProductImage';

export default function Cart() {
  const { lines, subtotal, setQty, ready } = useCart();
  const router = useRouter();

  if (!ready) return null; // wait for the saved cart so the empty message doesn't flash

  if (lines.length === 0) {
    return (
      <View style={s.empty}>
        <Text style={s.emptyText}>Your cart is empty.</Text>
        <Pressable style={s.btn} onPress={() => router.push('/shop')}><Text style={s.btnText}>Browse products</Text></Pressable>
      </View>
    );
  }

  const toFree = config.freeShippingAbove - subtotal;

  // Interim checkout: send the order to WhatsApp. Replace with a payment
  // gateway (Razorpay etc.) once the backend exists.
  const orderViaWhatsApp = () => {
    const text = lines
      .map((l) => `${l.qty} x ${l.product.name} (${l.weight}) = ${formatPrice(priceFor(l.product, l.weight) * l.qty)}`)
      .join('\n');
    Linking.openURL(
      `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(`New order:\n${text}\nSubtotal: ${formatPrice(subtotal)}`)}`
    );
  };

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.wrap}>
        {lines.map((l) => (
          <View key={l.product.id + l.weight} style={s.line}>
            <View style={s.thumb}><ProductImage product={l.product} emojiSize={30} /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{l.product.name}</Text>
              <Text style={s.meta}>{l.weight} · {formatPrice(priceFor(l.product, l.weight))} each</Text>
            </View>
            <View style={s.stepper}>
              <Pressable onPress={() => setQty(l.product.id, l.weight, l.qty - 1)} style={s.step}><Text style={s.stepText}>−</Text></Pressable>
              <Text style={s.qty}>{l.qty}</Text>
              <Pressable onPress={() => setQty(l.product.id, l.weight, l.qty + 1)} style={s.step}><Text style={s.stepText}>+</Text></Pressable>
            </View>
          </View>
        ))}

        <View style={s.total}>
          <Text style={s.totalLabel}>Subtotal</Text>
          <Text style={s.totalValue}>{formatPrice(subtotal)}</Text>
        </View>
        <Text style={[s.ship, toFree <= 0 && { color: colors.leaf }]}>
          {toFree <= 0 ? 'You get free shipping.' : `Add ${formatPrice(toFree)} more for free shipping.`}
        </Text>

        <Pressable style={s.btn} onPress={orderViaWhatsApp}><Text style={s.btnText}>Order on WhatsApp</Text></Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 40 },
  wrap: { width: '100%', maxWidth: 640, padding: 16 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  emptyText: { fontSize: 18, color: colors.ink },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 12, marginBottom: 10 },
  thumb: { width: 56, height: 56, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FBEFD2' },
  name: { fontWeight: '700', color: colors.ink, fontSize: 16 },
  meta: { color: colors.muted, marginTop: 2 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  step: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontSize: 18, color: colors.ink },
  qty: { minWidth: 20, textAlign: 'center', fontWeight: '700', color: colors.ink },
  total: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  totalLabel: { fontSize: 18, color: colors.ink },
  totalValue: { fontSize: 20, fontWeight: '800', color: colors.chili },
  ship: { marginTop: 6, color: colors.muted },
  btn: { marginTop: 20, backgroundColor: colors.chili, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 99, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});
