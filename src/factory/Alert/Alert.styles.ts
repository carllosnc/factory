import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      borderRadius: rounded.lg,
      borderWidth: 1.5,
      padding: spacing.s6,
      gap: spacing.s5,
    },
    iconContainer: {
      marginTop: 2,
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      flex: 1,
      gap: spacing.s3,
    },
    title: {
      fontSize: typography.sm,
      fontWeight: '600',
    },
    description: {
      fontSize: typography.sm,
      lineHeight: 20,
      color: colors.foreground,
    },
    actionContainer: {
      marginTop: spacing.s3,
      alignSelf: 'flex-start',
    },
    actionButton: {
      paddingVertical: spacing.s3,
      paddingHorizontal: spacing.s5,
      borderRadius: rounded.md,
      borderWidth: 1,
    },
    actionText: {
      fontSize: typography.xs,
      fontWeight: '600',
    },
    dismissButton: {
      padding: spacing.s2,
      borderRadius: rounded.full,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });
