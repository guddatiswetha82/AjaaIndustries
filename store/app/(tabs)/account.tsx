import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../src/theme';
import { pageMetadata } from '../../src/seo';
import PageVisitCounter from '../../src/components/PageVisitCounter';

export default function Account() {
  return (
    <View style={s.page}>
      <View style={s.content}>
        <Text style={s.title}>Sign in</Text>
        <Text style={s.body}>Accounts, order history and wishlist arrive with the backend (next step).</Text>
      </View>
      <PageVisitCounter page="account" />
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'space-between' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: colors.ink },
  body: { marginTop: 8, color: colors.muted, textAlign: 'center', maxWidth: 360 },
});

export function generateMetadata() {
  return pageMetadata({ title: 'Account | Ajaa Industries', description: 'Your Ajaa Industries account.', path: '/account', noindex: true });
}
