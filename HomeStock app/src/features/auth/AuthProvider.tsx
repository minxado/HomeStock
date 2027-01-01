import type { User } from '@supabase/supabase-js';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { queryClient } from '../../lib/queryClient';
import { storage } from '../../lib/storage';
import { STORAGE_KEY, supabase } from '../../lib/supabase';

const messages: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Falta confirmar tu correo.',
  otp_expired: 'El código no es válido o caducó.',
  weak_password: 'La contraseña es demasiado débil: usa al menos 8 caracteres.',
  same_password: 'Usa una contraseña distinta de la anterior.',
  over_email_send_rate_limit: 'Se enviaron demasiados correos. Espera un momento.',
};
function check(error: { code?: string } | null) {
  if (error) throw Object.assign(new Error(messages[error.code ?? ''] ?? 'No se pudo completar. Revisa tu conexión.'), { code: error.code });
}
const clean = (email: string) => email.trim().toLowerCase();

export async function signIn(email: string, password: string) {
  check((await supabase.auth.signInWithPassword({ email: clean(email), password })).error);
}
export async function signUp(username: string, email: string, password: string) {
  const name = username.trim().toLowerCase();
  if (!/^[a-z][a-z0-9_]{2,19}$/.test(name)) throw new Error('Usuario: 3 a 20 letras, números o _, empezando por letra.');
  if (password.length < 8) throw new Error(messages.weak_password);
  const free = await supabase.rpc('username_available', { p_username: name });
  check(free.error);
  if (!free.data) throw new Error('Ese usuario ya existe.');
  check((await supabase.auth.signUp({ email: clean(email), password, options: { data: { username: name } } })).error);
}
export async function confirmEmail(email: string, token: string) {
  check((await supabase.auth.verifyOtp({ email: clean(email), token: token.trim(), type: 'email' })).error);
}
export async function resendCode(email: string) {
  check((await supabase.auth.resend({ type: 'signup', email: clean(email) })).error);
}
export async function sendRecovery(email: string) {
  check((await supabase.auth.resetPasswordForEmail(clean(email))).error);
}
async function signOut() {
  // Supabase puede devolver o lanzar un error sin haber borrado la sesión: se borra siempre
  try { await supabase.auth.signOut({ scope: 'local' }); } catch {}
  await storage.removeItem(STORAGE_KEY);
}

type Auth = {
  user: User | null; loading: boolean; logout: () => Promise<void>;
  resetPassword: (email: string, token: string, password: string) => Promise<void>;
};
const Context = createContext<Auth>(null!);
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovering, setRecovering] = useState(false);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      // Sin señal y con token vencido puede no haber sesión aunque siga guardada
      const saved = data.session ? null : await storage.getItem(STORAGE_KEY);
      setUser(data.session?.user ?? (saved ? JSON.parse(saved).user : null));
    })().catch(() => {}).finally(() => setLoading(false));
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') setUser(null);
      else if (session) setUser(session.user);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // finally: la caché y el usuario se limpian aunque signOut falle
  const logout = async () => {
    try { await signOut(); }
    finally { queryClient.clear(); setUser(null); }
  };
  const resetPassword = async (email: string, token: string, password: string) => {
    if (password.length < 8) throw new Error(messages.weak_password);
    setRecovering(true); // evita que la sesión de recuperación cambie de pantalla
    try {
      check((await supabase.auth.verifyOtp({ email: clean(email), token: token.trim(), type: 'recovery' })).error);
      const { error } = await supabase.auth.updateUser({ password });
      if (error) { await logout(); check(error); }
    } finally { setRecovering(false); }
  };
  return <Context.Provider value={{ user: recovering ? null : user, loading, logout, resetPassword }}>{children}</Context.Provider>;
}
