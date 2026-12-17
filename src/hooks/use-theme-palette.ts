import { useColorScheme } from 'react-native';

import { theme } from '@/theme';

export function useThemePalette() {
  return theme.palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
