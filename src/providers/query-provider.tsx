import NetInfo from '@react-native-community/netinfo';
import { focusManager, onlineManager, QueryClientProvider } from '@tanstack/react-query';
import { type PropsWithChildren, useEffect, useState } from 'react';
import { AppState, Platform, type AppStateStatus } from 'react-native';

import { isSupabaseConfigured } from '@/config/env';
import { createQueryClient } from '@/lib/query-client';
import { getSupabase } from '@/lib/supabase';

export function QueryProvider({ children }: PropsWithChildren) {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    onlineManager.setEventListener((setOnline) =>
      NetInfo.addEventListener((state) => {
        setOnline(state.isConnected !== false && state.isInternetReachable !== false);
      }),
    );

    const supabase = isSupabaseConfigured ? getSupabase() : undefined;
    function onAppStateChange(state: AppStateStatus) {
      focusManager.setFocused(state === 'active');
      if (state === 'active') supabase?.auth.startAutoRefresh();
      else supabase?.auth.stopAutoRefresh();
    }

    // Apply current focus immediately, then keep it synchronized on resume.
    const initialState = AppState.currentState;
    if (initialState === 'active' || initialState === 'inactive' || initialState === 'background') {
      onAppStateChange(initialState);
    }
    const subscription = AppState.addEventListener('change', onAppStateChange);

    return () => {
      subscription.remove();
      onlineManager.setEventListener(() => undefined);
      focusManager.setFocused(undefined);
      supabase?.auth.stopAutoRefresh();
    };
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
