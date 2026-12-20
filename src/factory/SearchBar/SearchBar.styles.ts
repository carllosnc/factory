import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const SEARCHBAR_ANIMATION_DURATION = 150;

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      gap: spacing.s3,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
    },
    inputContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      height: 48,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      paddingHorizontal: spacing.s6,
      gap: spacing.s5,
    },
    pill: {
      borderRadius: rounded.full,
    },
    rounded: {
      borderRadius: rounded.md,
    },
    focused: {
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    error: {
      borderWidth: 1.5,
      borderColor: colors.error,
    },
    disabled: {
      opacity: 0.45,
    },
    input: {
      flex: 1,
      height: '100%',
      fontSize: typography.sm,
      color: colors.foreground,
      padding: 0,
    },
    clearButton: {
      width: 24,
      height: 24,
      borderRadius: rounded.full,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelWrapper: {
      overflow: 'hidden',
      justifyContent: 'center',
    },
    cancelButton: {
      paddingLeft: spacing.s5,
      paddingVertical: spacing.s4,
      justifyContent: 'center',
    },
    cancelText: {
      fontSize: typography.sm,
      fontWeight: '500',
      color: colors.primary,
    },
    errorText: {
      fontSize: typography.xs,
      color: colors.error,
      marginLeft: spacing.s3,
    },
  });
