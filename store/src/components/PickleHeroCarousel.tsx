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
import { Product, priceFor, weightsOf } from '../data/products';
import { formatUSD, importerPriceUSD } from '../format';
import { colors, radius } from '../theme';

const ROTATE_INTERVAL = 4500;

export default function PickleHeroCarousel({
  products,
  mode = 'retail',
  onAction,
}: {
  products: Product[];
  mode?: 'retail' | 'importer';
  onAction?: (product: Product) => void;
}) {
  const router = useRouter();
  const scrollRef = useRef<any>(null);
  const currentPageRef = useRef(0);
  const lastOffsetRef = useRef(0);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { width } = useWindowDimensions();

  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo(() => {
    return [...products].sort(
      (a, b) =>
        Number(Boolean(b.bestSeller || b.isNew)) -
        Number(Boolean(a.bestSeller || a.isNew))
    );
  }, [products]);

  const hasLoop = slides.length > 1;
  const renderedSlides = useMemo(
    () => hasLoop ? [slides[slides.length - 1], ...slides, slides[0]] : slides,
    [hasLoop, slides]
  );

  const bannerWidth = Math.min(width - 32, 1068);

  const bannerHeight = width < 600 ? 260 : 320;

  const finishAtPage = (page: number) => {
    if (!hasLoop) {
      currentPageRef.current = page;
      setActiveIndex(page);
      return;
    }

    if (page === 0) {
      // The leading copy is the last slide. Jump to its real copy after the
      // animated scroll has finished, keeping the visible slide unchanged.
      currentPageRef.current = slides.length;
      scrollRef.current?.scrollTo({ x: slides.length * bannerWidth, animated: false });
      setActiveIndex(slides.length - 1);
      return;
    }

    if (page === slides.length + 1) {
      // The trailing copy is the first slide. Move back to its real copy.
      currentPageRef.current = 1;
      scrollRef.current?.scrollTo({ x: bannerWidth, animated: false });
      setActiveIndex(0);
      return;
    }

    currentPageRef.current = page;
    setActiveIndex(page - 1);
  };

  const finishAtOffset = (offset: number) => {
    if (bannerWidth <= 0) return;
    const page = Math.round(offset / bannerWidth);
    finishAtPage(page);
  };

  const handleScroll = (offset: number) => {
    if (bannerWidth <= 0) return;
    lastOffsetRef.current = offset;
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    // ScrollView momentum-end is not consistent across web and native for
    // programmatic scrolls. Debouncing scroll events catches both platforms.
    settleTimerRef.current = setTimeout(() => finishAtOffset(lastOffsetRef.current), 120);
  };

  useEffect(() => {
    currentPageRef.current = hasLoop ? 1 : 0;
    setActiveIndex(0);
    scrollRef.current?.scrollTo({ x: hasLoop ? bannerWidth : 0, animated: false });
  }, [bannerWidth, hasLoop, slides.length]);

  useEffect(() => () => {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
  }, []);

  useEffect(() => {
    if (slides.length < 2) return;

    const timer = setInterval(() => {
      const nextPage = currentPageRef.current + 1;
      const nextIndex = (nextPage - 1) % slides.length;
      currentPageRef.current = nextPage;
      setActiveIndex(nextIndex);
      scrollRef.current?.scrollTo({ x: nextPage * bannerWidth, animated: true });
    }, ROTATE_INTERVAL);

    return () => clearInterval(timer);
  }, [slides.length, bannerWidth]);

  if (!slides.length) return null;

  return (
    <View style={styles.container}>

      <ScrollView
        ref={scrollRef}
        contentOffset={{ x: hasLoop ? bannerWidth : 0, y: 0 }}
        horizontal
        pagingEnabled
        snapToInterval={bannerWidth}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        style={{ width: bannerWidth }}
        onScroll={(event) => handleScroll(event.nativeEvent.contentOffset.x)}
        onMomentumScrollEnd={(event) => finishAtOffset(event.nativeEvent.contentOffset.x)}
      >

        {renderedSlides.map((product, index) => (

          <View
            key={`${product.id}-${index}`}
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
                {mode === 'importer'
                  ? 'Authentic Andhra pickles, priced for export.'
                  : 'Tradition in every bite, purity in every jar.'}
              </Text>

              {mode === 'importer' && weightsOf(product)[0] && (
                <Text style={styles.exportPrice}>
                  Ex-workshop from {formatUSD(importerPriceUSD(priceFor(product, weightsOf(product)[0])))} / {weightsOf(product)[0]}
                </Text>
              )}

              <Pressable
                style={styles.button}
                onPress={() => onAction ? onAction(product) : router.push(`/product/${product.id}`)}
              >
                <Text style={styles.buttonText}>
                  {mode === 'importer' ? 'View Export Prices →' : 'Shop This Pickle →'}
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
                let page = hasLoop ? index + 1 : index;
                // If a user chooses the opposite edge dot, animate through
                // the adjacent clone instead of crossing every slide.
                if (hasLoop && index === 0 && currentPageRef.current === slides.length) {
                  page = slides.length + 1;
                } else if (hasLoop && index === slides.length - 1 && currentPageRef.current === 1) {
                  page = 0;
                }
                currentPageRef.current = page;
                scrollRef.current?.scrollTo({
                  x: page * bannerWidth,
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

  exportPrice: {
    color: '#F3CA74',
    fontSize: 14,
    fontWeight: '800',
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
