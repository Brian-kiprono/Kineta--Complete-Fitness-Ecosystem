import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { envConfig } from '../../config/env';

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a configured Supabase browser client ONLY when VITE_SUPABASE_URL
 * and VITE_SUPABASE_ANON_KEY are provided. Never uses service-role keys.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!envConfig.isSupabaseConfigured) {
    return null;
  }

  if (!cachedClient) {
    cachedClient = createClient(envConfig.supabaseUrl, envConfig.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return cachedClient;
}
