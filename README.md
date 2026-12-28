# HomeStock, etapa 1: base y autenticación

Requisitos: Node 22 o superior y un proyecto en Supabase.

## 1. Proyecto
    npx create-expo-app@latest homestock --template blank-typescript
    # copia el contenido de esta carpeta (incluidos los .env*.example) dentro de homestock/
    cd homestock
    npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar expo-secure-store @react-native-async-storage/async-storage react-native-get-random-values
    npm install @supabase/supabase-js aes-js
    npm install -D @types/aes-js
    node scripts/configure.mjs
    cp .env.example .env
    cp .env.admin.example .env.admin   # rellena ambos

## 2. Primera prueba: el dominio
En Supabase: Authentication > desactiva "Allow new users to sign up" y deja activo el proveedor Email.

    node --env-file=.env.admin scripts/check-domain.mjs

**Si falla, detente aquí** y no sigas: hay que decidir el dominio alternativo.

## 3. Base de datos y función
    npx supabase init
    npx supabase login
    npx supabase link --project-ref TU_REF
    npx supabase db push
    npx supabase secrets set FAMILY_SETUP_CODE=UN-CODIGO-ALEATORIO-LARGO   # 12+ letras o números
    npx supabase functions deploy register --no-verify-jwt

## 4. Pruebas automáticas
    node --env-file=.env.admin scripts/test-auth.mjs

## 5. Teléfonos (marca Android y iPhone)
`npx expo start` y abre con Expo Go (debe admitir la versión del SDK del proyecto; si no,
crea el proyecto con la versión anterior: `--template blank-typescript@sdk-57`).

| Prueba | Android | iPhone |
| --- | --- | --- |
| Crear la primera cuenta con el código familiar | | |
| El código familiar ya no crea una segunda cuenta | | |
| Cerrar sesión y volver a entrar | | |
| Cerrar la app a la fuerza y abrir: sigue la sesión | | |
| Reiniciar el teléfono: sigue la sesión | | |
| Sin señal, tras más de una hora: sigue la sesión | | |
| Revocar (supabase/admin/revocar.sql) y reabrir: sin acceso | | |

En el segundo teléfono entra con la misma cuenta: en esta etapa basta para validar ambas plataformas.

**Sin señal y tras reiniciar** pruébalo con una app instalada, no con Expo Go:
Android: `npx eas-cli build -p android --profile preview` (genera un APK).
iPhone: cuenta Apple Developer (de pago) con EAS, o un Mac con Xcode (`npx expo run:ios --device --configuration Release`).
Para EAS, define antes las dos variables EXPO_PUBLIC_ en el entorno "preview" del proyecto.

## 6. Clave secreta
    npx expo export --output-dir /tmp/hs-export
    grep -r "sb_secret_" app src /tmp/hs-export     # no debe mostrar nada

El almacenamiento cifrado no se puede inspeccionar con Expo Go de forma sencilla: verifícalo en
una compilación de depuración leyendo la clave `homestock-auth` de AsyncStorage (debe ser hexadecimal).
