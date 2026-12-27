import React, { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useRouter } from 'expo-router';
import { pageMetadata } from '../../src/seo';
import { CartLine, useCart } from '../../src/context/CartContext';
import { useCatalog } from '../../src/data/CatalogContext';
import { supabase } from '../../src/lib/supabase';
import { Address, PlacedOrder, orderMessage, placeOrder, whatsappReady, whatsappUrl } from '../../src/lib/orders';
import { priceFor } from '../../src/data/products';
import { colors, radius } from '../../src/theme';
import { formatPrice } from '../../src/format';
import ProductImage from '../../src/components/ProductImage';

type Placed = { order: PlacedOrder; name: string; phone: string; address: Address; lines: CartLine[] };

function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput {...props} placeholderTextColor={colors.muted} style={[s.input, !!error && s.inputBad]} />
      {!!error && <Text style={s.err}>{error}</Text>}
    </View>
  );
}

export default function Cart() {
  const { lines, subtotal, setQty, clear, ready } = useCart();
  const { settings, source, loading, error: catalogError, reload } = useCatalog();
  const router = useRouter();

  const [form, setForm] = useState({ name: '', phone: '', email: '', line1: '', line2: '', city: '', state: '', pincode: '', notes: '' });
  const [tried, setTried] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [placed, setPlaced] = useState<Placed | null>(null);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  if (!ready) return null; // wait for the saved cart so "empty" doesn't flash

  const dbMode = !!supabase;                 // orders are saved in the database
  const canOrder = dbMode && source === 'live';
  const waNumber = settings.whatsappNumber;
  const shipping = subtotal >= settings.freeShippingAbove ? 0 : settings.shippingFee;

  const errs = {
    name: form.name.trim().length < 2 ? 'Enter your full name' : '',
    phone: /^[0-9+ -]{8,15}$/.test(form.phone.trim()) ? '' : 'Enter a valid phone number',
    email: form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim()) ? 'Enter a valid email address' : '',
    line1: form.line1.trim().length < 3 ? 'Enter your address' : '',
    city: form.city.trim().length < 2 ? 'Enter your city' : '',
    state: form.state.trim().length < 2 ? 'Enter your state' : '',
    pincode: /^[0-9]{6}$/.test(form.pincode.trim()) ? '' : 'Enter a 6-digit PIN code',
  };
  const valid = Object.values(errs).every((e) => !e);
  const shown = (k: keyof typeof errs) => (tried ? errs[k] : '');

  const submit = async () => {
    setTried(true);
    setOrderError('');
    if (!valid || placing || !canOrder) return;
    setPlacing(true);
    try {
      const address: Address = { line1: form.line1, line2: form.line2, city: form.city, state: form.state, pincode: form.pincode };
      const order = await placeOrder({ name: form.name, phone: form.phone, email: form.email, address, notes: form.notes, lines });
      setPlaced({ order, name: form.name.trim(), phone: form.phone.trim(), address, lines: [...lines] });
      clear();
    } catch (e: any) {
      setOrderError(e?.message || 'Something went wrong. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  // ---------- order placed ----------
  if (placed) {
    const { order } = placed;
    const send = () =>
      Linking.openURL(
        whatsappUrl(
          waNumber,
          orderMessage({
            orderNo: order.orderNo, name: placed.name, phone: placed.phone, address: placed.address, lines: placed.lines,
            subtotal: order.subtotal, shippingFee: order.shippingFee, total: order.total,
          })
        )
      );
    return (
      <ScrollView contentContainerStyle={s.page}>
        <View style={s.wrap}>
          <Text style={s.doneTitle}>Order #{order.orderNo} saved</Text>
          <Text style={s.doneSub}>Thank you, {placed.name}.</Text>
          <View style={s.card}>
            {placed.lines.map((l) => (
              <View key={l.product.id + l.weight} style={s.row}>
                <Text style={s.rowText}>{l.qty} × {l.product.name} ({l.weight})</Text>
                <Text style={s.rowText}>{formatPrice(priceFor(l.product, l.weight) * l.qty)}</Text>
              </View>
            ))}
            <View style={s.row}><Text style={s.rowText}>Subtotal</Text><Text style={s.rowText}>{formatPrice(order.subtotal)}</Text></View>
            <View style={s.row}><Text style={s.rowText}>Shipping</Text><Text style={s.rowText}>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</Text></View>
            <View style={[s.row, s.totalRow]}><Text style={s.totalLabel}>Total</Text><Text style={s.totalValue}>{formatPrice(order.total)}</Text></View>
          </View>
          {whatsappReady(waNumber) ? (
            <>
              <Text style={s.note}>Send your order to us on WhatsApp so we can confirm it and arrange payment.</Text>
              <Pressable style={s.btn} onPress={send} accessibilityRole="button"><Text style={s.btnText}>Send on WhatsApp</Text></Pressable>
            </>
          ) : (
            <Text style={s.note}>We have your order and will contact you on {placed.phone} to confirm it and arrange payment.</Text>
          )}
          <Pressable onPress={() => { setPlaced(null); setTried(false); router.push('/shop'); }}>
            <Text style={s.link}>Continue shopping</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  // ---------- empty cart ----------
  if (lines.length === 0) {
    return (
      <View style={s.empty}>
        <Text style={s.emptyText}>Your cart is empty.</Text>
        <Pressable style={s.btn} onPress={() => router.push('/shop')}><Text style={s.btnText}>Browse products</Text></Pressable>
      </View>
    );
  }

  // ---------- cart + checkout ----------
  const toFree = settings.freeShippingAbove - subtotal;
  const orderViaWhatsAppOnly = () =>
    Linking.openURL(whatsappUrl(waNumber, orderMessage({ lines, subtotal, total: subtotal })));

  return (
    <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <View style={s.wrap}>
        {lines.map((l) => (
          <View key={l.product.id + l.weight} style={s.line}>
            <View style={s.thumb}><ProductImage product={l.product} emojiSize={30} /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{l.product.name}</Text>
              <Text style={s.meta}>{l.weight} · {formatPrice(priceFor(l.product, l.weight))} each</Text>
            </View>
            <View style={s.stepper}>
              <Pressable onPress={() => setQty(l.product.id, l.weight, l.qty - 1)} style={s.step} accessibilityLabel="Decrease quantity"><Text style={s.stepText}>−</Text></Pressable>
              <Text style={s.qty}>{l.qty}</Text>
              <Pressable onPress={() => setQty(l.product.id, l.weight, l.qty + 1)} style={s.step} accessibilityLabel="Increase quantity"><Text style={s.stepText}>+</Text></Pressable>
            </View>
          </View>
        ))}

        <View style={s.card}>
          <View style={s.row}><Text style={s.rowText}>Subtotal</Text><Text style={s.rowText}>{formatPrice(subtotal)}</Text></View>
          {dbMode ? (
            <>
              <View style={s.row}><Text style={s.rowText}>Shipping</Text><Text style={s.rowText}>{shipping === 0 ? 'Free' : formatPrice(shipping)}</Text></View>
              <View style={[s.row, s.totalRow]}><Text style={s.totalLabel}>Total</Text><Text style={s.totalValue}>{formatPrice(subtotal + shipping)}</Text></View>
            </>
          ) : (
            <View style={[s.row, s.totalRow]}><Text style={s.totalLabel}>Total</Text><Text style={s.totalValue}>{formatPrice(subtotal)}</Text></View>
          )}
        </View>
        <Text style={[s.note, toFree <= 0 && { color: colors.leaf }]}>
          {toFree <= 0 ? 'You get free shipping.' : `Add ${formatPrice(toFree)} more for free shipping.`}
        </Text>

        {!dbMode ? (
          whatsappReady(waNumber) ? (
            <Pressable style={s.btn} onPress={orderViaWhatsAppOnly}><Text style={s.btnText}>Order on WhatsApp</Text></Pressable>
          ) : (
            <Text style={s.note}>Ordering isn’t open yet. Please check back soon.</Text>
          )
        ) : (
          <>
            <Text style={s.h2}>Your details</Text>
            <Field label="Full name" value={form.name} onChangeText={set('name')} error={shown('name')} autoComplete="name" />
            <Field label="Phone number" value={form.phone} onChangeText={set('phone')} error={shown('phone')} keyboardType="phone-pad" autoComplete="tel" />
            <Field label="Email (optional)" value={form.email} onChangeText={set('email')} error={shown('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
            <Field label="Address" value={form.line1} onChangeText={set('line1')} error={shown('line1')} autoComplete="street-address" />
            <Field label="Apartment, landmark (optional)" value={form.line2} onChangeText={set('line2')} />
            <Field label="City" value={form.city} onChangeText={set('city')} error={shown('city')} />
            <Field label="State" value={form.state} onChangeText={set('state')} error={shown('state')} />
            <Field label="PIN code" value={form.pincode} onChangeText={set('pincode')} error={shown('pincode')} keyboardType="number-pad" maxLength={6} />
            <Field label="Notes (optional)" value={form.notes} onChangeText={set('notes')} multiline />

            {!canOrder && (
              <View style={s.warn}>
                {loading ? (
                  <Text style={s.warnText}>Loading the latest prices…</Text>
                ) : (
                  <>
                    <Text style={s.warnText}>We couldn’t load the latest prices, so ordering is paused for a moment.</Text>
                    <Pressable onPress={reload}><Text style={s.link}>Try again</Text></Pressable>
                  </>
                )}
              </View>
            )}
            {!!orderError && <Text style={s.err}>{orderError}</Text>}

            <Pressable
              style={[s.btn, (!canOrder || placing) && s.btnOff]}
              onPress={submit}
              disabled={!canOrder || placing}
              accessibilityRole="button"
            >
              {placing ? <ActivityIndicator color="#FFF" /> : <Text style={s.btnText}>Place order</Text>}
            </Pressable>
            <Text style={s.fine}>The final total is confirmed when you place the order. You’ll pay after we confirm it.</Text>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 60 },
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
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 14, marginTop: 6, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rowText: { color: colors.ink, fontSize: 15, flexShrink: 1 },
  totalRow: { marginTop: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.line },
  totalLabel: { fontSize: 18, color: colors.ink, fontWeight: '700' },
  totalValue: { fontSize: 20, fontWeight: '800', color: colors.chili },
  note: { marginTop: 10, color: colors.muted, fontSize: 14 },
  fine: { marginTop: 10, color: colors.muted, fontSize: 12, textAlign: 'center' },
  h2: { fontSize: 20, fontWeight: '800', color: colors.ink, marginTop: 24, marginBottom: 6 },
  field: { marginTop: 10 },
  label: { fontWeight: '600', color: colors.ink, marginBottom: 4, fontSize: 14 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.ink },
  inputBad: { borderColor: colors.chili },
  err: { color: colors.chili, marginTop: 4, fontSize: 13 },
  warn: { marginTop: 14, backgroundColor: '#FFF4D6', borderRadius: radius.sm, padding: 12, gap: 6 },
  warnText: { color: colors.ink, fontSize: 14 },
  btn: { marginTop: 18, backgroundColor: colors.chili, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 99, alignItems: 'center' },
  btnOff: { backgroundColor: '#C9C2B8' },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  link: { marginTop: 14, textAlign: 'center', color: colors.leaf, fontWeight: '700' },
  doneTitle: { fontSize: 26, fontWeight: '800', color: colors.ink, marginTop: 10 },
  doneSub: { color: colors.muted, marginTop: 4, marginBottom: 12, fontSize: 16 },
});

export function generateMetadata() {
  return pageMetadata({ title: 'Your cart | Ajaa Industries', description: 'Review your Ajaa Industries order.', path: '/cart', noindex: true });
}
