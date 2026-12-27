import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  Category, Product, Weight, WEIGHTS,
  categories as bundledCategories, products as bundledProducts,
} from './products';
import { config } from '../theme';

export type Settings = { freeShippingAbove: number; shippingFee: number; whatsappNumber: string };
type Source = 'bundled' | 'live';
type CatalogData = { products: Product[]; categories: Category[]; settings: Settings };

type Ctx = CatalogData & {
  source: Source;          // 'live' = loaded from the database just now
  loading: boolean;
  error: boolean;          // the database is configured but could not be reached
  reload: () => void;
  getProduct: (id?: string) => Product | undefined;
};

const DEFAULT_SHIPPING_FEE = 80;
const defaults: Settings = {
  freeShippingAbove: config.freeShippingAbove,
  shippingFee: DEFAULT_SHIPPING_FEE,
  whatsappNumber: config.whatsappNumber,
};

const num = (v: unknown, fallback: number) => (Number.isFinite(Number(v)) ? Number(v) : fallback);
const bundledImage = (id: string) => bundledProducts.find((p) => p.id === id)?.image;

async function fetchLive(): Promise<CatalogData> {
  if (!supabase) throw new Error('Database not configured');
  const [c, p, s] = await Promise.all([
    supabase.from('categories').select('id,name,emoji,sort_order').order('sort_order'),
    supabase
      .from('products')
      .select('id,name,category_id,emoji,image_url,best_seller,is_new,sort_order,product_prices(weight,price_inr)')
      .eq('active', true)
      .order('sort_order'),
    supabase.from('settings').select('key,value'),
  ]);
  if (c.error) throw c.error;
  if (p.error) throw p.error;
  if (s.error) throw s.error;

  const categories: Category[] = (c.data ?? []).map((r: any) => ({ id: r.id, name: r.name, emoji: r.emoji ?? '' }));

  const products: Product[] = (p.data ?? []).flatMap((r: any) => {
    const prices: Partial<Record<Weight, number>> = {};
    for (const pr of r.product_prices ?? []) {
      if ((WEIGHTS as string[]).includes(pr.weight)) prices[pr.weight as Weight] = Number(pr.price_inr);
    }
    if (Object.keys(prices).length === 0) return []; // a product with no sizes can't be sold
    const product: Product = {
      id: r.id,
      name: r.name,
      category: r.category_id,
      emoji: r.emoji || '🫙',
      prices,
      bestSeller: !!r.best_seller,
      isNew: !!r.is_new,
      image: r.image_url ? { uri: r.image_url } : bundledImage(r.id),
    };
    return [product];
  });

  const map: Record<string, unknown> = Object.fromEntries((s.data ?? []).map((r: any) => [r.key, r.value]));
  const whatsappDigits = String(map.whatsapp_number ?? '').replace(/\D/g, '');
  const settings: Settings = {
    freeShippingAbove: num(map.free_shipping_above, defaults.freeShippingAbove),
    shippingFee: num(map.shipping_fee, defaults.shippingFee),
    whatsappNumber: whatsappDigits.length >= 8 && whatsappDigits.length <= 15 ? whatsappDigits : defaults.whatsappNumber,
  };
  return { products, categories, settings };
}

const CatalogCtx = createContext<Ctx | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<CatalogData>({ products: bundledProducts, categories: bundledCategories, settings: defaults });
  const [source, setSource] = useState<Source>('bundled');
  const [loading, setLoading] = useState<boolean>(Boolean(supabase));
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    setLoading(true);
    fetchLive()
      .then((live) => { if (alive) { setData(live); setSource('live'); setError(false); } })
      .catch((e) => { console.warn('Could not load the catalog:', e?.message ?? e); if (alive) setError(true); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const getProduct = useCallback((id?: string) => data.products.find((p) => p.id === id), [data.products]);

  const value = useMemo<Ctx>(
    () => ({ ...data, source, loading, error, reload, getProduct }),
    [data, source, loading, error, reload, getProduct]
  );
  return <CatalogCtx.Provider value={value}>{children}</CatalogCtx.Provider>;
}

export const useCatalog = () => {
  const c = useContext(CatalogCtx);
  if (!c) throw new Error('useCatalog must be used inside CatalogProvider');
  return c;
};
