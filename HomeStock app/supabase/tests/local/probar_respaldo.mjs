// Prueba en un PostgreSQL LOCAL desechable: exportar, dañar, restaurar, y que el ensayo no deje rastro.
// Uso: PGHOST=localhost PGUSER=postgres node supabase/tests/local/probar_respaldo.mjs
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

if (/supabase|amazonaws|pooler/i.test(process.env.PGHOST ?? '')) throw new Error('Solo contra un PostgreSQL local');
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const DB = 'homestock_respaldo';
const dir = mkdtempSync(join(tmpdir(), 'respaldo-'));
const exec = (cmd, args, env) => new Promise((done) => execFile(cmd, args, { maxBuffer: 1 << 25, env: { ...process.env, ...env } },
  (error, out, err) => done({ ok: !error, out: out.trim(), err: err.trim() })));
const psql = async (args, db = DB) => {
  const r = await exec('psql', ['-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-d', db, ...args]);
  if (!r.ok) throw new Error(r.err);
  return r.out;
};
const sql = (q) => psql(['-c', q]);
let failures = 0;
const check = (name, ok, extra = '') => { console.log(ok ? 'OK   ' : 'FALLA', name, ok ? '' : extra); if (!ok) failures++; };
const art = at('../../../../design-references/lovable-homestock/homestock-main/homestock-main/expo/assets/art/');
const server = createServer((req, res) => {
  try { res.end(readFileSync(join(art, req.url.split('/').pop()))); } catch { res.statusCode = 404; res.end(); }
}).listen(0);

const migrations = readdirSync(at('../../migrations')).sort().map((f) => at(`../../migrations/${f}`));
const roles = migrations.find((f) => f.endsWith('_roles.sql'));
await psql(['-c', `drop database if exists ${DB}`], 'postgres');
await psql(['-c', `create database ${DB}`], 'postgres');
await psql(['-f', at('./stub_supabase.sql')]);
for (const f of migrations.filter((f) => f < roles)) await psql(['-f', f]);

const a = '00000000-0000-0000-0000-0000000000f1';
const b = '00000000-0000-0000-0000-0000000000f2';
const as = (u, q) => sql(`begin; set local role authenticated; select set_config('request.jwt.claims', '{"sub":"${u}"}', true); ${q}; commit;`);
await sql(`insert into auth.users values ('${a}','a@x.test','{"username":"persona_a"}'), ('${b}','b@x.test','{"username":"persona_b"}')`);
await sql(`insert into storage.objects (bucket_id, name) select 'catalog-images', image_path from public.catalog_products`);
await as(a, `select public.create_household('Casa "de" $prueba$ con comillas')`);
const code = (await as(a, 'select public.create_invite()')).split('\n').pop();
await as(b, `select public.join_household('${code}')`);
await as(a, `select public.add_catalog_product(id, (select id from public.shopping_lists limit 1), unit, 3, 1) from public.catalog_products where name = 'Leche entera'`);
await as(b, `select public.create_product('Pilas', (select id from public.categories where name = 'Otros'), (select id from public.shopping_lists limit 1), 'unidad', 2, 0)`);

const DATA = ['catalog_categories', 'catalog_products', 'profiles', 'households', 'household_members', 'categories', 'shopping_lists', 'products', 'inventory_movements']
  .map((t) => `select '${t} ' || to_jsonb(x)::text from public.${t} x`).join(' union all ');
const data = () => sql(`select string_agg(v, E'\\n' order by v) from (${DATA}) q(v)`);
const backup = async (name) => {
  const file = join(dir, `${name}.json`);
  writeFileSync(file, await psql(['-f', at('../../respaldo/exportar_datos.sql')]));
  const r = await exec('node', [at('../../respaldo/respaldo.mjs'), file, join(dir, name)], { SUPABASE_URL: `http://127.0.0.1:${server.address().port}` });
  check(`${name}: se crea y verifica`, r.ok && r.out.includes('descargadas: 27') && !r.out.includes('AVISO'), r.out + r.err);
  return { file, restore: join(dir, name, 'restaurar.sql') };
};
const damage = async () => {
  await sql(`delete from public.products where name = 'Pilas'`);
  await sql(`update public.shopping_lists set name = 'dañada' where name = 'Mercado'`);
  await sql(`update public.catalog_products set detail = 'dañado' where name = 'Arroz' or name = 'Leche entera'`);
};

const first = await backup('antes');
let original = await data();
await damage();
await psql(['-f', first.restore]);
check('restaura filas borradas y modificadas', (await data()) === original);
await sql('delete from public.households');
await psql(['-f', first.restore]);
check('restaura un hogar borrado entero, sin duplicar sus datos iniciales', (await data()) === original);

// El ensayo no debe dejar nada
const STATE = `select (select string_agg(column_name, ',' order by column_name) from information_schema.columns where table_schema = 'public')
  || (select count(*) from auth.users) || (select count(*) from pg_trigger where not tgisinternal)
  || (select coalesce(string_agg(defaclacl::text, ',' order by defaclacl::text), '') from pg_default_acl)`;
const state = await sql(STATE);
const made = await exec('node', [at('../preparar_ensayo.mjs')]);
await psql(['-f', made.out]);
check('el ensayo completo (migrar, probar, revertir) pasa y no deja rastro', (await sql(STATE)) === state && (await data()) === original);

await psql(['-f', roles]);
const second = await backup('con_roles');
original = await data();
await damage();
await psql(['-f', second.restore]);
check('restaura también con la migración de roles aplicada', (await data()) === original);

// Reversión y vuelta a los datos de antes de migrar
await psql(['-f', at('../../rollback/20270102000000_roles_reversion.sql')]);
await damage();
await psql(['-f', first.restore]);
check('tras revertir, restaura el respaldo previo a la migración', (await sql('select count(*) from public.products')) === '2');

writeFileSync(join(dir, 'cortado.json'), readFileSync(first.file, 'utf8').slice(0, 4000));
const cut = await exec('node', [at('../../respaldo/respaldo.mjs'), join(dir, 'cortado.json'), join(dir, 'x')]);
check('rechaza una exportación cortada', !cut.ok);
const within = await exec('node', [at('../../respaldo/respaldo.mjs'), first.file, at('../../respaldo/x')]);
check('rechaza guardar dentro del repositorio', !within.ok);

server.close();
await psql(['-c', `drop database ${DB}`], 'postgres');
console.log(failures ? `${failures} fallos` : 'Todo correcto');
process.exit(failures ? 1 : 0);
