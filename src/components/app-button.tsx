import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { AppText } from '@/components/app-text';
import { useThemePalette } from '@/hooks/use-theme-palette';
import { theme } from '@/theme';

type AppButtonProps = Omit<PressableProps, 'children'> & {
  children: string;
  variant?: 'primary' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'tertiary';
  icon?: ComponentProps<typeof Ionicons>['name'];
};

export function AppButton({ children, variant = 'primary', color = 'primary', icon, style, disabled, ...props }: AppButtonProps) {
  const palette = useThemePalette();
  const selectedColor = palette.buttons[color];
  const contentColor = variant === 'primary' ? selectedColor.label : selectedColor.foreground;

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      disabled={disabled}
      style={(state) => [
        styles.button,
        variant === 'primary' && { backgroundColor: selectedColor.fill },
        variant === 'outlined' && { borderColor: selectedColor.foreground, borderWidth: 1 },
        state.pressed && styles.pressed,
        disabled && styles.disabled,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {icon && <Ionicons name={icon} size={20} color={contentColor} accessibilityElementsHidden importantForAccessibility="no" />}
      <AppText style={[styles.label, { color: contentColor }]}>
        {children}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  label: { fontFamily: theme.typography.fontFamily.semibold, textAlign: 'center' },
  pressed: { opacity: 0.9 },
  disabled: { opacity: 0.5 },
});
