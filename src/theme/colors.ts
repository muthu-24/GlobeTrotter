export const lightColors = {
  // Brand & accents
  primary: '#155675',
  primaryPressed: '#10435C',
  secondary: '#168C85',

  // Surfaces & backgrounds
  background: '#F7F8F5',
  surface: '#FFFFFF',
  mist: '#EBF4F7',
  mint: '#E8F7F0',
  rose: '#FEF1F2',

  // Text
  ink: '#142A38',
  muted: '#5F717D',
  placeholder: '#8A9AA6',
  white: '#FFFFFF',

  // Borders & dividers
  border: '#DCE3E8',
  borderFocused: '#155675',
  borderError: '#C93B3B',

  // Semantic feedback
  error: '#C93B3B',
  errorBorder: '#F5C2C7',
  success: '#168C85',
  successBorder: '#BCE7D4',
  infoBorder: '#CFE3EC',
  overlayDark: 'rgba(15, 34, 46, 0.56)',
} as const;

export type ColorPalette = {
  [K in keyof typeof lightColors]: string;
};

export const darkColors: ColorPalette = {
  // Brand & accents
  primary: '#3A98C2',
  primaryPressed: '#2C7FA5',
  secondary: '#26B3A9',

  // Surfaces & backgrounds
  background: '#0D171E',
  surface: '#14222C',
  mist: '#1A303E',
  mint: '#153633',
  rose: '#3A1D24',

  // Text
  ink: '#EEF4F7',
  muted: '#9AB0BE',
  placeholder: '#6E8391',
  white: '#FFFFFF',

  // Borders & dividers
  border: '#253947',
  borderFocused: '#3A98C2',
  borderError: '#E06464',

  // Semantic feedback
  error: '#E06464',
  errorBorder: '#6D323A',
  success: '#26B3A9',
  successBorder: '#245852',
  infoBorder: '#244A5E',
  overlayDark: 'rgba(6, 13, 18, 0.68)',
};

export const colors: ColorPalette = lightColors;
