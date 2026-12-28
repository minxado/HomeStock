# HomeStock

Inventario y listas de compras del hogar. Expo (Android y web) y Supabase.

## Desarrollo en Windows (PowerShell)

    npm.cmd install
    npm.cmd run typecheck
    npx.cmd expo start          # Android con Expo Go
    npm.cmd run web             # navegador
    npx.cmd expo export --platform web   # genera dist/

Las rutas viven en `src/app/`; el resto del código, en `src/`.

## Variables de entorno

Copia `.env.example` a `.env` y completa la URL y la clave **publicable**.
Todo lo que empieza por `EXPO_PUBLIC_` queda visible en la app: nunca pongas ahí una clave secreta.
