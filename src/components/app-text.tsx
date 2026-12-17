import { Text, type TextProps, StyleSheet } from 'react-native';

import { useThemePalette } from '@/hooks/use-theme-palette';
import { theme } from '@/theme';

type AppTextProps = TextProps & {
  variant?: 'body' | 'title';
};

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  const palette = useThemePalette();
  return <Text {...props} style={[styles.base, styles[variant], { color: palette.text.primary }, style]} />;
}

const styles = StyleSheet.create({
  base: {
    fontFamily: theme.typography.fontFamily.regular,
  },
  body: {
    fontSize: theme.typography.size.body,
    lineHeight: theme.typography.lineHeight.body,
  },
  title: {
    fontFamily: theme.typography.fontFamily.semibold,
    fontSize: theme.typography.size.title,
    lineHeight: theme.typography.lineHeight.title,
    textAlign: 'center',
  },
});
