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

export const createStyles = (colors: ThemeColors, _isDark?: boolean) =>
  StyleSheet.create({
    wrapper: {
      alignItems: 'center',
      gap: spacing.s4,
    },
    label: {
      fontSize: typography.xs,
      fontWeight: '500',
      color: colors.foregroundMuted,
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
      borderColor: colors.borderStrong,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cellBoxFilled: {
      backgroundColor: colors.surfaceElevated,
    },
    cellBoxFocused: {
      borderWidth: 2,
      borderColor: colors.primary,
      backgroundColor: colors.primarySubtle,
    },
    cellBoxError: {
      borderColor: colors.error,
    },
    cellBoxDisabled: {
      backgroundColor: colors.surfaceSubtle,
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
      color: colors.foregroundMuted,
      opacity: 0.6,
    },
    separator: {
      marginHorizontal: spacing.s2,
      color: colors.foregroundMuted,
      fontSize: typography.lg,
      fontWeight: '600',
    },
    errorText: {
      fontSize: typography.xs,
      color: colors.error,
      textAlign: 'center',
    },
  });
