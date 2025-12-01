export const colors = {
  // Gradientes principales
  gradientPrimary: ['#667eea', '#764ba2'] as const,
  gradientSuccess: ['#11998e', '#38ef7d'] as const,
  gradientDanger: ['#eb3349', '#f45c43'] as const,
  gradientWarning: ['#f093fb', '#f5576c'] as const,
  gradientDark: ['#232526', '#414345'] as const,
  gradientPurple: ['#8E2DE2', '#4A00E0'] as const,
  gradientOcean: ['#2193b0', '#6dd5ed'] as const,

  // Colores sólidos
  primary: '#667eea',
  primaryDark: '#764ba2',
  secondary: '#6c757d',
  success: '#11998e',
  successLight: '#38ef7d',
  danger: '#eb3349',
  dangerLight: '#f45c43',
  warning: '#f5576c',
  info: '#2193b0',

  // Fondos
  background: '#f0f2f5',
  surface: '#ffffff',
  surfaceElevated: '#ffffff',
  cardBackground: '#ffffff',

  // Texto
  textPrimary: '#1a1a2e',
  textSecondary: '#4a4a68',
  textMuted: '#9898a9',
  textLight: '#b8b8c7',
  textOnGradient: '#ffffff',

  // Bordes y sombras
  border: '#e8e8ef',
  borderLight: '#f0f0f5',
  shadow: 'rgba(102, 126, 234, 0.15)',
  shadowDark: 'rgba(0, 0, 0, 0.1)',

  // Estados
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 22,
  xxl: 28,
  xxxl: 34,
};

export const fontWeight = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const shadows = {
  small: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  medium: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
  },
  large: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const gradients = {
  primary: colors.gradientPrimary,
  success: colors.gradientSuccess,
  danger: colors.gradientDanger,
  warning: colors.gradientWarning,
  dark: colors.gradientDark,
  purple: colors.gradientPurple,
  ocean: colors.gradientOcean,
};
