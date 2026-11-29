import { ThemeProvider } from '@react-navigation/native';
import type { PropsWithChildren } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { QueryProvider } from '@/providers/query-provider';
import { navigationTheme } from '@/theme';

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <ThemeProvider value={navigationTheme}>{children}</ThemeProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}
