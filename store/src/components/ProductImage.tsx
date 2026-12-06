import React from 'react';
import { Image, Text } from 'react-native';
import { Product } from '../data/products';

// Shows the product picture, or the emoji when a product has no picture yet.
export default function ProductImage({ product, emojiSize = 56 }: { product: Product; emojiSize?: number }) {
  if (product.image) {
    return (
      <Image
        source={product.image}
        style={{ width: '100%', height: '100%' }}
        resizeMode="cover"
        accessibilityLabel={product.name}
      />
    );
  }
  return <Text style={{ fontSize: emojiSize }}>{product.emoji}</Text>;
}
