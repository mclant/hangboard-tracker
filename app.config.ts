import 'tsx/cjs';

import type { ExpoConfig } from 'expo/config';

import { theme } from './src/theme';

const fontFiles = [
  './node_modules/@expo-google-fonts/bai-jamjuree/400Regular/BaiJamjuree_400Regular.ttf',
  './node_modules/@expo-google-fonts/bai-jamjuree/500Medium/BaiJamjuree_500Medium.ttf',
  './node_modules/@expo-google-fonts/bai-jamjuree/600SemiBold/BaiJamjuree_600SemiBold.ttf',
  './node_modules/@expo-google-fonts/bai-jamjuree/700Bold/BaiJamjuree_700Bold.ttf',
];

const config: ExpoConfig = {
  name: 'Hangboard Tracker',
  slug: 'hangboard-tracker',
  version: '1.0.0',
  scheme: 'hangboard-tracker',
  orientation: 'portrait',
  userInterfaceStyle: theme.palette.mode,
  backgroundColor: theme.palette.background.default,
  ios: {
    bundleIdentifier: 'com.hangboardtracker.app',
    supportsTablet: true,
  },
  android: {
    package: 'com.hangboardtracker.app',
    adaptiveIcon: { backgroundColor: theme.palette.background.default },
  },
  web: { bundler: 'metro', output: 'static', name: 'Hangboard Tracker' },
  plugins: [
    'expo-router',
    ['expo-dev-client', { launchMode: 'most-recent' }],
    [
      'expo-font',
      {
        ios: { fonts: fontFiles },
        android: {
          fonts: Object.values(theme.typography.fontFamily).map((fontFamily, index) => ({
            fontFamily,
            fontDefinitions: [{ path: fontFiles[index], weight: 400 }],
          })),
        },
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: theme.palette.background.default,
        image: './assets/images/splash.png',
        imageWidth: 280,
        resizeMode: 'contain',
        // Keep the entire title inside Android's system splash icon mask.
        android: { imageWidth: 200 },
      },
    ],
    ['expo-secure-store', { configureAndroidBackup: true }],
  ],
  experiments: { typedRoutes: true },
};

export default config;
