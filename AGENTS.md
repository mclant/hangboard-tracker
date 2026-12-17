# Hangboard Tracker

- Expo Router, React Native, and strict TypeScript. Route files live in `src/app`;
  shared components, providers, and data helpers live outside that folder.
- `src/theme.ts` is the only source of color values. Reference it in components,
  navigation, app configuration, and generated assets. Never hardcode colors in
  other files. Use the themed `AppText` component and Bai Jamjuree typography.
- Use native React Native components and account for safe area insets and font
  scaling. Keep the home screen limited to “Hangboard Tracker” until asked to add UI.
- Use `gap` on parent containers wherever possible to space their children. Avoid
  margins and padding for spacing between siblings. Use padding for container
  edges, such as safe area insets and internal control spacing.
- Use TanStack Query for database reads and mutations, with Supabase as the client.
  Do not invent database tables. Replace the database type scaffold once the schema
  is supplied. Keep the app launchable without Supabase environment variables.
- The user installs a custom build on their phone. Use `expo-dev-client`, not
  Expo Go. Native changes require rebuilding. Native folders are generated.
- After theme or splash changes, run `npm run assets:splash` before rebuilding.
- Run `npm run check` and Expo dependency checks for scaffold changes.
