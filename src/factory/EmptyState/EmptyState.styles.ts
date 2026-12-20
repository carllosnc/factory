import { StyleSheet } from 'react-native';
import { rounded, spacing, ThemeColors, typography } from '../factory';

export const EMPTY_STATE_SIZES = {
  compact: {
    paddingHorizontal: spacing.s7,
    paddingVertical: spacing.s8,
    badgeSize: 48,
    iconSize: 22,
    titleSize: typography.base,
    descriptionMaxWidth: 240,
    iconMarginBottom: spacing.s6,
    actionsMarginTop: spacing.s6,
  },
  full: {
    paddingHorizontal: spacing.s9,
    paddingVertical: spacing.s10,
    badgeSize: 64,
    iconSize: 28,
    titleSize: typography.lg,
    descriptionMaxWidth: 280,
    iconMarginBottom: spacing.s7,
    actionsMarginTop: spacing.s8,
  },
} as const;

export type EmptyStateSize = keyof typeof EMPTY_STATE_SIZES;

export const EMPTY_STATE_ENTRANCE_DURATION = 250;

export const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
    },
    iconBadge: {
      borderRadius: rounded.full,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    illustrationSlot: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontWeight: '600',
      color: colors.foreground,
      textAlign: 'center',
    },
    description: {
      fontSize: typography.sm,
      lineHeight: 20,
      color: colors.foregroundMuted,
      textAlign: 'center',
      marginTop: spacing.s4,
    },
    actionsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.s5,
    },
  });
