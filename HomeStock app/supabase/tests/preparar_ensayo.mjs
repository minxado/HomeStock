// Genera un SQL que aplica la migración de roles, la prueba y la revierte DENTRO de una transacción que se deshace.
// No se conecta a nada. Uso: node supabase/tests/preparar_ensayo.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const read = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
// Quita las líneas que abren o cierran transacciones, para quedar todo dentro de una sola
const body = (p) => read(p).split('\n').filter((line) => !/^(begin|commit|rollback);$/.test(line)).join('\n');
const sql = [
  '-- ENSAYO: no deja cambios. Ejecuta SIEMPRE el archivo completo, nunca una selección.',
  'begin;',
  body('../migrations/20270102000000_roles.sql'),
  body('./rls_roles.sql'),
  body('../rollback/20270102000000_roles_reversion.sql'),
  'rollback;',
  '',
].join('\n');
const file = join(tmpdir(), 'homestock-ensayo-roles.sql');
writeFileSync(file, sql);
console.log(file);
