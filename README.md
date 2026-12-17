# Hangboard Tracker

An Expo Router + TypeScript app for iOS and Android, using TanStack Query and
Supabase. It uses Bai Jamjuree and protects the home screen with email and password
authentication.

## Local setup

```sh
nvm use
npm install
```

Use Node 22.13 or later (the repository pins an installed Node 22 LTS version).

## Install on your phone

This project uses a custom development build with `expo-dev-client`.

For iPhone, enable Developer Mode, connect and trust your Mac, then run:

```sh
npm run ios
```

Xcode and a signing team are required. If signing needs configuration, run
`npm run prebuild -- --platform ios`, open `ios/HangboardTracker.xcworkspace` in
Xcode, select your team under Signing & Capabilities, and build to your phone.

For Android, install Android Studio/the Android SDK, enable USB debugging, connect
your phone, then run:

```sh
npm run android
```

After installing the development build, start the JavaScript server with:

```sh
npm start
```

The phone must be able to reach the Mac's dev server, usually on the same Wi-Fi.
Rebuild the native app after adding native dependencies or changing native config.
Native `ios/` and `android/` projects are generated locally and are gitignored.
The initial app identifier is `com.hangboardtracker.app`; edit `app.config.ts` if
you want another identifier before your first device build.

To install a release build that starts without the dev server:

```sh
npm run ios:release
# Or, on Android:
npm run android:release
```

Release builds also let you check the final native splash; development builds can
show development-client launch UI in addition to the configured splash.
`eas.json` includes optional development, preview, and production profiles for
later use. No EAS project or cloud build has been created.

## Supabase authentication

Copy `.env.example` to `.env.local` and fill in:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Use the project's client-safe publishable key (a legacy `anon` key also works in
that field). Never use a secret/service-role key in the app. Restart Metro after
changing environment variables. With no keys, the app opens on the login screen
and authentication is unavailable until the keys are configured.

Enable the Email provider in your Supabase project's authentication settings.
If Confirm email is enabled, users follow the link in their inbox and then return
to the app to log in. Set the project Site URL to a page users can reach after
confirming. To deliver confirmation emails to addresses outside your Supabase
project team, configure [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).

`src/lib/supabase.ts` lazily creates the client and stores native auth sessions
with SecureStore. `src/providers/query-provider.tsx` handles React Native network
connectivity, focus refetching, and foreground auth refresh. Define feature
queries with `src/lib/supabase-query.ts` and use TanStack Query mutations for writes.
Pass the query's `signal` to Supabase's `.abortSignal(signal)` and throw Supabase
errors so TanStack Query can handle failures. Replace `src/types/database.ts` with
generated types once the real schema is available.

## Theme and assets

All colors and typography are defined in `src/theme.ts`. Native splash background
and navigation also read that theme. `AppText` supplies the app's default font and
text styling. ESLint rejects literal hex, RGB/HSL, and common named colors outside
the theme file.

The splash is a generated text image, not a logo. After changing its colors or font:

```sh
npm run assets:splash
npm run prebuild
```

Then rebuild the app. App icon/logo artwork is intentionally left for later.

## Verification

```sh
npm run check
npx expo install --check
npx expo-doctor
```

Reference: [TanStack Query for React Native](https://tanstack.com/query/latest/docs/framework/react/react-native),
[React Native components](https://reactnative.dev/docs/components-and-apis),
[Expo development builds](https://docs.expo.dev/develop/development-builds/introduction/).
