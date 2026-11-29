import {
  BaiJamjuree_400Regular,
  BaiJamjuree_500Medium,
  BaiJamjuree_600SemiBold,
  BaiJamjuree_700Bold,
} from '@expo-google-fonts/bai-jamjuree';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { AppProviders } from '@/providers/app-providers';
import { theme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Native builds embed these fonts; the aliases also support the web preview.
  const [fontsLoaded, fontError] = useFonts({
    [theme.typography.fontFamily.regular]: BaiJamjuree_400Regular,
    [theme.typography.fontFamily.medium]: BaiJamjuree_500Medium,
    [theme.typography.fontFamily.semibold]: BaiJamjuree_600SemiBold,
    [theme.typography.fontFamily.bold]: BaiJamjuree_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hide();
    }
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    if (fontError) console.error('Unable to load Bai Jamjuree:', fontError);
  }, [fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <AppProviders>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.palette.background.default },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Hangboard Tracker' }} />
      </Stack>
    </AppProviders>
  );
}
