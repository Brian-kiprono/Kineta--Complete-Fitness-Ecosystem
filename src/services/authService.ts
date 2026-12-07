import { envConfig } from '../config/env';
import { getSupabaseClient } from '../repositories/remote/supabaseClient';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  mode: 'local-demo' | 'supabase';
}

export interface AuthResult {
  ok: boolean;
  user?: AuthUser;
  message: string;
}

export interface AuthProvider {
  getSessionUser(): Promise<AuthUser | null>;
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(email: string, password: string, displayName: string): Promise<AuthResult>;
  requestPasswordReset(email: string): Promise<AuthResult>;
  signOut(): Promise<void>;
}

const LOCAL_DEMO_USER: AuthUser = {
  id: 'demo-user-1',
  email: 'demo@kineta.local',
  displayName: 'Alex Mercer',
  mode: 'local-demo',
};

export const authService: AuthProvider = {
  async getSessionUser() {
    if (!envConfig.isSupabaseConfigured) {
      return LOCAL_DEMO_USER;
    }
    const client = getSupabaseClient();
    if (!client) return LOCAL_DEMO_USER;

    const { data, error } = await client.auth.getUser();
    if (error || !data.user) {
      return null;
    }
    return {
      id: data.user.id,
      email: data.user.email ?? '',
      displayName:
        (data.user.user_metadata?.display_name as string | undefined) ??
        data.user.email ??
        'Athlete',
      mode: 'supabase',
    };
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    if (!envConfig.isSupabaseConfigured) {
      return {
        ok: false,
        message:
          'Cloud authentication requires VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. The app is currently running in Local Demo Mode.',
      };
    }
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, message: 'Supabase client could not be initialized.' };
    }
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { ok: false, message: error?.message ?? 'Sign-in failed.' };
    }
    return {
      ok: true,
      message: 'Signed in successfully.',
      user: {
        id: data.user.id,
        email: data.user.email ?? email,
        displayName:
          (data.user.user_metadata?.display_name as string | undefined) ?? email,
        mode: 'supabase',
      },
    };
  },

  async signUp(email: string, password: string, displayName: string): Promise<AuthResult> {
    if (!envConfig.isSupabaseConfigured) {
      return {
        ok: false,
        message:
          'Account registration activates once Supabase environment variables are configured. No credentials are stored locally.',
      };
    }
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, message: 'Supabase client unavailable.' };
    }
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    });
    if (error) {
      return { ok: false, message: error.message };
    }
    return {
      ok: true,
      message: 'Account created. Check your inbox if email verification is enabled.',
      user: data.user
        ? {
            id: data.user.id,
            email: data.user.email ?? email,
            displayName,
            mode: 'supabase',
          }
        : undefined,
    };
  },

  async requestPasswordReset(email: string): Promise<AuthResult> {
    if (!envConfig.isSupabaseConfigured) {
      return {
        ok: false,
        message:
          'Password reset emails require Supabase Auth configuration in production.',
      };
    }
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, message: 'Supabase client unavailable.' };
    }
    const { error } = await client.auth.resetPasswordForEmail(email);
    if (error) {
      return { ok: false, message: error.message };
    }
    return {
      ok: true,
      message: 'Password reset instructions sent if an account exists for that email.',
    };
  },

  async signOut(): Promise<void> {
    if (!envConfig.isSupabaseConfigured) return;
    const client = getSupabaseClient();
    if (client) {
      await client.auth.signOut();
    }
  },
};
