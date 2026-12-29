import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// These two values are public by design (they ship inside the website). The database's
// row-level security rules decide what anyone can read or write.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigured = Boolean(url && key);

// Reads the catalog, places orders, and signs in the shop owner for the /admin page.
// Shoppers never sign in, so nothing is stored for them. The owner's login is kept on
// the device so the admin page doesn't ask again after a refresh.
// null = not configured (the app then uses its bundled catalog).
// While the website is pre-built on the server (no browser, no storage) the client must not
// try to read or save a login, otherwise the build crashes with "window is not defined".
const building = typeof window === 'undefined';

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url as string, key as string, {
      auth: building
        ? { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
        : { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    })
  : null;

// On phones, pause token refreshing while the app is in the background.
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
