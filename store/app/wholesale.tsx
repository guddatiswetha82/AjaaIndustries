import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { business } from '../src/business';
import { BUSINESS_WHATSAPP_NUMBER, whatsappReady, whatsappUrl } from '../src/lib/orders';
import { pageMetadata } from '../src/seo';
import SiteFooter from '../src/components/SiteFooter';
import PageVisitCounter from '../src/components/PageVisitCounter';
import { colors, radius } from '../src/theme';

const ENQUIRY = 'Hello Ajaa Industries, I would like to enquire about a bulk order.\n\nType: wholesale / export / white label\nProducts and jar sizes:\nQuantity:\nDelivery location:';

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.card}>
      <Text style={s.cardTitle} role="heading" aria-level={2}>{title}</Text>
      {children}
    </View>
  );
}

export default function WholesalePage() {
  const email = business.email.trim();
  const phone = business.phone.trim();
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.wrap}>
        <View style={s.hero}>
          <Text style={s.eyebrow}>Ajaa Industries · Bulk orders</Text>
          <Text style={s.title} role="heading" aria-level={1}>Wholesale, Export and White Label</Text>
          <Text style={s.intro}>
            We take bulk orders from shops, distributors, caterers and importers, and we can pack pickles under your own brand.
            Tell us what you need and we will send you a quote.
          </Text>
          {whatsappReady(BUSINESS_WHATSAPP_NUMBER) && (
            <Pressable style={s.whatsapp} onPress={() => Linking.openURL(whatsappUrl(ENQUIRY))} accessibilityRole="button">
              <Text style={s.whatsappText}>Request a quote on WhatsApp</Text>
            </Pressable>
          )}
        </View>

        <View style={s.cards}>
          <Card title="Wholesale">
            <Text style={s.body}>Bulk orders for shops, distributors, caterers and restaurants. Tell us the products, jar sizes and quantities you need.</Text>
            <Link href="/shop" style={s.link}>See the full range →</Link>
          </Card>
          <Card title="Export">
            <Text style={s.body}>Selling to importers outside India. See our indicative export prices in US dollars, then ask for a formal quote with shipping and taxes.</Text>
            <Link href="/importers" style={s.link}>See the export price list →</Link>
          </Card>
          <Card title="White label">
            <Text style={s.body}>Your brand on our pickles. Share the products, jar sizes and label details you have in mind, and we will tell you what is possible.</Text>
          </Card>
        </View>

        <Text style={s.h2} role="heading" aria-level={2}>How to enquire</Text>
        <Text style={s.body}>Message us with the following and we will reply with a quote:</Text>
        <View style={s.list}>
          <Text style={s.item}>• The products and jar sizes you want</Text>
          <Text style={s.item}>• How many jars or cartons you need</Text>
          <Text style={s.item}>• Where the order should be delivered</Text>
          <Text style={s.item}>• For white label: your brand name and label requirements</Text>
        </View>
        <View style={s.contact}>
          {whatsappReady(BUSINESS_WHATSAPP_NUMBER) && <Link href={whatsappUrl(ENQUIRY)} target="_blank" rel="noopener" style={s.contactLink}>WhatsApp us</Link>}
          {!!email && <Link href={`mailto:${email}?subject=${encodeURIComponent('Bulk order enquiry')}`} style={s.contactLink}>Email {email}</Link>}
          {!!phone && <Link href={`tel:${phone.replace(/[^\d+]/g, '')}`} style={s.contactLink}>Call {phone}</Link>}
        </View>
      </View>
      <SiteFooter />
      <PageVisitCounter page="wholesale" />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { alignItems: 'center', paddingBottom: 0 },
  wrap: { width: '100%', maxWidth: 1120, padding: 18 },
  hero: { backgroundColor: '#2B1B12', borderRadius: radius.lg, padding: 28 },
  eyebrow: { color: '#F3CA74', fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1 },
  title: { color: '#FFF9EE', fontSize: 34, lineHeight: 41, fontWeight: '900', maxWidth: 680, marginTop: 12 },
  intro: { color: '#F4EBDD', fontSize: 16, lineHeight: 24, maxWidth: 680, marginTop: 12 },
  whatsapp: { alignSelf: 'flex-start', backgroundColor: '#25D366', borderRadius: 99, paddingHorizontal: 20, paddingVertical: 12, marginTop: 20 },
  whatsappText: { color: '#10291A', fontWeight: '800' },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 20 },
  card: { flexGrow: 1, flexBasis: 280, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 18, gap: 10 },
  cardTitle: { fontSize: 20, fontWeight: '800', color: colors.ink },
  body: { color: colors.ink, fontSize: 15, lineHeight: 23 },
  link: { color: colors.leaf, fontWeight: '800', fontSize: 15 },
  h2: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 30, marginBottom: 8 },
  list: { marginTop: 8, gap: 4 },
  item: { color: colors.ink, fontSize: 15, lineHeight: 22 },
  contact: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 18 },
  contactLink: { color: colors.leaf, fontWeight: '800', fontSize: 16 },
});

export function generateMetadata() {
  return pageMetadata({
    title: 'Wholesale, Export & White Label Pickles | Ajaa Industries',
    description: 'Bulk, export and private-label pickles from Ajaa Industries. Share your products, jar sizes and quantities and request a quote by WhatsApp or email.',
    path: '/wholesale',
  });
}
