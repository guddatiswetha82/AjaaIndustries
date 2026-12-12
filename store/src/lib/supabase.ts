import { createClient, SupabaseClient } from '@supabase/supabase-js';

// These two values are public by design (they ship inside the website). The database's
// row-level security rules decide what anyone can read or write.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabaseConfigured = Boolean(url && key);

// Reads the catalog and places orders. There is no customer login yet, so nothing is
// stored on the device by this client. null = not configured (the app uses its bundled catalog).
export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url as string, key as string, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    })
  : null;
