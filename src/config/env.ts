export type DataProviderMode = 'local' | 'supabase';

export interface AppEnvConfig {
  dataProvider: DataProviderMode;
  supabaseUrl: string;
  supabaseAnonKey: string;
  isSupabaseConfigured: boolean;
  appName: string;
}

function readEnv(key: string): string {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return (metaEnv?.[key] ?? '').trim();
}

const supabaseUrl = readEnv('VITE_SUPABASE_URL');
const supabaseAnonKey = readEnv('VITE_SUPABASE_ANON_KEY');
const requestedProvider = readEnv('VITE_DATA_PROVIDER');

const isSupabaseUrlValid =
  supabaseUrl.startsWith('https://') && !supabaseUrl.includes('MY_SUPABASE');
const isSupabaseKeyValid =
  supabaseAnonKey.length > 20 && !supabaseAnonKey.includes('MY_SUPABASE');

const isSupabaseConfigured = isSupabaseUrlValid && isSupabaseKeyValid;

export const envConfig: AppEnvConfig = {
  dataProvider:
    requestedProvider === 'supabase' && isSupabaseConfigured ? 'supabase' : 'local',
  supabaseUrl,
  supabaseAnonKey,
  isSupabaseConfigured,
  appName: 'Kineta',
};
