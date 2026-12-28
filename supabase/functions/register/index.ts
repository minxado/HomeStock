import { createClient } from 'npm:@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!).default, { auth: { persistSession: false } });
const clean = (s: unknown) => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const sha = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), b => b.toString(16).padStart(2, '0')).join('');
const reply = (status: number, error?: string) => Response.json(error ? { error } : { ok: true }, { status });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return reply(405, 'METHOD');
  const body = await req.json().catch(() => ({}));
  const username = String(body.username ?? '').trim().toLowerCase();
  const name = String(body.displayName ?? '').trim();
  const password = String(body.password ?? '');
  const code = clean(body.code);
  if (!/^[a-z][a-z0-9_]{2,19}$/.test(username) || !name || name.length > 40 || password.length < 8 || password.length > 72) return reply(400, 'INVALID_INPUT');

  const since = new Date(Date.now() - 15 * 60_000).toISOString();
  const { count, error: countError } = await db.from('registration_attempts').select('*', { count: 'exact', head: true }).gte('created_at', since);
  if (countError) return reply(500, 'SERVER');
  if ((count ?? 0) >= 20) return reply(429, 'TOO_MANY');
  const fail = async (status: number, error: string) => { await db.from('registration_attempts').insert({}); return reply(status, error); };

  const setup = clean(Deno.env.get('FAMILY_SETUP_CODE'));
  const p_setup = setup.length >= 12 && code === setup;
  const p_hash = await sha(code);
  const check = await db.rpc('check_registration_code', { p_hash, p_setup });
  if (check.error) return reply(500, 'SERVER');
  if (!check.data) return fail(403, 'INVALID_CODE');

  const { data, error } = await db.auth.admin.createUser({ email: `${username}@users.homestock.invalid`, password, email_confirm: true });
  if (error) return error.code === 'email_exists' ? fail(409, 'USERNAME_TAKEN') : reply(500, 'SERVER');

  const done = await db.rpc('finalize_registration', { p_user: data.user.id, p_username: username, p_name: name, p_hash, p_setup });
  if (done.error) {
    await db.auth.admin.deleteUser(data.user.id);
    return done.error.message.includes('INVALID_CODE') ? fail(403, 'INVALID_CODE') : reply(500, 'SERVER');
  }
  return reply(201);
});
