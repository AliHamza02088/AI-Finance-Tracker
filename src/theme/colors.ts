export const LightColors = {
  primary: '#6C63FF',
  primaryLight: '#8B85FF',
  primaryDark: '#4A42E8',
  primaryFaded: 'rgba(108, 99, 255, 0.1)',
  primaryFaded20: 'rgba(108, 99, 255, 0.2)',

  secondary: '#FF6584',
  secondaryLight: '#FF8FA3',

  background: '#F8F9FE',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  cardShadow: 'rgba(108, 99, 255, 0.08)',

  text: '#1A1A2E',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textLight: '#FFFFFF',
  textOnPrimary: '#FFFFFF',

  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  divider: '#F0F0F5',

  income: '#10B981',
  incomeBg: '#D1FAE5',
  expense: '#EF4444',
  expenseBg: '#FEE2E2',
  savings: '#6C63FF',
  savingsBg: 'rgba(108, 99, 255, 0.1)',
  budget: '#F59E0B',
  budgetBg: '#FEF3C7',

  gradient: {
    primary: ['#6C63FF', '#8B85FF'] as const,
    secondary: ['#FF6584', '#FF8FA3'] as const,
    success: ['#10B981', '#34D399'] as const,
    dark: ['#1A1A2E', '#2D2B55'] as const,
    purple: ['#6C63FF', '#A78BFA', '#C4B5FD'] as const,
  },

  overlay: 'rgba(0, 0, 0, 0.5)',
  skeleton: '#E5E7EB',
  skeletonHighlight: '#F3F4F6',
} as const;

export const DarkColors = {
  primary: '#6C63FF',
  primaryLight: '#8B85FF',
  primaryDark: '#4A42E8',
  primaryFaded: 'rgba(108, 99, 255, 0.15)',
  primaryFaded20: 'rgba(108, 99, 255, 0.25)',

  secondary: '#FF6584',
  secondaryLight: '#FF8FA3',

  background: '#0F0E17',
  surface: '#1E1E2E',
  card: '#1E1E2E',
  cardShadow: 'rgba(0, 0, 0, 0.3)',

  text: '#FFFFFE',
  textSecondary: '#A7A9BE',
  textMuted: '#7A7C93',
  textLight: '#FFFFFF',
  textOnPrimary: '#FFFFFF',

  success: '#10B981',
  successLight: 'rgba(16, 185, 129, 0.15)',
  warning: '#F59E0B',
  warningLight: 'rgba(245, 158, 11, 0.15)',
  error: '#EF4444',
  errorLight: 'rgba(239, 68, 68, 0.15)',
  info: '#3B82F6',
  infoLight: 'rgba(59, 130, 246, 0.15)',

  border: '#2A2A3E',
  borderLight: '#222235',
  divider: '#2A2A3E',

  income: '#10B981',
  incomeBg: 'rgba(16, 185, 129, 0.15)',
  expense: '#EF4444',
  expenseBg: 'rgba(239, 68, 68, 0.15)',
  savings: '#6C63FF',
  savingsBg: 'rgba(108, 99, 255, 0.15)',
  budget: '#F59E0B',
  budgetBg: 'rgba(245, 158, 11, 0.15)',

  gradient: {
    primary: ['#6C63FF', '#8B85FF'] as const,
    secondary: ['#FF6584', '#FF8FA3'] as const,
    success: ['#10B981', '#34D399'] as const,
    dark: ['#0F0E17', '#1E1E2E'] as const,
    purple: ['#6C63FF', '#A78BFA', '#C4B5FD'] as const,
  },

  overlay: 'rgba(0, 0, 0, 0.7)',
  skeleton: '#2A2A3E',
  skeletonHighlight: '#33334D',
} as const;

export const Colors = LightColors;
export type ColorKeys = keyof typeof Colors;

