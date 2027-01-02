// Prueba la migración de roles en un PostgreSQL LOCAL y desechable: relleno, pruebas SQL, carreras y reversión.
// Necesita psql y un superusuario. Crea y borra la base homestock_roles.
// Uso: PGHOST=localhost PGUSER=postgres node supabase/tests/local/probar_roles.mjs
import { execFile } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

if (/supabase|amazonaws|pooler/i.test(process.env.PGHOST ?? '')) throw new Error('Solo contra un PostgreSQL local');
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const DB = 'homestock_roles';
const run = (args, db = DB) => new Promise((done) => execFile('psql', ['-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', db, ...args],
  { maxBuffer: 1 << 24 }, (error, out, err) => done({ ok: !error, out: out.trim(), err: err.trim() })));
const must = async (args, db) => { const r = await run(args, db); if (!r.ok) throw new Error(`${args.join(' ').slice(0, 200)}\n${r.err}`); return r.out; };
const sql = (q) => must(['-c', q]);
let failures = 0;
let deadlocks = 0;
const check = (name, ok, extra = '') => { console.log(ok ? 'OK   ' : 'FALLA', name, ok ? '' : extra); if (!ok) failures++; };

const migrations = readdirSync(at('../../migrations')).sort().map((f) => at(`../../migrations/${f}`));
const roles = migrations.find((f) => f.endsWith('_roles.sql'));
const before = migrations.filter((f) => f < roles);
const rollback = at('../../rollback/20270102000000_roles_reversion.sql');

// Huella del esquema: la reversión debe dejarlo exactamente como antes
const SCHEMA = `select string_agg(x, E'\\n' order by x) from (
  select 'col ' || table_name || '.' || column_name || ' ' || udt_name || ' ' || coalesce(column_default, '-') from information_schema.columns where table_schema in ('public','private')
  union all select 'con ' || conrelid::regclass || ' ' || conname || ' ' || pg_get_constraintdef(oid) from pg_constraint where connamespace in ('public'::regnamespace,'private'::regnamespace)
  union all select 'idx ' || indexdef from pg_indexes where schemaname in ('public','private')
  union all select 'trg ' || pg_get_triggerdef(oid) from pg_trigger where not tgisinternal
  union all select 'fn ' || p.oid::regprocedure || ' ' || p.prosecdef || ' ' || coalesce(p.proacl::text,'-') || ' ' || md5(regexp_replace(p.prosrc,'\\s','','g')) from pg_proc p where pronamespace in ('public'::regnamespace,'private'::regnamespace) and not exists (select 1 from pg_depend d where d.objid=p.oid and d.deptype='e')
  union all select 'acl ' || relname || ' ' || coalesce(relacl::text,'-') from pg_class where relnamespace in ('public'::regnamespace,'private'::regnamespace)
  union all select 'def ' || defaclobjtype::text || ' ' || (select string_agg(a::text, ',' order by a::text) from unnest(defaclacl) a) from pg_default_acl
  union all select 'pol ' || tablename || ' ' || policyname || ' ' || coalesce(qual,'') from pg_policies) t(x)`;

const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;
const users = (...ns) => sql(`insert into auth.users values ${ns.map((n) => `('${id(n)}','u${n}@x.test','{"username":"user${n}"}')`).join(',')}`);
const as = (n, q) => `set local role authenticated; select set_config('request.jwt.claims', '{"sub":"${id(n)}"}', true); ${q};`;
// Dos sesiones: la primera mantiene su transacción abierta mientras la segunda intenta actuar
const race = (first, second) => Promise.all([
  run(['-c', `begin; ${first}; select pg_sleep(1.2); commit;`]),
  new Promise((r) => setTimeout(r, 400)).then(() => run(['-c', `begin; ${second}; commit;`])),
]);
const members = (h) => sql(`select coalesce(string_agg(right(m.user_id::text, 3)::int || ':' || role, ' ' order by m.user_id), '-')
  || ' cerrado=' || (select closed_at is not null from public.households where id = '${h}') from public.household_members m where household_id = '${h}'`);
let next = 100;
const home = async (size, ownerCount = 1) => {
  const ns = Array.from({ length: size }, () => next++);
  await users(...ns);
  const h = id(next++);
  await sql(`begin; insert into public.households (id, name) values ('${h}', 'c'); ${ns.map((n, i) =>
    `insert into public.household_members (user_id, household_id, role, joined_at) values ('${id(n)}','${h}','${i < ownerCount ? 'owner' : 'member'}', now() - interval '${size - i} day');`).join(' ')} commit;`);
  return { h, ns };
};
const del = (n) => `delete from public.household_members where user_id = '${id(n)}'`;

await run(['-c', `drop database if exists ${DB}`], 'postgres');
await must(['-c', `create database ${DB}`], 'postgres');
await must(['-f', at('./stub_supabase.sql')]);
for (const f of before) await must(['-f', f]);

// Datos anteriores a la migración
await users(1, 2, 3, 4, 5, 6);
const H = [id(901), id(902), id(903), id(904)];
await sql(`begin;
  insert into public.households (id, name, created_by) values ('${H[0]}','creador presente','${id(2)}'), ('${H[1]}','sin creador',null),
    ('${H[2]}','creador ausente','${id(6)}'), ('${H[3]}','vacío','${id(6)}');
  insert into public.household_members (user_id, household_id, joined_at) values
    ('${id(1)}','${H[0]}', now() - interval '3 day'), ('${id(2)}','${H[0]}', now()),
    ('${id(3)}','${H[1]}', now()), ('${id(4)}','${H[1]}', now() - interval '3 day'),
    ('${id(5)}','${H[2]}', now());
  commit;`);
const snapshot = await sql(SCHEMA);

await must(['-f', roles]);
check('relleno: el creador presente es OWNER', await members(H[0]) === '1:member 2:owner cerrado=false', await members(H[0]));
check('relleno: sin creador, el más antiguo', await members(H[1]) === '3:member 4:owner cerrado=false', await members(H[1]));
check('relleno: creador ausente, el miembro actual', await members(H[2]) === '5:owner cerrado=false', await members(H[2]));
check('relleno: el hogar vacío queda cerrado', (await members(H[3])).endsWith('cerrado=true'));
check('aplicar dos veces falla sin cambiar nada', !(await run(['-f', roles])).ok);

for (const f of readdirSync(at('..')).filter((f) => /^rls_(hogares|hogares_2|catalogo|catalogo_maestro|roles)\.sql$/.test(f))) {
  const r = await run(['-f', at(`../${f}`)]);
  check(`prueba SQL ${f}`, r.ok, r.err.slice(0, 300));
}

for (let i = 1; i <= 5; i++) {
  console.log(`--- carreras, ronda ${i}`);
  let s = await home(3, 2);
  let r = await race(del(s.ns[0]), del(s.ns[1]));
  check('se borran los dos OWNER a la vez: ambas salidas se completan y asciende el MEMBER',
    r.every((q) => q.ok) && (await members(s.h)).includes(':owner'), await members(s.h) + r.map((q) => q.err).join(' '));

  s = await home(3);
  r = await race(del(s.ns[0]), del(s.ns[1]));
  // Aquí PostgreSQL puede abortar una de las dos por interbloqueo; se reintenta y no debe romper nada
  const aborted = r.filter((q) => !q.ok);
  check('salen a la vez el OWNER y el siguiente: queda un OWNER', (await members(s.h)).includes(':owner')
    && aborted.every((q) => q.err.includes('deadlock')), await members(s.h) + aborted.map((q) => q.err).join(' '));
  if (aborted.length) {
    deadlocks++;
    await sql(del(r[0].ok ? s.ns[1] : s.ns[0]));
    check('el reintento se completa', (await members(s.h)).startsWith(`${s.ns[2]}:owner`), await members(s.h));
  }

  s = await home(2, 2);
  const demote = (n) => `update public.household_members set role = 'member' where user_id = '${id(n)}'`;
  r = await race(demote(s.ns[0]), demote(s.ns[1]));
  check('dos degradaciones a la vez: solo una prospera', r.filter((x) => x.ok).length === 1 && (await members(s.h)).includes(':owner'), await members(s.h));

  for (const leaveFirst of [true, false]) {
    s = await home(1);
    const joiner = next++;
    await users(joiner);
    const code = (await sql(`begin; ${as(s.ns[0], 'select public.create_invite()')} commit;`)).split('\n').pop();
    const join = as(joiner, `select public.join_household('${code}')`);
    r = await race(...(leaveFirst ? [del(s.ns[0]), join] : [join, del(s.ns[0])]));
    const state = await members(s.h);
    check(leaveFirst ? 'sale el último y luego alguien se une: código rechazado' : 'alguien se une mientras sale el último: queda como OWNER',
      leaveFirst ? state === '- cerrado=true' && !r[1].ok : state.includes(`:owner cerrado=false`), state);
  }

  s = await home(1);
  const [x, y] = [next++, next++];
  await users(x, y);
  const code = (await sql(`begin; ${as(s.ns[0], 'select public.create_invite()')} commit;`)).split('\n').pop();
  r = await race(as(x, `select public.join_household('${code}')`), as(y, `select public.join_household('${code}')`));
  check('un código para dos personas: entra una', r.filter((q) => q.ok).length === 1, await members(s.h));
}

const s = await home(2);
const r = await run(['-c', `begin; set local role auth_admin; delete from auth.users where id = '${id(s.ns[0])}'; commit;`]);
check('el rol de Auth borra la cuenta del último OWNER', r.ok && (await members(s.h)).includes(':owner'), r.err);

await must(['-f', rollback]);
const after = await sql(SCHEMA);
const diff = [...snapshot.split('\n').filter((l) => !after.includes(l)), ...after.split('\n').filter((l) => !snapshot.includes(l))];
check('la reversión deja el esquema como antes', diff.length === 0, diff.join('\n'));
check('revertir sin la migración falla', !(await run(['-f', rollback])).ok);
await must(['-f', roles]);
check('se puede volver a aplicar', true);

await run(['-c', `drop database ${DB}`], 'postgres');
console.log(`Interbloqueos reintentados: ${deadlocks}`);
console.log(failures ? `${failures} fallos` : 'Todo correcto');
process.exit(failures ? 1 : 0);
