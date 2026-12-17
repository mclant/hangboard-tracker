import { ThemeProvider } from '@react-navigation/native';
import type { PropsWithChildren } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { QueryProvider } from '@/providers/query-provider';
import { navigationThemes, type ThemeMode } from '@/theme';

export function AppProviders({ children, mode }: PropsWithChildren<{ mode: ThemeMode }>) {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <ThemeProvider value={navigationThemes[mode]}>{children}</ThemeProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
