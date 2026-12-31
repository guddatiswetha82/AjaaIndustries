import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { business } from '../business';
import { BUSINESS_WHATSAPP_NUMBER, whatsappReady, whatsappUrl } from '../lib/orders';
import { BRAND } from '../seo';
import { colors } from '../theme';

const prettyNumber = (n: string) => {
  const d = n.replace(/\D/g, '');
  return d.length === 12 && d.startsWith('91') ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : `+${d}`;
};
const telHref = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`;

// Shown at the bottom of every public page. Real links (<a href>), so search engines can follow them.
export default function SiteFooter() {
  const a = business.address;
  const address = [a.line1, a.line2, a.city, a.state].filter(Boolean).join(', ') + (a.pincode ? ` - ${a.pincode}` : '');
  const hasAddress = Boolean(a.line1 || a.city);
  const fssai = business.fssai.trim();

  return (
    <View style={s.outer}>
      <View style={s.inner}>
        <View style={s.col}>
          <Text style={s.brand}>{BRAND}</Text>
          <Text style={s.text}>Veg and non-veg pickles in 250g, 500g and 1kg jars.</Text>
          {!!fssai && <Text style={s.fssai}>{`FSSAI Lic. No. ${fssai}`}</Text>}
        </View>

        <View style={s.col}>
          <Text style={s.title}>Explore</Text>
          <Link href="/shop" style={s.link}>Shop all pickles</Link>
          <Link href="/wholesale" style={s.link}>Wholesale, export and white label</Link>
          <Link href="/importers" style={s.link}>Export price list</Link>
        </View>

        <View style={s.col}>
          <Text style={s.title}>Contact us</Text>
          {whatsappReady(BUSINESS_WHATSAPP_NUMBER) && (
            <Link href={whatsappUrl('Hello Ajaa Industries, I have a question.')} target="_blank" rel="noopener" style={s.link}>
              {`WhatsApp ${prettyNumber(BUSINESS_WHATSAPP_NUMBER)}`}
            </Link>
          )}
          {!!business.phone.trim() && <Link href={telHref(business.phone)} style={s.link}>{`Call ${business.phone.trim()}`}</Link>}
          {!!business.email.trim() && <Link href={`mailto:${business.email.trim()}`} style={s.link}>{business.email.trim()}</Link>}
          {hasAddress && <Text style={s.text}>{`Registered office: ${address}`}</Text>}
        </View>
      </View>
      <Text style={s.copy}>{`© ${new Date().getFullYear()} ${BRAND}`}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  outer: { alignSelf: 'stretch', backgroundColor: colors.ink, marginTop: 40, paddingVertical: 28, paddingHorizontal: 18, alignItems: 'center' },
  inner: { width: '100%', maxWidth: 1120, flexDirection: 'row', flexWrap: 'wrap', gap: 28 },
  col: { flexGrow: 1, flexBasis: 220, gap: 8 },
  brand: { color: '#FFF6DD', fontSize: 20, fontWeight: '800' },
  title: { color: '#F3CA74', fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  text: { color: '#E8D9BC', fontSize: 14, lineHeight: 21 },
  link: { color: '#FFF6DD', fontSize: 14, fontWeight: '600', lineHeight: 21 },
  fssai: { color: '#FFF6DD', fontSize: 14, fontWeight: '700', marginTop: 4 },
  copy: { color: '#B9A98C', fontSize: 12, marginTop: 24 },
});
