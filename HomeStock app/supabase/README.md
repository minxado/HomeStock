# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## HomeStock: preparación y pruebas

Los comandos se ejecutan dentro de la carpeta `HomeStock app`.

### Requisitos previos

- Un proyecto de Supabase de desarrollo con acceso a su Dashboard (SQL Editor y Storage).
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

Pega cada archivo completo en el SQL Editor. Las pruebas `rls_*` insertan usuarios de prueba y terminan en `ROLLBACK`: úsalas en un proyecto de desarrollo.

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

### Antes de aplicar en el proyecto que usa la app

1. Ensaya en un segundo proyecto de pruebas: las 4 migraciones, la de roles y `tests/rls_roles.sql`.
2. Ejecuta `respaldo/exportar_datos.sql` y guarda el resultado fuera del repositorio.
3. Confirma en Settings → API que `private` no figura en los esquemas expuestos.

### Aplicar y comprobar

1. Pega `migrations/20270102000000_roles.sql` completo en el SQL Editor. Es una sola transacción.
2. Ejecuta `tests/comprobar_roles.sql`: `hogares_sin_owner` y `cerrados_con_miembros` deben ser 0.

`tests/rls_roles.sql` crea usuarios de prueba y termina en `ROLLBACK`: úsala en el proyecto de pruebas.

### Revertir

Pega `rollback/20270102000000_roles_reversion.sql`. Restaura el esquema anterior; se pierden los roles y las marcas de cierre. Solo vale antes de la migración 6.

### Pruebas locales de concurrencia

Requieren un PostgreSQL local desechable y `psql`. No necesitan Docker ni tocan Supabase.

```
node supabase/tests/local/probar_roles.mjs
```
