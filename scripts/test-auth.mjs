import { createClient } from '@supabase/supabase-js';
import { createHash, randomBytes } from 'node:crypto';
const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: pub, SUPABASE_SECRET_KEY: secret } = process.env;
const opts = { auth: { persistSession: false } };
const admin = createClient(url, secret, opts), app = createClient(url, pub, opts);
let failed = 0;
const check = (name, ok) => { console.log(ok ? 'OK   ' : 'FALLA', name); if (!ok) failed++; };
const user = 'test' + randomBytes(4).toString('hex'), password = 'Prueba-12345';
const email = `${user}@users.homestock.invalid`;
const { data: home, error } = await admin.from('households').insert({ name: 'PRUEBA' }).select().single();
if (error) throw error;
const invite = async (hours = 1) => {
  const code = randomBytes(8).toString('hex').toUpperCase();
  const r = await admin.from('household_invites').insert({ household_id: home.id, code_hash: createHash('sha256').update(code).digest('hex'), expires_at: new Date(Date.now() + hours * 36e5) });
  if (r.error) throw r.error;
  return code;
};
const register = async (username, code) => (await fetch(`${url}/functions/v1/register`, { method: 'POST', headers: { apikey: pub, 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password, displayName: 'Prueba', code }) })).status;
try {
  const good = await invite();
  check('rechaza sin código', await register(user, '') === 403);
  check('rechaza código caducado', await register(user, await invite(-1)) === 403);
  check('crea la cuenta', await register(user, good) === 201);
  check('rechaza código usado', await register(user + 'b', good) === 403);
  check('rechaza usuario duplicado en mayúsculas', await register(user.toUpperCase(), await invite()) === 409);
  check('rechaza signUp directo', !!(await app.auth.signUp({ email: 'x' + email, password })).error);
  check('rechaza contraseña errónea', !!(await app.auth.signInWithPassword({ email, password: 'incorrecta1' })).error);
  const { data } = await app.auth.signInWithPassword({ email, password });
  check('inicia sesión', !!data.session);
  check('ve su hogar', (await app.from('households').select()).data?.length === 1);
  await admin.from('profiles').update({ disabled_at: new Date().toISOString() }).eq('username', user);
  check('revocado: sin acceso a datos', (await app.from('households').select()).data?.length === 0);
  await admin.auth.admin.updateUserById(data.user.id, { ban_duration: '876000h' });
  check('revocado: no renueva la sesión', !!(await app.auth.refreshSession()).error);
} finally {
  const { data: rows } = await admin.from('profiles').select('id').eq('household_id', home.id);
  await admin.from('household_invites').delete().eq('household_id', home.id);
  for (const p of rows ?? []) await admin.auth.admin.deleteUser(p.id);
  await admin.from('households').delete().eq('id', home.id);
  await admin.from('registration_attempts').delete().gte('created_at', '2000-01-01');
}
process.exit(failed ? 1 : 0);
