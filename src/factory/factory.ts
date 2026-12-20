export const colors = {
  primary: {
    t50: '#eff6ff',
    t100: '#dbeafe',
    t200: '#bfdbfe',
    t300: '#93c5fd',
    t400: '#60a5fa',
    t500: '#3b82f6',
    t600: '#2563eb',
    t700: '#1d4ed8',
    t800: '#1e40af',
    t900: '#1e3a8a',
    t950: '#172554',
  },

  success: {
    t50: '#ecfdf5',
    t100: '#d1fae5',
    t200: '#a7f3d0',
    t300: '#6ee7b7',
    t400: '#34d399',
    t500: '#10b981',
    t600: '#059669',
    t700: '#047857',
    t800: '#065f46',
    t900: '#064e3b',
    t950: '#022c22',
  },

  error: {
    t50: '#fff1f2',
    t100: '#ffe4e6',
    t200: '#fecdd3',
    t300: '#fda4af',
    t400: '#fb7185',
    t500: '#f43f5e',
    t600: '#e11d48',
    t700: '#be123c',
    t800: '#9f1239',
    t900: '#881337',
    t950: '#4c0519',
  },

  warning: {
    t50: '#fffbeb',
    t100: '#fef3c7',
    t200: '#fde68a',
    t300: '#fcd34d',
    t400: '#fbbf24',
    t500: '#f59e0b',
    t600: '#d97706',
    t700: '#b45309',
    t800: '#92400e',
    t900: '#78350f',
    t950: '#451a03',
  },

  base: {
    t50: '#f8fafc',
    t100: '#f1f5f9',
    t200: '#e2e8f0',
    t300: '#cbd5e1',
    t400: '#94a3b8',
    t500: '#64748b',
    t600: '#475569',
    t700: '#334155',
    t800: '#1e293b',
    t900: '#0f172a',
    t950: '#020617',
  },
} as const;

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSubtle: string;
  surfaceElevated: string;
  /** @deprecated Backwards-compatible alias; prefer `surfaceElevated` or `surface`. */
  surfaceLight: string;
  /** @deprecated Backwards-compatible alias; prefer `surfaceSubtle`. */
  surfaceVariant: string;
  surfaceIntense: string;
  foreground: string;
  foregroundMuted: string;
  foregroundSubtle: string;
  foregroundInverted: string;
  /** @deprecated Backwards-compatible alias; prefer `foregroundMuted`. */
  muted: string;
  border: string;
  borderStrong: string;
  primary: string;
  onPrimary: string;
  primarySubtle: string;
  success: string;
  onSuccess: string;
  successSubtle: string;
  warning: string;
  onWarning: string;
  warningSubtle: string;
  error: string;
  onError: string;
  errorSubtle: string;
  accent: string;
}

export const uiColors = {
  theme: {
    background: colors.base.t100,
    surface: '#ffffff',
    surfaceSubtle: colors.base.t200,
    surfaceElevated: '#ffffff',
    surfaceLight: '#ffffff',
    surfaceVariant: colors.base.t200,
    surfaceIntense: colors.base.t300,
    foreground: colors.base.t900,
    foregroundMuted: colors.base.t500,
    foregroundSubtle: colors.base.t400,
    foregroundInverted: colors.base.t50,
    muted: colors.base.t500,
    border: colors.base.t200,
    borderStrong: colors.base.t300,
    primary: colors.primary.t600,
    onPrimary: '#ffffff',
    primarySubtle: colors.primary.t50,
    success: colors.success.t600,
    onSuccess: '#ffffff',
    successSubtle: colors.success.t50,
    warning: colors.warning.t600,
    onWarning: '#ffffff',
    warningSubtle: colors.warning.t50,
    error: colors.error.t600,
    onError: '#ffffff',
    errorSubtle: colors.error.t50,
    accent: colors.base.t900,
  },

  dark: {
    background: colors.base.t950,
    surface: colors.base.t800,
    surfaceSubtle: colors.base.t900,
    surfaceElevated: colors.base.t700,
    surfaceLight: colors.base.t700,
    surfaceVariant: colors.base.t700,
    surfaceIntense: colors.base.t600,
    foreground: colors.base.t50,
    foregroundMuted: colors.base.t400,
    foregroundSubtle: colors.base.t500,
    foregroundInverted: colors.base.t900,
    muted: colors.base.t400,
    border: colors.base.t700,
    borderStrong: colors.base.t600,
    primary: colors.primary.t500,
    onPrimary: '#ffffff',
    primarySubtle: 'rgba(59, 130, 246, 0.15)',
    success: colors.success.t500,
    onSuccess: '#ffffff',
    successSubtle: 'rgba(16, 185, 129, 0.15)',
    warning: colors.warning.t500,
    onWarning: '#0f172a',
    warningSubtle: 'rgba(245, 158, 11, 0.15)',
    error: colors.error.t500,
    onError: '#ffffff',
    errorSubtle: 'rgba(244, 63, 94, 0.15)',
    accent: colors.base.t50,
  },
} as const satisfies {
  theme: ThemeColors;
  dark: ThemeColors;
};

export const spacing = {
  s1: 0,
  s2: 2,
  s3: 4,
  s4: 6,
  s5: 8,
  s6: 12,
  s7: 16,
  s8: 20,
  s9: 24,
  s10: 32,
  s11: 40,
  s12: 48,
  s13: 64,
  s14: 80,
  s15: 96,
  s16: 128,
  s17: 160,
  s18: 192,
  s19: 224,
  s20: 256,
} as const;

export const buttonSizes = {
  sm: {
    height: 32,
    paddingHorizontal: spacing.s7,
    fontSize: 13,
    iconSize: 16,
  },
  md: {
    height: 42,
    paddingHorizontal: spacing.s8,
    fontSize: 16,
    iconSize: 20,
  },
  lg: {
    height: 48,
    paddingHorizontal: spacing.s9,
    fontSize: 18,
    iconSize: 24,
  },
} as const;

export const rounded = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xl2: 24,
  xl3: 32,
  full: 9999,
} as const;

export const typography = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  xl2: 24,
  xl3: 28,
  xl4: 32,
  xl5: 40,
  xl6: 48,
  xl7: 56,
  xl8: 64,
  xl9: 72,
} as const;

type ColorScale = keyof typeof colors.primary;
type SpacingScale = keyof typeof spacing;
type ButtonSize = keyof typeof buttonSizes;
type RoundedScale = keyof typeof rounded;
type TypographyScale = keyof typeof typography;
type ColorToken = typeof colors;
type UiColorToken = typeof uiColors;
type ThemeVariant = keyof typeof colors;

export type {
  ColorScale,
  SpacingScale,
  ButtonSize,
  RoundedScale,
  TypographyScale,
  ColorToken,
  UiColorToken,
  ThemeVariant,
};
