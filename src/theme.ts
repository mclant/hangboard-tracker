import type { Theme as NavigationTheme } from '@react-navigation/native';

// The only source of color values, including native app and splash configuration.
export const theme = {
  palettes: {
    light: {
      mode: 'light',
      scrollIndicator: 'black',
      background: { default: '#F8FAFC', paper: '#FFFFFF' },
      homeHeader: '#CDEBF1',
      text: { primary: '#18181B', secondary: '#52525B' },
      border: '#D4D4D8',
      buttons: {
        primary: { fill: '#00677D', label: '#FFFFFF', foreground: '#00677D' },
        secondary: { fill: '#6D28D9', label: '#FFFFFF', foreground: '#6D28D9' },
        tertiary: { fill: '#A63713', label: '#FFFFFF', foreground: '#A63713' },
      },
      heatmap: { empty: '#E2E8F0', active: '#137A38', shimmer: '#F8FAFC' },
    },
    dark: {
      mode: 'dark',
      scrollIndicator: 'white',
      background: { default: '#0A0A0B', paper: '#101012' },
      homeHeader: '#123540',
      text: { primary: '#E4E4E7', secondary: '#A1A1AA' },
      border: '#2D3036',
      buttons: {
        primary: { fill: '#00D4FF', label: '#090909', foreground: '#00D4FF' },
        secondary: { fill: '#7C3AED', label: '#FFFFFF', foreground: '#A78BFA' },
        tertiary: { fill: '#FF6B35', label: '#090909', foreground: '#FF6B35' },
      },
      heatmap: { empty: '#171D24', active: '#35B85A', shimmer: '#343E4A' },
    },
  },
  // Used to prepare the bundled forearm artwork.
  artwork: { outline: '#000000', fill: '#FFFFFF' },
  typography: {
    fontFamily: {
      regular: 'BaiJamjuree-Regular',
      medium: 'BaiJamjuree-Medium',
      semibold: 'BaiJamjuree-SemiBold',
      bold: 'BaiJamjuree-Bold',
    },
    size: { body: 16, title: 28 },
    lineHeight: { body: 24, title: 40 },
  },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  radius: { sm: 8, md: 12, lg: 20 },
} as const;

export type ThemeMode = keyof typeof theme.palettes;

function createNavigationTheme(mode: ThemeMode): NavigationTheme {
  const palette = theme.palettes[mode];

  return {
    dark: mode === 'dark',
    colors: {
      primary: palette.buttons.primary.foreground,
      background: palette.background.default,
      card: palette.background.paper,
      text: palette.text.primary,
      border: palette.border,
      notification: palette.buttons.tertiary.foreground,
    },
    fonts: {
      regular: { fontFamily: theme.typography.fontFamily.regular, fontWeight: '400' },
      medium: { fontFamily: theme.typography.fontFamily.medium, fontWeight: '500' },
      bold: { fontFamily: theme.typography.fontFamily.bold, fontWeight: '700' },
      heavy: { fontFamily: theme.typography.fontFamily.bold, fontWeight: '700' },
    },
  };
}

export const navigationThemes = {
  light: createNavigationTheme('light'),
  dark: createNavigationTheme('dark'),
};
