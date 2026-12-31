// Run from the store folder after adding or removing products:   node scripts/generate-seo.mjs
// It rewrites public/sitemap.xml and public/robots.txt and copies the product photos to
// public/img/products so the pages can point search engines at stable image URLs.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const seo = readFileSync('src/seo.ts', 'utf8');
const SITE_URL = seo.match(/SITE_URL = '([^']+)'/)[1];
const data = readFileSync('src/data/products.ts', 'utf8');
const ids = [...data.matchAll(/\{ id: '([^']+)', name: '[^']+', category:/g)].map((m) => m[1]);
if (ids.length === 0) throw new Error('No products found in src/data/products.ts');

const urls = ['/', '/shop', '/wholesale', '/importers', ...ids.map((id) => `/product/${id}`)];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n') + `\n</urlset>\n`;
mkdirSync('public/img/products', { recursive: true });
writeFileSync('public/sitemap.xml', xml);
writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

let copied = 0;
for (const id of ids) {
  const from = `assets/pickles/${id}.jpg`;
  if (existsSync(from)) { copyFileSync(from, `public/img/products/${id}.jpg`); copied++; }
  else console.warn(`No photo found for ${id} (expected ${from})`);
}
console.log(`Sitemap: ${urls.length} URLs | photos copied: ${copied}/${ids.length} | site: ${SITE_URL}`);
