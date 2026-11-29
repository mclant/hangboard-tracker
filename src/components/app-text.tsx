import { Text, type TextProps, StyleSheet } from 'react-native';

import { theme } from '@/theme';

type AppTextProps = TextProps & {
  variant?: 'body' | 'title';
};

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  return <Text {...props} style={[styles.base, styles[variant], style]} />;
}

const styles = StyleSheet.create({
  base: {
    color: theme.palette.text.primary,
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
