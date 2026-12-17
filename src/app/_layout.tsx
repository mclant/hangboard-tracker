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
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { View } from 'react-native';

import { LaunchSplash } from '@/components/launch-splash';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { AppProviders } from '@/providers/app-providers';
import { AuthProvider } from '@/providers/auth-provider';
import { theme } from '@/theme';

void SplashScreen.preventAutoHideAsync();

function RootNavigator({ authenticated }: { authenticated: boolean }) {
  const { background } = useThemePalette();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: background.default },
      }}
    >
      <Stack.Protected guard={authenticated} redirectTo="/login">
        <Stack.Screen name="index" options={{ title: 'Hangboard Tracker' }} />
      </Stack.Protected>
      <Stack.Protected guard={!authenticated} redirectTo="/">
        <Stack.Screen name="login" options={{ title: 'Log in' }} />
        <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const { mode, background } = useThemePalette();
  // Native builds embed these fonts; the aliases also support the web preview.
  const [fontsLoaded, fontError] = useFonts({
    [theme.typography.fontFamily.regular]: BaiJamjuree_400Regular,
    [theme.typography.fontFamily.medium]: BaiJamjuree_500Medium,
    [theme.typography.fontFamily.semibold]: BaiJamjuree_600SemiBold,
    [theme.typography.fontFamily.bold]: BaiJamjuree_700Bold,
  });
  const appReady = fontsLoaded || !!fontError;

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(appReady ? background.default : theme.artwork.outline);
  }, [appReady, background.default]);

  useEffect(() => {
    if (fontError) console.error('Unable to load Bai Jamjuree:', fontError);
  }, [fontError]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.artwork.outline }}>
      {appReady && (
        <AppProviders mode={mode}>
          <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
          <AuthProvider signedOut={<RootNavigator authenticated={false} />}>
            <RootNavigator authenticated />
          </AuthProvider>
        </AppProviders>
      )}
      <LaunchSplash appReady={appReady} />
    </View>
  );
}
