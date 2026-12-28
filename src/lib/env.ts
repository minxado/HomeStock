// Expo solo sustituye las variables escritas así, con acceso directo
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

function check(): string | null {
  if (key.startsWith('sb_secret_')) {
    return 'Hay una clave secreta en una variable pública. Quítala del .env y sustitúyela en Supabase.';
  }
  if (!url || !key || url.includes('TU-PROYECTO') || key.endsWith('...')) {
    return 'Configuración pendiente: falta completar el archivo .env.';
  }
  if (!url.startsWith('https://') || !key.startsWith('sb_publishable_')) {
    return 'La URL o la clave publicable de Supabase no tienen el formato esperado.';
  }
  return null;
}

export const envProblem = check();
export const env = { supabaseUrl: url, supabaseKey: key };
