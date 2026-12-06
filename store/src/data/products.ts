// Placeholder catalog. Replace with your own products, prices and photos
// (later this will come from the backend API instead of this file).
import { ImageSourcePropType } from 'react-native';

export type Category = { id: string; name: string; emoji: string };
export type Weight = '250g' | '500g' | '1kg';
export type Product = {
  id: string;
  name: string;
  category: string;
  emoji: string;
  price250: number; // price for 250 g; other sizes derived below
  image?: ImageSourcePropType; // optional picture; emoji is used when missing
  bestSeller?: boolean;
  isNew?: boolean;
};

export const WEIGHTS: Weight[] = ['250g', '500g', '1kg'];
const MULTIPLIER: Record<Weight, number> = { '250g': 1, '500g': 2, '1kg': 4 };
export const priceFor = (p: Product, w: Weight) => p.price250 * MULTIPLIER[w];

export const categories: Category[] = [
  { id: 'veg-pickles', name: 'Veg Pickles', emoji: '🥭' },
  { id: 'non-veg-pickles', name: 'Non-Veg Pickles', emoji: '🍗' },
];

export const products: Product[] = [
  { id: 'mavidi-allam-pickle', name: 'Mavidi Allam Pickle', category: 'veg-pickles', emoji: '🫙', price250: 190,
    image: require('../../assets/pickles/mavidi-allam-pickle.png') },
  { id: 'allam-pickle', name: 'Allam Pickle', category: 'veg-pickles', emoji: '🫙', price250: 180,
    image: require('../../assets/pickles/allam-pickle.png') },
  { id: 'maagaya-pickle', name: 'Maagaya Pickle', category: 'veg-pickles', emoji: '🫙', price250: 200, isNew: true,
    image: require('../../assets/pickles/maagaya-pickle.png') },
  { id: 'pandu-mirchi-pickle', name: 'Pandu Mirchi Pickle', category: 'veg-pickles', emoji: '🫙', price250: 200,
    image: require('../../assets/pickles/pandu-mirchi-pickle.png') },
  { id: 'gongura-pachadi', name: 'Gongura Pachadi', category: 'veg-pickles', emoji: '🫙', price250: 190, bestSeller: true,
    image: require('../../assets/pickles/gongura-pachadi.png') },
  { id: 'tomato-pickle', name: 'Tomato Pickle', category: 'veg-pickles', emoji: '🫙', price250: 190, bestSeller: true,
    image: require('../../assets/pickles/tomato-pickle.png') },
  { id: 'boneless-chicken-pickle', name: 'Boneless Chicken Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 375, bestSeller: true,
    image: require('../../assets/pickles/boneless-chicken-pickle.png') },
  { id: 'bone-in-chicken-pickle', name: 'Bone-in Chicken Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 360,
    image: require('../../assets/pickles/bone-in-chicken-pickle.png') },
  { id: 'mutton-kheema-pickle', name: 'Mutton Kheema Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 600, isNew: true,
    image: require('../../assets/pickles/mutton-kheema-pickle.png') },
  { id: 'mutton-pickle', name: 'Mutton Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 550, bestSeller: true,
    image: require('../../assets/pickles/mutton-pickle.png') },
  { id: 'gongura-mutton-pickle', name: 'Gongura Mutton Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 600,
    image: require('../../assets/pickles/gongura-mutton-pickle.png') },
  { id: 'small-prawn-pickle', name: 'Small Prawn Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 450,
    image: require('../../assets/pickles/small-prawn-pickle.png') },
  { id: 'gongura-chicken-pickle', name: 'Gongura Chicken Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 400, isNew: true,
    image: require('../../assets/pickles/gongura-chicken-pickle.png') },
  { id: 'boneless-mutton-pickle', name: 'Boneless Mutton Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 650,
    image: require('../../assets/pickles/boneless-mutton-pickle.png') },
  { id: 'gongura-prawns-pickle', name: 'Gongura Prawns Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 520,
    image: require('../../assets/pickles/gongura-prawns-pickle.png') },
  { id: 'big-prawns-pickle', name: 'Big Prawns Pickle', category: 'non-veg-pickles', emoji: '🫙', price250: 600, bestSeller: true,
    image: require('../../assets/pickles/big-prawns-pickle.png') },
];

export const getProduct = (id?: string) => products.find((p) => p.id === id);
