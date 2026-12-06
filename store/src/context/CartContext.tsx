import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, Weight, getProduct, priceFor } from '../data/products';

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

// Only ids, sizes and quantities are saved, never prices or names, so changing the
// catalog later can't leave a stale price in someone's cart.
const KEY = 'ajaa.cart.v1';
type Saved = { id: string; weight: Weight; qty: number };

function mergeLines(base: CartLine[], extra: CartLine[]): CartLine[] {
  const out = [...base];
  for (const l of extra) {
    const i = out.findIndex((o) => o.product.id === l.product.id && o.weight === l.weight);
    if (i === -1) out.push(l);
    else out[i] = { ...out[i], qty: Math.min(99, out[i].qty + l.qty) };
  }
  return out;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  // Load the saved cart once when the app opens.
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        const saved: Saved[] = raw ? JSON.parse(raw) : [];
        const restored: CartLine[] = [];
        if (Array.isArray(saved)) {
          for (const s of saved) {
            const product = getProduct(s?.id);
            if (product && product.prices[s.weight] != null && Number(s.qty) > 0) {
              restored.push({ product, weight: s.weight, qty: Math.min(99, Math.floor(Number(s.qty))) });
            }
          }
        }
        // keep anything added while the saved cart was still loading
        if (alive) setLines((current) => mergeLines(restored, current));
      } catch {
        // unreadable storage: start with an empty cart
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => { alive = false; };
  }, []);

  // Save whenever the cart changes (but never before the saved cart was loaded).
  useEffect(() => {
    if (!ready) return;
    const toSave: Saved[] = lines.map((l) => ({ id: l.product.id, weight: l.weight, qty: l.qty }));
    AsyncStorage.setItem(KEY, JSON.stringify(toSave)).catch(() => {});
  }, [lines, ready]);

  const value = useMemo<CartCtx>(() => ({
    lines,
    ready,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + priceFor(l.product, l.weight) * l.qty, 0),
    add: (product, weight, qty) =>
      setLines((prev) => mergeLines(prev, [{ product, weight, qty }])),
    setQty: (id, weight, qty) =>
      setLines((prev) =>
        prev
          .map((l) => (l.product.id === id && l.weight === weight ? { ...l, qty: Math.min(99, qty) } : l))
          .filter((l) => l.qty > 0)
      ),
    clear: () => setLines([]),
  }), [lines, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
};
