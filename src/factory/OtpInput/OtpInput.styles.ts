import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const OTP_SIZES = {
  sm: {
    width: 40,
    height: 44,
    fontSize: 18,
  },
  md: {
    width: 48,
    height: 52,
    fontSize: typography.xl,
  },
} as const;

export type OtpInputSize = keyof typeof OTP_SIZES;

export const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    wrapper: {
      alignItems: 'center',
      gap: spacing.s4,
    },
    label: {
      fontSize: typography.xs,
      fontWeight: '500',
      color: colors.muted,
      alignSelf: 'flex-start',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.s5,
    },
    cellBox: {
      borderRadius: rounded.md,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cellBoxFilled: {
      backgroundColor: isDark ? colors.surface : colors.surfaceLight,
    },
    cellBoxFocused: {
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: isDark
        ? 'rgba(59, 130, 246, 0.12)'
        : 'rgba(37, 99, 235, 0.08)',
    },
    cellBoxError: {
      borderColor: colors.error,
    },
    cellBoxDisabled: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    cellInput: {
      width: '100%',
      height: '100%',
      textAlign: 'center',
      fontWeight: '600',
      color: colors.foreground,
      fontVariant: ['tabular-nums'],
      padding: 0,
    },
    cellInputError: {
      color: colors.error,
    },
    cellInputDisabled: {
      color: colors.muted,
      opacity: 0.6,
    },
    separator: {
      marginHorizontal: spacing.s2,
      color: colors.muted,
      fontSize: typography.lg,
      fontWeight: '600',
    },
    errorText: {
      fontSize: typography.xs,
      color: colors.error,
      textAlign: 'center',
    },
  });
