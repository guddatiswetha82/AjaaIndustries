import type { Metadata } from 'expo-router/server';
import type { Product } from './data/products';
import { fromPrice, priceFor, weightsOf } from './data/products';
import { business } from './business';

// Everything the search engines see about the site is defined here and in each page's
// generateMetadata. The live site redirects ajaaindustries.com to www.ajaaindustries.com, so
// www is the main address. If that ever changes, change SITE_URL and run scripts/generate-seo.mjs.
export const SITE_URL = 'https://www.ajaaindustries.com';
export const BRAND = 'Ajaa Industries';

export const HOME_TITLE = 'Ajaa Industries | Homemade Veg & Non-Veg Pickles Online';
export const HOME_DESC =
  'Order homemade-style veg and non-veg pickles online: gongura, tomato, mango, ginger, chilli, chicken, mutton and prawn. 250g, 500g and 1kg jars.';

export const abs = (path: string) => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
// Product photos are copied to public/img/products by scripts/generate-seo.mjs so they have stable URLs.
export const productImagePath = (id: string) => `/img/products/${id}.jpg`;
export const DEFAULT_OG_IMAGE = productImagePath('gongura-pachadi');

const sizesText = (p: Product) => {
  const w = weightsOf(p);
  return w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}` : w[0];
};

export const productTitle = (p: Product) => `${p.name} | Buy Online | ${BRAND}`;
export const productDescription = (p: Product) =>
  `Order ${p.name} online from ${BRAND}. Available in ${sizesText(p)} jars, starting at ₹${fromPrice(p)}.`;

// ---- <head> tags (resolved at build time, so they are in the HTML before any JavaScript runs)
export function pageMetadata(o: { title: string; description: string; path: string; image?: string; noindex?: boolean }): Metadata {
  const url = abs(o.path);
  const image = abs(o.image ?? DEFAULT_OG_IMAGE);
  return {
    title: o.title,
    description: o.description,
    alternates: { canonical: url },
    robots: o.noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: o.title, description: o.description, url, siteName: BRAND, type: 'website', locale: 'en_IN',
      images: [{ url: image, width: 800, height: 800, alt: o.title }],
    },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description, images: [image] },
  };
}

// ---- structured data (JSON-LD) ----
// Contact details appear here only when filled in (src/business.ts).
const organizationDetails = () => {
  const o: Record<string, unknown> = {};
  if (business.phone.trim()) o.telephone = business.phone.trim();
  if (business.email.trim()) o.email = business.email.trim();
  const a = business.address;
  if (a.line1 || a.city) {
    o.address = {
      '@type': 'PostalAddress',
      streetAddress: [a.line1, a.line2].filter(Boolean).join(', '),
      addressLocality: a.city, addressRegion: a.state, postalCode: a.pincode, addressCountry: 'IN',
    };
  }
  if (business.fssai.trim()) o.identifier = { '@type': 'PropertyValue', propertyID: 'FSSAI licence', value: business.fssai.trim() };
  return o;
};

export const siteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: BRAND, url: SITE_URL, ...organizationDetails() },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: BRAND, publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: 'en-IN' },
  ],
});

export const productJsonLd = (p: Product, categoryName?: string) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: p.name,
  description: productDescription(p),
  image: [abs(productImagePath(p.id))],
  sku: p.id,
  url: abs(`/product/${p.id}`),
  brand: { '@type': 'Brand', name: BRAND },
  ...(categoryName ? { category: categoryName } : {}),
  // one offer per jar size
  offers: weightsOf(p).map((w) => ({
    '@type': 'Offer',
    name: `${p.name} ${w}`,
    sku: `${p.id}-${w}`,
    url: abs(`/product/${p.id}`),
    price: priceFor(p, w),
    priceCurrency: 'INR',
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: BRAND },
  })),
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});
