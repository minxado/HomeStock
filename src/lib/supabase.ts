import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';
import { env, envProblem } from './env';
import { storage } from './storage';

export const STORAGE_KEY = 'homestock-auth';
export const supabase = createClient(
  envProblem ? 'https://sin-configurar.invalid' : env.supabaseUrl,
  envProblem ? 'sin-configurar' : env.supabaseKey,
  { auth: { storage, storageKey: STORAGE_KEY, detectSessionInUrl: false } },
);
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (s) => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
}
