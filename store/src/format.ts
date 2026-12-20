export const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

// Importer prices use a fixed reference rate so customers see stable catalog prices.
// Refresh this value when the business updates its USD pricing baseline.
export const INR_PER_USD_FOR_IMPORTERS = 92.35;
export const IMPORTER_PRICE_MULTIPLIER = 2;
export const IMPORTER_RATE_AS_OF = '12 Dec 2026';

export const importerPriceUSD = (priceINR: number) =>
  (priceINR / INR_PER_USD_FOR_IMPORTERS) * IMPORTER_PRICE_MULTIPLIER;

export const formatUSD = (amount: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
