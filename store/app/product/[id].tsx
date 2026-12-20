import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCatalog } from '../../src/data/CatalogContext';
import ProductImage from '../../src/components/ProductImage';
import PurchasePanel from '../../src/components/PurchasePanel';
import { colors, radius } from '../../src/theme';
import { whatsappUrl } from '../../src/lib/orders';
import PageVisitCounter from '../../src/components/PageVisitCounter';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProduct, loading } = useCatalog();
  const product = getProduct(id);
  const router = useRouter();

  if (!product) {
    return <Text style={s.missing}>{loading ? 'Loading…' : 'This product is no longer available.'}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.wrap}>
        <View style={s.photo}><ProductImage product={product} emojiSize={120} /></View>
        <Text style={s.name}>{product.name}</Text>
        <PurchasePanel product={product} large />
        <Pressable onPress={() => router.push('/cart')}>
          <Text style={s.cartLink}>Go to cart</Text>
        </Pressable>
        <Pressable style={s.enquiryButton} onPress={() => Linking.openURL(whatsappUrl(`Product enquiry: ${product.name}\nPlease share availability and details.`))}>
          <Text style={s.enquiryText}>Ask about this product on WhatsApp</Text>
        </Pressable>
      </View>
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
