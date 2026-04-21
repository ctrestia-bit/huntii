export const colors = {
  // Primaires HUNTII
  primary: '#E8637A',
  primaryLight: '#F4A0B0',
  primaryDark: '#C94060',
  primaryGhost: '#FDE8EC',

  // Nuances rose / nude
  blush: '#F9D5DC',
  nude: '#F5E6E8',
  peach: '#FADADD',
  rose: '#F2A0B0',

  // Dégradés (à utiliser avec LinearGradient)
  gradientStart: '#F9D5DC',
  gradientEnd: '#FFFFFF',
  gradientPink: ['#E8637A', '#F4A0B0'] as string[],
  gradientSoft: ['#FDE8EC', '#FFF5F7', '#FFFFFF'] as string[],

  // Neutres
  white: '#FFFFFF',
  offWhite: '#FFF8F9',
  background: '#FEFAFB',
  surface: '#FFFFFF',

  // Texte
  textPrimary: '#2D1B1F',
  textSecondary: '#8A6B70',
  textMuted: '#C4A5AB',
  textOnPrimary: '#FFFFFF',

  // Bordures
  border: '#F0DEE1',
  borderLight: '#FAF0F2',

  // États
  success: '#7BC47F',
  error: '#E8637A',
  warning: '#F5B942',

  // Overlay
  overlay: 'rgba(45, 27, 31, 0.4)',
  overlayLight: 'rgba(232, 99, 122, 0.08)',

  // Transparent
  transparent: 'transparent',
};

export type ColorKey = keyof typeof colors;
