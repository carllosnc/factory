import { StyleSheet } from 'react-native';
import { ThemeColors, spacing, rounded, typography } from '../factory';

export const createStyles = (colors: ThemeColors, isDark: boolean = false) =>
  StyleSheet.create({
    overlay: {
      ...StyleSheet.absoluteFill,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    centeredView: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.s7,
    },
    modalContainer: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: rounded.xl,
      borderWidth: 1,
      borderColor: colors.border,
      width: '100%',
      maxWidth: 400,
      overflow: 'hidden',
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 10,
      },
      shadowOpacity: isDark ? 0 : 0.1,
      shadowRadius: 20,
      elevation: isDark ? 0 : 5,
    },
    header: {
      paddingHorizontal: spacing.s7,
      paddingTop: spacing.s7,
      paddingBottom: spacing.s5,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      fontSize: typography.lg,
      fontWeight: '700',
      color: colors.foreground,
    },
    closeButton: {
      padding: spacing.s2,
    },
    content: {
      paddingHorizontal: spacing.s7,
      paddingBottom: spacing.s7,
    },
    description: {
      fontSize: typography.base,
      color: colors.foregroundMuted,
      marginBottom: spacing.s4,
    },
    footer: {
      padding: spacing.s7,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: spacing.s4,
    },
  });
