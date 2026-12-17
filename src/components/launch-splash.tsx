import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

export function LaunchSplash({ appReady }: { appReady: boolean }) {
  useEffect(() => {
    if (appReady) SplashScreen.hide();
  }, [appReady]);

  return null;
}
