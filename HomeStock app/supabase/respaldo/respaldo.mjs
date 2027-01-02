// Comprueba una exportación de exportar_datos.sql, descarga las imágenes del catálogo y prepara la restauración.
// No necesita claves ni escribe en Supabase. Uso: node supabase/respaldo/respaldo.mjs <exportación> [carpeta]
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../../..');
const fail = (message) => { console.error('ERROR:', message); process.exit(1); };

const [input, target] = process.argv.slice(2);
if (!input) fail('Indica el archivo con la exportación');
const out = resolve(target ?? join(homedir(), 'HomeStock-respaldos', new Date().toISOString().replace(/[:.]/g, '-')));
const inside = relative(repo, out);
if (inside === '' || (!inside.startsWith('..') && !isAbsolute(inside))) fail('La carpeta del respaldo no puede estar dentro del repositorio');

// Acepta la celda copiada tal cual, o el JSON o CSV que exporta el editor
let text = readFileSync(input, 'utf8').replace(/^\uFEFF/, '').trim();
if (!/^[[{]/.test(text)) text = text.slice(text.indexOf('\n') + 1).trim().replace(/^"|"$/g, '').replace(/""/g, '"');
let data;
try { data = JSON.parse(text); } catch { fail('El archivo no es JSON completo. ¿Se cortó al copiar?'); }
if (Array.isArray(data)) data = data[0];
if (data?.respaldo) data = typeof data.respaldo === 'string' ? JSON.parse(data.respaldo) : data.respaldo;
if (data?.formato !== 1) fail('No es una exportación de exportar_datos.sql');

for (const [name, count] of Object.entries(data.conteos)) {
  const rows = name === 'auth.users' ? data.usuarios : name === 'storage.objects' ? data.objetos : data.tablas[name];
  if (rows?.length !== count) fail(`${name}: se esperaban ${count} filas y hay ${rows?.length}`);
}
mkdirSync(join(out, 'archivos'), { recursive: true });
writeFileSync(join(out, 'datos.json'), JSON.stringify(data, null, 1));

// El bucket del catálogo es público: se descarga sin claves
const env = existsSync(join(here, '../../.env')) ? readFileSync(join(here, '../../.env'), 'utf8') : '';
const url = (process.env.SUPABASE_URL ?? env.match(/^EXPO_PUBLIC_SUPABASE_URL=(.+)$/m)?.[1] ?? '').trim().replace(/^["']|["']$/g, '');
const manifest = [];
const pending = [];
for (const object of data.objetos) {
  if (object.bucket !== 'catalog-images') { pending.push(`${object.bucket}/${object.name}`); continue; }
  if (!url) fail('Falta EXPO_PUBLIC_SUPABASE_URL en .env para descargar las imágenes');
  if (object.name.split('/').includes('..')) fail(`Nombre de archivo no válido: ${object.name}`);
  const response = await fetch(`${url}/storage/v1/object/public/${object.bucket}/${object.name.split('/').map(encodeURIComponent).join('/')}`);
  if (!response.ok) fail(`No se pudo descargar ${object.name}: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (object.size && bytes.length !== Number(object.size)) fail(`${object.name}: tamaño distinto al de Storage`);
  const file = join(out, 'archivos', object.bucket, object.name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
  manifest.push(`${createHash('sha256').update(bytes).digest('hex')}  ${object.bucket}/${object.name}`);
}
const stored = new Set(data.objetos.filter((o) => o.bucket === 'catalog-images').map((o) => o.name));
const missing = data.tablas['public.catalog_products'].filter((p) => !stored.has(p.image_path)).map((p) => p.image_path);

// Restauración: vuelve a poner las filas del respaldo. No borra lo creado después.
const order = { 'public.catalog_categories': 'id', 'public.catalog_products': 'id', 'public.profiles': 'id', 'public.households': 'id',
  'public.household_members': 'user_id', 'public.categories': 'id', 'public.shopping_lists': 'id', 'public.products': 'id',
  'public.inventory_movements': 'id', 'private.retired_images': 'path' };
const tag = `$r${randomBytes(6).toString('hex')}$`;
const restore = [`-- Restaura las filas del respaldo del ${data.fecha}. Si la migración de roles está aplicada, REVIÉRTELA antes.`,
  '-- No borra filas creadas después, ni restaura invitaciones, cuentas o archivos. Las cuentas deben existir.',
  'begin;', 'alter table public.households disable trigger seed_household;'];
for (const [table, key] of Object.entries(order)) {
  const rows = data.tablas[table];
  if (!rows.length) continue;
  const columns = Object.keys(rows[0]);
  const list = columns.map((c) => `"${c}"`).join(', ');
  const updates = columns.filter((c) => c !== key && c !== 'seq').map((c) => `"${c}" = excluded."${c}"`).join(', ');
  restore.push(`insert into ${table} (${list})${columns.includes('seq') ? ' overriding system value' : ''}`,
    `select ${list} from jsonb_populate_recordset(null::${table}, ${tag}${JSON.stringify(rows)}${tag}::jsonb)`,
    `on conflict ("${key}") do ${updates ? `update set ${updates}` : 'nothing'};`);
}
restore.push('alter table public.households enable trigger seed_household;', 'commit;', '');
writeFileSync(join(out, 'restaurar.sql'), restore.join('\n'));
writeFileSync(join(out, 'manifiesto.sha256'), manifest.join('\n') + '\n');

console.log(`Respaldo en ${out}`);
console.log(`Filas: ${Object.entries(data.conteos).map(([k, v]) => `${k.split('.')[1]}=${v}`).join(' ')}`);
console.log(`Imágenes del catálogo descargadas: ${manifest.length}`);
if (missing.length) console.log(`AVISO: productos del catálogo sin archivo en Storage: ${missing.join(', ')}`);
if (pending.length) console.log(`AVISO: descarga a mano desde el Dashboard (bucket privado):\n  ${pending.join('\n  ')}`);
