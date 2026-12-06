import React, { createContext, useContext, useMemo, useState } from 'react';
import { Product, Weight, priceFor } from '../data/products';

export type CartLine = { product: Product; weight: Weight; qty: number };
type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (p: Product, w: Weight, qty: number) => void;
  setQty: (id: string, w: Weight, qty: number) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  const value = useMemo<CartCtx>(() => ({
    lines,
    count: lines.reduce((n, l) => n + l.qty, 0),
    subtotal: lines.reduce((s, l) => s + priceFor(l.product, l.weight) * l.qty, 0),
    add: (product, weight, qty) =>
      setLines((prev) => {
        const i = prev.findIndex((l) => l.product.id === product.id && l.weight === weight);
        if (i === -1) return [...prev, { product, weight, qty }];
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + qty };
        return next;
      }),
    setQty: (id, weight, qty) =>
      setLines((prev) =>
        prev
          .map((l) => (l.product.id === id && l.weight === weight ? { ...l, qty } : l))
          .filter((l) => l.qty > 0)
      ),
    clear: () => setLines([]),
  }), [lines]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
};
