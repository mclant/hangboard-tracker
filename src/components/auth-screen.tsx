import { useMutation } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { AppButton } from '@/components/app-button';
import { AppText } from '@/components/app-text';
import { AuthScreenLayout } from '@/components/auth-screen-layout';
import { isSupabaseConfigured } from '@/config/env';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { getSupabase } from '@/lib/supabase';
import { theme } from '@/theme';

export function AuthScreen({ mode }: { mode: 'login' | 'sign-up' }) {
  const palette = useThemePalette();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const emailInput = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordInput = useRef<ComponentRef<typeof TextInput>>(null);
  const signingUp = mode === 'sign-up';
  const trimmedDisplayName = displayName.trim();
  const title = signingUp ? 'Create account' : 'Log in';
  const auth = useMutation({
    gcTime: 0,
    networkMode: 'always',
    mutationFn: async ({ email, password, displayName }: {
      email: string;
      password: string;
      displayName: string;
    }) => {
      const { auth } = getSupabase();
      const { data, error } = signingUp
        ? await auth.signUp({ email, password, options: { data: { display_name: displayName } } })
        : await auth.signInWithPassword({ email, password });

      if (error) throw error;
      return signingUp && !data.session;
    },
    onSuccess: () => setPassword(''),
  });

  const canSubmit =
    isSupabaseConfigured &&
    !auth.isPending &&
    Boolean(email.trim() && password && (!signingUp || trimmedDisplayName));
  const inputStyle = [
    styles.input,
    {
      backgroundColor: palette.background.paper,
      borderColor: palette.border,
      color: palette.text.primary,
    },
  ];

  function submit() {
    if (!canSubmit) return;
    Keyboard.dismiss();
    auth.mutate({ email: email.trim(), password, displayName: trimmedDisplayName });
  }

  if (auth.data) {
    return (
      <AuthScreenLayout>
        <AppText variant="title" accessibilityRole="header">Check your email</AppText>
        <AppText accessibilityLiveRegion="polite">
          Open the confirmation link sent to {email.trim()}, then return here to log in.
        </AppText>
        <Link href="/login" replace asChild>
          <AppButton>Log in</AppButton>
        </Link>
      </AuthScreenLayout>
    );
  }

  return (
    <AuthScreenLayout>
      <AppText variant="title" accessibilityRole="header">{title}</AppText>
      {!isSupabaseConfigured && (
        <AppText>Connect a Supabase project to log in or create an account.</AppText>
      )}
      {signingUp && (
        <View style={styles.field}>
          <AppText>Display name</AppText>
          <TextInput
            accessibilityLabel="Display name"
            autoCapitalize="words"
            autoComplete="nickname"
            editable={!auth.isPending}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailInput.current?.focus()}
            onChangeText={setDisplayName}
            style={inputStyle}
            value={displayName}
          />
        </View>
      )}
      <View style={styles.field}>
        <AppText>Email</AppText>
        <TextInput
          ref={emailInput}
          accessibilityLabel="Email"
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          editable={!auth.isPending}
          keyboardType="email-address"
          returnKeyType="next"
          onSubmitEditing={() => passwordInput.current?.focus()}
          onChangeText={setEmail}
          style={inputStyle}
          value={email}
        />
      </View>
      <View style={styles.field}>
        <AppText>Password</AppText>
        <TextInput
          ref={passwordInput}
          accessibilityLabel="Password"
          autoCapitalize="none"
          autoComplete={signingUp ? 'new-password' : 'current-password'}
          autoCorrect={false}
          editable={!auth.isPending}
          secureTextEntry
          returnKeyType="go"
          onSubmitEditing={submit}
          onChangeText={setPassword}
          style={inputStyle}
          value={password}
        />
      </View>
      {auth.error && (
        <AppText
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={{ color: palette.buttons.tertiary.foreground }}
        >
          {auth.error.message}
        </AppText>
      )}
      <AppButton accessibilityState={{ busy: auth.isPending }} disabled={!canSubmit} onPress={submit}>
        {auth.isPending ? (signingUp ? 'Creating account…' : 'Logging in…') : title}
      </AppButton>
      {!auth.isPending && (
        <Link href={signingUp ? '/login' : '/sign-up'} replace asChild>
          <AppButton variant="text">{signingUp ? 'Back to log in' : 'Create an account'}</AppButton>
        </Link>
      )}
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  field: { gap: theme.spacing.xs },
  input: {
    minHeight: 48,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    fontFamily: theme.typography.fontFamily.regular,
    fontSize: theme.typography.size.body,
  },
});
