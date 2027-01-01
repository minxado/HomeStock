// Copia a una carpeta las imágenes que espera el catálogo maestro, para subirlas al bucket catalog-images.
// No se conecta a Supabase. Uso: node scripts/preparar-fotos.mjs
import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const sql = readFileSync(at('../supabase/migrations/20261231000000_catalogo_maestro.sql'), 'utf8');
const source = at('../../design-references/lovable-homestock/homestock-main/homestock-main/expo/assets/art/');
// Filas ('archivo','Nombre',...) de la carga inicial
const files = [...sql.matchAll(/^\s*\('([a-z0-9-]+)','/gm)].map((m) => `${m[1]}.png`);
if (!files.length) throw new Error('No encontré productos en la migración');
const target = join(tmpdir(), 'homestock-catalog-images');
mkdirSync(target, { recursive: true });
for (const file of files) {
  if (statSync(join(source, file)).size > 262144) throw new Error(`${file} supera el límite del bucket`);
  copyFileSync(join(source, file), join(target, file));
}
console.log(`${files.length} imágenes en ${target}`);
