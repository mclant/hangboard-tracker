import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, type PropsWithChildren, type ReactNode, useContext, useEffect } from 'react';
import { ActivityIndicator } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { AuthScreenLayout } from '@/components/auth-screen-layout';
import { isSupabaseConfigured } from '@/config/env';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { getCurrentUser } from '@/lib/auth';
import { getSupabase } from '@/lib/supabase';

const currentUserKey = ['auth', 'user'] as const;
const CurrentUserIdContext = createContext<string | null>(null);

export function useCurrentUserId() {
  return useContext(CurrentUserIdContext);
}

export function AuthProvider({ children, signedOut }: PropsWithChildren<{ signedOut: ReactNode }>) {
  const palette = useThemePalette();
  const queryClient = useQueryClient();
  const user = useQuery({
    queryKey: currentUserKey,
    queryFn: getCurrentUser,
    enabled: isSupabaseConfigured,
    networkMode: 'always',
    retry: false,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        // Discard any result from a lookup started before sign-out.
        void queryClient.cancelQueries({ queryKey: currentUserKey });
        queryClient.setQueryData(currentUserKey, null);
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        // Supabase auth callbacks must return before another auth call can finish.
        void queryClient.invalidateQueries({ queryKey: currentUserKey });
      }
    });

    return () => subscription.unsubscribe();
  }, [queryClient]);

  if (!isSupabaseConfigured) return signedOut;
  if (user.data) {
    return <CurrentUserIdContext.Provider value={user.data.id}>{children}</CurrentUserIdContext.Provider>;
  }

  if (user.isPending || (user.isError && user.isFetching)) {
    return (
      <AuthScreenLayout>
        <ActivityIndicator color={palette.buttons.primary.foreground} />
        <AppText accessibilityLiveRegion="polite">Checking your session…</AppText>
      </AuthScreenLayout>
    );
  }

  if (user.isError) {
    return (
      <AuthScreenLayout>
        <AppText variant="title" accessibilityRole="header">Couldn’t check your session</AppText>
        <AppText>Check your connection and try again.</AppText>
        <AppButton onPress={() => void user.refetch()}>Try again</AppButton>
      </AuthScreenLayout>
    );
  }

  return signedOut;
}
