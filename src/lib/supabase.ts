import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';

// Supabase project credentials (Project Settings → API).
// Placeholder values keep the app usable (with the local catalog fallback)
// before a project is configured; every network call then fails gracefully.
const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || 'http://127.0.0.1:54321';
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || 'casavera-local-anon-key';

export const isSupabaseConfigured = Boolean(
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() &&
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim()
);

export { SUPABASE_URL, SUPABASE_ANON_KEY };

export const FUNCTIONS_BASE_URL = `${SUPABASE_URL}/functions/v1`;

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type { User };

export async function testConnection(): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  try {
    const { error } = await supabase.from('products').select('id').limit(1);
    return !error;
  } catch {
    return false;
  }
}

export async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
