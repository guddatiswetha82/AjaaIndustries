import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useCatalog } from '../../src/data/CatalogContext';
import ProductCard from '../../src/components/ProductCard';
import { colors } from '../../src/theme';
import { pageMetadata } from '../../src/seo';
import PageVisitCounter from '../../src/components/PageVisitCounter';
import SiteFooter from '../../src/components/SiteFooter';

export default function Shop() {
  const { products, categories } = useCatalog();
  const params = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const category = picked ?? params.category ?? 'all';
  const { width } = useWindowDimensions();
  // The pre-built page always has 2 columns; switch to the real count right after the page loads
  // so the browser's first draw matches the pre-built HTML.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const cols = !mounted ? 2 : width >= 1000 ? 4 : width >= 700 ? 3 : 2;

  const list = useMemo(
    () =>
      products.filter(
        (p) =>
          (category === 'all' || p.category === category) &&
          p.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [products, category, query]
  );

  const tabs = [{ id: 'all', name: 'All' }, ...categories];

  return (
    <View style={s.page}>
      <Text style={s.h1} role="heading" aria-level={1}>Shop veg and non-veg pickles</Text>
      <TextInput
        style={s.search}
        placeholder="Search products"
        placeholderTextColor={colors.muted}
        value={query}
        onChangeText={setQuery}
      />
      <View style={s.tabs}>
        {tabs.map((item) => {
          const on = item.id === category;
          return (
            <Pressable key={item.id} onPress={() => setPicked(item.id)} style={[s.tab, on && s.tabOn]}>
              <Text style={[s.tabText, on && s.tabTextOn]}>{item.name}</Text>
            </Pressable>
          );
        })}
      </View>
      <FlatList
        key={cols}
        style={{ flex: 1 }}
        numColumns={cols}
        initialNumToRender={24}
        data={list}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <ProductCard product={item} headingLevel={2} />}
        ListEmptyComponent={<Text style={s.empty}>No products match. Try another word or category.</Text>}
        ListFooterComponent={<><SiteFooter /><PageVisitCounter page="shop" /></>}
        contentContainerStyle={{ paddingBottom: 30 }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 22, fontWeight: '800', color: colors.ink, marginBottom: 10 },
  page: { flex: 1, width: '100%', maxWidth: 1100, alignSelf: 'center', padding: 12 },
  search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 99, paddingHorizontal: 16, paddingVertical: 10, fontSize: 16, color: colors.ink },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 10, flexShrink: 0 },
  tab: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  tabOn: { backgroundColor: colors.chili, borderColor: colors.chili },
  tabText: { color: colors.ink, fontWeight: '600' },
  tabTextOn: { color: '#FFF' },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40 },
});

export function generateMetadata() {
  return pageMetadata({
    title: 'Shop Veg & Non-Veg Pickles Online | Ajaa Industries',
    description: 'Browse all Ajaa Industries pickles: gongura, tomato, mango, ginger and chilli, plus chicken, mutton and prawn pickles in 250g, 500g and 1kg jars.',
    path: '/shop',
  });
}
