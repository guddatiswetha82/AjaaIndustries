// Catalog. Replace with your own products, prices and photos
// (later this will come from the backend API instead of this file).
import { ImageSourcePropType } from 'react-native';

export type Category = { id: string; name: string; emoji: string };
export type Weight = '250g' | '500g' | '1kg';
export type Product = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  prices: Partial<Record<Weight, number>>; // only the sizes listed here are offered
  image?: ImageSourcePropType; // optional picture; emoji is used when missing
  bestSeller?: boolean;
  isNew?: boolean;
};

export const WEIGHTS: Weight[] = ['250g', '500g', '1kg'];
export const weightsOf = (p: Product): Weight[] => WEIGHTS.filter((w) => p.prices[w] != null);
export const priceFor = (p: Product, w: Weight): number => p.prices[w] ?? 0;
export const fromPrice = (p: Product): number => Math.min(...weightsOf(p).map((w) => priceFor(p, w)));

export const categories: Category[] = [
  { id: 'veg-pickles', name: 'Veg Pickles', emoji: '🥭' },
  { id: 'non-veg-pickles', name: 'Non-Veg Pickles', emoji: '🍗' },
];

export const products: Product[] = [
  { id: 'mavidi-allam-pickle', name: 'Mavidi Allam Pickle', category: 'veg-pickles', emoji: '🫙',
    prices: { '250g': 600, '500g': 1200, '1kg': 2400 },
    image: require('../../assets/pickles/mavidi-allam-pickle.jpg') },
  { id: 'allam-pickle', name: 'Allam Pickle', category: 'veg-pickles', emoji: '🫙',
    prices: { '250g': 199, '500g': 389, '1kg': 779 },
    image: require('../../assets/pickles/allam-pickle.jpg') },
  { id: 'maagaya-pickle', name: 'Maagaya Pickle', category: 'veg-pickles', emoji: '🫙', isNew: true,
    prices: { '250g': 189, '500g': 379, '1kg': 749 },
    image: require('../../assets/pickles/maagaya-pickle.jpg') },
  { id: 'pandu-mirchi-pickle', name: 'Pandu Mirchi Pickle', category: 'veg-pickles', emoji: '🫙',
    prices: { '250g': 189, '500g': 379, '1kg': 749 },
    image: require('../../assets/pickles/pandu-mirchi-pickle.jpg') },
  { id: 'gongura-pachadi', name: 'Gongura Pachadi', category: 'veg-pickles', emoji: '🫙', bestSeller: true,
    prices: { '250g': 189, '500g': 379, '1kg': 749 },
    image: require('../../assets/pickles/gongura-pachadi.jpg') },
  { id: 'tomato-pickle', name: 'Tomato Pickle', category: 'veg-pickles', emoji: '🫙', bestSeller: true,
    prices: { '250g': 189, '500g': 379, '1kg': 749 },
    image: require('../../assets/pickles/tomato-pickle.jpg') },
  { id: 'boneless-chicken-pickle', name: 'Boneless Chicken Pickle', category: 'non-veg-pickles', emoji: '🫙', bestSeller: true,
    prices: { '250g': 399, '500g': 789, '1kg': 1179 },
    image: require('../../assets/pickles/boneless-chicken-pickle.jpg') },
  { id: 'bone-in-chicken-pickle', name: 'Bone-in Chicken Pickle', category: 'non-veg-pickles', emoji: '🫙',
    prices: { '250g': 299, '500g': 589, '1kg': 879 },
    image: require('../../assets/pickles/bone-in-chicken-pickle.jpg') },
  { id: 'mutton-kheema-pickle', name: 'Mutton Kheema Pickle', category: 'non-veg-pickles', emoji: '🫙', isNew: true,
    prices: { '250g': 649, '500g': 1289, '1kg': 2499 },
    image: require('../../assets/pickles/mutton-kheema-pickle.jpg') },
  { id: 'mutton-pickle', name: 'Mutton Pickle', category: 'non-veg-pickles', emoji: '🫙', bestSeller: true,
    prices: { '250g': 519, '500g': 1039, '1kg': 2069 },
    image: require('../../assets/pickles/mutton-pickle.jpg') },
  { id: 'gongura-mutton-pickle', name: 'Gongura Mutton Pickle', category: 'non-veg-pickles', emoji: '🫙',
    prices: { '250g': 619, '500g': 1209, '1kg': 2399 },
    image: require('../../assets/pickles/gongura-mutton-pickle.jpg') },
  { id: 'small-prawn-pickle', name: 'Small Prawn Pickle', category: 'non-veg-pickles', emoji: '🫙',
    prices: { '250g': 499, '500g': 998, '1kg': 1989 },
    image: require('../../assets/pickles/small-prawn-pickle.jpg') },
  { id: 'gongura-chicken-pickle', name: 'Gongura Chicken Pickle', category: 'non-veg-pickles', emoji: '🫙', isNew: true,
    prices: { '250g': 439, '500g': 869, '1kg': 1749 },
    image: require('../../assets/pickles/gongura-chicken-pickle.jpg') },
  { id: 'boneless-mutton-pickle', name: 'Boneless Mutton Pickle', category: 'non-veg-pickles', emoji: '🫙',
    prices: { '250g': 599, '500g': 1189, '1kg': 2379 },
    image: require('../../assets/pickles/boneless-mutton-pickle.jpg') },
  { id: 'gongura-prawns-pickle', name: 'Gongura Prawns Pickle', category: 'non-veg-pickles', emoji: '🫙',
    prices: { '250g': 599, '500g': 1189, '1kg': 2379 },
    image: require('../../assets/pickles/gongura-prawns-pickle.jpg') },
  { id: 'big-prawns-pickle', name: 'Big Prawns Pickle', category: 'non-veg-pickles', emoji: '🫙', bestSeller: true,
    prices: { '250g': 600, '500g': 1200, '1kg': 2400 },
    image: require('../../assets/pickles/big-prawns-pickle.jpg') },
];

export const getProduct = (id?: string) => products.find((p) => p.id === id);

