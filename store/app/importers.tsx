import React, { useMemo, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { pageMetadata } from '../src/seo';
import { useCatalog } from '../src/data/CatalogContext';
import { Product, priceFor, weightsOf } from '../src/data/products';
import ProductImage from '../src/components/ProductImage';
import PickleHeroCarousel from '../src/components/PickleHeroCarousel';
import { formatUSD, importerPriceUSD, IMPORTER_RATE_AS_OF, INR_PER_USD_FOR_IMPORTERS } from '../src/format';
import { colors, radius } from '../src/theme';
import { whatsappUrl } from '../src/lib/orders';
import PageVisitCounter from '../src/components/PageVisitCounter';
import SiteFooter from '../src/components/SiteFooter';

function ImporterProductCard({ product, category }: { product: Product; category: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable onPress={() => Linking.openURL(whatsappUrl(`Export enquiry: ${product.name}\nPlease share availability, minimum order quantity, shipping options, and a formal quote.`))} onHoverIn={() => setHovered(true)} onHoverOut={() => setHovered(false)} style={[s.product, hovered && s.productHovered]} accessibilityRole="button">
      <View style={s.photo}>
        <ProductImage product={product} />
        {product.isNew && <Text style={s.newBadge}>New</Text>}
        <Text style={s.quoteBadge}>Export quote</Text>
      </View>
      <Text style={s.productName} numberOfLines={2}>{product.name}</Text>
      <Text style={s.category}>{category}</Text>
      <Text style={s.priceHeading}>Ex-workshop price</Text>
      <View style={s.priceList}>
        {weightsOf(product).map((weight) => (
          <View key={weight} style={s.priceRow}>
            <Text style={s.weight}>{weight}</Text>
            <Text style={s.price}>{formatUSD(importerPriceUSD(priceFor(product, weight)))}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

export default function ImportersPage() {
  const { products: catalog, categories } = useCatalog();
  const { width } = useWindowDimensions();
  const router = useRouter();
  const pageScrollRef = useRef<any>(null);
  const wrapTopRef = useRef(0);
  const rangeTopRef = useRef(0);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState('all');
  const columns = width >= 1000 ? 4 : width >= 700 ? 3 : 2;
  const visibleProducts = useMemo(() => catalog.filter((product) =>
    (picked === 'all' || product.category === picked) && product.name.toLowerCase().includes(query.trim().toLowerCase())
  ), [catalog, picked, query]);
  const categoryNames = useMemo(() => Object.fromEntries(categories.map((category) => [category.id, category.name])), [categories]);

  return (
    <ScrollView ref={pageScrollRef} contentContainerStyle={s.page}>
      <View style={s.wrap} onLayout={(event) => { wrapTopRef.current = event.nativeEvent.layout.y; }}>
        <View style={s.hero}>
          <Text style={s.eyebrow}>Ajaa Industries · Export & wholesale</Text>
          <Text style={s.title} role="heading" aria-level={1}>Andhra flavor, ready for the world.</Text>
          <Text style={s.intro}>Explore our pickle range for international importers. Prices below are ex-workshop estimates in US dollars; destination shipping and taxes are quoted separately.</Text>
          <Link href="/wholesale" style={s.bulkLink}>Wholesale, export and white label →</Link>
          <Pressable style={s.switchButton} onPress={() => router.push('/')}>
            <Text style={s.switchButtonText}>Visit the India store</Text>
          </Pressable>
          <Pressable style={s.whatsappButton} onPress={() => Linking.openURL(whatsappUrl('Hello Ajaa Industries, I have an export enquiry.'))}>
            <Text style={s.whatsappButtonText}>WhatsApp for export enquiries</Text>
          </Pressable>
        </View>

        <PickleHeroCarousel
          products={catalog}
          mode="importer"
          onAction={() => pageScrollRef.current?.scrollTo({
            y: Math.max(0, wrapTopRef.current + rangeTopRef.current - 8),
            animated: true,
          })}
        />

        <View onLayout={(event) => { rangeTopRef.current = event.nativeEvent.layout.y; }}>
        <Text style={s.heading}>Explore the range</Text>
        <TextInput
          style={s.search}
          placeholder="Search products"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
        />
        <View style={s.filters}>
          {[{ id: 'all', name: 'All products' }, ...categories].map((category) => {
            const selected = picked === category.id;
            return (
              <Pressable key={category.id} onPress={() => setPicked(category.id)} style={[s.filter, selected && s.filterSelected]}>
                <Text style={[s.filterText, selected && s.filterTextSelected]}>{category.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={s.grid}>
          {visibleProducts.map((product) => (
            <View key={product.id} style={{ width: `${100 / columns}%` }}>
              <ImporterProductCard product={product} category={categoryNames[product.category] ?? 'Pickle'} />
            </View>
          ))}
        </View>
        {visibleProducts.length === 0 && <Text style={s.empty}>No products match your search.</Text>}
        <Text style={s.footer}>USD prices use ₹{INR_PER_USD_FOR_IMPORTERS.toFixed(2)} per $1, multiplied by 2. Reference rate as of {IMPORTER_RATE_AS_OF}; this is a fixed catalog rate and may be revised. Contact Ajaa Industries to confirm export availability, shipping, and taxes.</Text>
        </View>
      </View>
      <SiteFooter />
      <PageVisitCounter page="importers" />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 48 },
  wrap: { width: '100%', maxWidth: 1120, padding: 18 },
  hero: { backgroundColor: '#2B1B12', borderRadius: radius.lg, padding: 28, overflow: 'hidden' },
  eyebrow: { color: '#F3CA74', fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  title: { color: '#FFF9EE', fontSize: 34, lineHeight: 41, fontWeight: '900', maxWidth: 620, marginTop: 12 },
  intro: { color: '#F4EBDD', fontSize: 16, lineHeight: 24, maxWidth: 680, marginTop: 12 },
  bulkLink: { color: '#F3CA74', fontWeight: '800', fontSize: 15, marginTop: 14 },
  switchButton: { alignSelf: 'flex-start', backgroundColor: '#F3CA74', borderRadius: 99, paddingHorizontal: 18, paddingVertical: 11, marginTop: 20 },
  switchButtonText: { color: colors.ink, fontWeight: '800' },
  whatsappButton: { alignSelf: 'flex-start', backgroundColor: '#25D366', borderRadius: 99, paddingHorizontal: 18, paddingVertical: 11, marginTop: 12 },
  whatsappButtonText: { color: '#10291A', fontWeight: '800' },
  heading: { fontSize: 24, color: colors.ink, fontWeight: '900', marginTop: 30, marginBottom: 12 },
  search: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: 99, paddingHorizontal: 16, paddingVertical: 11, fontSize: 16, color: colors.ink },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 12 },
  filter: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  filterSelected: { backgroundColor: colors.chili, borderColor: colors.chili },
  filterText: { color: colors.ink, fontWeight: '600' },
  filterTextSelected: { color: '#FFF' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  product: { flex: 1, margin: 6, padding: 10, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, transitionDuration: '180ms', transitionProperty: 'transform, box-shadow, border-color' } as any,
  productHovered: { transform: [{ translateY: -5 }], borderColor: colors.turmeric, shadowColor: colors.ink, shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 7 }, elevation: 5 },
  photo: { aspectRatio: 1, backgroundColor: '#FBEFD2', borderRadius: radius.sm, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  newBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: colors.turmeric, color: colors.ink, fontWeight: '700', fontSize: 12, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99, overflow: 'hidden' },
  quoteBadge: { position: 'absolute', right: 8, bottom: 8, backgroundColor: colors.ink, color: '#FFF', fontWeight: '700', fontSize: 11, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, overflow: 'hidden' },
  productName: { marginTop: 10, fontSize: 15, minHeight: 38, fontWeight: '700', color: colors.ink },
  category: { color: colors.muted, fontSize: 13, marginTop: 2 },
  priceHeading: { color: colors.muted, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 10 },
  priceList: { marginTop: 5, gap: 3 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  weight: { color: colors.muted, fontSize: 13 },
  price: { color: colors.leaf, fontSize: 13, fontWeight: '800' },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 24 },
  footer: { color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 24 },
});

export function generateMetadata() {
  return pageMetadata({
    title: 'Export Price List for Importers | Ajaa Industries',
    description: 'Indicative export prices in US dollars for Ajaa Industries pickles. Ask for a formal quote with shipping and taxes on WhatsApp.',
    path: '/importers',
  });
}
