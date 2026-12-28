import 'react-native-get-random-values';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import * as aes from 'aes-js';
import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';

const opts = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
// Clave AES-256 en SecureStore; sesión cifrada (AES-CTR, sin verificación de integridad) en AsyncStorage
export const sessionStorage = {
  async getItem(k: string) {
    try {
      const hex = await AsyncStorage.getItem(k);
      if (!hex) return null;
      const key = await SecureStore.getItemAsync(k, opts);
      if (!key) throw new Error('sin clave');
      const cipher = new aes.ModeOfOperation.ctr(aes.utils.hex.toBytes(key), new aes.Counter(1));
      const text = aes.utils.utf8.fromBytes(cipher.decrypt(aes.utils.hex.toBytes(hex)));
      JSON.parse(text);
      return text;
    } catch {
      await this.removeItem(k);
      return null;
    }
  },
  async setItem(k: string, value: string) {
    const key = crypto.getRandomValues(new Uint8Array(32));
    const cipher = new aes.ModeOfOperation.ctr(key, new aes.Counter(1));
    const data = aes.utils.hex.fromBytes(cipher.encrypt(aes.utils.utf8.toBytes(value)));
    await SecureStore.setItemAsync(k, aes.utils.hex.fromBytes(key), opts);
    await AsyncStorage.setItem(k, data);
  },
  async removeItem(k: string) {
    await AsyncStorage.removeItem(k);
    await SecureStore.deleteItemAsync(k, opts);
  },
};

export const STORAGE_KEY = 'homestock-auth';
export const supabase = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL!, process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
  auth: { storage: sessionStorage, storageKey: STORAGE_KEY, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});
AppState.addEventListener('change', s => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
