import type { Theme as NavigationTheme } from '@react-navigation/native';

// The only source of color values, including native app and splash configuration.
export const theme = {
  palette: {
    mode: 'dark',
    primary: { main: '#090909' },
    secondary: {
      main: '#101012',
      light: '#17181b',
      border: '#2d3036',
    },
    accent1: { main: '#00D4FF' },
    accent2: { main: '#7C3AED' },
    accent3: { main: '#FF6B35' },
    textCustom: { primary: '#E4E4E7' },
    background: { default: '#0A0A0B', paper: '#101012' },
    text: { primary: '#E4E4E7', secondary: '#A1A1AA' },
    transparent: 'transparent',
  },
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

export const navigationTheme: NavigationTheme = {
  dark: true,
  colors: {
    primary: theme.palette.accent1.main,
    background: theme.palette.background.default,
    card: theme.palette.background.paper,
    text: theme.palette.text.primary,
    border: theme.palette.secondary.border,
    notification: theme.palette.accent3.main,
  },
  fonts: {
    regular: { fontFamily: theme.typography.fontFamily.regular, fontWeight: '400' },
    medium: { fontFamily: theme.typography.fontFamily.medium, fontWeight: '500' },
    bold: { fontFamily: theme.typography.fontFamily.bold, fontWeight: '700' },
    heavy: { fontFamily: theme.typography.fontFamily.bold, fontWeight: '700' },
  },
};
