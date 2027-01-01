// Android e iOS: AES-256-GCM. Clave en SecureStore, datos cifrados en AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const KEY = 'homestock-key';
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
let queue: Promise<unknown> = Promise.resolve();
// Las operaciones van en serie para no mezclar lecturas y escrituras
function serial<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task, task);
  queue = result.catch(() => {});
  return result;
}

export const storage = {
  getItem: (name: string) => serial(async () => {
    const data = await AsyncStorage.getItem(name);
    if (!data) return null;
    const hex = await SecureStore.getItemAsync(KEY, options); // un fallo aquí no borra nada
    if (hex) {
      try {
        const key = await AESEncryptionKey.import(hex, 'hex');
        const bytes = await aesDecryptAsync(AESSealedData.fromCombined(data), key);
        return new TextDecoder().decode(bytes as Uint8Array);
      } catch {}
    }
    await AsyncStorage.removeItem(name); // sin clave o datos alterados
    return null;
  }),
  setItem: (name: string, value: string) => serial(async () => {
    let hex = await SecureStore.getItemAsync(KEY, options);
    if (!hex) {
      hex = await (await AESEncryptionKey.generate()).encoded('hex');
      await SecureStore.setItemAsync(KEY, hex, options);
    }
    const sealed = await aesEncryptAsync(new TextEncoder().encode(value), await AESEncryptionKey.import(hex, 'hex'));
    await AsyncStorage.setItem(name, (await sealed.combined('base64')) as string);
  }),
  removeItem: (name: string) => serial(async () => {
    try { await AsyncStorage.removeItem(name); }
    // Si no se puede borrar, sin la clave lo guardado ya no se puede descifrar
    catch { await SecureStore.deleteItemAsync(KEY, options); }
  }),
};
