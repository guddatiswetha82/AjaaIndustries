import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, Weight, WEIGHTS, priceFor } from '../data/products';
import { useCatalog } from '../data/CatalogContext';

export type CartLine = { product: Product; weight: Weight; qty: number };
type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean; // false until the saved cart has been read from the device
  add: (p: Product, w: Weight, qty: number) => void;
  setQty: (id: string, w: Weight, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);

// The cart stores only product ids, sizes and quantities. Names and prices are looked up
// from the current catalog every time, so a price change in the database shows up at once.
const KEY = 'ajaa.cart.v1';
type Raw = { id: string; weight: Weight; qty: number };

function mergeRaw(base: Raw[], extra: Raw[]): Raw[] {
  const out = [...base];
  for (const r of extra) {
    const i = out.findIndex((o) => o.id === r.id && o.weight === r.weight);
    if (i === -1) out.push(r);
    else out[i] = { ...out[i], qty: Math.min(99, out[i].qty + r.qty) };
  }
  return out;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { getProduct, source, loading } = useCatalog();
  const [raw, setRaw] = useState<Raw[]>([]);
  const [ready, setReady] = useState(false);

  // Load the saved cart once when the app opens.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const text = await AsyncStorage.getItem(KEY);
        const saved: any[] = text ? JSON.parse(text) : [];
        const restored: Raw[] = [];
        if (Array.isArray(saved)) {
          for (const s of saved) {
            const qty = Math.floor(Number(s?.qty));
            if (typeof s?.id === 'string' && (WEIGHTS as string[]).includes(s?.weight) && qty > 0) {
              restored.push({ id: s.id, weight: s.weight as Weight, qty: Math.min(99, qty) });
            }
          }
        }
        if (alive) setRaw((current) => mergeRaw(restored, current)); // keep anything added meanwhile
      } catch {
        // unreadable storage: start with an empty cart
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => { alive = false; };
  }, []);

  // Save whenever the cart changes (never before the saved cart was loaded).
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify(raw)).catch(() => {});
  }, [raw, ready]);

  // Once the live catalog has loaded, drop saved items that no longer exist or lost a size.
  useEffect(() => {
    if (source !== 'live' || loading) return;
    setRaw((cur) => {
      const next = cur.filter((r) => {
        const p = getProduct(r.id);
        return !!p && p.prices[r.weight] != null;
      });
      return next.length === cur.length ? cur : next;
    });
  }, [source, loading, getProduct]);

  const lines = useMemo<CartLine[]>(
    () =>
      raw.flatMap((r) => {
        const product = getProduct(r.id);
        return product && product.prices[r.weight] != null ? [{ product, weight: r.weight, qty: r.qty }] : [];
      }),
    [raw, getProduct]
  );

  const value = useMemo<CartCtx>(() => ({
    lines,
    ready,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + priceFor(l.product, l.weight) * l.qty, 0),
    add: (product, weight, qty) => setRaw((prev) => mergeRaw(prev, [{ id: product.id, weight, qty }])),
    setQty: (id, weight, qty) =>
      setRaw((prev) =>
        prev
          .map((r) => (r.id === id && r.weight === weight ? { ...r, qty: Math.min(99, qty) } : r))
          .filter((r) => r.qty > 0)
      ),
    clear: () => setRaw([]),
  }), [lines, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
};
