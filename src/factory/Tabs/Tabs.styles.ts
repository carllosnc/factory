import { StyleSheet } from 'react-native';
import { ThemeColors, spacing, rounded, typography } from '../factory';

export const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      backgroundColor: colors.surfaceSubtle,
      borderRadius: rounded.full,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.s3,
      position: 'relative',
      height: 40,
      alignItems: 'center',
    },
    indicator: {
      position: 'absolute',
      backgroundColor: colors.surfaceElevated,
      borderRadius: rounded.full,
      height: 30,
      borderWidth: isDark ? 1 : 0,
      borderColor: isDark ? colors.borderStrong : 'transparent',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: isDark ? 0 : 0.08,
      shadowRadius: 3,
      elevation: isDark ? 0 : 2,
    },
    tab: {
      flex: 1,
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1,
    },
    tabText: {
      fontSize: typography.sm,
      lineHeight: 18,
      fontWeight: '500',
      color: colors.foregroundMuted,
      includeFontPadding: false,
      textAlignVertical: 'center',
    },
    activeTabText: {
      fontWeight: '600',
      color: colors.foreground,
    },
  });
