import { StyleSheet } from 'react-native';
import { spacing, ThemeColors } from '../factory';

export const CARD_PRESS_SCALE = 0.96;
export const CARD_PRESS_DURATION = 150;

export const createStyles = (colors: ThemeColors, isDark: boolean) =>
  StyleSheet.create({
    base: {
      overflow: 'hidden',
    },
    elevated: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: isDark ? colors.border : 'transparent',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.35 : 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    outlined: {
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    filled: {
      backgroundColor: colors.surfaceVariant,
    },
    padded: {
      padding: spacing.s7,
    },
    disabled: {
      opacity: 0.5,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.s7,
      paddingTop: spacing.s7,
      paddingBottom: spacing.s5,
      gap: spacing.s6,
    },
    headerTextContainer: {
      flex: 1,
      gap: spacing.s2,
    },
    headerTitle: {
      color: colors.foreground,
    },
    headerSubtitle: {
      color: colors.muted,
    },
    headerSlot: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      paddingHorizontal: spacing.s7,
      paddingVertical: spacing.s5,
    },
    footer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingHorizontal: spacing.s7,
      paddingTop: spacing.s5,
      paddingBottom: spacing.s7,
      gap: spacing.s5,
    },
    footerDivider: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
  });
