import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { useRouter } from 'expo-router';
import { Product } from '../data/products';
import { colors, radius } from '../theme';

const ROTATE_INTERVAL = 4500;

export default function PickleHeroCarousel({
  products,
}: {
  products: Product[];
}) {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);

  const { width } = useWindowDimensions();

  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo(() => {
    return [...products].sort(
      (a, b) =>
        Number(Boolean(b.bestSeller || b.isNew)) -
        Number(Boolean(a.bestSeller || a.isNew))
    );
  }, [products]);

  const bannerWidth = Math.min(width - 32, 1068);

  const bannerHeight = width < 600 ? 260 : 320;

  useEffect(() => {
    if (slides.length < 2) return;

    const timer = setInterval(() => {
      setActiveIndex((current) => {
        const next = (current + 1) % slides.length;

        scrollRef.current?.scrollTo({
          x: next * bannerWidth,
          animated: true,
        });

        return next;
      });
    }, ROTATE_INTERVAL);

    return () => clearInterval(timer);
  }, [slides.length, bannerWidth]);

  if (!slides.length) return null;

  return (
    <View style={styles.container}>

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        snapToInterval={bannerWidth}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        style={{ width: bannerWidth }}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(
            event.nativeEvent.contentOffset.x / bannerWidth
          );

          setActiveIndex(
            Math.min(index, slides.length - 1)
          );
        }}
      >

        {slides.map((product) => (

          <View
            key={product.id}
            style={[
              styles.slide,
              {
                width: bannerWidth,
                height: bannerHeight,
              },
            ]}
          >

            <View style={styles.content}>

              <Text style={styles.brand}>
                AJAA INDUSTRIES
              </Text>

              <Text style={styles.title}>
                {product.name}
              </Text>

              <Text style={styles.description}>
                Tradition in every bite,
                purity in every jar.
              </Text>

              <Pressable
                style={styles.button}
                onPress={() =>
                  router.push(`/product/${product.id}`)
                }
              >
                <Text style={styles.buttonText}>
                  Shop This Pickle →
                </Text>
              </Pressable>

              <Text style={styles.smallText}>
                Discover our delicious pickle collection
              </Text>

            </View>

            <View style={styles.imageContainer}>

              {product.image ? (

                <Image
                  source={product.image}
                  style={styles.image}
                  resizeMode="cover"
                  accessibilityLabel={product.name}
                />

              ) : (

                <Text style={styles.emoji}>
                  {product.emoji || '🫙'}
                </Text>

              )}

              <View style={styles.imageCaption}>
                <Text style={styles.captionText}>
                  {product.name}
                </Text>
              </View>

            </View>

          </View>

        ))}

      </ScrollView>

      <View style={styles.controls}>

        <Text style={styles.counter}>
          {String(activeIndex + 1).padStart(2, '0')}
          {' / '}
          {String(slides.length).padStart(2, '0')}
        </Text>

        <View style={styles.dots}>

          {slides.map((product, index) => (

            <Pressable
              key={product.id}
              onPress={() => {
                setActiveIndex(index);

                scrollRef.current?.scrollTo({
                  x: index * bannerWidth,
                  animated: true,
                });
              }}
              style={[
                styles.dot,
                index === activeIndex && styles.activeDot,
              ]}
            />

          ))}

        </View>

        <Pressable
          onPress={() => router.push('/shop')}
        >
          <Text style={styles.viewAll}>
            View All →
          </Text>
        </Pressable>

      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    alignItems: 'center',
    marginBottom: 12,
  },

  slide: {
    backgroundColor: colors.ink,
    borderRadius: radius.lg,
    overflow: 'hidden',
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  content: {
    flex: 1,
    minWidth: 0,
    paddingLeft: 4,
  },

  brand: {
    color: colors.turmeric,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 12,
  },

  title: {
    color: '#FFF6DD',
    fontSize: 27,
    lineHeight: 33,
    fontWeight: '900',
  },

  description: {
    color: '#F0DFC1',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },

  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.turmeric,
    paddingHorizontal: 17,
    paddingVertical: 12,
    borderRadius: 99,
    marginTop: 17,
  },

  buttonText: {
    color: colors.ink,
    fontWeight: '900',
    fontSize: 14,
  },

  smallText: {
    color: '#D6C6A9',
    fontSize: 11,
    marginTop: 12,
  },

  imageContainer: {
    width: '43%',
    height: '100%',
    minWidth: 110,
    maxWidth: 420,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: '#FBEFD2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  image: {
    width: '100%',
    height: '100%',
  },

  emoji: {
    fontSize: 64,
  },

  imageCaption: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(31,20,12,0.7)',
    padding: 9,
  },

  captionText: {
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 12,
  },

  controls: {
    width: '100%',
    maxWidth: 1068,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingHorizontal: 4,
  },

  counter: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },

  dots: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
    paddingHorizontal: 8,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: '#D9CDBA',
  },

  activeDot: {
    width: 18,
    backgroundColor: colors.chili,
  },

  viewAll: {
    color: colors.chili,
    fontSize: 12,
    fontWeight: '900',
  },

});