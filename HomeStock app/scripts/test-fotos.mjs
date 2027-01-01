// OBSOLETO desde 20261231000000_catalogo_maestro.sql: las subidas por hogar están desactivadas y fallará.
// Dos cuentas de PRUEBA en hogares distintos. A necesita un producto llamado TEST FOTOS, sin foto.
// Solo borra los archivos cuyas rutas genera este script.
import { createClient } from '@supabase/supabase-js';
const e = process.env;
async function login(email, password) {
  const c = createClient(e.EXPO_PUBLIC_SUPABASE_URL, e.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } });
  const { error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return c;
}
const A = await login(e.TEST_A_EMAIL, e.TEST_A_PASSWORD), B = await login(e.TEST_B_EMAIL, e.TEST_B_PASSWORD);
let failed = 0;
const check = (name, ok) => { console.log(ok ? 'OK   ' : 'FALLA', name); if (!ok) failed++; };
const { data: product } = await A.from('products').select('id, household_id').eq('name', 'TEST FOTOS').is('image_path', null).is('archived_at', null).maybeSingle();
if (!product) throw new Error('Crea en la cuenta A un producto llamado TEST FOTOS, sin foto');
const folder = `${product.household_id}/${product.id}`;
// JPEG real de 16x16
const jpeg = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAAQABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDk6KKKZ4R//9k=', 'base64');
const huge = Buffer.concat([jpeg, Buffer.alloc(1048577)]);
const files = (c) => c.storage.from('product-images');
const generated = new Set(); // todas las rutas creadas por el script
const uploaded = new Set();  // solo las que llegaron a subirse
const path = () => { const p = `${folder}/${crypto.randomUUID()}.jpg`; generated.add(p); return p; };
const listFolder = async () => {
  const { data, error } = await files(A).list(folder, { limit: 1000 });
  if (error) throw error;
  return data.map((f) => `${folder}/${f.name}`);
};
const currentImage = async () => {
  const { data, error } = await A.from('products').select('image_path').eq('id', product.id).single();
  if (error) throw error;
  return data.image_path;
};
const upload = async (c, p, body = jpeg, contentType = 'image/jpeg') => {
  const result = await files(c).upload(p, body, { contentType });
  if (!result.error) uploaded.add(p);
  return result;
};
const exists = async (p) => (await listFolder()).includes(p);
const retire = (p) => A.rpc('retire_image', { p_path: p });
const attach = (p) => A.rpc('set_product_image', { p_product: product.id, p_path: p });
const remove = async (c, p) => (await files(c).remove([p])).data?.length ?? 0;
const before = await listFolder();
const one = path(), two = path();
try {
  check('B pertenece a otro hogar', ((await B.from('products').select('id').eq('id', product.id)).data?.length ?? -1) === 0);
  check('A sube un JPEG', !(await upload(A, one)).error);
  check('la descarga devuelve el mismo archivo', Buffer.from(await (await files(A).download(one)).data.arrayBuffer()).equals(jpeg));
  check('rechaza PNG', !!(await upload(A, path(), jpeg, 'image/png')).error);
  check('rechaza más de 1 MB', !!(await upload(A, path(), huge)).error);
  check('rechaza sobrescribir', !!(await upload(A, one)).error);
  check('B no sube en carpeta de A', !!(await upload(B, path())).error);
  check('B no descarga', !!(await files(B).download(one)).error);
  check('B no lista', ((await files(B).list(folder)).data?.length ?? 0) === 0);
  check('B no borra', (await remove(B, one)) === 0 && (await exists(one)));
  check('A asocia', !(await attach(one)).error);
  check('no se borra una foto en uso', (await remove(A, one)) === 0 && (await exists(one)));
  await upload(A, two);
  check('reemplazar devuelve la anterior', (await attach(two)).data === one);
  check('la anterior se borra', (await remove(A, one)) === 1);
  // Orden 1: primero se asocia
  const first = path();
  const ok1 = !(await upload(A, first)).error;
  check('orden 1: sube', ok1);
  if (ok1) {
    check('orden 1: asocia', !(await attach(first)).error);
    check('orden 1: retirar falla', (await retire(first)).error?.message === 'IMAGE_IN_USE');
    check('orden 1: el archivo sigue', (await remove(A, first)) === 0 && (await exists(first)));
  }

  // Orden 2: primero se retira
  const second = path();
  const ok2 = !(await upload(A, second)).error;
  check('orden 2: sube', ok2);
  if (ok2) {
    check('orden 2: retira', !(await retire(second)).error);
    check('orden 2: asociar falla', (await attach(second)).error?.message === 'IMAGE_RETIRED');
    check('orden 2: se borra', (await remove(A, second)) === 1 && !(await exists(second)));
  }

  // Simultáneas: se cuenta quién ganó en cada intento
  const count = { asociar: 0, retirar: 0, inconsistentes: 0, sinSubir: 0 };
  for (let i = 0; i < 20; i++) {
    const p = path();
    if ((await upload(A, p)).error) { count.sinSubir++; continue; }
    const jobs = i % 2 ? [() => retire(p), () => attach(p)] : [() => attach(p), () => retire(p)];
    const results = await Promise.all(jobs.map((job) => job()));
    const [set, ret] = i % 2 ? [results[1], results[0]] : results;
    const removed = await remove(A, p);
    const current = await currentImage();
    const broken = current !== null && !(await exists(current));
    if (!broken && !set.error && ret.error?.message === 'IMAGE_IN_USE' && removed === 0 && current === p) count.asociar++;
    else if (!broken && !ret.error && set.error?.message === 'IMAGE_RETIRED' && removed === 1 && current !== p) count.retirar++;
    else count.inconsistentes++;
  }
  check('simultáneas: ningún estado inconsistente', count.inconsistentes === 0 && count.sinSubir === 0);
  console.log(`     ganó asociar: ${count.asociar} | ganó retirar: ${count.retirar} | inconsistentes: ${count.inconsistentes} | sin subir: ${count.sinSubir}`);
  if (!count.asociar || !count.retirar) console.log('     Aviso: en las simultáneas NO se observaron los dos resultados.');
} finally {
  // Limpieza: exclusivamente subidas hechas por este script
  // Si se perdió la respuesta de una subida, el archivo existe y también es de la prueba
  const present = await listFolder();
  for (const p of present) if (generated.has(p)) uploaded.add(p);
  const current = await currentImage();
  if (current && uploaded.has(current)) await attach(null);
  for (const p of present.filter((f) => uploaded.has(f))) {
    await retire(p);
    await remove(A, p);
  }
  const left = (await listFolder()).filter((f) => uploaded.has(f));
  check('limpieza: no quedan archivos de la prueba', left.length === 0);
  if (left.length) console.log(left.join('\n'));
  const after = await listFolder();
  check('limpieza: los archivos previos siguen', before.every((f) => after.includes(f)));
}
process.exit(failed ? 1 : 0);
