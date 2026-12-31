import React from 'react';

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Link, useRouter } from 'expo-router';

import { Product } from '../../src/data/products';

import { useCatalog } from '../../src/data/CatalogContext';

import ProductCard from '../../src/components/ProductCard';

import PickleHeroCarousel from '../../src/components/PickleHeroCarousel';

import { colors } from '../../src/theme';
import JsonLd from '../../src/components/JsonLd';
import { DEFAULT_OG_IMAGE, HOME_DESC, HOME_TITLE, pageMetadata, siteJsonLd } from '../../src/seo';

import { formatPrice } from '../../src/format';
import PageVisitCounter from '../../src/components/PageVisitCounter';
import SiteFooter from '../../src/components/SiteFooter';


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
      <Text style={s.h2} role="heading" aria-level={2}>{title}</Text>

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

        {/* The page's single main heading, with a short intro that says what the shop sells */}
        <Text style={s.h1} role="heading" aria-level={1}>Homemade veg and non-veg pickles</Text>
        <Text style={s.intro}>Gongura, tomato, mango, ginger and chilli pickles, plus chicken, mutton and prawn pickles, in 250g, 500g and 1kg jars. Order online from Ajaa Industries.</Text>
        <Link href="/wholesale" style={s.exportLink}>Wholesale, export or white label? Enquire here →</Link>
        <JsonLd data={siteJsonLd()} />


        {/* CATEGORIES */}

        <Text style={s.h2} role="heading" aria-level={2}>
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

      <SiteFooter />
      <PageVisitCounter page="home" />

    </ScrollView>

  );

}


const s = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '800', color: colors.ink, marginTop: 22 },
  exportLink: { marginTop: 8, fontSize: 14, fontWeight: '700', color: colors.leaf },
  intro: { fontSize: 15, color: colors.muted, marginTop: 6, lineHeight: 22 },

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

export function generateMetadata() {
  return pageMetadata({ title: HOME_TITLE, description: HOME_DESC, path: '/', image: DEFAULT_OG_IMAGE });
}
