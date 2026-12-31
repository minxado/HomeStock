# HomeStock

UI/UX proposal for the user's existing Expo + Supabase app, built in `expo/` so it can be moved there.

- `expo/features/homestock/domain`: types and rules in plain TypeScript, no React. Why: rules move and test without the interface.
- `expo/features/homestock/data/repository.ts` is the only contract screens know; `data/index.ts` picks the implementation. Why: the real Supabase services can replace the sample one without touching screens.
- Sample data stays in `expo/features/homestock/data/sample`, saved on the device only. Why: mocks must never be mixed with, or passed off as, real operations. Use `SampleNotice` wherever something is not real.
- `expo/components/homestock` is the design system and holds pictures and icons per product or category (`visuals.ts`). Why: presentation choices must not become data fields.
- Screens in `expo/app` are grouped by access: `(auth)`, `(sin-hogar)`, `(hogar)`. Why: each group's layout guards who can enter.
- Navigation entries live once in `expo/lib/tabs.ts`, shared by phone tabs, web bottom bar and desktop side navigation.
- Web accessibility states use `aria-*` props, not `accessibilityState`. Why: react-native-web drops the latter.
- Color tokens live in `expo/global.css` and are mirrored in `expo/lib/theme.ts`. Change both.
