import { useMemo } from 'react';

import { useAppSelector } from '../app/hooks';
import { ColorPalette, darkColors, lightColors } from './colors';
import { ThemeMode } from './themeStorage';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ColorPalette;
}

export function useAppTheme(): AppTheme {
  const mode = useAppSelector((state) => state.theme.mode);

  return useMemo(
    () => ({
      mode,
      isDark: mode === 'dark',
      colors: mode === 'dark' ? darkColors : lightColors,
    }),
    [mode]
  );
}
