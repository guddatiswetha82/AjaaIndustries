import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Product } from '../../src/data/products';
import { useCatalog } from '../../src/data/CatalogContext';
import ProductCard from '../../src/components/ProductCard';
import { colors, radius } from '../../src/theme';
import { formatPrice } from '../../src/format';

function Section({ title, items }: { title: string; items: Product[] }) {
  if (items.length === 0) return null;
  return (
    <>
      <Text style={s.h2}>{title}</Text>
      <Grid items={items} />
    </>
  );
}

function Grid({ items }: { items: Product[] }) {
  return (
    <View style={s.grid}>
      {items.map((p) => (
        <View key={p.id} style={s.cell}><ProductCard product={p} /></View>
      ))}
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const { products, categories, settings } = useCatalog();
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.wrap}>
        <View style={s.hero}>
          <Text style={s.heroTitle}>Homemade taste, packed fresh.</Text>
          <Text style={s.heroSub}>Veg and non-veg pickles made in small batches.</Text>
          <Pressable style={s.cta} onPress={() => router.push('/shop')}>
            <Text style={s.ctaText}>Shop all products</Text>
          </Pressable>
          <Text style={s.ship}>Free shipping above {formatPrice(settings.freeShippingAbove)}</Text>
        </View>

        <Text style={s.h2}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {categories.map((c) => (
            <Pressable key={c.id} style={s.chip} onPress={() => router.push({ pathname: '/shop', params: { category: c.id } })}>
              <Text style={s.chipEmoji}>{c.emoji}</Text>
              <Text style={s.chipText}>{c.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Section title="Best sellers" items={products.filter((p) => p.bestSeller)} />
        <Section title="Newly added" items={products.filter((p) => p.isNew)} />
        {categories.map((c) => (
          <Section key={c.id} title={c.name} items={products.filter((p) => p.category === c.id)} />
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 40 },
  wrap: { width: '100%', maxWidth: 1100, padding: 16 },
  hero: { backgroundColor: colors.ink, borderRadius: radius.lg, padding: 24, marginBottom: 8 },
  heroTitle: { color: '#FFF6DD', fontSize: 30, fontWeight: '800', lineHeight: 36 },
  heroSub: { color: '#E8D9BC', fontSize: 16, marginTop: 8, maxWidth: 520 },
  cta: { alignSelf: 'flex-start', backgroundColor: colors.turmeric, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 99, marginTop: 18 },
  ctaText: { color: colors.ink, fontWeight: '800', fontSize: 16 },
  ship: { color: '#BFE0B5', marginTop: 14, fontSize: 14 },
  h2: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 26, marginBottom: 12 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 99 },
  chipEmoji: { fontSize: 18 },
  chipText: { color: colors.ink, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  cell: { width: '50%', maxWidth: 260, minWidth: 150, flexGrow: 1, flexBasis: 160 },
});
