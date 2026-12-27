import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Stack } from 'expo-router';
import { pageMetadata } from '../src/seo';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../src/lib/supabase';
import { colors, radius } from '../src/theme';
import { formatPrice } from '../src/format';

// Shop owner's order screen at /admin. It is not linked from the menu. The real protection
// is in the database: only a profile with is_admin = true can read or change orders.

const STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'] as const;
type Status = (typeof STATUSES)[number];
type PayStatus = 'pending' | 'paid' | 'failed' | 'refunded';
type Item = { product_name: string; weight: string; qty: number; unit_price: number; line_total: number };
type Order = {
  id: string; order_no: number; customer_name: string; phone: string; email: string | null;
  address: Record<string, string> | null; notes: string | null; status: Status;
  payment_method: string; payment_status: PayStatus;
  subtotal: number; shipping_fee: number; total: number; created_at: string; order_items: Item[];
};

const STATUS_COLOR: Record<Status, string> = {
  new: colors.turmeric, confirmed: '#3A6EA5', packed: '#8A5A2B',
  shipped: colors.leaf, delivered: '#2B5B2A', cancelled: colors.muted,
};

const when = (iso: string) => {
  try { return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); }
  catch { return iso.slice(0, 16).replace('T', ' '); }
};
const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 ? `91${d}` : d; // 10-digit numbers are treated as Indian mobiles
};

export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined); // undefined = checking
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Follow the sign-in state.
  useEffect(() => {
    if (!supabase) { setSession(null); return; }
    supabase.auth.getSession().then(({ data }) => setSession(data.session ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  // Ask the database whether this login is an admin.
  useEffect(() => {
    if (!supabase || !session) { setIsAdmin(null); return; }
    let alive = true;
    supabase.from('profiles').select('is_admin').eq('id', session.user.id).then(({ data, error: e }) => {
      if (!alive) return;
      setIsAdmin(!e && !!data && data.length > 0 && data[0].is_admin === true);
    });
    return () => { alive = false; };
  }, [session]);

  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error: e } = await supabase
      .from('orders')
      .select('id,order_no,customer_name,phone,email,address,notes,status,payment_method,payment_status,subtotal,shipping_fee,total,created_at,order_items(product_name,weight,qty,unit_price,line_total)')
      .order('created_at', { ascending: false })
      .limit(200);
    if (e) setError(e.message); else { setError(''); setOrders((data ?? []) as Order[]); }
    setLoading(false);
  }, []);

  // Load orders once the login is confirmed as admin, then refresh every 30 seconds.
  useEffect(() => {
    if (!isAdmin) return;
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [isAdmin, load]);

  const signIn = async () => {
    if (!supabase || signingIn) return;
    setSigningIn(true); setError('');
    const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (e) setError(e.message);
    setSigningIn(false);
  };

  const update = async (id: string, patch: Partial<Pick<Order, 'status' | 'payment_status'>>) => {
    if (!supabase) return;
    setError('');
    // .select() returns the changed rows, so a change the database refused is not silent.
    const { data, error: e } = await supabase.from('orders').update(patch).eq('id', id).select('id');
    if (e) { setError(e.message); return; }
    if (!data || data.length === 0) { setError('The change was not allowed. Is this account an admin?'); return; }
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    for (const s of STATUSES) c[s] = orders.filter((o) => o.status === s).length;
    return c;
  }, [orders]);
  const shown = filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  // ---------- screens ----------
  if (!supabase) {
    return <View style={s.center}><Stack.Screen options={{ title: 'Admin' }} /><Text style={s.muted}>The database isn’t connected for this build.</Text></View>;
  }
  if (session === undefined) {
    return <View style={s.center}><Stack.Screen options={{ title: 'Admin' }} /><ActivityIndicator /></View>;
  }

  if (!session) {
    return (
      <ScrollView contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
        <Stack.Screen options={{ title: 'Admin sign in' }} />
        <View style={s.loginBox}>
          <Text style={s.h1}>Shop admin</Text>
          <Text style={s.label}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" style={s.input} />
          <Text style={s.label}>Password</Text>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" onSubmitEditing={signIn} style={s.input} />
          {!!error && <Text style={s.err}>{error}</Text>}
          <Pressable style={[s.btn, signingIn && s.btnOff]} onPress={signIn} disabled={signingIn} accessibilityRole="button">
            {signingIn ? <ActivityIndicator color="#FFF" /> : <Text style={s.btnText}>Sign in</Text>}
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  if (isAdmin === null) {
    return <View style={s.center}><Stack.Screen options={{ title: 'Admin' }} /><ActivityIndicator /></View>;
  }
  if (!isAdmin) {
    return (
      <View style={s.center}>
        <Stack.Screen options={{ title: 'Admin' }} />
        <Text style={s.h1}>Not an admin account</Text>
        <Text style={s.muted}>{session.user.email} is signed in, but it can’t manage orders.</Text>
        <Pressable style={s.btn} onPress={() => supabase!.auth.signOut()}><Text style={s.btnText}>Sign out</Text></Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <Stack.Screen options={{ title: 'Orders' }} />
      <View style={s.wrap}>
        <View style={s.topRow}>
          <Text style={s.h1}>Orders</Text>
          <View style={s.topActions}>
            <Pressable onPress={load} style={s.ghost} accessibilityRole="button"><Text style={s.ghostText}>{loading ? 'Refreshing…' : 'Refresh'}</Text></Pressable>
            <Pressable onPress={() => supabase!.auth.signOut()} style={s.ghost} accessibilityRole="button"><Text style={s.ghostText}>Sign out</Text></Pressable>
          </View>
        </View>

        <View style={s.chips}>
          {(['all', ...STATUSES] as const).map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)} style={[s.chip, filter === f && s.chipOn]} accessibilityRole="button">
              <Text style={[s.chipText, filter === f && s.chipTextOn]}>{f === 'all' ? 'All' : f[0].toUpperCase() + f.slice(1)} ({counts[f]})</Text>
            </Pressable>
          ))}
        </View>

        {!!error && <Text style={s.err}>{error}</Text>}
        {shown.length === 0 && !loading && <Text style={s.muted}>No orders here yet.</Text>}

        {shown.map((o) => {
          const a = o.address ?? {};
          const addr = [a.line1, a.line2, a.city, a.state].filter(Boolean).join(', ') + (a.pincode ? ` - ${a.pincode}` : '');
          return (
            <View key={o.id} style={s.card}>
              <View style={s.cardHead}>
                <Text style={s.orderNo}>#{o.order_no}</Text>
                <Text style={[s.badge, { backgroundColor: STATUS_COLOR[o.status] }]}>{o.status}</Text>
                <Text style={s.when}>{when(o.created_at)}</Text>
              </View>

              <Text style={s.name}>{o.customer_name}</Text>
              <View style={s.contact}>
                <Pressable onPress={() => Linking.openURL(`tel:${o.phone}`)}><Text style={s.link}>{o.phone}</Text></Pressable>
                <Pressable onPress={() => Linking.openURL(`https://wa.me/${waNumber(o.phone)}`)}><Text style={s.link}>WhatsApp</Text></Pressable>
                {!!o.email && <Text style={s.muted}>{o.email}</Text>}
              </View>
              {!!addr.trim() && addr.trim() !== '-' && <Text style={s.addr}>{addr}</Text>}
              {!!o.notes && <Text style={s.notes}>Note: {o.notes}</Text>}

              <View style={s.items}>
                {o.order_items.map((i, k) => (
                  <View key={k} style={s.row}>
                    <Text style={s.rowText}>{i.qty} × {i.product_name} ({i.weight})</Text>
                    <Text style={s.rowText}>{formatPrice(i.line_total)}</Text>
                  </View>
                ))}
                <View style={s.row}><Text style={s.muted}>Shipping</Text><Text style={s.muted}>{o.shipping_fee === 0 ? 'Free' : formatPrice(o.shipping_fee)}</Text></View>
                <View style={[s.row, s.totalRow]}><Text style={s.totalLabel}>Total</Text><Text style={s.totalValue}>{formatPrice(o.total)}</Text></View>
              </View>

              <View style={s.payRow}>
                <Text style={s.muted}>Payment: {o.payment_method} · <Text style={{ fontWeight: '700', color: o.payment_status === 'paid' ? colors.leaf : colors.ink }}>{o.payment_status}</Text></Text>
                <Pressable onPress={() => update(o.id, { payment_status: o.payment_status === 'paid' ? 'pending' : 'paid' })} style={s.ghost} accessibilityRole="button">
                  <Text style={s.ghostText}>{o.payment_status === 'paid' ? 'Mark unpaid' : 'Mark paid'}</Text>
                </Pressable>
              </View>

              <Text style={s.label}>Set status</Text>
              <View style={s.chips}>
                {STATUSES.map((st) => (
                  <Pressable key={st} onPress={() => o.status !== st && update(o.id, { status: st })} style={[s.chip, o.status === st && s.chipOn]} accessibilityRole="button" accessibilityLabel={`Set order ${o.order_no} to ${st}`}>
                    <Text style={[s.chipText, o.status === st && s.chipTextOn]}>{st}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 60 },
  wrap: { width: '100%', maxWidth: 820, padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  loginBox: { width: '100%', maxWidth: 380, padding: 24, marginTop: 40 },
  h1: { fontSize: 26, fontWeight: '800', color: colors.ink },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  topActions: { flexDirection: 'row', gap: 8 },
  label: { fontWeight: '600', color: colors.ink, marginTop: 12, marginBottom: 4, fontSize: 14 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, color: colors.ink },
  btn: { marginTop: 18, backgroundColor: colors.chili, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 99, alignItems: 'center' },
  btnOff: { backgroundColor: '#C9C2B8' },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  ghost: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  ghostText: { color: colors.ink, fontWeight: '600', fontSize: 13 },
  err: { color: colors.chili, marginTop: 10, fontSize: 14 },
  muted: { color: colors.muted, fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 99, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  chipTextOn: { color: '#FFF' },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 14, marginTop: 14 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  orderNo: { fontSize: 20, fontWeight: '800', color: colors.ink },
  badge: { color: '#FFF', fontWeight: '700', fontSize: 12, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, overflow: 'hidden', textTransform: 'capitalize' },
  when: { color: colors.muted, fontSize: 13 },
  name: { fontSize: 17, fontWeight: '700', color: colors.ink, marginTop: 8 },
  contact: { flexDirection: 'row', gap: 14, flexWrap: 'wrap', marginTop: 2 },
  link: { color: colors.leaf, fontWeight: '700', fontSize: 15 },
  addr: { color: colors.ink, marginTop: 6, fontSize: 14 },
  notes: { color: colors.muted, marginTop: 4, fontSize: 14, fontStyle: 'italic' },
  items: { marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.line, gap: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rowText: { color: colors.ink, fontSize: 14, flexShrink: 1 },
  totalRow: { marginTop: 4, paddingTop: 4, borderTopWidth: 1, borderTopColor: colors.line },
  totalLabel: { fontSize: 16, fontWeight: '800', color: colors.ink },
  totalValue: { fontSize: 18, fontWeight: '800', color: colors.chili },
  payRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 10, flexWrap: 'wrap' },
});

export function generateMetadata() {
  return pageMetadata({ title: 'Admin | Ajaa Industries', description: 'Shop administration.', path: '/admin', noindex: true });
}
