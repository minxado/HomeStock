// Ejecutar una vez, dentro del proyecto recién creado
import { readFileSync as r, writeFileSync as w, rmSync, appendFileSync } from 'node:fs';
const edit = (f, fn) => { const j = JSON.parse(r(f, 'utf8')); fn(j); w(f, JSON.stringify(j, null, 2)); };
edit('package.json', p => { p.main = 'expo-router/entry'; });
edit('app.json', ({ expo }) => {
  expo.name = 'HomeStock'; expo.scheme = 'homestock';
  expo.ios = { ...expo.ios, bundleIdentifier: 'com.familia.homestock' };
  expo.android = { ...expo.android, package: 'com.familia.homestock' };
  expo.plugins = [...new Set([...(expo.plugins ?? []), 'expo-router', 'expo-secure-store'])];
});
for (const f of ['App.tsx', 'index.ts']) rmSync(f, { force: true });
appendFileSync('.gitignore', '\n.env\n.env.*\n!.env*.example\n');
