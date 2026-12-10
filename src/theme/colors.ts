export const colors = {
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
  success: '#168C85',
  overlayDark: 'rgba(15, 34, 46, 0.56)',
} as const;

export type ColorPalette = typeof colors;
