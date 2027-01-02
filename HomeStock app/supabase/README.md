# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## HomeStock: preparación y pruebas

Los comandos se ejecutan dentro de la carpeta `HomeStock app`.

### Requisitos previos

- El proyecto `homestock-dev`, con acceso a su Dashboard (SQL Editor y Storage). **Contiene datos reales y no hay un proyecto de pruebas aparte.**
- Node.js y las dependencias instaladas (`npm ci`).
- El archivo `.env` creado a partir de `.env.example`, con la URL y la clave publicable. Nunca la clave secreta ni `service_role`.
- La carpeta `design-references` del repositorio, de donde salen las fotografías.

### 1. Migraciones

Se aplican una sola vez y en este orden, cada archivo completo. Antes de ejecutar ninguno, comprueba cuáles están ya aplicados en tu proyecto.

1. `20261228000000_cuentas_hogares.sql`: perfiles, hogares, miembros e invitaciones.
2. `20261229000000_catalogo.sql`: categorías, listas, productos y movimientos.
3. `20261230000000_fotos.sql`: bucket privado `product-images`.
4. `20261231000000_catalogo_maestro.sql`: catálogo maestro y bucket público `catalog-images`.

La migración 4 se detiene si el bucket `catalog-images` ya existe. Además, desactiva las subidas de fotografías por hogar.

### 2. Fotografías del catálogo (requiere la migración 4)

1. Ejecuta `node scripts/preparar-fotos.mjs`. No se conecta a Supabase: copia las imágenes a una carpeta temporal y muestra su ruta.
2. En el Dashboard, sube esos archivos a la raíz del bucket `catalog-images`, sin cambiarles el nombre.
3. Ejecuta `tests/comprobar_fotos_catalogo.sql` en el SQL Editor. El resultado correcto es 0 filas.

### 3. Pruebas SQL

Pega cada archivo completo en el SQL Editor. Las pruebas `rls_*` insertan usuarios de prueba y terminan en `ROLLBACK`. Ejecuta siempre el archivo completo, nunca una selección: el editor ejecuta solo lo seleccionado y podría saltarse el `ROLLBACK`.

| Archivo | Requiere | Cuándo ejecutarlo |
| --- | --- | --- |
| `rls_hogares.sql`, `rls_hogares_2.sql` | Migración 1 | En cualquier momento posterior |
| `rls_catalogo.sql` | Migraciones 1 y 2 | En cualquier momento posterior |
| `rls_fotos.sql` | Migraciones 1 a 3 | Solo antes de la 4; después falla |
| `rls_catalogo_maestro.sql` | Migraciones 1 a 4 | Después de la 4 |
| `comprobar_fotos_catalogo.sql` | Migración 4 | Después de subir las fotografías |

`scripts/test-fotos.mjs` está obsoleto desde la migración 4.

## Pendiente para la etapa de fortalecimiento

Edición simultánea: al guardar un producto se envían todos los campos del formulario, así que puede sobrescribir el mínimo de inventario que otro miembro haya cambiado mientras tanto.

## Etapa 1: roles (`20270102000000_roles.sql`)

Añade `owner` y `member` y garantiza que todo hogar con miembros tenga un OWNER. **Todavía no restringe acciones:** un MEMBER sigue pudiendo invitar y administrar categorías y listas hasta las migraciones 6 y 7.

### Trabajamos directamente sobre `homestock-dev`

No hay un segundo proyecto: cualquier error afecta a datos reales. Por eso:

- Nada se aplica sin un respaldo verificado del mismo día y un ensayo sin errores.
- Se aplica cuando nadie esté usando la app (cierra la app en todos los teléfonos).
- Cada archivo SQL se pega y ejecuta **completo**, nunca una selección.
- Antes de ejecutar, comprueba en la barra del Dashboard que el proyecto es `homestock-dev`.
- Ante un error inesperado, no repitas ni corrijas a mano: copia el mensaje y revisa el estado primero.
- No hay cambios de esquema desde el Table Editor mientras duren las etapas de roles.

El ensayo no sustituye a un proyecto de pruebas: no cubre la concurrencia ni el borrado de cuentas desde el Dashboard, que solo se han probado en local.

### 1. Respaldo

1. Ejecuta `respaldo/exportar_datos.sql` y guarda la celda `respaldo` completa en un archivo fuera del repositorio.
2. Ejecuta `node supabase/respaldo/respaldo.mjs <ese archivo>`. Comprueba los conteos, descarga las imágenes de `catalog-images` y genera `restaurar.sql` en `HomeStock-respaldos`, en tu carpeta de usuario.
3. No debe terminar en `ERROR` ni mostrar avisos sin resolver.
4. Guarda una copia de esa carpeta en otro disco o en un almacenamiento privado. Contiene correos y datos del hogar.

| Contenido | Respaldado | Cómo se recupera |
| --- | --- | --- |
| Perfiles, hogares, miembros, categorías, listas, productos, movimientos | Sí | `restaurar.sql` |
| Catálogo maestro (categorías y productos) y `retired_images` | Sí | `restaurar.sql` |
| Imágenes de `catalog-images` | Sí, con suma SHA-256 | Subirlas de nuevo desde el Dashboard |
| Archivos de `product-images` | Solo su lista; el script avisa si hay | Descarga y subida manual |
| Invitaciones | Sin el código; no se restauran | Crear otras |
| Cuentas | Solo id, correo y usuario | **No son recuperables con este respaldo** |
| Esquema, políticas y funciones | En el repositorio | Migraciones |
| Configuración de Auth y plantillas de correo | No | Anótalas a mano |

Las migraciones de roles no modifican cuentas ni Storage. Si tu plan incluye copias en Database → Backups, comprueba que haya una reciente; no dependas solo de ella.

`restaurar.sql` repone las filas borradas o cambiadas. No borra lo creado después del respaldo y necesita que las cuentas existan. Con la migración de roles aplicada, **reviértela antes** de restaurar.

### 2. Comprobar que el editor deshace transacciones

Ejecuta `begin; create table public.canario_ensayo (id int); rollback;` y después `select to_regclass('public.canario_ensayo');`. Debe devolver `NULL`. Si no, detente.

### 3. Ensayo sobre datos reales, sin dejar cambios

1. Ejecuta `node supabase/tests/preparar_ensayo.mjs`. No se conecta a nada: muestra la ruta de un archivo SQL.
2. Pega ese archivo completo en el SQL Editor. Aplica la migración, la prueba, la revierte y termina en `ROLLBACK`.
3. El resultado correcto es que no haya ningún error. Después, esta consulta debe dar `0` y `0`:

```sql
select (select count(*) from information_schema.columns where table_schema = 'public' and column_name in ('role', 'closed_at')) as columnas,
       (select count(*) from auth.users where email like '%@roles.test') as usuarios_de_prueba;
```

Si hubo un error, no se guarda nada; no sigas con la aplicación.

### 4. Aplicar y comprobar

1. Confirma en Settings → API que `private` no figura en los esquemas expuestos.
2. Pega `migrations/20270102000000_roles.sql` completo. Es una sola transacción.
3. Ejecuta `tests/comprobar_roles.sql`: `hogares_sin_owner` y `cerrados_con_miembros` deben ser 0, y `owners` más `members` debe igualar los miembros del respaldo.
4. Abre la app en los teléfonos y comprueba que ves tu hogar, productos, listas e imágenes.

### Revertir

Pega `rollback/20270102000000_roles_reversion.sql`. Restaura el esquema anterior; se pierden los roles y las marcas de cierre. Solo vale antes de la migración 6. Revertir no restaura datos: para eso está `restaurar.sql`.

### Pruebas locales

Requieren un PostgreSQL local desechable y `psql`. No necesitan Docker ni tocan Supabase.

```
node supabase/tests/local/probar_roles.mjs
node supabase/tests/local/probar_respaldo.mjs
```
