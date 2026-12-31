import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { GenerateMetadataFunction } from 'expo-router/server';
import { useCatalog } from '../../src/data/CatalogContext';
import { products as bundledProducts } from '../../src/data/products';
import JsonLd from '../../src/components/JsonLd';
import { BRAND, breadcrumbJsonLd, pageMetadata, productDescription, productImagePath, productJsonLd, productTitle } from '../../src/seo';
import ProductImage from '../../src/components/ProductImage';
import PurchasePanel from '../../src/components/PurchasePanel';
import { colors, radius } from '../../src/theme';
import { whatsappUrl } from '../../src/lib/orders';
import PageVisitCounter from '../../src/components/PageVisitCounter';
import SiteFooter from '../../src/components/SiteFooter';

// One pre-built page per product, so search engines get the full HTML without running scripts.
export function generateStaticParams() {
  return bundledProducts.map((p) => ({ id: p.id }));
}

export const generateMetadata: GenerateMetadataFunction = (_request, params) => {
  const id = String(params.id);
  const p = bundledProducts.find((x) => x.id === id);
  if (!p) {
    return pageMetadata({ title: `Product | ${BRAND}`, description: `${BRAND} pickles.`, path: `/product/${id}`, noindex: true });
  }
  return pageMetadata({ title: productTitle(p), description: productDescription(p), path: `/product/${p.id}`, image: productImagePath(p.id) });
};

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProduct, loading, categories } = useCatalog();
  const product = getProduct(id);
  const router = useRouter();

  if (!product) {
    return <Text style={s.missing}>{loading ? 'Loading…' : 'This product is no longer available.'}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.wrap}>
        <View style={s.photo}><ProductImage product={product} emojiSize={120} /></View>
        <Text style={s.name} role="heading" aria-level={1}>{product.name}</Text>
        <PurchasePanel product={product} large />
        <JsonLd data={productJsonLd(product, categories.find((c) => c.id === product.category)?.name)} />
        <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Shop', path: '/shop' }, { name: product.name, path: `/product/${product.id}` }])} />
        <Pressable onPress={() => router.push('/cart')}>
          <Text style={s.cartLink}>Go to cart</Text>
        </Pressable>
        <Pressable style={s.enquiryButton} onPress={() => Linking.openURL(whatsappUrl(`Product enquiry: ${product.name}\nPlease share availability and details.`))}>
          <Text style={s.enquiryText}>Ask about this product on WhatsApp</Text>
        </Pressable>
      </View>
      <SiteFooter />
      <PageVisitCounter page={`product-${product.id}`} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 40 },
  wrap: { width: '100%', maxWidth: 560, padding: 16 },
  photo: { aspectRatio: 1, backgroundColor: '#FBEFD2', borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  name: { fontSize: 26, fontWeight: '800', color: colors.ink, marginTop: 18 },
  cartLink: { marginTop: 16, textAlign: 'center', color: colors.leaf, fontWeight: '700' },
  enquiryButton: { marginTop: 18, backgroundColor: colors.leaf, padding: 13, borderRadius: 99, alignItems: 'center' },
  enquiryText: { color: '#FFF', fontWeight: '800' },
  missing: { padding: 24, color: colors.ink },
});
