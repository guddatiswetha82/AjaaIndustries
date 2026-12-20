import React, { useEffect } from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';

import { useLocalSearchParams, useRouter } from 'expo-router';

import { Product } from '../../src/data/products';

import { useCatalog } from '../../src/data/CatalogContext';

import ProductCard from '../../src/components/ProductCard';

import PickleHeroCarousel from '../../src/components/PickleHeroCarousel';

import { colors } from '../../src/theme';

import { formatPrice } from '../../src/format';
import PageVisitCounter from '../../src/components/PageVisitCounter';


function Section({
  title,
  items,
}: {
  title: string;
  items: Product[];
}) {

  if (items.length === 0) return null;

  return (
    <>
      <Text style={s.h2}>{title}</Text>

      <View style={s.grid}>

        {items.map((product) => (

          <View key={product.id} style={s.cell}>
            <ProductCard product={product} />
          </View>

        ))}

      </View>
    </>
  );
}


export default function Home() {

  const router = useRouter();
  const { market } = useLocalSearchParams<{ market?: string }>();

  useEffect(() => {
    if (Platform.OS !== 'web' || market !== 'india') return;
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `ajaa-market=retail; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    router.replace('/');
  }, [market, router]);

  const {
    products,
    categories,
    settings,
  } = useCatalog();


  return (

    <ScrollView contentContainerStyle={s.page}>

      <View style={s.wrap}>

        {/* DYNAMIC PICKLE BANNER */}

        <PickleHeroCarousel products={products} />


        {/* CATEGORIES */}

        <Text style={s.h2}>
          Explore Our Categories
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 10 }}
        >

          {categories.map((category) => (

            <Pressable
              key={category.id}
              style={s.chip}
              onPress={() =>
                router.push({
                  pathname: '/shop',
                  params: { category: category.id },
                })
              }
            >

              <Text style={s.chipEmoji}>
                {category.emoji}
              </Text>

              <Text style={s.chipText}>
                {category.name}
              </Text>

            </Pressable>

          ))}

        </ScrollView>


        {/* BEST SELLERS */}

        <Section
          title="Our Best Sellers"
          items={products.filter((p) => p.bestSeller)}
        />


        {/* NEW PRODUCTS */}

        <Section
          title="New Arrivals"
          items={products.filter((p) => p.isNew)}
        />


        {/* PRODUCT CATEGORIES */}

        {categories.map((category) => (

          <Section
            key={category.id}
            title={category.name}
            items={products.filter(
              (p) => p.category === category.id
            )}
          />

        ))}


        <View style={s.shipping}>

          <Text style={s.shippingText}>
            Free shipping above {formatPrice(settings.freeShippingAbove)}
          </Text>

        </View>

      </View>

      <PageVisitCounter page="home" />

    </ScrollView>

  );

}


const s = StyleSheet.create({

  page: {
    alignItems: 'center',
    paddingBottom: 40,
  },

  wrap: {
    width: '100%',
    maxWidth: 1100,
    padding: 16,
  },

  h2: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 26,
    marginBottom: 12,
  },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
  },

  chipEmoji: {
    fontSize: 18,
  },

  chipText: {
    color: colors.ink,
    fontWeight: '600',
  },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },

  cell: {
    width: '50%',
    maxWidth: 260,
    minWidth: 150,
    flexGrow: 1,
    flexBasis: 160,
  },

  shipping: {
    marginTop: 25,
    padding: 18,
    backgroundColor: colors.ink,
    borderRadius: 14,
  },

  shippingText: {
    color: '#FFFFFF',
    fontWeight: '700',
    textAlign: 'center',
  },

});
