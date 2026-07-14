import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    "[Vyra] Missing Supabase env vars. Copy .env.example to .env and fill in " +
      "your project URL + anon key, then restart the dev server."
  );
}

// Falls back to a syntactically-valid placeholder so createClient never
// throws at import time when env vars are missing. The root layout checks
// `isSupabaseConfigured` and shows a friendly setup screen instead of
// letting the app crash on boot (see app/_layout.tsx).
export const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-anon-key",
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
