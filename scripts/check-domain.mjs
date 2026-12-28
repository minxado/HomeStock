// PRIMERA PRUEBA: ¿acepta Supabase el dominio .invalid?
import { createClient } from '@supabase/supabase-js';
const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: secret } = process.env;
const opts = { auth: { persistSession: false } };
const admin = createClient(url, secret, opts);
const email = `probe${Date.now()}@users.homestock.invalid`, password = crypto.randomUUID();
const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
if (error) { console.error('FALLA al crear:', error.message); process.exit(1); }
const login = await createClient(url, pub, opts).auth.signInWithPassword({ email, password });
await admin.auth.admin.deleteUser(data.user.id);
if (login.error) { console.error('FALLA al entrar:', login.error.message); process.exit(1); }
console.log('OK: el dominio .invalid funciona');
