import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { supabase } from '../lib/supabase';

export default function PageVisitCounter({ page }: { page: string }) {
  const [counter, setCounter] = useState<{ visits: number; global: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    const key = `ajaa.page-visits.v1.${page}`;
    const countLocally = async () => {
      const saved = await AsyncStorage.getItem(key);
      const next = Math.max(0, Number.parseInt(saved ?? '0', 10) || 0) + 1;
      await AsyncStorage.setItem(key, String(next));
      return next;
    };
    (async () => {
      if (supabase) {
        const { data, error } = await supabase.rpc('record_page_visit', { p_page_key: page });
        if (!error && Number.isFinite(Number(data))) {
          if (active) setCounter({ visits: Number(data), global: true });
          return;
        }
      }
      const next = await countLocally();
      if (active) setCounter({ visits: next, global: false });
    })().catch(() => { if (active) setCounter(null); });
    return () => { active = false; };
  }, [page]);

  return (
    <View style={s.wrap}>
      <Text style={s.text}>{counter ? (counter.global ? `Page views: ${counter.visits}` : `Visits on this device: ${counter.visits}`) : 'Page views'}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  text: { color: colors.muted, fontSize: 10, opacity: 0.65 },
});
