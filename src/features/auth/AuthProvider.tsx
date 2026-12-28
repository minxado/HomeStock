import type { User } from '@supabase/supabase-js';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { sessionStorage, STORAGE_KEY, supabase } from '../../lib/supabase';

const email = (u: string) => `${u.trim().toLowerCase()}@users.homestock.invalid`;
const messages: Record<string, string> = {
  INVALID_CODE: 'El código no es válido, ya se usó o caducó.', USERNAME_TAKEN: 'Ese usuario ya existe.',
  INVALID_INPUT: 'Usuario: 3 a 20 letras, números o _, empezando por letra. Contraseña: mínimo 8.', TOO_MANY: 'Demasiados intentos. Espera 15 minutos.',
};
export async function signIn(username: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email(username), password });
  if (error) throw new Error(error.code === 'invalid_credentials' ? 'Usuario o contraseña incorrectos.' : 'No se pudo iniciar sesión. Revisa tu conexión.');
}
export async function register(body: { username: string; password: string; displayName: string; code: string }) {
  const { error } = await supabase.functions.invoke('register', { body });
  if (error) {
    const detail = await error.context?.json?.().catch(() => null);
    throw new Error(messages[detail?.error] ?? 'No se pudo crear la cuenta. Revisa tu conexión.');
  }
  await signIn(body.username, body.password);
}
export async function signOut() {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) await sessionStorage.removeItem(STORAGE_KEY);
}

const Ctx = createContext<{ user: User | null; loading: boolean; logout: () => Promise<void> }>(null!);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      // Sin señal y con token vencido, getSession no devuelve sesión aunque siga guardada
      const stored = data.session ? null : await sessionStorage.getItem(STORAGE_KEY);
      setUser(data.session?.user ?? (stored ? JSON.parse(stored).user : null));
      setLoading(false);
    })().catch(() => setLoading(false));
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') setUser(null);
      else if (session) setUser(session.user);
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  const logout = async () => { await signOut(); setUser(null); };
  return <Ctx.Provider value={{ user, loading, logout }}>{children}</Ctx.Provider>;
}
